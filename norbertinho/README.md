<!-- v0.2 -->
# norbertinho

An offline-first progressive web app (PWA) for tracking travel expenses on your phone. It is designed mainly for iPhone Safari (tested for compact screens such as the iPhone 13 mini) and installs to the home screen. Data lives on the device first and syncs to a Google Sheet through a Google Apps Script that you own.

## Features

- **Trips and cities.** Create trips with one or more cities. Each city has a country and a currency.
- **Expense register.** Log the city, place, description, currency, amount, category and date. Expenses can be edited and deleted.
- **Categories (Portuguese).** experiência, comunicação, transporte, hospedagem, alimentação, saúde, compras, saques.
- **Totals.** Per-city and per-trip totals, grouped by currency.
- **CSV export.** Choose the column separator (`;` or `,`) and the decimal style (`12,50` or `12.50`), then save or share the file through the native share sheet.
- **JSON backup and restore.** One file per trip. Restoring merges with existing data and keeps conflicting records instead of overwriting them.
- **Internal copy (OPFS).** Every trip is mirrored to the browser's private file storage and recovered automatically if the main database is lost.
- **Spreadsheet sync.** Changes are queued locally and sent to a Google Sheet in batches. The app works fully offline.
- **Accounts.** Sign-in is handled by the Apps Script. Passwords are stored as salted PBKDF2-HMAC-SHA256 hashes (8,000 iterations). Eight failed attempts lock an account for 15 minutes. Changing the password revokes every session.
- **Install and update helpers.** An install notice for Safari, a persistence request, and an in-app "check for update" button with a reload prompt.
- **Visual identity.** A neobrutalist style with hard shadows, thick outlines, a fixed bottom menu and custom confirmation dialogs. It uses plain CSS and inline SVG icons, with no UI libraries.

## Project structure

| File | Purpose |
| --- | --- |
| `index.html` | Login screen, the four app pages (register, expenses, trip, settings) and the confirmation dialog |
| `style.css` | Design tokens and all styling |
| `app.js` | UI logic, trips, expenses, CSV, backup and restore, storage status, updates |
| `db.js` | IndexedDB access, sync queue, OPFS mirror helpers |
| `sync.js` | Communication with the Google script and the merge rules |
| `opfs.js` | Web Worker that reads and writes the OPFS copy |
| `sw.js` | Service worker (offline cache and version reporting) |
| `config.js` | Holds `SCRIPT_URL`, the address of your Apps Script web app |
| `manifest.webmanifest` | PWA manifest |
| `icons/` | `icon-180.png`, `icon-192.png`, `icon-512.png` (required by the manifest and service worker) |

## Setup

### 1. Google Apps Script

1. Create a new Google Apps Script project.
2. Paste the Google Apps Script source code into the editor.
3. Run `prepareSpreadsheet` once and authorize access. It creates the spreadsheet with the `trips` and `expenses` tabs. Run `spreadsheetUrl` any time to see its address in the logs.
4. Create your users. Put `configureUser("username", "a-password-with-10-or-more-characters");` calls inside `prepareUsers`, run it once, then empty the function again. Usernames use `a-z`, `0-9`, `.`, `_` and `-` (3 to 32 characters).
5. Deploy the project as a **Web app**, running as you, with access for anyone who has the link. Copy the web app URL.

### 2. Front end

1. Set `SCRIPT_URL` in `config.js` to your web app URL.
2. Make sure the `icons/` folder contains the three PNG files.
3. Host the static files over **HTTPS** (for example GitHub Pages, Netlify or Cloudflare Pages). Service workers, OPFS and the share sheet require a secure context.

### 3. Install on iPhone

Open the site in Safari, tap **Share**, then **Add to Home Screen**. Safari erases data of sites that are not installed after roughly 7 days without use, so installing is strongly recommended. The settings page shows whether the app is installed and whether persistent storage was granted.

## How sync works

- Every save writes the record and a queue entry in one IndexedDB transaction.
- The app sends queued items in batches of 50, and the script accepts up to 200 per request. It receives newer records using a numeric cursor (`seq`).
- A record is identified by `id` and `creationMark`. The same mark means the same record, and the most recent `updatedAt` wins. A different mark with the same id is treated as a conflict, and both versions are kept.
- Deletes are soft deletes (`deletedAt`), so they sync like any other change.
- The script validates every field it receives and reports rejected records back to the app.

## Updating the app

Edit the files, then bump `VERSION` in `sw.js`. The new service worker installs, the app shows a "reload now" notice, and the settings page shows the running version.

## Data format notes

- Amounts are stored as strings with a comma and two decimals (for example `12,50`).
- The IndexedDB database is named `norbertinho` (schema version 2). Its stores are `session`, `trips`, `expenses` and `queue`.
- The backup file format is `norbertinho-backup`, version 1.
- The spreadsheet keeps the full record as JSON in column E, plus readable columns for review.

## Limitations

- The app is built for a small, trusted group of users. Sessions are tokens stored in Apps Script properties (up to 30 active tokens).
- Sync depends on Google Apps Script quotas and latency.
- iOS may still evict storage in some situations, so make backups regularly.
