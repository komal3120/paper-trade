# Paper Trade

A trading web app with a mock market-data feed running in the browser: watchlists, live prices,
a buy/sell ticket, holdings with live P&L, and price alerts.

## Run
Needs Node 20 or newer and Yarn 1.

    yarn install
    yarn dev         # development, http://localhost:5173
    yarn build       # type-check and production build (output in dist/)
    yarn preview     # serve the production build

## Test
    yarn test        # unit tests: price parsing, trading rules, alert crossings

## Structure
- `src/market`: the stock list (`symbols.ts`) and the mock feed (`feed.ts`), the only source of prices
- `src/lib`: pure money, trading and validation rules
- `src/state`: persistence, order execution, alert engine
- `src/features`: one folder per feature
- `src/components`: shared UI; `src/components/ui` holds the shadcn/ui components

## Design decisions
- Money is stored as integer paise. Holdings store total cost, not a rounded average, so no drift builds up.
- `useSyncExternalStore` with per-symbol subscriptions and primitive selectors: a tick re-renders only the
  cells for that symbol. Holdings totals live in their own component, so ticks don't re-render the list.
- The UI uses shadcn/ui (Radix primitives) with Tailwind CSS v4, on React 19. Light and dark follow the system.
- State persists to localStorage; `storage` events sync tabs, and every write re-reads first.
  Saved data is validated on load; anything malformed falls back to a fresh start, and the error screen
  offers a reset.
- Alerts fire on a price crossing and persist `triggeredAt`, so they never fire twice. A target already met
  is rejected. All alerts that trigger together get their own toast.
- The ticket locks synchronously on submit, so a double-click places one order.

## Known limitations
- Each tab runs its own simulated feed, so prices differ between tabs (data syncs, prices don't).
- Native drag and drop does not work on many touch devices; keyboard reordering works everywhere.
- Tests cover price parsing and trading rules only, not the UI or saved-data validation.
