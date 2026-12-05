import { useEffect } from 'react'

import { Icon } from '../components/Icons.jsx'
import { ArchipelagoSketch, LogoMark, PucukRebung } from '../components/Motifs.jsx'

export function NotFound() {
  useEffect(() => {
    document.title = 'Halaman tidak ditemukan — Chatbot Wisata Bahari Kepri'
  }, [])

  return (
    <div className="flex min-h-screen flex-col bg-sand">
      <div className="container-page py-6">
        <a href="/" className="inline-flex items-center gap-3" aria-label="Kembali ke halaman utama">
          <LogoMark className="h-10 w-10" />
          <span className="font-display text-lg font-semibold text-deep">
            Wisata Bahari Kepri
          </span>
        </a>
      </div>

      <main className="container-page flex flex-1 items-center py-12">
        <div className="grid w-full items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
          <div>
            <p className="eyebrow">404 · halaman tidak ditemukan</p>
            <h1 className="mt-3 font-display text-5xl font-semibold leading-none text-deep sm:text-7xl">
              Tersesat di antara pulau.
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-7 text-muted">
              Alamat yang kamu buka tidak ada. Tidak perlu mencari koordinat:
              kembali ke halaman utama, lalu mulai bertanya lewat chat.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <a href="/" className="btn btn-primary">
                Kembali ke chatbot
                <Icon name="arrow-right" size={16} />
              </a>
              <a href="/#evaluasi" className="btn btn-secondary">
                Lihat evaluasi
              </a>
            </div>
            <PucukRebung className="mt-8 h-3 w-32" />
          </div>

          <div className="border border-line bg-cream p-4">
            <ArchipelagoSketch className="h-auto w-full" />
            <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
              Ilustrasi skematis, bukan peta.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
