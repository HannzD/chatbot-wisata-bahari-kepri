import { useInView } from '../lib/useInView.js'
import { Icon } from './Icons.jsx'
import { LogoMark, PucukRebung, SectionDivider } from './Motifs.jsx'

const TEAM = [
  'Haikal Fizzi Aldavin',
  'Muhammad Raihansyah',
  'Muhammad Farhan',
  'Muhammad Ilham',
  'Nurul Hidayah',
  'Fathar Sabil Abdullah',
]

const TECH = ['React', 'Tailwind CSS', 'Vite', 'Python serverless', 'Sastrawi', 'rapidfuzz', 'scikit-learn']

export function AboutSection({ meta }) {
  const [bodyRef, bodyInView] = useInView()
  return (
    <section id="tentang" className="section-pad bg-deep text-sand">
      <div className="container-page">
        <div
          ref={bodyRef}
          aria-busy={!bodyInView}
          style={bodyInView ? undefined : { minHeight: 760 }}
        >
          {bodyInView ? (
            <>
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
              Tentang proyek
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-cream sm:text-4xl">
              Chatbot Informasi Wisata Bahari Kepulauan Riau
            </h2>
            <p className="mt-2 font-display text-lg italic text-sand/85">
              Berbasis Rule-Based NLP dan Intent Recognition
            </p>

            <p className="mt-4 max-w-xl text-sm leading-7 text-sand/85">
              Proyek akhir mata kuliah Kecerdasan Buatan, Kelompok 8, Teknik
              Informatika FTTK UMRAH. Sistem mengenali {meta?.intents_count} intent
              dan {meta?.destinations_count} destinasi dengan pipeline
              preprocessing, keyword matching, fuzzy matching, TF-IDF, lalu
              fallback.
            </p>

            <div className="mt-5 flex flex-wrap gap-1.5">
              {TECH.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-sand/25 bg-sand/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-sand"
                >
                  {item}
                </span>
              ))}
            </div>

            <div className="mt-7">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-gold">
                Tim
              </p>
              <ol className="mt-2 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
                {TEAM.map((name, index) => (
                  <li key={name} className="flex items-baseline gap-2 text-sm text-sand/90">
                    <span className="font-mono text-[10px] text-gold/90">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {name}
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-5 border-t border-sand/20 pt-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-gold">
                Dosen pengampu
              </p>
              <p className="mt-1 text-sm leading-6 text-sand/90">
                Nola Ritha, S.T., M.Cs. · Nurul Hayaty, S.T., M.Cs.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="border border-dashed border-gold/50 bg-sand/5 p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/50 text-gold">
                  <Icon name="play" size={18} />
                </span>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-gold">
                    Slot video demo
                  </p>
                  <h3 className="mt-1 font-display text-xl font-semibold text-cream">
                    Demo 3–5 menit
                  </h3>
                  <p className="mt-1.5 text-xs leading-5 text-sand/75">
                    Tautan video akan diisi setelah perekaman. Belum ada video
                    yang ditanam di halaman ini agar tidak menampilkan pratinjau
                    palsu.
                  </p>
                  <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.1em] text-sand/75">
                    status: menunggu tautan
                  </p>
                </div>
              </div>
            </div>

            <div className="border-l-2 border-gold bg-sand/10 p-4">
              <div className="flex items-start gap-2.5">
                <Icon name="shield" size={18} className="mt-0.5 shrink-0 text-gold" />
                <div>
                  <h3 className="font-display text-base font-semibold text-cream">
                    Disclaimer data
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-sand/80">
                    Harga tiket, jam buka, tarif transportasi, dan ketersediaan
                    fasilitas dapat berubah sewaktu-waktu. Data disusun dari
                    sumber terbuka dan perlu diverifikasi ke dinas pariwisata
                    atau pengelola destinasi. Chatbot tidak melayani pemesanan
                    tiket maupun penginapan.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border border-sand/15 px-4 py-3">
              <div className="flex items-center gap-2">
                <LogoMark className="h-8 w-8" />
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-sand/60">
                    Prinsip
                  </p>
                  <p className="text-xs font-semibold text-cream">
                    Tidak menyimpan log percakapan
                  </p>
                </div>
              </div>
              <PucukRebung className="h-3 w-16" color="#d5a13a" />
            </div>
          </div>
        </div>

        <SectionDivider className="my-8 opacity-40" />
        <p className="max-w-3xl text-[11px] leading-5 text-sand/60">
          Antarmuka ini hanya memindahkan presentasi ke React + Tailwind.
          Logika <code className="font-mono text-sand/80">chatbot.py</code> dan{' '}
          <code className="font-mono text-sand/80">preprocessing.py</code>, ambang
          pencocokan, kamus slang, alias destinasi, serta isi{' '}
          <code className="font-mono text-sand/80">data/*.json</code> tetap sama
          dengan versi Python.
        </p>
            </>
          ) : null}
        </div>
      </div>
    </section>
  )
}
