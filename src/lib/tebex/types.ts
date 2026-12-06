/** Subset of the Tebex Headless API used by the landing. */

export interface TebexPackage {
  readonly id: number
  /** Opaque identifier Tebex recommends for adding to a basket. */
  readonly ident?: string
  readonly name: string
  /** HTML sin sanear: pasar siempre por htmlToText antes de mostrarlo. */
  readonly description: string
  readonly image: string | null
  readonly total_price: number
  readonly base_price: number
  readonly currency: string
  readonly type?: 'single' | 'subscription'
}

export interface TebexCategory {
  readonly id: number
  readonly name: string
  readonly order?: number
  /** HTML sin sanear: pasar siempre por htmlToText antes de mostrarlo. */
  readonly description?: string
  /** Present on subcategories: the API returns a flat list and the parent only with id and name. */
  readonly parent?: { readonly id: number; readonly name: string } | null
  readonly packages: readonly TebexPackage[] | null
}

export interface TebexBasket {
  readonly ident: string
  readonly complete?: boolean
  /** Null until the buyer signs in (on FiveM/Minecraft/etc. stores). */
  readonly username?: string | null
  readonly packages?: readonly { readonly id: number }[]
  readonly links?: { readonly checkout?: string }
}

/** Sign-in method the store offers for a basket (e.g. FiveM). */
export interface TebexAuthLink {
  readonly name: string
  readonly type: string
  readonly url: string
}

export interface BasketUrls {
  readonly completeUrl: string
  readonly cancelUrl: string
}
