# Balaji Pet Shop & Dog Kennel — Lucknow

Responsive static website for **Balaji Pet Shop & Dog Kennel** (Alambagh, Lucknow), featuring local imagery, fast search & filtering, persisted favourites, detailed pet/product profiles, direct WhatsApp & phone inquiry modals, and an optional secure Node.js proxy for live Google Business Profile reviews.

## Live Site

Hosted via GitHub Pages at:
https://dr-mrbot.github.io/pet-shop/

## Pages

- `index.html` — Homepage with hero banner, category search, contact popover, promo banner, location link, social links, and Google Reviews modal.
- `dogs.html` — 16 dog breeds with size/popularity filters, search, favourites, and quick WhatsApp/Call inquiry.
- `cats.html` — 7 cats & kittens with breed/age/tier filters, search, favourites, and quick inquiry.
- `food.html` — Dog food, cat food, treats, dry food, and wet food gravy pouches with category & type filters.
- `accessories.html` — Toys, beds, collars, and leashes with category & type filters.
- `details.html` — Full pet/product profile view with highlights, care notes, synced favourites (`localStorage`), allowlisted back navigation, and direct inquiry.

## Optional Live Google Reviews Backend

GitHub Pages serves the frontend as a static site (all browsing, search, filtering, favourites, details, and WhatsApp/Call/Maps actions work fully). To load live Google Business Profile reviews:

1. Use Node.js 18+ inside `server/`:
   ```bash
   cd server
   npm install
   cp .env.example .env
   ```
2. Fill in `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`, `GOOGLE_ACCOUNT_ID`, and `GOOGLE_LOCATION_ID` privately in `server/.env` (never commit `.env`).
3. Start the server:
   ```bash
   npm start
   ```
   `server/server.js` allowlists only public site assets (never exposing `server/.env` or backend files) and serves `/api/google-reviews`.

## Placeholders to Fill Later

- **Email Us** option in the Contact popover (disabled until shop email is added).
- **Facebook & YouTube** links in the footer (show a coming-soon notice until URLs are provided).