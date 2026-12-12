# Stockora

Stockora is a browser-local inventory, purchasing and sales operations workspace for the fictional **Valtessa Industrial Supplies**. The included suppliers, customers, products, orders and movements are synthetic.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Build the static production files with `npm run build`; the output is in `dist/`.

## Data and deployment

All records live in one versioned `localStorage` entry (`stockora-state-v2`) in the current browser. Purchase receipts, sales reservations and dispatches, adjustments and warehouse transfers update shared product/warehouse balances and append movement records. Money is stored in integer cents. Settings → Reset local data restores the original synthetic records.

For static hosting, upload the contents of `dist/` to any static file host and serve `index.html`. No server, database, account, API key or external integration is needed. Browser data is device and profile specific and is not synchronized or backed up. This architecture is suited to a single local workspace, not concurrent multi-user operations.

## Verification

`npm run build` runs TypeScript checks and the production build. `npm run verify` runs focused checks for partial and final receipt, duplicate receipt rejection, sales reservation and dispatch, completion without a second deduction, transfer conservation, movement reconciliation and local data reload.
