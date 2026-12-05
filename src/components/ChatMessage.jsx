import { useState } from 'react'

import { cn, formatScore, methodClass, methodLabel } from '../lib/format.js'
import { Icon } from './Icons.jsx'
import { MarkdownText } from './MarkdownText.jsx'
import { LogoMark } from './Motifs.jsx'

export function ChatMessage({ message }) {
  const [copyState, setCopyState] = useState('idle')
  const isAssistant = message.role === 'assistant'

  const copyResponse = async () => {
    let copied = false

    try {
      await navigator.clipboard.writeText(message.content)
      copied = true
    } catch {
      // Sebagian peramban menolak Clipboard API tanpa fokus jendela.
      // Seleksi teks manual sebagai upaya terakhir.
      try {
        const holder = document.createElement('textarea')
        holder.value = message.content
        holder.setAttribute('readonly', '')
        holder.style.position = 'fixed'
        holder.style.top = '-9999px'
        document.body.appendChild(holder)
        holder.select()
        copied = document.execCommand('copy')
        document.body.removeChild(holder)
      } catch {
        copied = false
      }
    }

    setCopyState(copied ? 'copied' : 'failed')
    window.setTimeout(() => setCopyState('idle'), copied ? 2200 : 2600)
  }

  if (!isAssistant) {
    return (
      <div className="flex animate-rise justify-end gap-2.5">
        <div className="max-w-[88%] rounded-[16px_16px_4px_16px] bg-deep px-4 py-3 text-[0.94rem] leading-6 text-cream">
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        </div>
        <span
          className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-deep/30 bg-sand font-mono text-[11px] font-bold text-deep"
          aria-hidden="true"
        >
          A
        </span>
      </div>
    )
  }

  return (
    <div className="flex animate-rise gap-2.5">
      <LogoMark className="mt-0.5 h-8 w-8 shrink-0" />
      <div className="min-w-0 max-w-[92%]">
        <div className="mb-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="font-display text-sm font-semibold text-deep">Asisten</span>
          {message.welcome ? (
            <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
              Pembuka
            </span>
          ) : null}
        </div>

        <div className="rounded-[4px_14px_14px_14px] border border-line bg-white px-4 py-3.5">
          <div className="prose-chat">
            {message.welcome ? (
              <p className="whitespace-pre-wrap break-words">{message.content}</p>
            ) : (
              <MarkdownText
                components={{
                  a: ({ node, ...props }) => (
                    <a {...props} target="_blank" rel="noreferrer noopener" />
                  ),
                }}
              >
                {message.content}
              </MarkdownText>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-2.5">
            {message.meta ? (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full border border-line bg-sand px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.07em] text-deep">
                  intent
                  <strong className="font-bold">{message.meta.intent}</strong>
                </span>
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.07em]',
                    methodClass(message.meta.method),
                  )}
                >
                  {methodLabel(message.meta.method)}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.07em] text-muted">
                  skor {formatScore(message.meta.score)}
                </span>
              </div>
            ) : (
              <span className="font-mono text-[10px] uppercase tracking-[0.07em] text-muted">
                jawaban pembuka
              </span>
            )}

            <button
              type="button"
              onClick={copyResponse}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-[2px] px-2 py-1 text-[11px] font-semibold text-deep transition-colors hover:bg-sand"
              aria-label="Salin jawaban asisten"
            >
              <Icon
                name={copyState === 'copied' ? 'check' : 'copy'}
                size={14}
              />
              {copyState === 'copied'
                ? 'Tersalin'
                : copyState === 'failed'
                  ? 'Gagal menyalin'
                  : 'Salin'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
