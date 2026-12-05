import { useMemo, useState } from 'react'

import { useInView } from '../lib/useInView.js'
import { cn, formatInt } from '../lib/format.js'
import { CardMotif, PucukRebung, SectionDivider } from './Motifs.jsx'
import { Icon } from './Icons.jsx'

function DestinationCard({ destination, index, featured, onAsk }) {
  return (
    <article
      className={cn(
        'group flex flex-col overflow-hidden border border-line bg-cream transition duration-300 hover:-translate-y-0.5 hover:border-deep hover:shadow-lift',
        featured && 'sm:col-span-2 lg:grid lg:grid-cols-[1.08fr_0.92fr]',
      )}
    >
      <div
        className={cn(
          'relative overflow-hidden bg-deep',
          featured ? 'h-48 lg:h-full lg:min-h-[280px]' : 'h-40',
        )}
      >
        {destination.foto ? (
          <img
            src={destination.foto}
            alt={`Foto ${destination.nama}`}
            loading="lazy"
            decoding="async"
            width="640"
            height="360"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <CardMotif variant={index} className="h-full w-full" />
        )}
        <div className="absolute left-0 top-0 flex items-center gap-2 bg-cream/95 px-3 py-1.5">
          <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-deep">
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="h-3 w-px bg-line" aria-hidden="true" />
          <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
            {destination.wilayah_utama}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-gold/50 bg-gold/15 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-gold-dark">
            <Icon name="compass" size={11} />
            {destination.jenis}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] text-muted">
            <Icon name="pin" size={12} />
            {destination.wilayah}
          </span>
        </div>

        <h3 className="mt-2.5 font-display text-[1.45rem] font-semibold leading-tight text-deep">
          {destination.nama}
        </h3>

        <p className={cn('mt-2 text-sm leading-6 text-muted', featured ? 'line-clamp-4' : 'line-clamp-3')}>
          {destination.deskripsi}
        </p>

        <div className="mt-3 border-t border-line/70 pt-2.5">
          <p className="line-clamp-2 text-[10px] leading-4 text-muted" title={destination.sumber}>
            <span className="font-semibold text-deep">Sumber:</span>{' '}
            {destination.sumber}
          </p>
        </div>

        <div className="mt-auto pt-4">
          <button
            type="button"
            onClick={() => onAsk(destination)}
            className="group/button inline-flex min-h-[40px] items-center gap-2 border-b border-deep/30 pb-1 text-xs font-semibold text-deep transition-colors hover:border-maroon hover:text-maroon"
          >
            Tanya chatbot soal ini
            <Icon
              name="arrow-right"
              size={15}
              className="transition-transform duration-200 group-hover/button:translate-x-0.5"
            />
          </button>
        </div>
      </div>
    </article>
  )
}

export function DestinationSection({ destinations, onAsk }) {
  const [activeRegion, setActiveRegion] = useState('Semua')
  const [gridRef, gridInView] = useInView()

  const regions = useMemo(
    () => ['Semua', ...Array.from(new Set(destinations.map((item) => item.wilayah_utama)))],
    [destinations],
  )

  const counts = useMemo(() => {
    const map = { Semua: destinations.length }
    for (const destination of destinations) {
      map[destination.wilayah_utama] = (map[destination.wilayah_utama] || 0) + 1
    }
    return map
  }, [destinations])

  const filtered = useMemo(
    () =>
      activeRegion === 'Semua'
        ? destinations
        : destinations.filter((item) => item.wilayah_utama === activeRegion),
    [activeRegion, destinations],
  )

  return (
    <section id="destinasi" className="section-pad border-t border-line bg-sand/70">
      <div className="container-page">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow">Destinasi yang dikenali</p>
            <h2 className="mt-2 font-display text-3xl font-semibold leading-tight text-deep sm:text-4xl">
              {formatInt(destinations.length)} destinasi, satu basis data yang sama.
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              Kartu di bawah dibaca langsung dari{' '}
              <code className="rounded bg-cream px-1 py-0.5 font-mono text-[11px]">
                data/destinations.json
              </code>
              . Filter wilayah membantu mempersempit pilihan sebelum bertanya.
            </p>
          </div>
          <div className="hidden shrink-0 text-right lg:block">
            <p className="font-display text-4xl font-semibold text-deep">
              {destinations.length}
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              destinasi · {regions.length - 1} wilayah
            </p>
          </div>
        </div>

        <SectionDivider className="my-7" />

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter destinasi berdasarkan wilayah">
          {regions.map((region) => {
            const active = activeRegion === region
            return (
              <button
                key={region}
                type="button"
                onClick={() => setActiveRegion(region)}
                aria-pressed={active}
                className={cn(
                  'chip',
                  active
                    ? 'border-deep bg-deep text-cream'
                    : 'border-line bg-cream text-deep hover:border-deep hover:bg-sand',
                )}
              >
                {region}
                <span
                  className={cn(
                    'font-mono text-[9px]',
                    active ? 'text-gold' : 'text-muted',
                  )}
                >
                  {counts[region] || 0}
                </span>
              </button>
            )
          })}
          <span className="ml-auto hidden font-mono text-[10px] uppercase tracking-[0.08em] text-muted sm:block">
            {filtered.length} kartu ditampilkan
          </span>
        </div>

        <div
          ref={gridRef}
          className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          style={gridInView ? undefined : { minHeight: 900 }}
          aria-busy={!gridInView}
        >
          {gridInView
            ? filtered.map((destination, index) => (
                <DestinationCard
                  key={destination.id}
                  destination={destination}
                  index={index}
                  featured={index === 0}
                  onAsk={onAsk}
                />
              ))
            : null}
        </div>

        <div className="mt-6 flex flex-wrap items-start gap-x-5 gap-y-2 border-t border-line pt-4 text-[11px] leading-5 text-muted">
          <span className="inline-flex items-center gap-1.5">
            <PucukRebung className="h-2.5 w-12" />
            Motif pucuk rebung
          </span>
          <p className="max-w-2xl">
            Harga tiket, jam buka, dan tarif transportasi dapat berubah. Sumber
            tercantum pada tiap kartu; verifikasi ke sumber resmi sebelum
            digunakan untuk perjalanan nyata.
          </p>
        </div>
      </div>
    </section>
  )
}
