import { useCallback, useEffect, useState } from 'react'
import { tebexConfig } from '../config/tebex'
import { createTebexClient } from '../lib/tebex/api'
import { basketStorage } from '../lib/tebex/basketStorage'

export interface BasketSession {
  /** Name the buyer already signed in with (e.g. their FiveM account), if any. */
  readonly username: string | null
  readonly signIn: (username: string) => void
  readonly logout: () => void
}

export function useBasketSession(): BasketSession {
  const [username, setUsername] = useState<string | null>(null)

  useEffect(() => {
    const ident = basketStorage.read()
    if (tebexConfig.mock || !tebexConfig.publicToken || !ident) return

    let cancelled = false
    createTebexClient(tebexConfig.publicToken)
      .getBasket(ident)
      .then((basket) => {
        if (!cancelled) setUsername(basket.complete ? null : (basket.username ?? null))
      })
      .catch(() => {
        // Informational only: without a visible session the login button stays available.
      })

    return () => {
      cancelled = true
    }
  }, [])

  const signIn = useCallback((name: string) => setUsername(name), [])

  const logout = useCallback(() => {
    basketStorage.clear()
    setUsername(null)
  }, [])

  return { username, signIn, logout }
}
