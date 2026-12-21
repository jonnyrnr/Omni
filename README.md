# Synergy Sphere — AV Gear Rental & Creative Services Platform

A React + TypeScript web app for a creative-tech services company: a landing site for the business plus a working **AV gear rental system** (client catalogue, admin inventory, maintenance log) and Gemini-powered tools for brainstorming and gear recommendations.

<!-- Screenshot: add a capture of the running app at docs/screenshot.png and uncomment the line below -->
<!-- ![Screenshot](docs/screenshot.png) -->

## Features

- **AV gear rental — client view:** browse the catalogue (PA systems, amplifiers, instruments, accessories), filter by type and availability, and send a booking request.
- **AV gear rental — admin view:** manage inventory, item status and condition, plus a **maintenance & repair history** log per item.
- **AI gear recommendations:** describe a session type and get suggested gear from the inventory (Gemini).
- **AI Visionarium:** turn a business idea into a creative vision, mission statement, key features and a generated concept image (Gemini text + image).
- Marketing sections: services, team, monetization model.

## Tech stack

React 19 · TypeScript · Vite 6 · `@google/genai` (Gemini 2.5 Flash / Pro / Flash Image)

## Getting started

**Prerequisites:** Node.js 18+ and a free [Gemini API key](https://aistudio.google.com/app/apikey) for the AI features.

```bash
npm install
cp .env.example .env.local   # or create .env.local
# then put your key in .env.local:
# GEMINI_API_KEY=your_key_here
npm run dev                  # http://localhost:3000 (or the port Vite prints)
```

Production build:

```bash
npm run build && npm run preview
```

> **Security note:** Vite inlines `GEMINI_API_KEY` into the browser bundle, so this setup is for local use and demos. For a public deployment, move the Gemini calls behind a small server/proxy so the key never ships to the browser. Never commit `.env.local`.

The site and the gear rental views work without a key; only the AI buttons need it.

## Project structure

```
App.tsx                     page layout & routing between sections
components/AVServices.tsx   AV rental hub (client/admin switch)
components/av/              GearCard, client view, admin view, maintenance modal
components/VisionGenerator.tsx  AI Visionarium
data/gear.ts                sample inventory
services/geminiService.ts   all Gemini calls
```

## Status

Builds and type-checks cleanly (`npm run build`, `tsc --noEmit`). Inventory and bookings are kept in memory (sample data in `data/gear.ts`).

**Next steps:** persist inventory/bookings (e.g. Supabase or a small Express + SQLite API), real booking notifications, and moving Gemini calls server-side.

## License

MIT — see [LICENSE](LICENSE).
