import { useCallback, useEffect, useRef, useState } from 'react'

import { pingHealth, sendChat } from './api.js'

const WELCOME_MESSAGE =
  'Selamat datang. Saya asisten informasi wisata bahari Kepulauan Riau. ' +
  'Tanyakan destinasi, lokasi, transportasi, tiket, aktivitas, waktu terbaik, ' +
  'kuliner, penginapan, atau edukasi mangrove. Bisa pakai bahasa santai juga.'

function createId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `msg-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

const WELCOME = {
  id: 'welcome',
  role: 'assistant',
  content: WELCOME_MESSAGE,
  meta: null,
  trace: null,
  welcome: true,
}

export function useChat() {
  const [messages, setMessages] = useState([WELCOME])
  const [context, setContext] = useState({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [lastTrace, setLastTrace] = useState(null)
  const [lastResult, setLastResult] = useState(null)
  const [health, setHealth] = useState('checking')

  const contextRef = useRef({})
  const loadingRef = useRef(false)
  const abortRef = useRef(null)
  const generationRef = useRef(0)
  const lastUserRef = useRef('')

  useEffect(() => {
    let active = true
    let attempts = 0
    let timer = null

    const check = async () => {
      if (!active) return
      attempts += 1
      const ready = await pingHealth()
      if (!active) return

      if (ready) {
        setHealth('ready')
        return
      }

      setHealth(attempts >= 6 ? 'down' : 'checking')
      if (attempts < 6) {
        timer = window.setTimeout(check, 3000)
      }
    }

    check()
    return () => {
      active = false
      if (timer) window.clearTimeout(timer)
    }
  }, [])

  const checkHealth = useCallback(async () => {
    setHealth('checking')
    const ready = await pingHealth()
    setHealth(ready ? 'ready' : 'down')
    return ready
  }, [])

  const send = useCallback(async (text, { appendUser = true, demo = false } = {}) => {
    const value = String(text ?? '').trim()
    if (!value || loadingRef.current) return false

    const generation = generationRef.current
    loadingRef.current = true
    setLoading(true)
    setError(null)
    lastUserRef.current = value

    if (appendUser) {
      setMessages((previous) => [
        ...previous,
        { id: createId(), role: 'user', content: value, demo },
      ])
    }

    const controller = new AbortController()
    abortRef.current = controller

    try {
      const data = await sendChat(value, contextRef.current, controller.signal)
      if (generation !== generationRef.current) return false

      const nextContext = data.context && typeof data.context === 'object' ? data.context : {}
      contextRef.current = nextContext
      setContext(nextContext)

      setMessages((previous) => [
        ...previous,
        {
          id: createId(),
          role: 'assistant',
          content: data.response,
          meta: {
            intent: data.intent,
            method: data.method,
            score: data.score,
          },
          trace: data.trace,
        },
      ])
      setLastTrace(data.trace || null)
      setLastResult({
        intent: data.intent,
        method: data.method,
        score: data.score,
        response: data.response,
      })
      setHealth('ready')
      return true
    } catch (caught) {
      if (generation !== generationRef.current) return false
      if (caught?.name === 'AbortError' || caught?.code === 'abort') return false
      setError({
        message:
          caught?.message ||
          'Mesin NLP belum bisa dihubungi. Coba lagi setelah beberapa saat.',
        retryable: true,
      })
      return false
    } finally {
      if (generation === generationRef.current) {
        loadingRef.current = false
        setLoading(false)
        abortRef.current = null
      }
    }
  }, [])

  const retry = useCallback(() => {
    if (!lastUserRef.current) return Promise.resolve(false)
    return send(lastUserRef.current, { appendUser: false })
  }, [send])

  const reset = useCallback(() => {
    generationRef.current += 1
    abortRef.current?.abort()
    abortRef.current = null
    loadingRef.current = false
    setLoading(false)
    contextRef.current = {}
    setContext({})
    setMessages([WELCOME])
    setError(null)
    setLastTrace(null)
    setLastResult(null)
  }, [])

  return {
    messages,
    context,
    loading,
    error,
    lastTrace,
    lastResult,
    health,
    send,
    retry,
    reset,
    checkHealth,
  }
}
