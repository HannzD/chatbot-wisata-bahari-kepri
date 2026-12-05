import { Icon } from './Icons.jsx'
import { LogoMark, PucukRebung } from './Motifs.jsx'

const FOOTER_LINKS = [
  { href: '#chat', label: 'Chat' },
  { href: '#destinasi', label: 'Destinasi' },
  { href: '#cara-kerja', label: 'Cara kerja' },
  { href: '#evaluasi', label: 'Evaluasi' },
  { href: '#tentang', label: 'Tentang' },
]

export function Footer() {
  return (
    <footer className="border-t border-gold/40 bg-ink text-sand">
      <div className="container-page py-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-md">
            <div className="flex items-center gap-3">
              <LogoMark className="h-9 w-9" />
              <div>
                <p className="font-display text-base font-semibold text-cream">
                  Wisata Bahari Kepri
                </p>
                <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-sand/55">
                  Chatbot informasi · Kelompok 8
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-5 text-sand/65">
              Proyek Kecerdasan Buatan Teknik Informatika FTTK UMRAH. Jawaban
              berasal dari pipeline Python yang sama dengan versi Streamlit.
            </p>
          </div>

          <nav className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Navigasi footer">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="min-h-[32px] text-xs font-semibold text-sand/80 transition-colors hover:text-gold"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="text-xs leading-5 text-sand/65 lg:text-right">
            <p className="flex items-center gap-1.5 lg:justify-end">
              <Icon name="code" size={13} />
              React + Tailwind + Python serverless
            </p>
            <p className="mt-1">Vercel Hobby · tanpa API key</p>
            <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.1em] text-sand/70">
              © {new Date().getFullYear()} Kelompok 8
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-sand/15 pt-4">
          <PucukRebung className="h-2.5 w-24" />
          <p className="text-[9px] uppercase tracking-[0.1em] text-sand/70">
            Data destinasi perlu diverifikasi ke sumber resmi
          </p>
        </div>
      </div>
    </footer>
  )
}
