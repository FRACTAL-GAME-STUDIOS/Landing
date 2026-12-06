/** Turns Tebex HTML into plain text so third-party markup is never injected into the page. */
const BLOCK_SELECTOR = 'p, div, li, br, tr, h1, h2, h3, h4, h5, h6'

export function htmlToText(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  // textContent glues blocks together ("Preview" + "We" => "PreviewWe"): add a space after each one.
  doc.body.querySelectorAll(BLOCK_SELECTOR).forEach((element) => element.after(' '))
  return (doc.body.textContent ?? '').replace(/\s+/g, ' ').trim()
}

/** Only allows images served over HTTPS. */
export function safeImageUrl(url: string | null): string | null {
  if (!url) return null
  try {
    return new URL(url).protocol === 'https:' ? url : null
  } catch {
    return null
  }
}

export function formatPrice(amount: number, currency: string, locale = 'es-ES'): string {
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount)
  } catch {
    return `${amount.toFixed(2)} ${currency}`
  }
}
