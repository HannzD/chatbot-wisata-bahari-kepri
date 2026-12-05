import { useEffect, useState } from 'react'

let cachedRenderer = null
let preloadPromise = null

export function preloadMarkdown() {
  if (cachedRenderer) return Promise.resolve(cachedRenderer)
  if (!preloadPromise) {
    preloadPromise = import('react-markdown').then((module) => {
      cachedRenderer = module.default
      return cachedRenderer
    })
  }
  return preloadPromise
}

/**
 * Merender jawaban bot sebagai Markdown tanpa menyisipkan HTML mentah.
 * Modul react-markdown dimuat terpisah agar tidak membebani muatan awal.
 */
export function MarkdownText({ children, components }) {
  const [Renderer, setRenderer] = useState(() => cachedRenderer)

  useEffect(() => {
    if (Renderer) return
    let active = true
    preloadMarkdown()
      .then((component) => {
        if (active) setRenderer(() => component)
      })
      .catch(() => {
        // Bila chunk gagal dimuat, teks tetap tampil sebagai paragraf biasa.
      })
    return () => {
      active = false
    }
  }, [Renderer])

  if (!Renderer) {
    return <p className="whitespace-pre-wrap break-words">{children}</p>
  }

  return <Renderer components={components}>{children}</Renderer>
}
