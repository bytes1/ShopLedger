# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a CommonJS Node/Express application. `server.js` mounts the API and serves the browser app; `routes/` contains Express routers; `lib/` holds pricing, tax, inventory, orders, ledger, invoice, storage, dates, and reporting logic. `config.js` contains shop, tax, inventory, and coupon settings. The UI is in `public/index.html`, `public/js/`, and `public/css/`. Runtime records are stored in `data/db.json`. Printable invoices are rendered by `lib/invoice.js`; the architecture diagram is in `docs/architecture.svg`. There is no test directory or test suite currently configured.

## Build, Test, and Development Commands

- `npm start` — starts the Express app at the configured port (default 3000).
- `npm test` — currently a placeholder that prints “no test specified” and exits with an error; do not treat it as a passing test suite.
- No build, lint, or formatting scripts are configured. For a local change, start the app only when needed and manually verify the affected UI/API flow.

## Coding Style & Naming Conventions

Follow the existing JavaScript style: CommonJS `require`/exports, two-space indentation, semicolons, single-quoted strings, and camelCase for functions and variables. Keep HTTP parsing and response handling in `routes/`; put reusable business rules in `lib/`. Resolve product prices and tax inputs from server-side records rather than trusting client-submitted totals. Keep route paths and module filenames lowercase and descriptive (for example, `routes/orders.js`, `lib/pricing.js`).

## Testing Guidelines

There is no configured framework, coverage target, or test naming convention. For new business logic, add focused tests if a framework is introduced; meanwhile, manually verify relevant order, coupon, GST, inventory, Khata, and invoice behavior. Clearly report any untested changes.

## Commit & Pull Request Guidelines

Recent Git history uses short, lowercase, descriptive commit subjects (for example, “invoice page for accountant”). Keep commits similarly focused. PRs should describe the user-visible change, list verification performed, link the related issue when available, and include screenshots for UI changes. Call out data or tax calculation changes explicitly.

## Security & Data Handling

Do not commit credentials or real customer data. Treat `data/db.json` as mutable business data; preserve a backup before manual edits, and avoid including personal records in examples or screenshots. Keep configuration changes explicit and review tax or coupon effects before merging.

