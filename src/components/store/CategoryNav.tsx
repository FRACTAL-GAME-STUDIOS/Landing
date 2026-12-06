import { useI18n } from '../../i18n/I18nProvider'
import { countAll, type CategoryNode, type NodeFilter } from '../../lib/tebex/categoryTree'

type Props = {
  tree: readonly CategoryNode[]
  root: NodeFilter
  child: NodeFilter
  onSelect: (root: NodeFilter, child: NodeFilter) => void
}

type Tab = { key: NodeFilter; label: string; count: number; hasChildren?: boolean }

function TabButton({ tab, active, onClick }: { tab: Tab; active: boolean; onClick: () => void }) {
  return (
    <button type="button" className="store-tab" aria-pressed={active} onClick={onClick}>
      {tab.label}
      <span className="store-tab__count">{tab.count}</span>
      {tab.hasChildren && <i className="fa-solid fa-chevron-down store-tab__chevron" aria-hidden="true" />}
    </button>
  )
}

/** Two-level navigation, like the Tebex menu: categories on top and, if the chosen one has children, its subcategories below. */
export function CategoryNav({ tree, root, child, onSelect }: Props) {
  const { t } = useI18n()
  const rootTabs: readonly Tab[] = [
    { key: 'all', label: t('nav.all'), count: countAll(tree) },
    ...tree.map((node) => ({ key: node.id, label: node.name, count: node.total, hasChildren: node.children.length > 0 })),
  ]
  const activeRoot = tree.find((node) => node.id === root)
  const childTabs: readonly Tab[] = activeRoot
    ? [
        { key: 'all', label: t('nav.allIn', { name: activeRoot.name }), count: activeRoot.total },
        ...activeRoot.children.map((node) => ({ key: node.id, label: node.name, count: node.total })),
      ]
    : []

  return (
    <div className="store-nav">
      <nav className="store-tabs" aria-label={t('nav.categories')}>
        {rootTabs.map((tab) => (
          <TabButton key={tab.key} tab={tab} active={tab.key === root} onClick={() => onSelect(tab.key, 'all')} />
        ))}
      </nav>
      {activeRoot && activeRoot.children.length > 0 && (
        <nav className="store-subtabs" aria-label={t('nav.subcategories', { name: activeRoot.name })}>
          {childTabs.map((tab) => (
            <TabButton key={tab.key} tab={tab} active={tab.key === child} onClick={() => onSelect(root, tab.key)} />
          ))}
        </nav>
      )}
    </div>
  )
}
