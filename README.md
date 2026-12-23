# Paper Trade

A trading web app with a mock market-data feed running in the browser.

## Run
    npm install
    npm run dev      # development
    npm run build    # type-check and production build (output in dist/)

    npm test         # trading rules (Node 22.6+)

## Structure
- `src/market`: mock feed, the only source of prices
- `src/lib`: pure money and trading rules (tested)
- `src/state`: persistence, order execution, alert engine
- `src/features`: one folder per feature
- `src/components`: shared UI

## Design decisions
- Money is stored as integer paise. Holdings store total cost, not a rounded average, so no drift builds up.
- `useSyncExternalStore` with per-symbol selectors: a tick re-renders only what changed.
- Vite + React, no state or drag-and-drop libraries. Reordering uses native drag events plus arrow keys.
- State persists to localStorage; `storage` events sync tabs, and every write re-reads first.
- Alerts fire on a price crossing and persist `triggeredAt`. A target already met is rejected.

## Known limitations
- Each tab runs its own simulated feed, so prices differ between tabs (data syncs, prices don't).
- Native drag and drop does not work on many touch devices.
- Tests cover trading rules only, not the UI.
