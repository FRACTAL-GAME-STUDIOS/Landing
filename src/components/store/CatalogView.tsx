import { useMemo, useState } from 'react'
import { tebexConfig } from '../../config/tebex'
import { useI18n } from '../../i18n/I18nProvider'
import type { CatalogState } from '../../hooks/useCatalog'
import { isPurchaseBusy, type PurchaseState } from '../../hooks/usePurchase'
import { buildCategoryTree, selectSections, type CategorySection, type NodeFilter } from '../../lib/tebex/categoryTree'
import { htmlToText } from '../../lib/tebex/text'
import type { TebexCategory, TebexPackage } from '../../lib/tebex/types'
import { CategoryNav } from './CategoryNav'
import { ProductCard } from './ProductCard'

type Props = {
  catalog: CatalogState
  purchase: PurchaseState
  onBuy: (pkg: TebexPackage) => void
}

type ReadyProps = {
  categories: readonly TebexCategory[]
  purchase: PurchaseState
  onBuy: (pkg: TebexPackage) => void
}

export function FallbackLink() {
  const { t } = useI18n()

  return (
    <a className="store-link" href={tebexConfig.storeUrl} target="_blank" rel="noopener noreferrer">
      {t('store.openOnTebex')}
    </a>
  )
}

function SectionBlock({ section, purchase, onBuy }: { section: CategorySection } & Omit<ReadyProps, 'categories'>) {
  const { t } = useI18n()
  const description = section.description ? htmlToText(section.description) : ''
  const countKey = section.packages.length === 1 ? 'store.productsOne' : 'store.productsMany'

  return (
    <section className="store-category" aria-labelledby={`cat-${section.id}`}>
      <header className="store-category__header">
        <div>
          {section.parentTitle && <p className="store-category__eyebrow">{section.parentTitle}</p>}
          <h3 id={`cat-${section.id}`} className="store-category__title">{section.title}</h3>
        </div>
        <span className="store-category__count">
          {t(countKey, { count: section.packages.length })}
        </span>
      </header>
      {description && <p className="store-category__desc">{description}</p>}
      <div className="store-grid">
        {section.packages.map((pkg, index) => (
          <ProductCard
            key={pkg.id}
            pkg={pkg}
            index={index}
            isBusy={purchase.status === 'working' && purchase.packageId === pkg.id}
            isDisabled={isPurchaseBusy(purchase)}
            onBuy={onBuy}
          />
        ))}
      </div>
    </section>
  )
}

function CatalogReady({ categories, purchase, onBuy }: ReadyProps) {
  const { t } = useI18n()
  const tree = useMemo(() => buildCategoryTree(categories), [categories])
  const [selection, setSelection] = useState<{ root: NodeFilter; child: NodeFilter }>({ root: 'all', child: 'all' })
  const sections = selectSections(tree, selection.root, selection.child)
  const showNav = tree.length > 1 || tree.some((node) => node.children.length > 0)

  if (tree.length === 0) return <p className="store-message">{t('store.empty')}</p>

  return (
    <>
      {showNav && (
        <CategoryNav
          tree={tree}
          root={selection.root}
          child={selection.child}
          onSelect={(root, child) => setSelection({ root, child })}
        />
      )}
      {sections.map((section) => (
        <SectionBlock key={section.id} section={section} purchase={purchase} onBuy={onBuy} />
      ))}
    </>
  )
}

export function CatalogView({ catalog, purchase, onBuy }: Props) {
  const { t, notice } = useI18n()

  switch (catalog.status) {
    case 'loading':
      return <p className="store-message" role="status">{t('store.loading')}</p>
    case 'unconfigured':
      return (
        <p className="store-message">
          {t('store.unconfigured')} <FallbackLink />
        </p>
      )
    case 'error':
      return (
        <p className="store-message" role="alert">
          {t('store.loadError', { reason: notice(catalog.notice) })} <FallbackLink />
        </p>
      )
    case 'ready':
      return <CatalogReady categories={catalog.categories} purchase={purchase} onBuy={onBuy} />
  }
}
