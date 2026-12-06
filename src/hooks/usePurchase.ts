import { useCallback, useState } from 'react'
import { tebexConfig } from '../config/tebex'
import { useI18n } from '../i18n/I18nProvider'
import { keyNotice, noticeFromError, type Notice } from '../i18n/notice'
import { createTebexClient } from '../lib/tebex/api'
import { basketStorage } from '../lib/tebex/basketStorage'
import { openCheckout } from '../lib/tebex/checkout'
import { prepareLogin, preparePurchase } from '../lib/tebex/purchase'
import type { TebexPackage } from '../lib/tebex/types'

export type PurchaseState =
  | { readonly status: 'idle' }
  | { readonly status: 'working'; readonly packageId: number }
  | { readonly status: 'signing-in' }
  | { readonly status: 'redirecting'; readonly provider: string }
  | { readonly status: 'demo' }
  | { readonly status: 'info'; readonly notice: Notice }
  | { readonly status: 'done' }
  | { readonly status: 'error'; readonly notice: Notice }

/** While an operation is in progress the buy and login buttons are disabled. */
export function isPurchaseBusy(state: PurchaseState): boolean {
  return state.status === 'working' || state.status === 'signing-in' || state.status === 'redirecting'
}

/** URL the buyer returns to after signing in or paying: it reopens the store. */
function storeReturnUrl(): string {
  return `${window.location.origin}${window.location.pathname}?store=1#store`
}

export function usePurchase(
  onSignedIn: (username: string) => void,
  onPaid: () => void,
): { state: PurchaseState; buy: (pkg: TebexPackage) => Promise<void>; login: () => Promise<void> } {
  const [state, setState] = useState<PurchaseState>({ status: 'idle' })
  const checkoutLocale = useI18n().info.tebex

  const login = useCallback(async (): Promise<void> => {
    if (tebexConfig.mock) {
      setState({ status: 'demo' })
      return
    }

    setState({ status: 'signing-in' })
    try {
      const returnUrl = storeReturnUrl()
      const client = createTebexClient(tebexConfig.publicToken)
      const outcome = await prepareLogin(client, basketStorage, { completeUrl: returnUrl, cancelUrl: returnUrl })

      switch (outcome.kind) {
        case 'login':
          setState({ status: 'redirecting', provider: outcome.provider })
          window.location.assign(outcome.url)
          return
        case 'logged-in':
          onSignedIn(outcome.username)
          setState({ status: 'idle' })
          return
        case 'not-required':
          setState({ status: 'info', notice: keyNotice('store.noLoginNeeded') })
          return
      }
    } catch (error: unknown) {
      setState({ status: 'error', notice: noticeFromError(error) })
    }
  }, [onSignedIn])

  const buy = useCallback(
    async (pkg: TebexPackage): Promise<void> => {
      if (tebexConfig.mock) {
        setState({ status: 'demo' })
        return
      }

      setState({ status: 'working', packageId: pkg.id })
      try {
        const client = createTebexClient(tebexConfig.publicToken)
        const returnUrl = storeReturnUrl()
        const outcome = await preparePurchase(client, basketStorage, pkg, { completeUrl: returnUrl, cancelUrl: returnUrl })

        if (outcome.kind === 'login') {
          setState({ status: 'redirecting', provider: outcome.provider })
          window.location.assign(outcome.url)
          return
        }

        await openCheckout(outcome.basketIdent, checkoutLocale, {
          onComplete: () => {
            onPaid()
            setState({ status: 'done' })
          },
          onError: () => setState({ status: 'error', notice: keyNotice('error.paymentFailed') }),
        })
        setState({ status: 'idle' })
      } catch (error: unknown) {
        setState({ status: 'error', notice: noticeFromError(error) })
      }
    },
    [onPaid, checkoutLocale],
  )

  return { state, buy, login }
}
