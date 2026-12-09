# Harsh Traders

Angular storefront adapted from the parent product template and the ten screens in `../traders/Harsh Traders website design.pdf`. The application is independent of the parent project when installed. Original files in the parent template are unchanged.

## Run locally

Use Node 22.22.3+ (22.x) or Node 24.15+.

```sh
npm ci
npm start
```

Open `http://localhost:4200`.

## Deploy to Vercel

1. Import this repository into Vercel manually.
2. Set **Root Directory** to **`trader`** (singular).
3. Select Angular. The checked-in `vercel.json` supplies build command `npm run build` and output directory `dist/harsh-traders/browser`.
4. Choose Node 22.x or 24.x. Use `npm ci` as the install command.
5. Add public build variable `SITE_URL` with your final HTTPS domain, such as `https://your-domain.in`. If omitted, the build uses Vercel's production URL, then its deployment URL. Local builds default to localhost.
6. Deploy. Pages are prerendered static HTML; no server or paid API is required.

Before accepting enquiries, set the public business fields in `src/app/config/site.config.ts`: `contact.whatsapp` (country code and digits, no spaces), `contact.phone`, `contact.address`, `contact.hours`, and optionally `contact.email`. The PDF supplies placeholders rather than actual contact details. Missing WhatsApp configuration produces an honest unavailable message and never a fake success.

Run `npm run build` followed by `npm run check:launch` to verify the domain and required contact fields. The launch check intentionally fails until these business details are supplied. Confirm the actual product grades, pack sizes, imagery rights, privacy policy and terms with the business before launch. The artwork is extracted from the supplied PDF; it is not independent photography of verified stock.

## Behaviour

- Home, products, four product detail pages, order list, wholesale, about, contact, privacy, terms and a custom 404.
- English/Hindi labels, searchable catalogue, category filters and shareable filter URLs.
- Pack sizes, quantity validation, per-pack order lines and persistent selections.
- Contact, wholesale and order forms create a WhatsApp message. The visitor must press **Send in WhatsApp**; opening WhatsApp does not confirm an order.
- Customer names, phone numbers and addresses are never stored in local storage or logged. Only product IDs, pack sizes and quantities are saved locally. No analytics or payment processing is enabled.
- Local WebP artwork, keyboard-accessible navigation, reduced-motion support, responsive layouts and prerendered SEO metadata.

## Verification

```sh
npm run build
npm test
npm run test:e2e
npm run check:launch
```

For browser tests, install Chromium with `npx playwright install chromium`, or set `PLAYWRIGHT_CHANNEL=msedge` to use installed Edge. PowerShell: `$env:PLAYWRIGHT_CHANNEL='msedge'`. Tests use port 4300 and manage their own server. The contact test assumes WhatsApp is not configured; update it to intercept the handoff when configuring a live number, without sending a real message.

`design/` contains the extracted reference screens. `tests/` covers responsive pages, Hindi search, order persistence, validation and mobile navigation. `src/app/core/orders.spec.ts` covers pack merging, quantity boundaries and WhatsApp encoding. Template services remain available for future extensions; the active storefront uses `OrderService` and `EnquiryForm`, not the template's mock lead or payment flows.

No Git operations or live deployment are performed by this project setup.
