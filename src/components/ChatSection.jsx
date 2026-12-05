import { useEffect, useRef } from 'react'

import { cn, formatInt, formatScore, methodClass, methodLabel } from '../lib/format.js'
import { ArchipelagoSketch, PucukRebung } from './Motifs.jsx'
import { ChatMessage } from './ChatMessage.jsx'
import { Icon } from './Icons.jsx'
import { LogoMark } from './Motifs.jsx'
import { ProcessPanel } from './ProcessPanel.jsx'
import { preloadMarkdown } from './MarkdownText.jsx'

const EXAMPLE_QUESTIONS = [
  'Wisata apa saja di Kepri?',
  'Bagaimana cara ke Pulau Penyengat?',
  'Jam buka dan harga tiket Pantai Trikora?',
  'Enaknya ke mana kalau suka snorkeling?',
  'Kenapa mangrove penting?',
]

function StatusBadge({ health, onRetry }) {
  if (health === 'ready') {
    return (
      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-shallow">
        <span className="h-1.5 w-1.5 rounded-full bg-shallow" aria-hidden="true" />
        Mesin NLP siap
      </span>
    )
  }

  if (health === 'down') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-maroon">
        <span className="h-1.5 w-1.5 rounded-full bg-maroon" aria-hidden="true" />
        Belum merespons
        <button
          type="button"
          onClick={onRetry}
          className="underline decoration-gold decoration-2 underline-offset-2 hover:text-deep"
        >
          Coba lagi
        </button>
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-gold-dark">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold" aria-hidden="true" />
      Menyiapkan mesin NLP
    </span>
  )
}

export function ChatSection({
  meta,
  destinations,
  chat,
  draft,
  setDraft,
  onRunDemo,
  demoState,
}) {
  const listRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    const node = listRef.current
    if (!node) return
    node.scrollTo({ top: node.scrollHeight, behavior: 'smooth' })
  }, [chat.messages, chat.loading])

  const submit = async (event) => {
    event?.preventDefault()
    const text = draft.trim()
    if (!text || chat.loading || demoState?.running) return
    const ok = await chat.send(text)
    if (ok) setDraft('')
  }

  const onKeyDown = (event) => {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
    event.preventDefault()
    submit()
  }

  const useExample = async (question) => {
    if (chat.loading || demoState?.running) return
    setDraft('')
    await chat.send(question)
  }

  const contextDestination = chat.context?.last_destination
    ? destinations.find((item) => item.id === chat.context.last_destination)?.nama
    : null
  const pendingIntent = chat.context?.pending_intent
  const remaining = (meta?.max_message_length || 500) - draft.length

  return (
    <section id="chat" className="pb-14 pt-8 md:pb-20 md:pt-12">
      <div className="container-page">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[0.92fr_1.08fr] lg:gap-12">
          <div className="max-w-xl">
            <p className="eyebrow">Chatbot Informasi Wisata Bahari</p>
            <h1 className="mt-3 font-display text-[2.45rem] font-semibold leading-[1.06] text-deep sm:text-5xl">
              Tanya soal laut Kepri, jawabannya dari data.
            </h1>
            <p className="mt-4 max-w-lg text-[0.98rem] leading-7 text-muted">
              Asisten ini mengenali pertanyaan wisata bahari dengan{' '}
              <strong className="font-semibold text-deep">rule-based NLP</strong>{' '}
              dan <strong className="font-semibold text-deep">intent recognition</strong>.
              Jawaban diambil dari data destinasi dan diproses oleh Python yang
              sama dengan versi Streamlit.
            </p>

            <dl className="mt-6 grid max-w-md grid-cols-3 gap-3 border-y border-line py-4">
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  Destinasi
                </dt>
                <dd className="mt-1 font-display text-2xl font-semibold text-deep">
                  {formatInt(meta?.destinations_count)}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  Intent
                </dt>
                <dd className="mt-1 font-display text-2xl font-semibold text-deep">
                  {formatInt(meta?.intents_count)}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  Tahap cocok
                </dt>
                <dd className="mt-1 font-display text-2xl font-semibold text-deep">3</dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
              <a href="#evaluasi" className="link-underline">
                Lihat hasil evaluasi
              </a>
              <span className="text-muted" aria-hidden="true">
                /
              </span>
              <a href="#cara-kerja" className="link-underline">
                Cara kerja pipeline
              </a>
            </div>

            <div className="mt-7 hidden sm:block">
              <ArchipelagoSketch className="h-auto w-full max-w-[360px]" />
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                Ilustrasi skematis, bukan peta.
              </p>
            </div>
          </div>

          <div>
            <div className="chat-card">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3.5 sm:px-5">
                <div className="flex items-center gap-2.5">
                  <LogoMark className="h-9 w-9" />
                  <div>
                    <p className="font-display text-base font-semibold text-deep">
                      Asisten Wisata Bahari
                    </p>
                    <StatusBadge health={chat.health} onRetry={chat.checkHealth} />
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onRunDemo}
                    disabled={chat.loading || demoState?.running}
                    className="btn btn-secondary min-h-[36px] px-2.5 py-1.5 text-[11px]"
                    aria-label="Jalankan skenario demo percakapan"
                  >
                    <Icon name="play" size={14} />
                    <span className="hidden xs:inline sm:inline">Skenario demo</span>
                  </button>
                  <button
                    type="button"
                    onClick={chat.reset}
                    className="btn btn-ghost min-h-[36px] px-2.5 py-1.5 text-[11px]"
                    aria-label="Reset percakapan"
                  >
                    <Icon name="reset" size={14} />
                    <span className="hidden sm:inline">Reset</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line bg-sand/70 px-4 py-2.5 text-[11px] sm:px-5">
                <span className="inline-flex items-center gap-1.5 font-mono uppercase tracking-[0.08em] text-muted">
                  <Icon name="pin" size={13} />
                  Konteks
                </span>
                {contextDestination ? (
                  <span className="font-semibold text-deep">{contextDestination}</span>
                ) : pendingIntent ? (
                  <span className="font-semibold text-gold-dark">
                    Menunggu nama destinasi
                  </span>
                ) : (
                  <span className="text-muted">Belum ada destinasi aktif</span>
                )}
                {pendingIntent ? (
                  <span className="rounded-full border border-gold/50 bg-gold/15 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-gold-dark">
                    pending: {pendingIntent}
                  </span>
                ) : null}
              </div>

              {demoState?.running ? (
                <div className="border-b border-gold/40 bg-gold/15 px-4 py-2 text-[11px] font-semibold text-gold-dark sm:px-5">
                  Skenario demo berjalan · langkah {demoState.step} dari{' '}
                  {demoState.total}
                </div>
              ) : null}

              <div
                ref={listRef}
                className="chat-scroll max-h-[520px] min-h-[340px] space-y-4 overflow-y-auto px-3.5 py-4 sm:px-5"
                role="log"
                aria-live="polite"
                aria-relevant="additions text"
                aria-label="Riwayat percakapan"
              >
                {chat.messages.map((message) => (
                  <ChatMessage key={message.id} message={message} />
                ))}

                {chat.loading ? (
                  <div className="flex animate-fade gap-2.5" aria-live="polite">
                    <LogoMark className="mt-0.5 h-8 w-8 shrink-0" />
                    <div className="rounded-[4px_14px_14px_14px] border border-line bg-white px-4 py-3">
                      <div className="flex items-center gap-2 text-xs text-muted">
                        <span className="flex gap-1" aria-hidden="true">
                          <span className="h-1.5 w-1.5 animate-blink rounded-full bg-shallow" />
                          <span className="h-1.5 w-1.5 animate-blink rounded-full bg-shallow [animation-delay:120ms]" />
                          <span className="h-1.5 w-1.5 animate-blink rounded-full bg-shallow [animation-delay:240ms]" />
                        </span>
                        Menyusun jawaban dari data destinasi...
                      </div>
                    </div>
                  </div>
                ) : null}

                {chat.error ? (
                  <div
                    className="flex flex-col gap-2 border border-maroon/35 bg-maroon/5 px-3.5 py-3 text-xs text-maroon sm:flex-row sm:items-center sm:justify-between"
                    role="alert"
                  >
                    <span className="flex items-start gap-2">
                      <Icon name="alert" size={16} className="mt-0.5 shrink-0" />
                      {chat.error.message}
                    </span>
                    {chat.error.retryable ? (
                      <button
                        type="button"
                        onClick={chat.retry}
                        disabled={chat.loading}
                        className="btn btn-secondary min-h-[32px] shrink-0 px-2.5 py-1 text-[11px]"
                      >
                        <Icon name="reset" size={13} />
                        Coba lagi
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>

              <div className="border-t border-line px-3.5 py-3 sm:px-5">
                <div className="mb-2.5 flex gap-1.5 overflow-x-auto pb-1 chat-scroll">
                  {EXAMPLE_QUESTIONS.map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => useExample(question)}
                      onPointerEnter={preloadMarkdown}
                      disabled={chat.loading || demoState?.running}
                      className="chip shrink-0 border-line bg-sand text-deep hover:border-deep hover:bg-cream disabled:opacity-50"
                    >
                      {question}
                    </button>
                  ))}
                </div>

                <form onSubmit={submit} className="flex items-end gap-2">
                  <label htmlFor="chat-input" className="sr-only">
                    Tulis pertanyaan untuk chatbot
                  </label>
                  <textarea
                    id="chat-input"
                    ref={inputRef}
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    onFocus={preloadMarkdown}
                    onKeyDown={onKeyDown}
                    rows={2}
                    maxLength={meta?.max_message_length || 500}
                    placeholder="Tulis pertanyaanmu di sini, contoh: gmn cara ke penyengat?"
                    className="min-h-[52px] flex-1 resize-none rounded-[3px] border border-line bg-white px-3 py-2.5 text-sm leading-6 text-ink placeholder:text-muted/80 focus:border-shallow focus:outline-none focus:ring-1 focus:ring-shallow"
                    aria-describedby="chat-help"
                    disabled={demoState?.running}
                  />
                  <button
                    type="submit"
                    className="btn btn-primary h-[52px] w-[52px] shrink-0 p-0"
                    disabled={!draft.trim() || chat.loading || demoState?.running}
                    aria-label="Kirim pesan"
                  >
                    <Icon name="send" size={19} />
                  </button>
                </form>
                <div
                  id="chat-help"
                  className="mt-1.5 flex flex-wrap items-center justify-between gap-1 text-[10px] text-muted"
                >
                  <span>Enter untuk kirim · Shift+Enter baris baru</span>
                  <span className={remaining < 40 ? 'font-semibold text-maroon' : ''}>
                    {draft.length}/{meta?.max_message_length || 500}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 px-1 font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
              <span>Python serverless · Vercel</span>
              <span aria-hidden="true">·</span>
              <span>Tidak menyimpan log percakapan</span>
            </div>
          </div>
        </div>

        <ProcessPanel
          trace={chat.lastTrace}
          lastResult={chat.lastResult}
          thresholds={meta?.thresholds}
          destinations={destinations}
        />
      </div>
    </section>
  )
}
