# Balaji Pet Shop & Dog Kennel — Lucknow

Responsive glassmorphism website for **Balaji Pet Shop & Dog Kennel** (Jafar Khera, Krishna Nagar, Alambagh, Lucknow, UP 226023).

## Live Website (GitHub Pages)
- **URL:** https://dr-mrbot.github.io/pet-shop/

## Highlights
- **Unified Glassmorphism UI** — Frosted translucent surfaces, warm-peach & sky-blue ambient backdrop, crisp inline SVG icons (zero emojis), and full mobile-to-laptop responsiveness.
- **2-Second Animated Loading Screen** — Orbiting gradient SVG ring, animated paw emblem, and shimmering progress bar on opening `index.html`.
- **Real Google Maps Reviews & Photos** — `4.9 / 5` rating (`68` Google Reviews), 5 extracted public reviews with local avatars, owner replies, 7 customer review photos, and 5 local shop gallery photos with click-to-zoom lightbox.
- **Dynamic Catalog & Categories** — Single-source JSON files (`data/catalog.json`, `data/categories.json`, `data/reviews.json`), search, filters, `localStorage` favourites, and direct WhatsApp/Call inquiry modals.
- **Admin Portal (`admin-login.html` / `admin.html`)** — Add/edit/remove catalog items, add/delete custom categories, manage reviews & photos, and change admin email/password stored as a salted **`scrypt` hash** in `data/admin.json` (no database used).

## Running Full Site + Admin Backend Locally
```bash
cd server
npm install
npm start
```
Then open:
- Website: `http://localhost:3000`
- Admin Portal: `http://localhost:3000/admin-login.html`

> **Note on Hosting:** GitHub Pages hosts the complete static storefront (`index.html`, category pages, details page, Google Maps reviews & photos, search, filters, favourites, WhatsApp/Call). Because GitHub Pages does not run Node.js, the Admin login/save API (`server/server.js`) runs locally or on any Node.js host (Render, Railway, Fly.io). Private files (`data/admin.json`, `server/.env`, `server/.session_secret`, `server/node_modules/`) are excluded via `.gitignore`.
