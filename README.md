<div align="center">
<img src="docs/banner.svg" alt="Synergy Sphere" width="100%">

<a href="https://jonnyrnr.github.io/Omni/"><img alt="demo live" src="https://img.shields.io/badge/demo-live-2dd4a7?style=for-the-badge&logo=githubpages&logoColor=fff"></a>
<a href="https://github.com/jonnyrnr/Omni/actions"><img alt="deploy" src="https://img.shields.io/github/actions/workflow/status/jonnyrnr/Omni/pages.yml?style=for-the-badge&label=build"></a>
<a href="LICENSE"><img alt="license MIT" src="https://img.shields.io/badge/license-MIT-22c55e?style=for-the-badge"></a>

<img alt="React" src="https://img.shields.io/badge/React-20232a?style=flat-square&logo=react&logoColor=61DAFB">
<img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=fff">
<img alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=fff">
<img alt="Tailwind" src="https://img.shields.io/badge/Tailwind-06B6D4?style=flat-square&logo=tailwindcss&logoColor=fff">
<img alt="Gemini" src="https://img.shields.io/badge/Gemini-8E75B2?style=flat-square&logo=googlegemini&logoColor=fff">

### A creative-tech services site with a working AV gear rental system: catalogue, bookings, inventory and maintenance tracking.

**[▶ Open the live app](https://jonnyrnr.github.io/Omni/)**

</div>

<p align="center"><img src="docs/demo.gif" alt="Synergy Sphere demo" width="820"></p>

Built for live-event and backline work: clients browse and request gear, while the admin side tracks every item's status, condition and repair history. Gemini adds gear recommendations per session type and an idea-to-concept "Visionarium".

## ✨ Features

- **Client catalogue**: browse PA, amps, instruments and accessories, filter by type and availability, build a booking request.
- **Admin inventory**: switch to Admin View to change status (Available / Rented / Maintenance) and condition per item.
- **Maintenance & repair log**: dated service history per item, with technician notes.
- **AI gear assistant**: pick a session type (live rock show, podcast, wedding…) and get a suggested kit from the actual inventory.
- **AI Visionarium**: turns a business idea into vision, mission, key features and a generated concept image.
- Marketing sections: services, A/V services, team, revenue model.

<table><tr><td width="50%"><img src="docs/screenshot.png" alt="Landing page"><br><sub>Landing page</sub></td><td width="50%"><img src="docs/av-rental.png" alt="A/V rental hub: client view with AI assistant"><br><sub>A/V rental hub: client view with AI assistant</sub></td></tr></table>

## 🧠 How it works

```mermaid
flowchart LR
  U[Client / Admin] --> UI[React 19 SPA]
  UI --> AV[AV rental hub<br/>client view / admin view]
  AV --> INV[(Inventory state<br/>data/gear.ts)]
  AV --> LOG[Maintenance log modal]
  UI --> VIS[AI Visionarium]
  AV -- session type --> GEM[Gemini 2.5<br/>services/geminiService.ts]
  VIS --> GEM
```

The Gemini client is created lazily on first AI use, so the whole site and the rental system run with no key at all. Inventory lives in React state seeded from `data/gear.ts`; gear art is generated SVG, so the demo has no external image dependencies.

```text
App.tsx                      layout + section routing
components/AVServices.tsx    rental hub (client/admin switch)
components/av/               GearCard, ClientView, AdminView, MaintenanceModal
components/VisionGenerator.tsx  AI Visionarium
data/gear.ts, gearArt.ts     sample inventory + generated product art
services/geminiService.ts    all Gemini calls
public/byok.js               demo-mode banner / bring-your-own-key
```

## 🚀 Run it

```bash
git clone https://github.com/jonnyrnr/Omni.git && cd Omni
npm install
echo "GEMINI_API_KEY=your_key" > .env.local   # optional, AI features only
npm run dev                                    # http://localhost:3000
npm run build                                  # static build in dist/
```
Every push to `main` rebuilds and redeploys the live site via GitHub Actions (`.github/workflows/pages.yml`).

### 🔑 AI features & your API key

The public demo ships **without any API key**. Everything except the AI buttons works out of the box; to try the AI features, click **Add key** in the demo bar and paste a free [Gemini API key](https://aistudio.google.com/apikey). It is stored only in your browser's `localStorage` and sent only to Google. For local dev, put `GEMINI_API_KEY=...` in `.env.local` instead.

> For a production deployment, move Gemini calls behind a small server proxy so no key ever reaches the browser.

## 🗺️ Roadmap

- [ ] Persist inventory and bookings (Supabase or Express + SQLite)
- [ ] Booking confirmations by email/SMS
- [ ] Move Gemini calls to a server proxy
- [ ] Barcode/QR check-in and check-out for gear

## 📄 License

MIT © Jonathan Wiese ([@jonnyrnr](https://github.com/jonnyrnr)). See [LICENSE](LICENSE).
