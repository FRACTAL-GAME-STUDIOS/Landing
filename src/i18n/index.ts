import { MESSAGES, type MessageKey } from './messages'

export type { MessageKey }

export const LOCALES = ['es', 'en'] as const
export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'en'

export interface LocaleInfo {
  /** Language name in its own language (for the selector). */
  readonly name: string
  /** BCP 47 tag for Intl and the lang attribute. */
  readonly intl: string
  /** Code Tebex.js expects. */
  readonly tebex: string
}

export const LOCALE_INFO: Record<Locale, LocaleInfo> = {
  es: { name: 'Español', intl: 'es-ES', tebex: 'es_ES' },
  en: { name: 'English', intl: 'en-US', tebex: 'en_US' },
}

export type Params = Readonly<Record<string, string | number>>

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value)
}

/** The stored choice if valid; otherwise the default language (English), ignoring the browser language. */
export function detectLocale(stored: string | null): Locale {
  return isLocale(stored) ? stored : DEFAULT_LOCALE
}

/** Replaces `{name}`; a placeholder without a value stays visible so a missing param is easy to spot. */
export function interpolate(template: string, params: Params = {}): string {
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) => {
    const value = params[name]
    return value === undefined ? placeholder : String(value)
  })
}

export function translate(locale: Locale, key: MessageKey, params?: Params): string {
  return interpolate(MESSAGES[locale][key], params)
}
