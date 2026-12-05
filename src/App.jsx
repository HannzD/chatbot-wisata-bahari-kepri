import { useCallback, useState } from 'react'

import destinations from './data/destinations.json'
import evaluation from './data/evaluation.json'
import meta from './data/meta.json'
import { AboutSection } from './components/AboutSection.jsx'
import { ChatSection } from './components/ChatSection.jsx'
import { DestinationSection } from './components/DestinationSection.jsx'
import { EvaluationSection } from './components/EvaluationSection.jsx'
import { Footer } from './components/Footer.jsx'
import { Header } from './components/Header.jsx'
import { HowItWorks } from './components/HowItWorks.jsx'
import { useChat } from './lib/useChat.js'
import { NotFound } from './pages/NotFound.jsx'

const DEMO_STEPS = [
  'Halo, saya mau tanya soal wisata bahari di Kepri.',
  'Wisata apa saja di Kepri?',
  'Gmn cara ke penyengt?',
  'Jam buka dan harga tiketnya?',
  'Kalau mau lihat mangrove, sebaiknya ke mana?',
  'Siapa presiden Indonesia?',
]

const wait = (milliseconds) =>
  new Promise((resolve) => {
    window.setTimeout(resolve, milliseconds)
  })

export default function App() {
  const chat = useChat()
  const [draft, setDraft] = useState('')
  const [demoState, setDemoState] = useState({
    running: false,
    step: 0,
    total: DEMO_STEPS.length,
  })

  const path = window.location.pathname
  const isHome = path === '/' || path === '/index.html'

  const askAbout = useCallback((destination) => {
    setDraft(`Ceritakan tentang ${destination.nama}`)
    window.setTimeout(() => {
      document.getElementById('chat')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      document.getElementById('chat-input')?.focus({ preventScroll: true })
    }, 80)
  }, [])

  const runDemo = useCallback(async () => {
    if (chat.loading || demoState.running) return

    chat.reset()
    setDraft('')
    setDemoState({ running: true, step: 1, total: DEMO_STEPS.length })

    for (let index = 0; index < DEMO_STEPS.length; index += 1) {
      setDemoState({
        running: true,
        step: index + 1,
        total: DEMO_STEPS.length,
      })
      const ok = await chat.send(DEMO_STEPS[index])
      if (!ok) break
      if (index < DEMO_STEPS.length - 1) {
        await wait(900)
      }
    }

    setDemoState({ running: false, step: 0, total: DEMO_STEPS.length })
  }, [chat, demoState.running])

  if (!isHome) {
    return <NotFound />
  }

  return (
    <div id="atas" className="min-h-screen">
      <a
        href="#chat"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-[3px] focus:bg-deep focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-cream"
      >
        Langsung ke chat
      </a>

      <Header />

      <main>
        <ChatSection
          meta={meta}
          destinations={destinations}
          chat={chat}
          draft={draft}
          setDraft={setDraft}
          onRunDemo={runDemo}
          demoState={demoState}
        />
        <DestinationSection destinations={destinations} onAsk={askAbout} />
        <HowItWorks meta={meta} />
        <EvaluationSection evaluation={evaluation} />
        <AboutSection meta={meta} />
      </main>

      <Footer />
    </div>
  )
}
