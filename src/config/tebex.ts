export interface TebexConfig {
  readonly publicToken: string
  /** Tebex web store: fallback link if the API fails. */
  readonly storeUrl: string
  readonly mock: boolean
}

export const tebexConfig: TebexConfig = {
  publicToken: (import.meta.env.TEBEX_PUBLIC_TOKEN as string | undefined)?.trim() ?? '',
  storeUrl: (import.meta.env.TEBEX_STORE_URL as string | undefined)?.trim() || 'https://oxy3n-studio.tebex.io',
  mock: import.meta.env.TEBEX_MOCK === 'true',
}
