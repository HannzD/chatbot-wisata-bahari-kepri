import { useId, useMemo, useState } from 'react'

import { useInView } from '../lib/useInView.js'
import {
  cn,
  formatDate,
  formatDecimal,
  formatInt,
  formatPercent,
  formatScore,
  methodClass,
  methodLabel,
} from '../lib/format.js'
import { Icon } from './Icons.jsx'
import { PucukRebung, SectionDivider } from './Motifs.jsx'

const SHORT_INTENTS = {
  sapaan: 'sapaan',
  daftar_destinasi: 'daftar',
  rekomendasi_destinasi: 'rekomendasi',
  info_destinasi: 'info',
  lokasi: 'lokasi',
  transportasi: 'transportasi',
  tiket_jam_buka: 'tiket',
  aktivitas: 'aktivitas',
  waktu_terbaik: 'waktu',
  kuliner: 'kuliner',
  penginapan: 'penginapan',
  edukasi_mangrove: 'mangrove',
  terima_kasih_pamit: 'terima kasih',
  fallback: 'fallback',
}

const CHART_COLORS = ['#0b4f56', '#147d7a', '#d5a13a']

function AccuracyChart({ configs }) {
  const titleId = useId()
  const descId = useId()
  const width = 680
  const height = 300
  const padding = { left: 54, right: 24, top: 42, bottom: 76 }
  const innerWidth = width - padding.left - padding.right
  const innerHeight = height - padding.top - padding.bottom
  const groupWidth = innerWidth / configs.length
  const barWidth = Math.min(92, groupWidth * 0.5)
  const maxValue = 100

  return (
    <figure>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-labelledby={`${titleId} ${descId}`}
      >
        <title id={titleId}>Perbandingan akurasi tiga konfigurasi pipeline</title>
        <desc id={descId}>
          {configs
            .map((config) => `${config.label}: ${formatPercent(config.accuracy)}`)
            .join('; ')}
        </desc>

        {[0, 25, 50, 75, 100].map((value) => {
          const y = padding.top + innerHeight - (value / maxValue) * innerHeight
          return (
            <g key={value}>
              <line
                x1={padding.left}
                x2={width - padding.right}
                y1={y}
                y2={y}
                stroke="#d9c9ae"
                strokeWidth="1"
                strokeDasharray={value === 0 ? undefined : '3 5'}
              />
              <text
                x={padding.left - 10}
                y={y + 3.5}
                textAnchor="end"
                fontSize="10"
                fill="#52696b"
                fontFamily="ui-monospace, monospace"
              >
                {value}%
              </text>
            </g>
          )
        })}

        {configs.map((config, index) => {
          const barHeight = (config.accuracy / maxValue) * innerHeight
          const x = padding.left + index * groupWidth + (groupWidth - barWidth) / 2
          const y = padding.top + innerHeight - barHeight
          return (
            <g key={config.key}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                fill={CHART_COLORS[index % CHART_COLORS.length]}
              />
              <text
                x={x + barWidth / 2}
                y={y - 9}
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill="#102a2e"
              >
                {formatPercent(config.accuracy)}
              </text>
              <text
                x={x + barWidth / 2}
                y={height - 42}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#073b42"
              >
                ({String.fromCharCode(97 + index)}) {config.short}
              </text>
              <text
                x={x + barWidth / 2}
                y={height - 25}
                textAnchor="middle"
                fontSize="9"
                fill="#52696b"
                fontFamily="ui-monospace, monospace"
              >
                {config.correct}/{config.total}
              </text>
            </g>
          )
        })}

        <line
          x1={padding.left}
          x2={width - padding.right}
          y1={padding.top + innerHeight}
          y2={padding.top + innerHeight}
          stroke="#073b42"
          strokeWidth="1.4"
        />
      </svg>
      <figcaption className="mt-2 text-[11px] leading-5 text-muted">
        Akurasi dihitung pada {formatInt(configs[0]?.total)} kalimat uji
        berlabel. Bagan digambar dari data evaluasi, bukan angka yang ditulis di
        komponen.
      </figcaption>
    </figure>
  )
}

function ConfigCard({ config, previous }) {
  const delta = previous ? config.accuracy - previous.accuracy : null
  return (
    <article className="flex flex-col border-t-2 border-deep bg-cream p-4">
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
          {config.short}
        </span>
        <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-muted">
          {config.correct}/{config.total}
        </span>
      </div>
      <p className="mt-2 font-display text-3xl font-semibold text-deep">
        {formatPercent(config.accuracy)}
      </p>
      <p className="mt-1 text-xs font-semibold leading-5 text-deep/80">
        {config.label}
      </p>
      <p className="mt-1 text-[10px] leading-4 text-muted">{config.description}</p>
      {delta !== null ? (
        <p className="mt-3 border-t border-line/70 pt-2 font-mono text-[10px] uppercase tracking-[0.06em] text-shallow">
          {delta >= 0 ? '+' : '−'}
          {formatDecimal(Math.abs(delta), 2)} poin dari tahap sebelumnya
        </p>
      ) : (
        <p className="mt-3 border-t border-line/70 pt-2 font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
          baseline keyword
        </p>
      )}
    </article>
  )
}

function ConfusionMatrix({ evaluation }) {
  const [active, setActive] = useState('keyword_fuzzy_tfidf')
  const data = evaluation.confusion[active]
  const maxValue = useMemo(
    () => Math.max(1, ...data.matrix.flat()),
    [data.matrix],
  )

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="font-display text-xl font-semibold text-deep">
            Confusion matrix
          </h3>
          <p className="mt-1 text-xs leading-5 text-muted">
            Baris adalah label sebenarnya, kolom adalah prediksi. Warna makin
            pekat bila jumlah kalimat makin besar.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Pilih konfigurasi confusion matrix">
          {evaluation.configs.map((config) => (
            <button
              key={config.key}
              type="button"
              onClick={() => setActive(config.key)}
              aria-pressed={active === config.key}
              className={cn(
                'chip',
                active === config.key
                  ? 'border-deep bg-deep text-cream'
                  : 'border-line bg-cream text-deep hover:border-deep',
              )}
            >
              {config.short}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 overflow-x-auto border border-line bg-cream">
        <table className="min-w-[760px] border-collapse text-[10px]">
          <caption className="sr-only">
            Confusion matrix {evaluation.configs.find((item) => item.key === active)?.label}
          </caption>
          <thead>
            <tr>
              <th className="sticky left-0 z-10 bg-sand px-2 py-2 text-left font-mono font-semibold text-deep">
                aktual \ prediksi
              </th>
              {data.labels.map((label) => (
                <th
                  key={label}
                  scope="col"
                  className="bg-sand px-1.5 py-2 text-center font-mono font-semibold text-deep"
                >
                  {SHORT_INTENTS[label] || label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.labels.map((rowLabel, rowIndex) => (
              <tr key={rowLabel}>
                <th
                  scope="row"
                  className="sticky left-0 z-10 whitespace-nowrap border-r border-line bg-sand px-2 py-1.5 text-left font-mono font-semibold text-deep"
                >
                  {SHORT_INTENTS[rowLabel] || rowLabel}
                </th>
                {data.labels.map((colLabel, colIndex) => {
                  const value = data.matrix[rowIndex][colIndex]
                  const intensity = value / maxValue
                  const dark = intensity > 0.52
                  return (
                    <td
                      key={colLabel}
                      className="border border-cream/60 p-0 text-center"
                      style={{
                        backgroundColor:
                          value === 0
                            ? '#fffaf1'
                            : `rgba(11, 79, 86, ${0.14 + intensity * 0.78})`,
                        color: dark ? '#fffaf1' : '#102a2e',
                      }}
                      title={`${rowLabel} → ${colLabel}: ${value} kalimat`}
                    >
                      <span className="flex min-h-[28px] items-center justify-center px-1 font-mono">
                        {value}
                      </span>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] text-muted">
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-20 bg-gradient-to-r from-cream via-shallow to-deep" aria-hidden="true" />
          0 sampai {maxValue} kalimat
        </span>
        <a
          href="/evaluasi/confusion_matrix_full.png"
          target="_blank"
          rel="noreferrer"
          className="link-underline inline-flex items-center gap-1 text-[10px]"
        >
          Buka PNG pipeline penuh
          <Icon name="external" size={12} />
        </a>
      </div>
    </div>
  )
}

export function EvaluationSection({ evaluation }) {
  const [activePerIntent, setActivePerIntent] = useState('keyword_fuzzy_tfidf')
  const [bodyRef, bodyInView] = useInView()
  const perIntent = evaluation.per_intent_by_config[activePerIntent]
  const fullConfig = evaluation.configs.find(
    (config) => config.key === 'keyword_fuzzy_tfidf',
  )

  return (
    <section id="evaluasi" className="section-pad border-t border-line bg-cream">
      <div className="container-page">
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <div>
            <p className="eyebrow">Evaluasi</p>
            <h2 className="mt-2 font-display text-3xl font-semibold leading-tight text-deep sm:text-4xl">
              Angka yang bisa ditelusuri, bukan klaim.
            </h2>
          </div>
          <p className="max-w-2xl text-sm leading-6 text-muted lg:justify-self-end">
            Tiga konfigurasi diuji pada {formatInt(evaluation.total_test)} kalimat
            berlabel. Hasil di bawah dibaca dari artefak{' '}
            <code className="rounded bg-sand px-1 py-0.5 font-mono text-[11px]">
              hasil_evaluasi/
            </code>{' '}
            yang diregenerasi pada {formatDate(evaluation.generated_at)}.
          </p>
        </div>

        <SectionDivider className="my-8" />

        <div
          ref={bodyRef}
          aria-busy={!bodyInView}
          style={bodyInView ? undefined : { minHeight: 1500 }}
        >
          {bodyInView ? (
            <>
        <div className="grid gap-3 sm:grid-cols-3">
          {evaluation.configs.map((config, index) => (
            <ConfigCard
              key={config.key}
              config={config}
              previous={index > 0 ? evaluation.configs[index - 1] : null}
            />
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="border border-line bg-sand/50 p-4 sm:p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-xl font-semibold text-deep">
                Akurasi per konfigurasi
              </h3>
              <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                0–100%
              </span>
            </div>
            <AccuracyChart configs={evaluation.configs} />
          </div>

          <aside className="border-l-2 border-gold bg-sand px-4 py-4 sm:px-5">
            <p className="eyebrow">Cara membaca</p>
            <p className="mt-2 text-sm leading-6 text-muted">
              Konfigurasi (a) hanya keyword. (b) menambah fuzzy. (c) menambah
              TF-IDF. Selisih positif menunjukkan kontribusi tahap yang baru
              ditambahkan pada data uji ini.
            </p>
            <dl className="mt-4 space-y-2.5 border-t border-line pt-3 text-xs">
              {evaluation.configs.map((config) => (
                <div key={config.key} className="flex items-center justify-between gap-3">
                  <dt className="text-muted">{config.short}</dt>
                  <dd className="font-mono font-semibold text-deep">
                    {formatInt(evaluation.error_counts[config.key])} salah
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 border-t border-line pt-3 text-[11px] leading-5 text-muted">
              Pipeline penuh menyisakan{' '}
              <strong className="text-deep">
                {formatInt(evaluation.error_counts.keyword_fuzzy_tfidf)} kesalahan
              </strong>{' '}
              dari {formatInt(fullConfig.total)} kalimat uji.
            </p>
          </aside>
        </div>

        <div className="mt-8 border border-line bg-cream">
          <div className="flex flex-col gap-3 border-b border-line px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div>
              <h3 className="font-display text-xl font-semibold text-deep">
                Precision, recall, dan F1 per intent
              </h3>
              <p className="mt-1 text-xs text-muted">
                Pilih konfigurasi untuk membandingkan performa tiap intent.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Pilih konfigurasi tabel per intent">
              {evaluation.configs.map((config) => (
                <button
                  key={config.key}
                  type="button"
                  onClick={() => setActivePerIntent(config.key)}
                  aria-pressed={activePerIntent === config.key}
                  className={cn(
                    'chip',
                    activePerIntent === config.key
                      ? 'border-deep bg-deep text-cream'
                      : 'border-line bg-sand text-deep hover:border-deep',
                  )}
                >
                  {config.short}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-[520px] overflow-auto">
            <table className="table-editorial">
              <caption className="sr-only">
                Metrik per intent untuk konfigurasi{' '}
                {evaluation.configs.find((item) => item.key === activePerIntent)?.label}
              </caption>
              <thead>
                <tr>
                  <th scope="col">Intent</th>
                  <th scope="col" className="text-right">Precision</th>
                  <th scope="col" className="text-right">Recall</th>
                  <th scope="col" className="text-right">F1</th>
                  <th scope="col" className="text-right">Support</th>
                </tr>
              </thead>
              <tbody>
                {perIntent.map((row) => (
                  <tr key={row.intent}>
                    <th scope="row" className="font-mono text-[11px] font-semibold text-deep">
                      {row.intent}
                    </th>
                    <td className="text-right font-mono text-xs">{formatDecimal(row.precision, 3)}</td>
                    <td className="text-right font-mono text-xs">{formatDecimal(row.recall, 3)}</td>
                    <td className="text-right font-mono text-xs font-semibold text-deep">
                      {formatDecimal(row.f1, 3)}
                    </td>
                    <td className="text-right font-mono text-xs text-muted">{row.support}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-8">
          <ConfusionMatrix evaluation={evaluation} />
        </div>

        <div className="mt-8 border border-line bg-cream">
          <div className="flex flex-col gap-2 border-b border-line px-4 py-4 sm:flex-row sm:items-end sm:justify-between sm:px-5">
            <div>
              <h3 className="font-display text-xl font-semibold text-deep">
                Kesalahan yang tersisa
              </h3>
              <p className="mt-1 text-xs leading-5 text-muted">
                Daftar kesalahan pipeline penuh beserta penyebab yang bisa
                diperiksa. Kolom penyebab berasal dari analisis artefak evaluasi.
              </p>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[9px] uppercase tracking-[0.08em] text-muted">
              {evaluation.configs.map((config) => (
                <span key={config.key}>
                  {config.short}: {evaluation.error_counts[config.key]} salah
                </span>
              ))}
            </div>
          </div>

          <ol className="divide-y divide-line/80">
            {evaluation.errors.map((error, index) => (
              <li key={`${error.sentence}-${index}`} className="grid gap-3 px-4 py-4 sm:px-5 lg:grid-cols-[1fr_300px]">
                <div>
                  <p className="text-sm font-semibold leading-6 text-ink">
                    “{error.sentence}”
                  </p>
                  <p className="mt-1.5 text-xs leading-5 text-muted">
                    <span className="font-semibold text-deep">Penyebab:</span>{' '}
                    {error.cause}
                  </p>
                </div>
                <div className="flex flex-wrap content-start items-center gap-1.5 lg:justify-end">
                  <span className="rounded-full border border-line bg-sand px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.06em] text-muted">
                    label
                  </span>
                  <span className="font-mono text-[10px] font-semibold text-deep">
                    {error.expected_label}
                  </span>
                  <Icon name="arrow-right" size={12} className="text-muted" />
                  <span className="rounded-full border border-maroon/25 bg-maroon/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.06em] text-maroon">
                    {error.predicted_label}
                  </span>
                  <span
                    className={cn(
                      'rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.06em]',
                      methodClass(error.method),
                    )}
                  >
                    {methodLabel(error.method)}
                  </span>
                  <span className="font-mono text-[10px] text-muted">
                    skor {formatScore(error.score)}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-4 text-[11px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <PucukRebung className="h-2.5 w-12" />
            Sumber angka
          </span>
          <a className="link-underline" href="/evaluasi/metrics.txt" target="_blank" rel="noreferrer">
            metrics.txt
          </a>
          <a className="link-underline" href="/evaluasi/perbandingan_konfigurasi.csv" target="_blank" rel="noreferrer">
            perbandingan_konfigurasi.csv
          </a>
          <a className="link-underline" href="/evaluasi/kesalahan_analisis.csv" target="_blank" rel="noreferrer">
            kesalahan_analisis.csv
          </a>
        </div>
            </>
          ) : null}
        </div>
      </div>
    </section>
  )
}
