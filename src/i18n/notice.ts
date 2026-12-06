import { TebexApiError } from '../lib/tebex/api'
import { translate, type Locale, type MessageKey, type Params } from './index'

/**
 * A user-facing message that is not translated yet: this way switching language while a notice is on
 * screen updates it, and literal Tebex server texts are shown as they are.
 */
export type Notice =
  | { readonly kind: 'key'; readonly key: MessageKey; readonly params?: Params }
  | { readonly kind: 'raw'; readonly text: string }

export function keyNotice(key: MessageKey, params?: Params): Notice {
  return params ? { kind: 'key', key, params } : { kind: 'key', key }
}

export function noticeFromError(error: unknown): Notice {
  if (error instanceof TebexApiError) {
    if (error.isServerMessage) return { kind: 'raw', text: error.message }
    switch (error.code) {
      case 'network':
        return keyNotice('error.network')
      case 'http':
        return keyNotice('error.http', { status: error.status ?? 0 })
      case 'login-url':
        return keyNotice('error.loginUrl')
      case 'checkout-script':
        return keyNotice('error.checkoutScript')
      case undefined:
        break
    }
  }
  return keyNotice('error.unknown')
}

export function renderNotice(locale: Locale, notice: Notice): string {
  return notice.kind === 'raw' ? notice.text : translate(locale, notice.key, notice.params)
}
