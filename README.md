# Dwij AI QA Automation Assignment

This repository contains two independent assignment parts:

1. **SauceDemo UI automation** (`part-1-ui/`) using TypeScript, Playwright Test, and Page Objects.
2. **CSV record comparison** (`part-2-data-comparison/`) using plain TypeScript and Node.js with zero Playwright dependency.

The UI tests use the public SauceDemo practice site. The comparison script runs without
opening a browser.

## Technology

- TypeScript with strict type checking
- Playwright and Playwright Test (Part 1 UI automation only)
- Page Object Model for UI screens
- Node.js & TypeScript (Part 2 CSV loading and comparison)
- JSON test data and CSV comparison samples
- Environment variables and `part-1-ui/playwright.config.ts`
- Playwright HTML reporter (Part 1)
- npm, Git, and GitHub

## Install and run

### Part 1: UI automation

From the project root, run:

```powershell
npm ci
npx playwright install chromium
npm run test:ui
```

### Part 2: Data comparison

From the project root, run the sample CSV comparison:

```powershell
npm ci
npm run run:comparison
```

To run both parts, use `npm test`. Run `npm run typecheck` to check all TypeScript
files. After a UI test run, open the HTML report with `npm run test:ui:report`.

## Configuration

`part-1-ui/playwright.config.ts` reads these environment variables for Part 1:

| Variable | Default | Purpose |
| --- | --- | --- |
| `BASE_URL` | `https://www.saucedemo.com` | Application URL used by UI tests |
| `BROWSER` | `chromium` | Browser: `chromium`, `firefox`, or `webkit` |
| `HEADLESS` | `true` | Set to `false` to show the browser |

Set variables in the shell or CI environment before running UI tests.
`part-1-ui/.env.example` documents the values; no additional environment-loading
dependency is used.

For example, in PowerShell:

```powershell
$env:HEADLESS = "false"
npm run test:ui
```

Each UI test receives an isolated Playwright context. Failed tests save a screenshot,
and Playwright writes an HTML report to `part-1-ui/playwright-report/`.

## Folder structure

```text
project-root/
├── package.json
├── tsconfig.json
├── .gitignore
├── part-1-ui/
│   ├── .env.example
│   ├── playwright.config.ts
│   ├── fixtures/
│   ├── pages/
│   ├── test-data/
│   ├── tests/
│   └── utils/
└── part-2-data-comparison/
    ├── csv-loader.ts
    ├── compare-records.ts
    └── data/
```

- **`part-1-ui/playwright.config.ts` & `part-1-ui/.env.example`** isolate all
  Playwright configuration, environment settings, and test output inside Part 1.
- **`part-1-ui/pages/`** keeps screen locators and actions in the Login, Products,
  Cart, and Checkout page objects.
- **`part-1-ui/fixtures/`** provides those page objects to tests while preserving
  Playwright's per-test isolation.
- **`part-1-ui/test-data/`** stores all UI test inputs in `test-data.json` (login
  cases, standard/slow user credentials, checkout product names, and customer info)
  with typed loading in `test-data.ts`. Product prices are read from the application,
  not stored here.
- **`part-1-ui/tests/`** contains business-level login, sorting, checkout, and slow-user
  scenarios.
- **`part-1-ui/utils/`** contains shared currency parsing for accurate money arithmetic.
- **`part-2-data-comparison/csv-loader.ts`** reads CSV files into row arrays (`loadCsv()`).
- **`part-2-data-comparison/compare-records.ts`** contains `compareRecords()` and
  `formatReport()`, and runs the sample CSV comparison when executed via
  `npm run run:comparison`. It has no dependency on Playwright or UI code.
- **`part-2-data-comparison/data/`** contains the supplied expected and actual CSV data.
- Root `package.json` and `tsconfig.json` provide shared workspace scripts and typechecking.

## UI scenarios

- One parameterized login flow covers `standard_user`, `locked_out_user`, a wrong
  password, and `visual_user`.
- Product sorting reads every displayed price and verifies ascending order.
- Checkout adds two named products, checks the badge and cart contents, then reconciles
  the displayed subtotal and final total.
- The slow-user scenario confirms the product list loads for `performance_glitch_user`.

## Locator and wait strategy

The tests prefer accessible roles and labels for login fields, buttons, headings, and
the sort control. Product names scope actions to the correct card. SauceDemo does not
provide stable test IDs for its displayed prices, cart badge, and cart rows, so those
specific elements use the application's existing CSS classes inside their page objects.
This keeps selectors centralized and avoids position-based selection.

Playwright automatically waits for actions to become actionable. Assertions use
condition-based `expect` checks for visible content, cart counts, and totals.
There are no fixed sleeps or `waitForTimeout` calls. Money is converted to integer cents
before arithmetic to avoid floating-point rounding.

## Part 2 sample comparison

Running `compareRecords(expected, actual, 'policy_id')` on the supplied CSV files gives:

```text
Missing: P1004
Unexpected: P1006
Mismatched:
- P1003.premium: expected "980.00", actual "890.00"
- P1005.status: expected "Active", actual "Cancelled"
```

P1004 is missing from the actual file; P1006 appears only in the actual file. P1003's
premium and P1005's status differ. P1001 and P1002 are not reported because case and
outer spaces in text are ignored and numeric strings such as `1500.00` and `1500` compare
as numbers. The comparison function returns this information; the formatter creates the
readable text separately.

## Assumptions and limitations

- SauceDemo is a public external practice site, so test runs depend on its availability.
- Its published shared practice password is used only with the public practice accounts.
- Record keys and text fields are compared after trimming and case-folding; ordinary
  decimal values are compared numerically.
- CSV values are loaded as strings and retain their original values in mismatch output.
  The loader parses comma-separated rows, trims header and cell values, and reports
  empty files or mismatched column counts.
- The checkout test uses the first and last name fields because SauceDemo requires both,
  along with a postcode.

## Future improvements

- Run the UI suite in additional browsers in CI after the default Chromium run is stable.
- Add CI workflow configuration and publish HTML reports as build artifacts.
- Extend CSV format coverage if future input files require additional CSV conventions.

## AI tools

GitHub Copilot and Antigravity AI coding assistants were used to help review the
assignment requirements, refine the folder structure, and draft/simplify code and
documentation.
