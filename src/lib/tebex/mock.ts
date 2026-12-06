import type { TebexCategory } from './types'

/** Sample products to design the store without a token (TEBEX_MOCK=true). Includes a subcategory. */
export const MOCK_CATEGORIES: readonly TebexCategory[] = [
  {
    id: 1,
    name: 'Ranks',
    order: 1,
    packages: [
      { id: 101, name: 'Pioneer', description: '<p>Early access and an <b>exclusive tag</b> on Discord.</p>', image: null, total_price: 4.99, base_price: 4.99, currency: 'EUR', type: 'single' },
      { id: 102, name: 'Vanguard', description: '<p>Everything in Pioneer plus monthly cosmetics.</p>', image: null, total_price: 9.99, base_price: 9.99, currency: 'EUR', type: 'subscription' },
    ],
  },
  { id: 3, name: 'Scripts', order: 2, packages: [] },
  {
    id: 4,
    name: '[Paid] Scripts',
    order: 3,
    parent: { id: 3, name: 'Scripts' },
    packages: [
      { id: 301, name: 'Recycler', description: '<p>Recycling system.</p>', image: null, total_price: 18.15, base_price: 18.15, currency: 'EUR', type: 'single' },
    ],
  },
  {
    id: 2,
    name: 'Extras',
    order: 4,
    packages: [
      { id: 201, name: 'Welcome pack', description: '<p>Starter resources to get going.</p>', image: null, total_price: 2.5, base_price: 2.5, currency: 'EUR', type: 'single' },
    ],
  },
]
