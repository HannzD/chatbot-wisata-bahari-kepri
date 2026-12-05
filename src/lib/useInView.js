import { useEffect, useRef, useState } from 'react'

/**
 * Menunda pemasangan konten berat sampai bagian mendekati viewport.
 *
 * Sengaja memakai posisi scroll, bukan IntersectionObserver: pemotretan
 * halaman penuh dapat memperbesar viewport sementara dan membuat semua
 * bagian dianggap terlihat. Tinggi viewport dibatasi agar perilaku tetap
 * sama pada layar sangat tinggi.
 */
export function useInView({
  margin = 400,
  maxViewport = 1100,
  once = true,
} = {}) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    let frame = 0
    let done = false

    const stop = () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame) cancelAnimationFrame(frame)
    }

    const evaluate = () => {
      frame = 0
      if (done) return

      const rect = node.getBoundingClientRect()
      const viewport = Math.min(window.innerHeight || 0, maxViewport)
      const near = rect.top <= viewport + margin && rect.bottom >= -margin

      if (near) {
        done = true
        setInView(true)
        stop()
      } else if (!once) {
        setInView(false)
      }
    }

    function schedule() {
      if (frame || done) return
      frame = requestAnimationFrame(evaluate)
    }

    evaluate()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)

    return stop
  }, [margin, maxViewport, once])

  return [ref, inView]
}
