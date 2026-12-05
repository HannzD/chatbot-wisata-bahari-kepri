import { formatDecimal, formatScore, methodLabel } from '../lib/format.js'
import { Icon } from './Icons.jsx'
import { SectionDivider } from './Motifs.jsx'

function Value({ step }) {
  if (step.kind === 'chips') {
    const items = Array.isArray(step.value) ? step.value : []
    if (!items.length) {
      return <span className="font-mono text-xs text-muted">(kosong)</span>
    }
    return (
      <div className="flex flex-wrap gap-1.5">
        {items.map((item, index) => (
          <span key={`${item}-${index}`} className="nlp-chip">
            {item}
          </span>
        ))}
      </div>
    )
  }

  return (
    <p
      className={
        step.kind === 'final'
          ? 'break-words font-mono text-sm leading-6 text-cream'
          : 'break-words font-mono text-sm leading-6 text-ink'
      }
    >
      {step.value || <span className="text-muted">(kosong)</span>}
    </p>
  )
}

export function ProcessPanel({ trace, lastResult, thresholds, destinations }) {
  const destinationName = trace?.destination
    ? destinations.find((item) => item.id === trace.destination)?.nama || trace.destination
    : null

  const steps = trace
    ? [
        { label: 'Teks asli', value: trace.original, kind: 'text' },
        { label: 'Case folding', value: trace.case_folding, kind: 'text' },
        { label: 'Pembersihan', value: trace.cleaning, kind: 'text' },
        { label: 'Normalisasi slang', value: trace.slang, kind: 'text' },
        { label: 'Tokenisasi', value: trace.tokens, kind: 'chips' },
        { label: 'Stopword removal', value: trace.stopwords, kind: 'chips' },
        { label: 'Stemming Sastrawi', value: trace.stemming, kind: 'chips' },
        { label: 'Hasil akhir', value: trace.final, kind: 'final' },
      ]
    : []

  return (
    <div id="proses" className="paper-panel mt-6 rounded-[3px] bg-cream">
      <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] border border-deep/20 bg-sand text-deep">
            <Icon name="layers" size={18} />
          </span>
          <div>
            <h2 className="font-display text-lg font-semibold text-deep">
              Lihat proses NLP
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              Trace pesan terakhir, dari teks asli sampai siap dicocokkan.
            </p>
          </div>
        </div>

        {lastResult ? (
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.07em]">
            <span className="rounded-full border border-line bg-sand px-2 py-1 text-deep">
              intent {lastResult.intent}
            </span>
            <span className="rounded-full border border-line bg-sand px-2 py-1 text-deep">
              {methodLabel(lastResult.method)}
            </span>
            <span className="rounded-full border border-line bg-sand px-2 py-1 text-muted">
              skor {formatScore(lastResult.score)}
            </span>
          </div>
        ) : (
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
            Menunggu pesan pertama
          </span>
        )}
      </div>

      {trace ? (
        <div className="grid gap-0 lg:grid-cols-[1fr_290px]">
          <ol className="divide-y divide-line/70">
            {steps.map((step, index) => (
              <li
                key={step.label}
                className={
                  step.kind === 'final'
                    ? 'grid gap-2 bg-deep px-5 py-4 sm:grid-cols-[42px_180px_1fr]'
                    : 'grid gap-2 px-5 py-3.5 sm:grid-cols-[42px_180px_1fr]'
                }
              >
                <span
                  className={
                    step.kind === 'final'
                      ? 'font-mono text-[10px] uppercase tracking-[0.12em] text-gold'
                      : 'font-mono text-[10px] uppercase tracking-[0.12em] text-muted'
                  }
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span
                  className={
                    step.kind === 'final'
                      ? 'text-xs font-semibold text-sand'
                      : 'text-xs font-semibold text-deep'
                  }
                >
                  {step.label}
                </span>
                <Value step={step} />
              </li>
            ))}
          </ol>

          <aside className="border-t border-line bg-sand/60 px-5 py-5 lg:border-l lg:border-t-0">
            <p className="eyebrow">Catatan trace</p>
            <p className="mt-2 text-xs leading-5 text-muted">
              Hasil akhir di atas identik dengan output{' '}
              <code className="rounded bg-cream px-1 py-0.5 font-mono text-[10px]">
                preprocess()
              </code>{' '}
              dan menjadi input pencocokan intent.
            </p>

            <dl className="mt-4 space-y-3 text-xs">
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                  Destinasi terdeteksi
                </dt>
                <dd className="mt-0.5 font-semibold text-deep">
                  {destinationName || 'Belum terdeteksi'}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                  Ambang fuzzy
                </dt>
                <dd className="mt-0.5 font-semibold text-deep">
                  {formatDecimal(thresholds?.fuzzy, 0)} · token_set_ratio
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                  Ambang TF-IDF
                </dt>
                <dd className="mt-0.5 font-semibold text-deep">
                  {formatDecimal(thresholds?.tfidf, 2)} · cosine similarity
                </dd>
              </div>
            </dl>

            {trace.post_stem_filter_applied?.length ? (
              <div className="mt-4 border-t border-line pt-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                  Tersaring setelah stemming
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {trace.post_stem_filter_applied.map((token) => (
                    <span key={token} className="nlp-chip line-through">
                      {token}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </aside>
        </div>
      ) : (
        <div className="px-5 py-8">
          <SectionDivider className="mb-6" />
          <p className="mx-auto max-w-xl text-center text-sm leading-6 text-muted">
            Kirim satu pertanyaan untuk melihat teks asli, case folding,
            pembersihan, normalisasi slang, tokenisasi, stopword removal, dan
            stemming Sastrawi. Panel ini memperlihatkan jejak yang sama dengan
            pipeline di laporan Bab 2 dan 4.4.
          </p>
        </div>
      )}
    </div>
  )
}
