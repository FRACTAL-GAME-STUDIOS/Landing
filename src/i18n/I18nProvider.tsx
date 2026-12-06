import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { formatPrice as formatPriceFor } from '../lib/tebex/text'
import { detectLocale, LOCALE_INFO, translate, type Locale, type LocaleInfo, type MessageKey, type Params } from './index'
import { renderNotice, type Notice } from './notice'

const STORAGE_KEY = 'fractal.locale'

export interface I18n {
  readonly locale: Locale
  readonly info: LocaleInfo
  readonly setLocale: (locale: Locale) => void
  readonly t: (key: MessageKey, params?: Params) => string
  readonly notice: (notice: Notice) => string
  readonly formatPrice: (amount: number, currency: string) => string
}

const I18nContext = createContext<I18n | null>(null)

function readStoredLocale(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

function storeLocale(locale: Locale): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, locale)
  } catch {
    // Without storage the choice only lasts while the page stays open.
  }
}

function initialLocale(): Locale {
  return detectLocale(readStoredLocale())
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale)

  useEffect(() => {
    document.documentElement.lang = LOCALE_INFO[locale].intl
  }, [locale])

  const setLocale = useCallback((next: Locale) => {
    storeLocale(next)
    setLocaleState(next)
  }, [])

  const value = useMemo<I18n>(() => {
    const info = LOCALE_INFO[locale]
    return {
      locale,
      info,
      setLocale,
      t: (key, params) => translate(locale, key, params),
      notice: (notice) => renderNotice(locale, notice),
      formatPrice: (amount, currency) => formatPriceFor(amount, currency, info.intl),
    }
  }, [locale, setLocale])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18n {
  const context = useContext(I18nContext)
  if (!context) throw new Error('useI18n must be used inside <I18nProvider>')
  return context
}
