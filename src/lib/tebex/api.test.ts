import { describe, expect, it, vi } from 'vitest'
import { createTebexClient, TebexApiError, type FetchLike } from './api'

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

describe('createTebexClient', () => {
  it('requests categories with packages and unwraps the data envelope', async () => {
    const fetchMock = vi.fn<FetchLike>().mockResolvedValue(jsonResponse({ data: [{ id: 1, name: 'Rangos', packages: [] }] }))
    const client = createTebexClient('abcd-123', fetchMock)

    const categories = await client.fetchCategories()

    expect(fetchMock.mock.calls[0]?.[0]).toBe('https://headless.tebex.io/api/accounts/abcd-123/categories?includePackages=1')
    expect(categories).toEqual([{ id: 1, name: 'Rangos', packages: [] }])
  })

  it('creates a basket with the return urls in snake_case', async () => {
    const fetchMock = vi.fn<FetchLike>().mockResolvedValue(jsonResponse({ data: { ident: 'basket-1' } }))
    const client = createTebexClient('abcd-123', fetchMock)

    const basket = await client.createBasket({ completeUrl: 'https://x.test/#store', cancelUrl: 'https://x.test/#store' })

    const [url, init] = fetchMock.mock.calls[0] ?? []
    expect(url).toBe('https://headless.tebex.io/api/accounts/abcd-123/baskets')
    expect(init?.method).toBe('POST')
    expect(JSON.parse(String(init?.body))).toEqual({
      complete_url: 'https://x.test/#store',
      cancel_url: 'https://x.test/#store',
      complete_auto_redirect: false,
    })
    expect(basket.ident).toBe('basket-1')
  })

  it('adds a package to the basket by ident', async () => {
    const fetchMock = vi.fn<FetchLike>().mockResolvedValue(jsonResponse({ data: { ident: 'basket-1' } }))
    const client = createTebexClient('abcd-123', fetchMock)

    await client.addPackage('basket-1', 'pkg-9', 1)

    const [url, init] = fetchMock.mock.calls[0] ?? []
    // This route is NOT under /accounts/{token}: Tebex answers 404 there.
    expect(url).toBe('https://headless.tebex.io/api/baskets/basket-1/packages')
    expect(JSON.parse(String(init?.body))).toEqual({ package_id: 'pkg-9', quantity: 1 })
  })

  it('reads a basket and unwraps the data envelope', async () => {
    const fetchMock = vi.fn<FetchLike>().mockResolvedValue(jsonResponse({ data: { ident: 'basket-1', username: 'Jugador' } }))
    const client = createTebexClient('abcd-123', fetchMock)

    const basket = await client.getBasket('basket-1')

    expect(fetchMock.mock.calls[0]?.[0]).toBe('https://headless.tebex.io/api/accounts/abcd-123/baskets/basket-1')
    expect(basket.username).toBe('Jugador')
  })

  it('lists the login links of a basket (bare array, no envelope)', async () => {
    const links = [{ name: 'FiveM', type: 'link', url: 'https://ident.tebex.io/fivem?x=1' }]
    const fetchMock = vi.fn<FetchLike>().mockResolvedValue(jsonResponse(links))
    const client = createTebexClient('abcd-123', fetchMock)

    const result = await client.getAuthLinks('basket-1', 'https://x.test/?store=1#store')

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      'https://headless.tebex.io/api/accounts/abcd-123/baskets/basket-1/auth?returnUrl=https%3A%2F%2Fx.test%2F%3Fstore%3D1%23store',
    )
    expect(result).toEqual(links)
  })

  it('surfaces the API detail message on 422 errors', async () => {
    const fetchMock = vi
      .fn<FetchLike>()
      .mockResolvedValue(jsonResponse({ detail: 'User must login before adding packages to basket' }, 422))
    const client = createTebexClient('abcd-123', fetchMock)

    await expect(client.addPackage('basket-1', 'pkg-9', 1)).rejects.toMatchObject({
      status: 422,
      message: 'User must login before adding packages to basket',
    })
  })

  it('throws TebexApiError with the status when the API answers with an error', async () => {
    const fetchMock = vi.fn<FetchLike>().mockResolvedValue(jsonResponse({}, 404))
    const client = createTebexClient('bad-token', fetchMock)

    await expect(client.fetchCategories()).rejects.toMatchObject({ name: 'TebexApiError', status: 404 })
  })

  it('wraps network failures (e.g. CORS) in a TebexApiError', async () => {
    const fetchMock = vi.fn<FetchLike>().mockRejectedValue(new TypeError('Failed to fetch'))
    const client = createTebexClient('abcd-123', fetchMock)

    await expect(client.fetchCategories()).rejects.toBeInstanceOf(TebexApiError)
  })
})
