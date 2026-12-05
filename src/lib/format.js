export const numberFormatter = new Intl.NumberFormat('id-ID')

export function formatInt(value) {
  return numberFormatter.format(Number(value) || 0)
}

export function formatDecimal(value, digits = 2) {
  const numeric = Number(value)
  if (!Number.isFinite(numeric)) return '—'
  return numeric.toLocaleString('id-ID', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}

export function formatPercent(value, digits = 2) {
  return `${formatDecimal(value, digits)}%`
}

export function formatScore(value) {
  const numeric = Number(value)
  if (!Number.isFinite(numeric) || numeric === 0) return '0,000'
  return numeric.toFixed(3).replace('.', ',')
}

export function formatDate(isoString) {
  if (!isoString) return '—'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function cn(...values) {
  return values.filter(Boolean).join(' ')
}

export function methodLabel(method) {
  const labels = {
    keyword: 'Keyword',
    fuzzy: 'Fuzzy',
    tfidf: 'TF-IDF',
    context: 'Konteks',
    fallback: 'Fallback',
  }
  return labels[method] || method || 'Fallback'
}

export function methodClass(method) {
  const classes = {
    keyword: 'border-deep/25 bg-deep/10 text-deep',
    fuzzy: 'border-gold/60 bg-gold/20 text-gold-dark',
    tfidf: 'border-maroon/25 bg-maroon/10 text-maroon',
    context: 'border-shallow/30 bg-shallow/10 text-deep-2',
    fallback: 'border-line bg-sand text-muted',
  }
  return classes[method] || classes.fallback
}

export function intentTone(intent) {
  if (intent === 'fallback') return 'text-muted'
  return 'text-deep'
}
