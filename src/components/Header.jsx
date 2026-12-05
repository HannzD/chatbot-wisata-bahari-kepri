import { useState } from 'react'

import { Icon } from './Icons.jsx'
import { LogoMark } from './Motifs.jsx'

const NAV_LINKS = [
  { href: '#chat', label: 'Chat' },
  { href: '#destinasi', label: 'Destinasi' },
  { href: '#cara-kerja', label: 'Cara kerja' },
  { href: '#evaluasi', label: 'Evaluasi' },
  { href: '#tentang', label: 'Tentang' },
]

export function Header() {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-sand">
      <div className="bg-deep text-cream">
        <div className="container-page flex min-h-8 items-center justify-between gap-4 py-1.5">
          <p className="truncate font-mono text-[10px] uppercase tracking-[0.18em] text-sand/90">
            <span className="hidden sm:inline">Proyek Kecerdasan Buatan · </span>
            Kelompok 8 · FTTK UMRAH
          </p>
          <p className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-gold sm:block">
            Rule-based NLP · 14 intent
          </p>
        </div>
      </div>

      <div className="container-page flex h-[68px] items-center justify-between gap-4">
        <a href="#atas" className="flex items-center gap-3">
          <LogoMark className="h-10 w-10" />
          <span className="leading-tight">
            <span className="block font-display text-[1.05rem] font-semibold text-deep">
              Wisata Bahari Kepri
            </span>
            <span className="block font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
              Chatbot informasi
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigasi utama">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-[2px] px-3 py-2 text-sm font-semibold text-deep transition-colors hover:bg-cream hover:text-maroon"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a href="#chat" className="btn btn-primary hidden sm:inline-flex">
            Mulai bertanya
            <Icon name="arrow-right" size={16} />
          </a>
          <button
            type="button"
            className="btn-icon lg:hidden"
            aria-label={open ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={open}
            aria-controls="menu-mobile"
            onClick={() => setOpen((value) => !value)}
          >
            <Icon name={open ? 'close' : 'menu'} size={20} />
          </button>
        </div>
      </div>

      {open ? (
        <div id="menu-mobile" className="border-t border-line bg-cream lg:hidden">
          <nav className="container-page flex flex-col py-3" aria-label="Navigasi mobile">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex min-h-[44px] items-center justify-between border-b border-line/70 py-2.5 text-sm font-semibold text-deep last:border-0"
              >
                {link.label}
                <Icon name="arrow-right" size={16} />
              </a>
            ))}
            <a
              href="#chat"
              onClick={() => setOpen(false)}
              className="btn btn-primary mt-3"
            >
              Mulai bertanya
              <Icon name="arrow-right" size={16} />
            </a>
          </nav>
        </div>
      ) : null}
    </header>
  )
}
