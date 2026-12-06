import { TebexApiError, type TebexClient } from './api'
import type { BasketUrls, TebexBasket, TebexPackage } from './types'

/** Where the buyer's basket is remembered between visits (the FiveM login is bound to it). */
export interface BasketStore {
  read(): string | null
  write(ident: string): void
  clear(): void
}

interface LoginRedirect {
  readonly kind: 'login'
  readonly provider: string
  readonly url: string
}

export type PurchaseOutcome = { readonly kind: 'checkout'; readonly basketIdent: string } | LoginRedirect

export type LoginOutcome =
  | LoginRedirect
  | { readonly kind: 'logged-in'; readonly username: string }
  | { readonly kind: 'not-required' }

const TRUSTED_LOGIN_HOST = /(^|\.)tebex\.io$/

/** We only redirect to https on tebex.io: the URL comes from an external API. */
function isTrustedLoginUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' && TRUSTED_LOGIN_HOST.test(parsed.hostname)
  } catch {
    return false
  }
}

function isClientError(error: unknown): boolean {
  return error instanceof TebexApiError && error.status !== undefined && error.status >= 400 && error.status < 500
}

/**
 * Returns the stored basket if it is still useful; otherwise forgets it.
 * With `pkg`, it must also be empty or hold only that product. Without `pkg` (login only) it just must not be paid.
 */
async function reuseBasket(client: TebexClient, store: BasketStore, pkg?: TebexPackage): Promise<TebexBasket | null> {
  const ident = store.read()
  if (!ident) return null

  try {
    const basket = await client.getBasket(ident)
    const holdsOtherProducts = pkg !== undefined && (basket.packages ?? []).some((item) => item.id !== pkg.id)
    if (basket.complete || holdsOtherProducts) {
      store.clear()
      return null
    }
    return basket
  } catch (error: unknown) {
    if (!isClientError(error)) throw error
    store.clear()
    return null
  }
}

async function createBasket(client: TebexClient, store: BasketStore, urls: BasketUrls): Promise<TebexBasket> {
  const basket = await client.createBasket(urls)
  store.write(basket.ident)
  return basket
}

/** The store's login link for this basket, or null if the store does not ask to sign in. */
async function findLogin(client: TebexClient, basket: TebexBasket, urls: BasketUrls): Promise<LoginRedirect | null> {
  const links = await client.getAuthLinks(basket.ident, urls.completeUrl)
  const login = links.find((link) => link.type === 'link')
  if (!login) return null
  if (!isTrustedLoginUrl(login.url)) throw new TebexApiError('Invalid sign-in link', undefined, 'login-url')
  return { kind: 'login', provider: login.name, url: login.url }
}

/**
 * Sign-in before any purchase (header button).
 * The session is the basket itself: once authenticated, "Buy" no longer needs to redirect.
 */
export async function prepareLogin(client: TebexClient, store: BasketStore, urls: BasketUrls): Promise<LoginOutcome> {
  const basket = (await reuseBasket(client, store)) ?? (await createBasket(client, store, urls))
  if (basket.username) return { kind: 'logged-in', username: basket.username }
  return (await findLogin(client, basket, urls)) ?? { kind: 'not-required' }
}

/**
 * Leaves the basket ready to pay, or says the buyer must sign in first.
 * FiveM stores require logging in with the player's account before adding products.
 */
export async function preparePurchase(
  client: TebexClient,
  store: BasketStore,
  pkg: TebexPackage,
  urls: BasketUrls,
): Promise<PurchaseOutcome> {
  const basket = (await reuseBasket(client, store, pkg)) ?? (await createBasket(client, store, urls))

  if (!basket.username) {
    const login = await findLogin(client, basket, urls)
    if (login) return login
  }

  const alreadyInBasket = (basket.packages ?? []).some((item) => item.id === pkg.id)
  if (!alreadyInBasket) await client.addPackage(basket.ident, pkg.ident ?? String(pkg.id), 1)

  return { kind: 'checkout', basketIdent: basket.ident }
}
