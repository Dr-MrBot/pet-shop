# Balaji Pet Shop & Dog Kennel — Lucknow

Responsive website for **Balaji Pet Shop & Dog Kennel** (Jafar Khera, Krishna Nagar, Alambagh, Lucknow, UP 226023), hosted on GitHub Pages with local images, real embedded Google Maps customer reviews & photos, search & filtering, persisted favourites, detailed product/breed profiles, WhatsApp/Call inquiry modals, and a zero-database Owner Admin Panel.

## Live URLs

- **Website:** https://dr-mrbot.github.io/pet-shop/
- **Owner Admin Panel:** https://dr-mrbot.github.io/pet-shop/admin.html

## Pages & Data

- `index.html` — Homepage with hero banner, category search, Contact Us popover, promo banner, embedded Google Maps customer reviews (`4.9 · 68 Reviews`) with local customer photos & lightbox, and social links.
- `dogs.html` — Dog breeds with size/popularity filters, search, favourites, and clean **Inquiry** buttons.
- `cats.html` — Cats & kittens with breed/age/tier filters, search, favourites, and **Inquiry** buttons.
- `food.html` — Dog food, cat food, treats, dry food, and wet food gravy pouches.
- `accessories.html` — Toys, beds, collars, and leashes.
- `details.html` — Full pet/product profile page with synced favourites (`localStorage`), allowlisted back links, and direct inquiry.
- `data/products.json` — Single-file JSON catalog (no database required) loaded dynamically by all category and details pages.
- `admin.html` — Zero-database Owner Admin Panel to add/remove products and upload images directly to `Dr-MrBot/pet-shop` (via a GitHub fine-grained Personal Access Token stored only in `sessionStorage`—never committed to the repo) or preview locally and download `products.json`.

## Optional Live Google Reviews Backend (`server/`)

GitHub Pages runs the full frontend as a static site (it does not execute PHP or Node.js). To fetch all paginated live Google Business Profile reviews instead of the 5 embedded public reviews:

```bash
cd server
npm install
cp .env.example .env
# Fill GOOGLE_* values privately in server/.env (gitignored)
npm start
```

## Security Note

Never commit passwords, tokens, or `.env` files to a public GitHub repository. GitHub Pages does not execute `.php` files; serving a PHP file on GitHub Pages exposes its raw source code.