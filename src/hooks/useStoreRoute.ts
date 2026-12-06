import { useCallback, useEffect, useState } from 'react'

const STORE_HASH = '#store'

/** The store opens with #store, or with ?store=1 (return URL after login/payment, in case the hash is lost). */
function isStoreRoute(): boolean {
  return window.location.hash.startsWith(STORE_HASH) || new URLSearchParams(window.location.search).get('store') === '1'
}

/** Opening or closing the store must never move the page behind it. */
function resetPageScroll(): void {
  window.scrollTo(0, 0)
  document.documentElement.scrollTop = 0
  document.body.scrollTop = 0
}

/** The store lives in the URL so the link can be shared and the buyer can come back from login or checkout. */
export function useStoreRoute(): { isOpen: boolean; close: () => void } {
  const [isOpen, setIsOpen] = useState(isStoreRoute)

  useEffect(() => {
    const sync = () => {
      resetPageScroll()
      setIsOpen(isStoreRoute())
    }
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  const close = useCallback(() => {
    window.history.replaceState(null, '', window.location.pathname)
    resetPageScroll()
    setIsOpen(false)
  }, [])

  return { isOpen, close }
}
