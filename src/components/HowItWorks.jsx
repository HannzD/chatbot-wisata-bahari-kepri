import { formatDecimal } from '../lib/format.js'
import { useInView } from '../lib/useInView.js'
import { Icon } from './Icons.jsx'
import { PucukRebung, SectionDivider } from './Motifs.jsx'

export function HowItWorks({ meta }) {
  const [bodyRef, bodyInView] = useInView()
  const fuzzy = formatDecimal(meta?.thresholds?.fuzzy, 0)
  const tfidf = formatDecimal(meta?.thresholds?.tfidf, 2)

  const steps = [
    {
      number: '01',
      icon: 'layers',
      title: 'Preprocessing',
      body: 'Teks dibersihkan dan dinormalisasi sebelum dicocokkan.',
      detail:
        'Case folding, pembersihan karakter, normalisasi slang, tokenisasi, stopword removal, lalu stemming Sastrawi.',
      tag: 'Sastrawi',
    },
    {
      number: '02',
      icon: 'search',
      title: 'Keyword',
      body: 'Semua token pola harus muncul pada input.',
      detail:
        'Pola terpanjang menang. Jika skor sama, prioritas intent menentukan pemenang.',
      tag: 'subset token',
    },
    {
      number: '03',
      icon: 'wave',
      title: 'Fuzzy',
      body: 'Salah ketik ringan masih bisa dikenali.',
      detail:
        'rapidfuzz token_set_ratio dengan ambang minimal, ditambah toleransi typo per token.',
      tag: `≥ ${fuzzy}`,
    },
    {
      number: '04',
      icon: 'compass',
      title: 'TF-IDF',
      body: 'Parafrasa dicari lewat kemiripan kosakata.',
      detail:
        'Unigram dan bigram dibobot TF-IDF, lalu dibandingkan dengan cosine similarity.',
      tag: `≥ ${tfidf}`,
    },
    {
      number: '05',
      icon: 'info',
      title: 'Fallback',
      body: 'Bila semua tahap gagal, chatbot tidak memaksa menjawab.',
      detail:
        'Pengguna diarahkan ke topik yang dikenali, bukan diberi jawaban karangan.',
      tag: 'jujur',
    },
  ]

  return (
    <section id="cara-kerja" className="section-pad border-y border-line bg-cream">
      <div className="container-page">
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <div>
            <p className="eyebrow">Cara kerja</p>
            <h2 className="mt-2 font-display text-3xl font-semibold leading-tight text-deep sm:text-4xl">
              Dari teks mentah ke intent, lewat lima tahap.
            </h2>
          </div>
          <p className="max-w-2xl text-sm leading-6 text-muted lg:justify-self-end">
            Pipeline berjalan berurutan. Tahap pertama yang lolos langsung
            menentukan intent; tahap berikutnya tidak dijalankan. Ambang di bawah
            dibaca dari objek <code className="rounded bg-sand px-1 py-0.5 font-mono text-[11px]">Chatbot</code>{' '}
            yang sama dengan versi Streamlit.
          </p>
        </div>

        <SectionDivider className="my-8" />

        <div
          ref={bodyRef}
          aria-busy={!bodyInView}
          style={bodyInView ? undefined : { minHeight: 650 }}
        >
          {bodyInView ? (
            <>
        <ol className="grid gap-0 md:grid-cols-2 xl:grid-cols-5">
          {steps.map((step, index) => (
            <li
              key={step.number}
              className="relative border-t-2 border-line px-0 py-5 md:px-4 xl:px-0 xl:pr-5"
            >
              <span className="absolute -top-[7px] left-0 h-3 w-3 rounded-full border-2 border-cream bg-gold" aria-hidden="true" />
              <div className="flex items-start justify-between gap-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  {step.number}
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-[2px] border border-deep/15 bg-sand text-deep">
                  <Icon name={step.icon} size={18} />
                </span>
              </div>
              <h3 className="mt-3 font-display text-xl font-semibold text-deep">
                {step.title}
              </h3>
              <p className="mt-1.5 text-sm font-semibold leading-5 text-deep/90">
                {step.body}
              </p>
              <p className="mt-2 text-xs leading-5 text-muted">{step.detail}</p>
              <span className="mt-3 inline-flex items-center gap-1 rounded-full border border-line bg-sand px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-deep">
                {step.tag}
              </span>
            </li>
          ))}
        </ol>

        <div className="mt-8 flex flex-col gap-3 border-l-2 border-gold bg-sand px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-muted">
            <span className="font-semibold text-deep">Batas yang disengaja:</span>{' '}
            tidak ada panggilan model generatif. Jawaban diambil dari field
            destinasi atau respons intent yang sudah ditulis.
          </p>
          <span className="inline-flex shrink-0 items-center gap-2 font-mono text-[9px] uppercase tracking-[0.1em] text-deep">
            <PucukRebung className="h-2.5 w-14" />
            rule-based
          </span>
        </div>
            </>
          ) : null}
        </div>
      </div>
    </section>
  )
}
