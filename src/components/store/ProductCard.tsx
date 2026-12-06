import type { CSSProperties } from 'react'
import { useI18n } from '../../i18n/I18nProvider'
import { htmlToText, safeImageUrl } from '../../lib/tebex/text'
import type { TebexPackage } from '../../lib/tebex/types'

type Props = {
  pkg: TebexPackage
  /** Position in the grid; staggers the entrance animation. */
  index: number
  isBusy: boolean
  isDisabled: boolean
  onBuy: (pkg: TebexPackage) => void
}

function CardMedia({ image }: { image: string | null }) {
  if (!image) {
    return (
      <div className="store-card__media store-card__media--empty">
        <i className="fa-solid fa-cube" aria-hidden="true" />
      </div>
    )
  }
  // Blurred copy as backdrop + the full image on top: banners with text are never cropped.
  return (
    <div className="store-card__media">
      <img className="store-card__backdrop" src={image} alt="" aria-hidden="true" loading="lazy" />
      <img className="store-card__image" src={image} alt="" loading="lazy" width={640} height={400} />
    </div>
  )
}

export function ProductCard({ pkg, index, isBusy, isDisabled, onBuy }: Props) {
  const { t, formatPrice } = useI18n()
  const description = htmlToText(pkg.description)
  const style = { '--i': Math.min(index, 12) } as CSSProperties

  return (
    <article className="store-card" style={style}>
      <CardMedia image={safeImageUrl(pkg.image)} />
      <div className="store-card__body">
        {pkg.type === 'subscription' && <span className="store-card__tag">{t('store.subscription')}</span>}
        <h4 className="store-card__name">{pkg.name}</h4>
        {description && <p className="store-card__desc">{description}</p>}
      </div>
      <div className="store-card__footer">
        <span className="store-card__price">{formatPrice(pkg.total_price, pkg.currency)}</span>
        <button type="button" className="store-card__buy" disabled={isDisabled} onClick={() => onBuy(pkg)}>
          {isBusy ? t('store.opening') : t('store.buy')}
          {!isBusy && <i className="fa-solid fa-arrow-right" aria-hidden="true" />}
        </button>
      </div>
    </article>
  )
}
