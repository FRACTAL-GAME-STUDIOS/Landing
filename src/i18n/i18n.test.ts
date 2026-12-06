import { describe, expect, it } from 'vitest'
import { DEFAULT_LOCALE, detectLocale, interpolate, isLocale, LOCALES, translate } from './index'
import { MESSAGES } from './messages'

describe('isLocale', () => {
  it('accepts supported locales only', () => {
    expect(isLocale('es')).toBe(true)
    expect(isLocale('en')).toBe(true)
    expect(isLocale('fr')).toBe(false)
    expect(isLocale(null)).toBe(false)
  })
})

describe('detectLocale', () => {
  it('uses a valid stored choice', () => {
    expect(detectLocale('es')).toBe('es')
    expect(detectLocale('en')).toBe('en')
  })

  it('defaults to English when nothing valid is stored', () => {
    expect(DEFAULT_LOCALE).toBe('en')
    expect(detectLocale(null)).toBe('en')
    expect(detectLocale('xx')).toBe('en')
  })
})

describe('interpolate', () => {
  it('replaces named placeholders', () => {
    expect(interpolate('Hola {name}, tienes {n}', { name: 'Ana', n: 3 })).toBe('Hola Ana, tienes 3')
  })

  it('keeps unknown placeholders visible instead of dropping them', () => {
    expect(interpolate('Hola {name}', {})).toBe('Hola {name}')
  })
})

describe('translate', () => {
  it('returns the message for the locale', () => {
    expect(translate('es', 'store.buy')).toBe('Comprar')
    expect(translate('en', 'store.buy')).toBe('Buy')
  })

  it('interpolates params', () => {
    expect(translate('en', 'store.redirecting', { provider: 'FiveM' })).toContain('FiveM')
  })
})

describe('message catalogues', () => {
  it('define exactly the same keys in every locale', () => {
    const reference = Object.keys(MESSAGES.es).sort()
    for (const locale of LOCALES) {
      expect(Object.keys(MESSAGES[locale]).sort()).toEqual(reference)
    }
  })

  it('use the same placeholders in every locale', () => {
    const placeholders = (text: string): string[] => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1] ?? '').sort()
    for (const key of Object.keys(MESSAGES.es) as (keyof typeof MESSAGES.es)[]) {
      expect(placeholders(MESSAGES.en[key]), key).toEqual(placeholders(MESSAGES.es[key]))
    }
  })

  it('never leave a message empty', () => {
    for (const locale of LOCALES) {
      for (const [key, text] of Object.entries(MESSAGES[locale])) expect(text, `${locale}.${key}`).not.toBe('')
    }
  })
})
