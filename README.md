<div align="center">

# SonicScape Media · rental & web platform

<a href="https://jonnyrnr.github.io/Omni/"><img alt="live site" src="https://img.shields.io/badge/site-live-2dd4a7?style=for-the-badge&logo=githubpages&logoColor=fff"></a>
<a href="https://github.com/jonnyrnr/Omni/actions"><img alt="deploy" src="https://img.shields.io/github/actions/workflow/status/jonnyrnr/Omni/pages.yml?style=for-the-badge&label=build"></a>
<a href="LICENSE"><img alt="license MIT" src="https://img.shields.io/badge/license-MIT-22c55e?style=for-the-badge"></a>

**Audio gear rental and web development for SonicScape Media, Phoenix AZ.**

**[▶ Open the live site](https://jonnyrnr.github.io/Omni/)**

</div>

<p align="center"><img src="docs/screenshot.png" alt="SonicScape Media rental and web platform" width="820"></p>

One business, two services. Everything on the page works on GitHub Pages with no backend.

## What it does

- **Gear rental catalog**: 19 items (PA speakers, subs, monitors, mixers, wired and wireless mics, stands, cables, lighting, DJ controller, projector) with day and week rates and the number of units owned.
- **Date-based availability**: pick start and end dates and every item shows how many units are free for exactly those days, based on existing bookings and any dates the owner has blocked.
- **Packages**: speech PA, party/DJ and live band kits, added to the request in one tap.
- **Rental request**: quantities, delivery/setup, on-site tech hours, estimated total and deposit. Validated form, then it opens the visitor's email app with the full request addressed to SonicScape Media (`mailto:`), and keeps a copy under **My requests**. No fake checkout and no card on the site.
- **Web development**: four packages (landing page, business site, web app/booking system, care plan) and a quote request that is sent the same way.
- **Gear planner**: built-in rules turn event type, headcount, indoor/outdoor, wireless mics and lighting into a kit list from what's in stock. Works with no key. With a Gemini key (🔑 button, saved in the browser only) "Refine with AI" asks Gemini for a kit using only catalog IDs; errors from Google are shown as-is.
- **My requests**: resend, copy, download or delete requests saved in this browser.
- **Owner tools** (footer link, or `#owner`): block units for repairs or outside bookings so the catalog shows them unavailable. Saved in the browser on the device the owner quotes from; export as CSV.

## Edit the catalog

Everything (gear, quantities, rates, packages, existing bookings, delivery and tech prices, contact email) is in [`data/catalog.ts`](data/catalog.ts). Push to `main` and GitHub Actions rebuilds the site.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in dist/
```

## Limits

- No server: requests go out by email from the visitor's own mail app, and "My requests" and owner blocks live in that browser's localStorage. A shared booking calendar would need a backend (Supabase, Firebase or a small API).
- Rates and package prices are starting points; set real ones in `data/catalog.ts`.

MIT licensed.
