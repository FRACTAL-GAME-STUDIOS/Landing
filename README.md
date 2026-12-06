# fractalgamestudios.es

Fractal Game Studios landing built with React + Vite + TypeScript, with an integrated Tebex store
(the buyer never leaves the site: the catalogue is rendered with our own design and the payment opens in a Tebex.js modal).

## Development

```powershell
npm install
npm run dev        # local server
npm test           # unit tests
npm run build      # typecheck + build to dist/
```

## Connecting the Tebex store

1. In the Tebex panel copy the store's **public token** (never use the private key).
2. Copy `.env.example` to `.env` and fill in `TEBEX_PUBLIC_TOKEN` (and `TEBEX_STORE_URL`).
3. To design without a token use `TEBEX_MOCK=true` (sample products, nothing is charged).
4. In production (GitHub Pages) define the repo variables `TEBEX_PUBLIC_TOKEN` and `TEBEX_STORE_URL`
   under *Settings > Secrets and variables > Actions > Variables*.

Only variables prefixed with `TEBEX_` are exposed to the browser (`envPrefix` in `vite.config.ts`);
restart the dev server after changing `.env`.

The store opens with the store icon or with the URL `/#store`.
If the Tebex API does not answer (e.g. CORS) the site shows a fallback link to the Tebex store.

## Languages

English by default; Spanish is available from the language dropdown. Texts live in `src/i18n/messages.ts`:
add a language there and in `src/i18n/index.ts`, and the tests report any missing key.

## Structure

- `src/config/` site links and Tebex configuration
- `src/lib/tebex/` Headless API client, Tebex.js loading and helpers
- `src/hooks/` catalogue, purchase and the `#store` route
- `src/components/` landing and store
- `src/i18n/` translations
- `public/` images, `CNAME` and the Twitch extension privacy policy
