import { useEffect, useState } from 'react'
import { tebexConfig } from '../config/tebex'
import { noticeFromError, type Notice } from '../i18n/notice'
import { createTebexClient } from '../lib/tebex/api'
import { MOCK_CATEGORIES } from '../lib/tebex/mock'
import type { TebexCategory } from '../lib/tebex/types'

export type CatalogState =
  | { readonly status: 'loading' }
  | { readonly status: 'unconfigured' }
  | { readonly status: 'error'; readonly notice: Notice }
  | { readonly status: 'ready'; readonly categories: readonly TebexCategory[] }

let cachedCategories: readonly TebexCategory[] | null = null

function initialState(): CatalogState {
  if (tebexConfig.mock) return { status: 'ready', categories: MOCK_CATEGORIES }
  if (!tebexConfig.publicToken) return { status: 'unconfigured' }
  if (cachedCategories) return { status: 'ready', categories: cachedCategories }
  return { status: 'loading' }
}

/** Categories exactly as Tebex returns them (flat list); the subcategory tree is built in the view. */
export function useCatalog(): CatalogState {
  const [state, setState] = useState<CatalogState>(initialState)

  useEffect(() => {
    if (tebexConfig.mock || !tebexConfig.publicToken || cachedCategories) return

    const controller = new AbortController()
    createTebexClient(tebexConfig.publicToken)
      .fetchCategories(controller.signal)
      .then((categories) => {
        cachedCategories = categories
        setState({ status: 'ready', categories })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setState({ status: 'error', notice: noticeFromError(error) })
      })

    return () => controller.abort()
  }, [])

  return state
}
