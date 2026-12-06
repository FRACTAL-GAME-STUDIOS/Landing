import { describe, expect, it, vi } from 'vitest'
import { TebexApiError, type TebexClient } from './api'
import { prepareLogin, preparePurchase, type BasketStore } from './purchase'
import type { TebexAuthLink, TebexBasket, TebexPackage } from './types'

const URLS = { completeUrl: 'https://x.test/?store=1#store', cancelUrl: 'https://x.test/?store=1#store' }
const FIVEM_LINK: TebexAuthLink = { name: 'FiveM', type: 'link', url: 'https://ident.tebex.io/fivem?return=abc' }

const PKG: TebexPackage = {
  id: 7,
  ident: 'pkg_1_7',
  name: 'Fast Food',
  description: '',
  image: null,
  total_price: 12.1,
  base_price: 12.1,
  currency: 'EUR',
}

function memoryStore(initial: string | null = null): BasketStore & { current: () => string | null } {
  let value = initial
  return {
    read: () => value,
    write: (ident) => {
      value = ident
    },
    clear: () => {
      value = null
    },
    current: () => value,
  }
}

function fakeClient(overrides: Partial<TebexClient> = {}): TebexClient {
  return {
    fetchCategories: vi.fn().mockResolvedValue([]),
    createBasket: vi.fn<TebexClient['createBasket']>().mockResolvedValue({ ident: 'new-basket', username: null, packages: [] }),
    getBasket: vi.fn<TebexClient['getBasket']>().mockRejectedValue(new TebexApiError('404', 404)),
    getAuthLinks: vi.fn<TebexClient['getAuthLinks']>().mockResolvedValue([FIVEM_LINK]),
    addPackage: vi.fn<TebexClient['addPackage']>().mockResolvedValue({ ident: 'new-basket' }),
    ...overrides,
  }
}

function basket(overrides: Partial<TebexBasket> = {}): TebexBasket {
  return { ident: 'stored', complete: false, username: 'Jugador', packages: [], ...overrides }
}

describe('preparePurchase', () => {
  it('sends an anonymous basket to the FiveM login and remembers it', async () => {
    const client = fakeClient()
    const store = memoryStore()

    const outcome = await preparePurchase(client, store, PKG, URLS)

    expect(outcome).toEqual({ kind: 'login', provider: 'FiveM', url: FIVEM_LINK.url })
    expect(store.current()).toBe('new-basket')
    expect(client.addPackage).not.toHaveBeenCalled()
  })

  it('adds the package and goes to checkout when the stored basket is already logged in', async () => {
    const client = fakeClient({ getBasket: vi.fn().mockResolvedValue(basket()) })
    const store = memoryStore('stored')

    const outcome = await preparePurchase(client, store, PKG, URLS)

    expect(outcome).toEqual({ kind: 'checkout', basketIdent: 'stored' })
    expect(client.createBasket).not.toHaveBeenCalled()
    expect(client.addPackage).toHaveBeenCalledWith('stored', 'pkg_1_7', 1)
  })

  it('falls back to the numeric id when the package has no ident', async () => {
    const client = fakeClient({ getBasket: vi.fn().mockResolvedValue(basket()) })
    const { ident: _ident, ...withoutIdent } = PKG

    await preparePurchase(client, memoryStore('stored'), withoutIdent, URLS)

    expect(client.addPackage).toHaveBeenCalledWith('stored', '7', 1)
  })

  it('does not add the package twice when the basket already has it', async () => {
    const client = fakeClient({ getBasket: vi.fn().mockResolvedValue(basket({ packages: [{ id: 7 }] })) })

    const outcome = await preparePurchase(client, memoryStore('stored'), PKG, URLS)

    expect(outcome).toEqual({ kind: 'checkout', basketIdent: 'stored' })
    expect(client.addPackage).not.toHaveBeenCalled()
  })

  it('starts a fresh basket when the stored one holds other products', async () => {
    const client = fakeClient({ getBasket: vi.fn().mockResolvedValue(basket({ packages: [{ id: 99 }] })) })
    const store = memoryStore('stored')

    await preparePurchase(client, store, PKG, URLS)

    expect(client.createBasket).toHaveBeenCalledWith(URLS)
    expect(store.current()).toBe('new-basket')
  })

  it('starts a fresh basket when the stored one is already paid', async () => {
    const client = fakeClient({ getBasket: vi.fn().mockResolvedValue(basket({ complete: true })) })

    await preparePurchase(client, memoryStore('stored'), PKG, URLS)

    expect(client.createBasket).toHaveBeenCalledTimes(1)
  })

  it('forgets a stored basket that Tebex no longer knows (404)', async () => {
    const client = fakeClient()
    const store = memoryStore('gone')

    await preparePurchase(client, store, PKG, URLS)

    expect(client.createBasket).toHaveBeenCalledTimes(1)
    expect(store.current()).toBe('new-basket')
  })

  it('keeps the stored basket and rethrows on network failures', async () => {
    const client = fakeClient({ getBasket: vi.fn().mockRejectedValue(new TebexApiError('sin red')) })
    const store = memoryStore('stored')

    await expect(preparePurchase(client, store, PKG, URLS)).rejects.toThrow('sin red')
    expect(store.current()).toBe('stored')
  })

  it('skips the login for stores without identity providers', async () => {
    const client = fakeClient({ getAuthLinks: vi.fn().mockResolvedValue([]) })

    const outcome = await preparePurchase(client, memoryStore(), PKG, URLS)

    expect(outcome).toEqual({ kind: 'checkout', basketIdent: 'new-basket' })
    expect(client.addPackage).toHaveBeenCalledWith('new-basket', 'pkg_1_7', 1)
  })

  it.each(['http://ident.tebex.io/fivem', 'https://evil.example.com/fivem', 'javascript:alert(1)'])(
    'refuses to redirect to an untrusted login url (%s)',
    async (url) => {
      const client = fakeClient({ getAuthLinks: vi.fn().mockResolvedValue([{ name: 'FiveM', type: 'link', url }]) })

      await expect(preparePurchase(client, memoryStore(), PKG, URLS)).rejects.toThrow('sign-in link')
    },
  )
})

describe('prepareLogin', () => {
  it('sends a visitor without basket to the FiveM login before any purchase', async () => {
    const client = fakeClient()
    const store = memoryStore()

    const outcome = await prepareLogin(client, store, URLS)

    expect(outcome).toEqual({ kind: 'login', provider: 'FiveM', url: FIVEM_LINK.url })
    expect(store.current()).toBe('new-basket')
    expect(client.addPackage).not.toHaveBeenCalled()
  })

  it('reports the logged-in user without redirecting again', async () => {
    const client = fakeClient({ getBasket: vi.fn().mockResolvedValue(basket({ username: 'Jugador' })) })

    const outcome = await prepareLogin(client, memoryStore('stored'), URLS)

    expect(outcome).toEqual({ kind: 'logged-in', username: 'Jugador' })
    expect(client.getAuthLinks).not.toHaveBeenCalled()
  })

  it('keeps a stored basket that already holds products (the user is mid-purchase)', async () => {
    const client = fakeClient({ getBasket: vi.fn().mockResolvedValue(basket({ username: null, packages: [{ id: 3 }] })) })
    const store = memoryStore('stored')

    await prepareLogin(client, store, URLS)

    expect(client.createBasket).not.toHaveBeenCalled()
    expect(store.current()).toBe('stored')
  })

  it('says login is not required for stores without identity providers', async () => {
    const client = fakeClient({ getAuthLinks: vi.fn().mockResolvedValue([]) })

    expect(await prepareLogin(client, memoryStore(), URLS)).toEqual({ kind: 'not-required' })
  })

  it('refuses an untrusted login url', async () => {
    const client = fakeClient({
      getAuthLinks: vi.fn().mockResolvedValue([{ name: 'FiveM', type: 'link', url: 'https://evil.example.com/fivem' }]),
    })

    await expect(prepareLogin(client, memoryStore(), URLS)).rejects.toThrow('sign-in link')
  })
})
