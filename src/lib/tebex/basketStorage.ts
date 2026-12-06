import type { BasketStore } from './purchase'

const STORAGE_KEY = 'fractal.tebex.basket'

/** localStorage may be blocked (private mode, policies): in that case there is no persistent session. */
export const basketStorage: BasketStore = {
  read: () => {
    try {
      return window.localStorage.getItem(STORAGE_KEY)
    } catch {
      return null
    }
  },
  write: (ident) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, ident)
    } catch {
      // No storage: the purchase goes on, but it will have to be repeated after login.
    }
  },
  clear: () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Nothing to clear.
    }
  },
}
