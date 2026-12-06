import { describe, expect, it } from 'vitest'
import { buildCategoryTree, countAll, selectSections } from './categoryTree'
import type { TebexCategory, TebexPackage } from './types'

function pkg(id: number): TebexPackage {
  return { id, name: `Pkg ${id}`, description: '', image: null, total_price: 1, base_price: 1, currency: 'EUR' }
}

function cat(id: number, name: string, order: number, packageIds: readonly number[], parent?: TebexCategory['parent']): TebexCategory {
  return { id, name, order, parent: parent ?? null, packages: packageIds.map(pkg) }
}

// Replica of the real structure: SCRIPTS (empty) > [PAID] SCRIPTS, and a MAPPING that is not even in the list.
const FLAT: readonly TebexCategory[] = [
  cat(1, 'SCRIPTS', 0, []),
  cat(2, '3D MODELING', 1, [10, 11]),
  cat(3, '[PAID] SCRIPTS', 2, [20, 21, 22], { id: 1, name: 'SCRIPTS' }),
  cat(4, '[FREE] MAPPING', 4, [], { id: 8, name: 'MAPPING' }),
  cat(5, 'WEAPONS', 4, [30]),
]

describe('buildCategoryTree', () => {
  it('nests subcategories under their parent and sorts by order', () => {
    const tree = buildCategoryTree(FLAT)

    expect(tree.map((node) => node.name)).toEqual(['SCRIPTS', '3D MODELING', 'WEAPONS'])
    expect(tree[0]?.children.map((node) => node.name)).toEqual(['[PAID] SCRIPTS'])
  })

  it('counts products of the whole branch, not only the parent', () => {
    const scripts = buildCategoryTree(FLAT)[0]

    expect(scripts?.packages).toHaveLength(0)
    expect(scripts?.total).toBe(3)
  })

  it('drops branches without any product', () => {
    const names = buildCategoryTree(FLAT).map((node) => node.name)

    expect(names).not.toContain('MAPPING')
  })

  it('creates a missing parent from the child reference when the branch has products', () => {
    const tree = buildCategoryTree([cat(4, '[FREE] MAPPING', 4, [40], { id: 8, name: 'MAPPING' })])

    expect(tree).toHaveLength(1)
    expect(tree[0]).toMatchObject({ id: 8, name: 'MAPPING', total: 1 })
    expect(tree[0]?.children.map((node) => node.name)).toEqual(['[FREE] MAPPING'])
  })

  it('tolerates packages: null', () => {
    const tree = buildCategoryTree([{ id: 1, name: 'A', packages: null }, cat(2, 'B', 1, [1])])

    expect(tree.map((node) => node.name)).toEqual(['B'])
  })
})

describe('countAll', () => {
  it('sums every root branch', () => {
    expect(countAll(buildCategoryTree(FLAT))).toBe(6)
  })
})

describe('selectSections', () => {
  const tree = buildCategoryTree(FLAT)

  it('lists every product-bearing category when nothing is selected, with the parent as context', () => {
    const sections = selectSections(tree, 'all', 'all')

    expect(sections.map((section) => section.title)).toEqual(['[PAID] SCRIPTS', '3D MODELING', 'WEAPONS'])
    expect(sections[0]?.parentTitle).toBe('SCRIPTS')
    expect(sections[1]?.parentTitle).toBeUndefined()
  })

  it('shows the whole branch when only the parent is selected', () => {
    const sections = selectSections(tree, 1, 'all')

    expect(sections.map((section) => section.title)).toEqual(['[PAID] SCRIPTS'])
  })

  it('narrows to one subcategory', () => {
    const sections = selectSections(tree, 1, 3)

    expect(sections).toHaveLength(1)
    expect(sections[0]?.packages).toHaveLength(3)
  })

  it('includes the products of a parent that has its own packages before its children', () => {
    const withOwn = buildCategoryTree([cat(1, 'ROPA', 0, [1]), cat(2, 'Camisetas', 1, [2], { id: 1, name: 'ROPA' })])

    expect(selectSections(withOwn, 1, 'all').map((section) => section.title)).toEqual(['ROPA', 'Camisetas'])
  })

  it('returns nothing for an unknown selection', () => {
    expect(selectSections(tree, 999, 'all')).toEqual([])
  })
})
