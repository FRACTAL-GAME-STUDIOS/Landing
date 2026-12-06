import { TebexApiError } from './api'

const SCRIPT_URL ='https://js.tebex.io/v/1.js'

interface TebexCheckoutOptions {
  readonly ident: string
  readonly locale?: string
  readonly theme?: 'light' | 'dark' | 'auto' | 'default'
  readonly colors?: readonly { readonly name: 'primary' | 'secondary'; readonly color: string }[]
  readonly closeOnPaymentComplete?: boolean
}

interface TebexJs {
  readonly checkout: {
    init(options: TebexCheckoutOptions): void
    launch(): void
    on(event: 'open' | 'close' | 'payment:complete' | 'payment:error', handler: (payload: unknown) => void): void
  }
}

declare global {
  interface Window {
    Tebex?: TebexJs
  }
}

export interface CheckoutHandlers {
  readonly onComplete?: () => void
  readonly onError?: () => void
}

let scriptPromise: Promise<TebexJs> | null = null

/** Loads Tebex.js once. Call early (when the store opens) so the buy click does not have to wait. */
export function loadTebexJs(): Promise<TebexJs> {
  if (window.Tebex) return Promise.resolve(window.Tebex)
  if (scriptPromise) return scriptPromise

  scriptPromise = new Promise<TebexJs>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT_URL
    script.async = true
    script.onload = () => {
      if (window.Tebex) resolve(window.Tebex)
      else reject(new TebexApiError('Tebex.js loaded but does not expose window.Tebex', undefined, 'checkout-script'))
    }
    script.onerror = () => {
      scriptPromise = null
      script.remove()
      reject(new TebexApiError('Could not load Tebex.js', undefined, 'checkout-script'))
    }
    document.head.appendChild(script)
  })
  return scriptPromise
}

/** Opens the Tebex checkout as a modal over the site, in the given language (e.g. `en_US`). */
export async function openCheckout(basketIdent: string, locale: string, handlers: CheckoutHandlers = {}): Promise<void> {
  const tebex = await loadTebexJs()
  tebex.checkout.init({
    ident: basketIdent,
    locale,
    theme: 'dark',
    colors: [{ name: 'primary', color: '#5fc2ff' }],
  })
  if (handlers.onComplete) tebex.checkout.on('payment:complete', handlers.onComplete)
  if (handlers.onError) tebex.checkout.on('payment:error', handlers.onError)
  tebex.checkout.launch()
}
