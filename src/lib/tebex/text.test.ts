import { describe, expect, it } from 'vitest'
import { formatPrice, htmlToText, safeImageUrl } from './text'

describe('htmlToText', () => {
  it('removes markup and collapses whitespace', () => {
    expect(htmlToText('<p>Hello <b>world</b></p>\n<p>another   line</p>')).toBe('Hello world another line')
  })

  it('keeps words from adjacent blocks apart', () => {
    expect(htmlToText('<p>Youtube Preview</p><p>We present you</p><ul><li>One</li><li>Two</li></ul>a<br>b')).toBe(
      'Youtube Preview We present you One Two a b',
    )
  })

  it('never keeps script content as executable markup', () => {
    const text = htmlToText('<img src=x onerror="alert(1)"><p>ok</p>')
    expect(text).toBe('ok')
  })
})

describe('safeImageUrl', () => {
  it('accepts https urls', () => {
    expect(safeImageUrl('https://cdn.example.com/a.png')).toBe('https://cdn.example.com/a.png')
  })

  it.each(['http://example.com/a.png', 'javascript:alert(1)', 'data:image/png;base64,AAAA', 'not-a-url'])(
    'rejects %s',
    (url) => {
      expect(safeImageUrl(url)).toBeNull()
    },
  )

  it('returns null for missing images', () => {
    expect(safeImageUrl(null)).toBeNull()
  })
})

describe('formatPrice', () => {
  it('formats a known currency', () => {
    expect(formatPrice(4.99, 'EUR')).toContain('4,99')
  })

  it('falls back when the currency code is invalid', () => {
    expect(formatPrice(4.99, 'NOPE-CURRENCY')).toBe('4.99 NOPE-CURRENCY')
  })
})
