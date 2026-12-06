/** Text catalogue. Spanish is the source of truth: every other language must define the same keys. */
const es = {
  'lang.label': 'Idioma',
  'social.navLabel': 'Enlaces del estudio',
  'social.store': 'Tienda',

  'store.title': 'Tienda',
  'store.close': 'Cerrar tienda',
  'store.login': 'Iniciar sesión',
  'store.connecting': 'Conectando…',
  'store.logout': 'Salir',
  'store.buy': 'Comprar',
  'store.opening': 'Abriendo…',
  'store.subscription': 'Suscripción',
  'store.productsOne': '{count} producto',
  'store.productsMany': '{count} productos',

  'store.loading': 'Cargando productos…',
  'store.empty': 'Aún no hay productos disponibles.',
  'store.unconfigured': 'La tienda integrada aún no está configurada.',
  'store.loadError': 'No pudimos cargar los productos ({reason}).',
  'store.openOnTebex': 'Abrir la tienda en Tebex',

  'store.redirecting': 'Te llevamos a {provider} para iniciar sesión…',
  'store.thanks': '¡Gracias! Tu pago se ha completado.',
  'store.demo': 'Modo demo: no se ha realizado ninguna compra.',
  'store.noLoginNeeded': 'Esta tienda no necesita iniciar sesión: puedes comprar directamente.',

  'nav.categories': 'Categorías de la tienda',
  'nav.subcategories': 'Subcategorías de {name}',
  'nav.all': 'Todo',
  'nav.allIn': 'Todo {name}',

  'error.unknown': 'No se pudo completar la operación',
  'error.network': 'No se pudo contactar con la tienda',
  'error.http': 'La tienda respondió con error {status}',
  'error.loginUrl': 'Enlace de inicio de sesión no válido',
  'error.checkoutScript': 'No se pudo cargar el pago de Tebex',
  'error.paymentFailed': 'El pago no se pudo completar.',
} as const

export type MessageKey = keyof typeof es

const en: Record<MessageKey, string> = {
  'lang.label': 'Language',
  'social.navLabel': 'Studio links',
  'social.store': 'Store',

  'store.title': 'Store',
  'store.close': 'Close store',
  'store.login': 'Sign in',
  'store.connecting': 'Connecting…',
  'store.logout': 'Sign out',
  'store.buy': 'Buy',
  'store.opening': 'Opening…',
  'store.subscription': 'Subscription',
  'store.productsOne': '{count} product',
  'store.productsMany': '{count} products',

  'store.loading': 'Loading products…',
  'store.empty': 'There are no products available yet.',
  'store.unconfigured': 'The built-in store is not configured yet.',
  'store.loadError': 'We could not load the products ({reason}).',
  'store.openOnTebex': 'Open the store on Tebex',

  'store.redirecting': 'Taking you to {provider} to sign in…',
  'store.thanks': 'Thank you! Your payment is complete.',
  'store.demo': 'Demo mode: no purchase has been made.',
  'store.noLoginNeeded': 'This store does not require signing in: you can buy right away.',

  'nav.categories': 'Store categories',
  'nav.subcategories': '{name} subcategories',
  'nav.all': 'All',
  'nav.allIn': 'All {name}',

  'error.unknown': 'The operation could not be completed',
  'error.network': 'Could not reach the store',
  'error.http': 'The store responded with error {status}',
  'error.loginUrl': 'Invalid sign-in link',
  'error.checkoutScript': 'Could not load the Tebex checkout',
  'error.paymentFailed': 'The payment could not be completed.',
}

export const MESSAGES: { readonly es: Record<MessageKey, string>; readonly en: Record<MessageKey, string> } = { es, en }
