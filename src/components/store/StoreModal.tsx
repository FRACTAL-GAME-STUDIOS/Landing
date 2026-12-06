import { useEffect, useRef } from 'react'
import { tebexConfig } from '../../config/tebex'
import { useBasketSession } from '../../hooks/useBasketSession'
import { useI18n } from '../../i18n/I18nProvider'
import { LanguageSwitch } from '../LanguageSwitch'
import { useCatalog } from '../../hooks/useCatalog'
import { isPurchaseBusy, type PurchaseState, usePurchase } from '../../hooks/usePurchase'
import { loadTebexJs } from '../../lib/tebex/checkout'
import { CatalogView, FallbackLink } from './CatalogView'

type Props = {
  onClose: () => void
}

function PurchaseBanner({ purchase }: { purchase: PurchaseState }) {
  const { t, notice } = useI18n()

  switch (purchase.status) {
    case 'redirecting':
      return <p className="store-banner" role="status">{t('store.redirecting', { provider: purchase.provider })}</p>
    case 'info':
      return <p className="store-banner" role="status">{notice(purchase.notice)}</p>
    case 'error':
      return (
        <p className="store-banner store-banner--error" role="alert">
          {notice(purchase.notice)} <FallbackLink />
        </p>
      )
    case 'done':
      return <p className="store-banner" role="status">{t('store.thanks')}</p>
    case 'demo':
      return <p className="store-banner" role="status">{t('store.demo')}</p>
    default:
      return null
  }
}

/** While the store is open only the panel scrolls: the page behind it must not move. */
function useLockPageScroll(): void {
  useEffect(() => {
    const root = document.documentElement
    root.classList.add('store-open')
    return () => root.classList.remove('store-open')
  }, [])
}

type AccountProps = {
  username: string | null
  isBusy: boolean
  isSigningIn: boolean
  onLogin: () => void
  onLogout: () => void
}

/** Buyer session: a chip with their username, or a button to sign in without having to try a purchase first. */
function AccountControl({ username, isBusy, isSigningIn, onLogin, onLogout }: AccountProps) {
  const { t } = useI18n()

  if (username) {
    return (
      <p className="store-session">
        <i className="fa-solid fa-circle-user" aria-hidden="true" />
        <span className="store-session__name">{username}</span>
        <button type="button" className="store-session__logout" onClick={onLogout}>{t('store.logout')}</button>
      </p>
    )
  }
  return (
    <button type="button" className="store-login" disabled={isBusy} onClick={onLogin}>
      <i className="fa-solid fa-right-to-bracket" aria-hidden="true" />
      {isSigningIn ? t('store.connecting') : t('store.login')}
    </button>
  )
}

export function StoreModal({ onClose }: Props) {
  const { t } = useI18n()
  const catalog = useCatalog()
  const session = useBasketSession()
  const { state: purchase, buy, login } = usePurchase(session.signIn, session.logout)
  const closeButton = useRef<HTMLButtonElement>(null)
  useLockPageScroll()

  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    closeButton.current?.focus({ preventScroll: true })

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      opener?.focus({ preventScroll: true })
    }
  }, [onClose])

  useEffect(() => {
    if (tebexConfig.mock || !tebexConfig.publicToken) return
    // Preload Tebex.js; if it fails, openCheckout retries when "Buy" is pressed.
    loadTebexJs().catch(() => undefined)
  }, [])

  return (
    <div className="store-overlay" onClick={(event) => event.target === event.currentTarget && onClose()}>
      <div className="store-panel" role="dialog" aria-modal="true" aria-labelledby="store-title">
        <header className="store-header">
          <div>
            <p className="store-eyebrow">Fractal Game Studios</p>
            <h2 id="store-title" className="store-title">{t('store.title')}</h2>
          </div>
          <div className="store-header__actions">
            <LanguageSwitch />
            <AccountControl
              username={session.username}
              isBusy={isPurchaseBusy(purchase)}
              isSigningIn={purchase.status === 'signing-in'}
              onLogin={login}
              onLogout={session.logout}
            />
            <button ref={closeButton} type="button" className="store-close" onClick={onClose} aria-label={t('store.close')}>
              <i className="fa-solid fa-xmark" aria-hidden="true" />
            </button>
          </div>
        </header>
        <div className="store-scroll">
          <PurchaseBanner purchase={purchase} />
          <CatalogView catalog={catalog} purchase={purchase} onBuy={buy} />
        </div>
      </div>
    </div>
  )
}
