import type { BasketUrls, TebexAuthLink, TebexBasket, TebexCategory } from './types'

const API_ROOT = 'https://headless.tebex.io/api'

/** Known failure causes, so the UI can translate them; `message` stays as fallback text. */
export type TebexErrorCode = 'network' | 'http' | 'login-url' | 'checkout-script'

export class TebexApiError extends Error {
  readonly status: number | undefined
  readonly code: TebexErrorCode | undefined
  /** True if `message` comes verbatim from the Tebex server (it cannot be translated). */
  readonly isServerMessage: boolean

  constructor(message: string, status?: number, code?: TebexErrorCode, isServerMessage = false) {
    super(message)
    this.name = 'TebexApiError'
    this.status = status
    this.code = code
    this.isServerMessage = isServerMessage
  }
}

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>

export interface TebexClient {
  fetchCategories(signal?: AbortSignal): Promise<readonly TebexCategory[]>
  createBasket(urls: BasketUrls): Promise<TebexBasket>
  getBasket(basketIdent: string): Promise<TebexBasket>
  getAuthLinks(basketIdent: string, returnUrl: string): Promise<readonly TebexAuthLink[]>
  addPackage(basketIdent: string, packageId: string, quantity: number): Promise<TebexBasket>
}

const defaultFetch: FetchLike = (input, init) => fetch(input, init)

/** Error for an unsuccessful response (RFC 7807 `detail` or Laravel `message`; otherwise a generic one with the status). */
async function failureFrom(response: Response): Promise<TebexApiError> {
  try {
    const body = (await response.json()) as { detail?: unknown; message?: unknown }
    const text = typeof body.detail === 'string' ? body.detail : body.message
    if (typeof text === 'string' && text.length > 0) return new TebexApiError(text, response.status, 'http', true)
  } catch {
    // The body was not JSON: use the generic message below.
  }
  return new TebexApiError(`The store responded with error ${response.status}`, response.status, 'http')
}

/** Most endpoints wrap the response in { data }, but some return the value directly. */
function unwrapData<T>(json: unknown): T {
  if (typeof json === 'object' && json !== null && 'data' in json) return (json as { data: T }).data
  return json as T
}

export function createTebexClient(publicToken: string, fetchImpl: FetchLike = defaultFetch): TebexClient {
  const account = `${API_ROOT}/accounts/${encodeURIComponent(publicToken)}`

  async function send(url: string, init?: RequestInit): Promise<unknown> {
    let response: Response
    try {
      response = await fetchImpl(url, {
        ...init,
        headers: { Accept: 'application/json', ...(init?.body ? { 'Content-Type': 'application/json' } : {}) },
      })
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === 'AbortError') throw error
      throw new TebexApiError('Could not reach the store', undefined, 'network')
    }
    if (!response.ok) throw await failureFrom(response)
    return response.json()
  }

  const post = (body: unknown): RequestInit => ({ method: 'POST', body: JSON.stringify(body) })
  const basketPath = (ident: string): string => encodeURIComponent(ident)

  return {
    fetchCategories: async (signal) =>
      unwrapData<readonly TebexCategory[]>(await send(`${account}/categories?includePackages=1`, { signal })),

    createBasket: async ({ completeUrl, cancelUrl }) =>
      unwrapData<TebexBasket>(
        await send(
          `${account}/baskets`,
          post({ complete_url: completeUrl, cancel_url: cancelUrl, complete_auto_redirect: false }),
        ),
      ),

    getBasket: async (ident) => unwrapData<TebexBasket>(await send(`${account}/baskets/${basketPath(ident)}`)),

    getAuthLinks: async (ident, returnUrl) =>
      unwrapData<readonly TebexAuthLink[]>(
        await send(`${account}/baskets/${basketPath(ident)}/auth?returnUrl=${encodeURIComponent(returnUrl)}`),
      ),

    // Careful: this route is NOT under /accounts/{token}; Tebex answers 404 there.
    addPackage: async (ident, packageId, quantity) =>
      unwrapData<TebexBasket>(
        await send(`${API_ROOT}/baskets/${basketPath(ident)}/packages`, post({ package_id: packageId, quantity })),
      ),
  }
}
