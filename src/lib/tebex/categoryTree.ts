import type { TebexCategory, TebexPackage } from './types'

/** A category with its subcategories already nested. */
export interface CategoryNode {
  readonly id: number
  readonly name: string
  readonly order: number
  readonly description?: string
  /** Products of this category (not counting those of its subcategories). */
  readonly packages: readonly TebexPackage[]
  readonly children: readonly CategoryNode[]
  /** Products of the whole branch: own + subcategories. */
  readonly total: number
}

/** A block rendered on screen: a title and its product grid. */
export interface CategorySection {
  readonly id: number
  readonly title: string
  /** Parent name, to give context to a subcategory. */
  readonly parentTitle?: string
  readonly description?: string
  readonly packages: readonly TebexPackage[]
}

export type NodeFilter = number | 'all'

interface DraftNode {
  id: number
  name: string
  order: number
  description?: string
  packages: readonly TebexPackage[]
  children: DraftNode[]
}

const byOrderThenName = (a: { order: number; name: string }, b: { order: number; name: string }): number =>
  a.order - b.order || a.name.localeCompare(b.name)

function toDraft(category: TebexCategory): DraftNode {
  return {
    id: category.id,
    name: category.name,
    order: category.order ?? 0,
    description: category.description,
    packages: category.packages ?? [],
    children: [],
  }
}

/** The API returns a flat list; the parent may not even be in it (only its id and name on the child). */
function nestDrafts(categories: readonly TebexCategory[]): DraftNode[] {
  const drafts = new Map<number, DraftNode>(categories.map((category) => [category.id, toDraft(category)]))
  const roots: DraftNode[] = []

  for (const category of categories) {
    const node = drafts.get(category.id)
    if (!node) continue
    const parentRef = category.parent
    if (!parentRef) {
      roots.push(node)
      continue
    }

    let parent = drafts.get(parentRef.id)
    if (!parent) {
      parent = { id: parentRef.id, name: parentRef.name, order: node.order, packages: [], children: [] }
      drafts.set(parent.id, parent)
      roots.push(parent)
    }
    parent.children.push(node)
  }
  return roots
}

/** Turns the draft into final nodes: sorts, computes totals and prunes branches without products. */
function finalize(draft: DraftNode): CategoryNode | null {
  const children = draft.children
    .toSorted(byOrderThenName)
    .map(finalize)
    .filter((child): child is CategoryNode => child !== null)
  const total = draft.packages.length + children.reduce((sum, child) => sum + child.total, 0)
  if (total === 0) return null
  return { ...draft, children, total }
}

export function buildCategoryTree(categories: readonly TebexCategory[]): readonly CategoryNode[] {
  return nestDrafts(categories)
    .toSorted(byOrderThenName)
    .map(finalize)
    .filter((node): node is CategoryNode => node !== null)
}

export function countAll(tree: readonly CategoryNode[]): number {
  return tree.reduce((sum, node) => sum + node.total, 0)
}

function sectionsOf(node: CategoryNode, parentTitle?: string): CategorySection[] {
  const own: CategorySection[] =
    node.packages.length > 0
      ? [{ id: node.id, title: node.name, parentTitle, description: node.description, packages: node.packages }]
      : []
  return [...own, ...node.children.flatMap((child) => sectionsOf(child, node.name))]
}

/** Sections to show for the chosen main tab and subcategory. */
export function selectSections(
  tree: readonly CategoryNode[],
  rootFilter: NodeFilter,
  childFilter: NodeFilter,
): readonly CategorySection[] {
  if (rootFilter === 'all') return tree.flatMap((node) => sectionsOf(node))

  const root = tree.find((node) => node.id === rootFilter)
  if (!root) return []
  if (childFilter === 'all') return sectionsOf(root)

  const child = root.children.find((node) => node.id === childFilter)
  return child ? sectionsOf(child, root.name) : []
}
