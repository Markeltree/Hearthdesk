# Hearthdesk

A real estate office manager: properties, agents, customers, orders, payments, reviews and a calendar.
Built with React 18, Vite and React Bootstrap. It runs fully in the browser, with no server.

## Run it

Needs Node 20 or newer.

```bash
npm install
npm run dev       # development server
npm run check     # lint, tests and production build
npm run preview   # serve the production build from dist/
```

Sign in with **Try the demo account**, or create your own account.
To start with your own records, use **Settings > Start empty**.

## How the records work

- A property's status is never typed in. It follows its orders: Pending or Confirmed makes it Reserved, Completed makes it Sold or Rented, and Cancelled or Ended makes it Available again.
- A property can have only one active order.
- Payments (Paid plus Pending) cannot add up to more than the order amount.
- A property, agent or customer used by an order cannot be deleted. Neither can an order that has payments.

These rules are in `src/store/db.js` and are covered by `src/store/db.test.js`.

## Where data is kept

Records, photos and accounts are saved in the browser (IndexedDB). This means:

- Another browser or computer has its own separate data. Move records with **Settings > Download backup / Restore backup**.
- Clearing site data erases everything.
- Sign-in separates users on one computer; it is not real security. Add a server before storing sensitive data or sharing records between people.
- Forgotten passwords cannot be recovered.

Hosting needs HTTPS (or localhost), because password hashing uses the browser's crypto API. Send all paths to `index.html` so page links work after a reload. Icons and the font load from Iconify and Google Fonts, so they need internet access.

## Folders

| Folder | Contents |
| --- | --- |
| `src/config` | Product name, dropdown options, status colours |
| `src/store` | Business rules, sample data, browser storage, statistics |
| `src/auth` | Accounts and sign-in |
| `src/layouts` | Sidebar, top bar, theme |
| `src/components/ui` | Shared table, form fields, dialogs |
| `src/pages` | One folder or file per screen |

To add a backend, replace the functions in `src/store/DataProvider.jsx` and `src/auth/AuthProvider.jsx` with API calls. The pages do not touch storage directly.

The theme is based on the Lahomes admin template; its licence applies.
