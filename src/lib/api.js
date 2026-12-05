const API_BASE = (import.meta.env.VITE_API_BASE || '/api').replace(/\/$/, '')

export class ApiClientError extends Error {
  constructor(message, { status = 0, code = 'client_error' } = {}) {
    super(message)
    this.name = 'ApiClientError'
    this.status = status
    this.code = code
  }
}

function requestSignal(externalSignal, timeoutMs) {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)
  const abortFromOutside = () => controller.abort()

  if (externalSignal) {
    if (externalSignal.aborted) controller.abort()
    else externalSignal.addEventListener('abort', abortFromOutside, { once: true })
  }

  return {
    signal: controller.signal,
    cleanup: () => {
      window.clearTimeout(timer)
      externalSignal?.removeEventListener('abort', abortFromOutside)
    },
  }
}

async function request(path, { method = 'GET', body, signal, timeoutMs = 60000 } = {}) {
  const guarded = requestSignal(signal, timeoutMs)
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: guarded.signal,
    })

    const payload = await response.json().catch(() => null)
    if (!response.ok) {
      const message =
        payload?.error?.message ||
        `Permintaan gagal (HTTP ${response.status}).`
      throw new ApiClientError(message, {
        status: response.status,
        code: payload?.error?.code || 'http_error',
      })
    }
    if (!payload) {
      throw new ApiClientError('Respons server bukan JSON yang valid.', {
        code: 'invalid_response',
      })
    }
    return payload
  } catch (error) {
    if (error instanceof ApiClientError) throw error
    if (error?.name === 'AbortError') {
      throw new ApiClientError(
        'Permintaan melewati batas waktu. Mesin NLP mungkin sedang disiapkan; coba lagi.',
        { code: 'timeout' },
      )
    }
    throw new ApiClientError(
      'Tidak dapat menghubungi mesin NLP. Periksa koneksi lalu coba lagi.',
      { code: 'network_error' },
    )
  } finally {
    guarded.cleanup()
  }
}

export async function sendChat(message, context, signal) {
  return request('/chat', {
    method: 'POST',
    body: { message, context },
    signal,
  })
}

export async function fetchHealth(signal) {
  return request('/health', { signal, timeoutMs: 8000 })
}

export async function fetchMeta(signal) {
  return request('/meta', { signal, timeoutMs: 8000 })
}

export async function pingHealth() {
  try {
    await fetchHealth()
    return true
  } catch {
    return false
  }
}
