# Raincheck

**If it rains, you get paid.** Parametric rain cover for weddings, festivals and any day you can't move indoors.

**Live:** https://ephemeral-lokum-2f5bd7.netlify.app · **Repo:** https://github.com/nihsmik/raincheck

Pick a city and a date, choose what you pay, and see what you get back if the official rain gauge crosses your threshold. Prices are derived from a consensus of six forecast agencies, the way a prediction market prices an outcome: the price per $1 of cover *is* the probability of rain, plus a small margin.

> Front-end prototype built for a software business course. All forecasts, prices and payouts are simulated. Not an offer of insurance.

## The idea

| Traditional event insurance | Raincheck |
|---|---|
| Prove your loss, file a claim, wait weeks | A rain gauge reading settles it automatically within 24h |
| Opaque pricing | Price = consensus chance of rain × 1.2 + 3¢, shown as ¢ per $1 |
| One underwriter's view of the weather | Six agencies (ECMWF, NOAA, UK Met Office, JMA, DWD, Météo-France) weighted by skill, disagreement visible and priced |
| Buy whenever | Buy early at near-climatology prices, lock the price before models converge on rain |

## Pages

- `/` Explore: live-priced covers for popular events, category tabs
- `/quote` Build your cover: city, date, hours, rainfall threshold, premium → animated payout
- `/cover/:id` Cover detail: probability chart, per-agency forecast, rules, activity, buy panel
- `/checkout` → `/confirmation/:id` Mock purchase flow (policy stored in localStorage)
- `/dashboard` My covers: active covers with live odds, settled history
- `/how-it-works` Pricing formula and agency weights

Every "commit" action (buy, pay, sign up, log in, watch, share, download…) opens an email-capture modal. Once an email is captured the action proceeds and the modal never shows again for that browser.

## Stack

Vite · React 19 · TypeScript · Tailwind CSS v4 · React Router · Recharts · Framer Motion · lucide-react

No backend. Forecasts come from a deterministic seeded generator (`src/lib/pricing.ts`) so the same city + date always shows the same numbers, and dates are computed relative to today so the demo never goes stale.

## Run locally

```bash
npm install
npm run dev
```

## Deploy to Netlify

Import the repo in Netlify. Build command `npm run build`, publish directory `dist`, SPA redirect: all in `netlify.toml` and `public/_redirects`. No environment variables needed.

## Email capture → Google Sheets

Leads are POSTed to a Google Apps Script web app that appends a row to a Google Sheet.

1. Put your Google Sheet's ID in `SHEET_ID` at the top of [`apps-script/Code.gs`](apps-script/Code.gs). A `leads` tab with a header row is created on the first request.
2. Open Apps Script (Extensions → Apps Script from the sheet), paste the file, save.
3. Deploy → New deployment → Web app → Execute as **Me**, access **Anyone**. Copy the URL. If you change the code later, Deploy → Manage deployments → edit → **New version**, or the web app keeps serving the old code.
4. Open the URL in a browser. `{"ok":true,"leads":0}` means it works.
5. Paste the URL into `SHEETS_ENDPOINT` in `src/lib/leads.ts`. An empty string switches the modal to demo mode (console only).

Each row records: timestamp, email, source (which button), path, context (the quote they were holding), referrer, UTM query string, language, screen size, user agent. That is enough to test hypotheses like *"X% of visitors from channel Y will leave an email after seeing a quote"*.

## Launch test

The Reddit posting plan, post copy and XYZ hypotheses are in [`docs/LAUNCH.md`](docs/LAUNCH.md). Each channel link carries `utm_source` / `utm_campaign`, which the modal records in the `utm` column of the sheet.

## Project structure

```
src/
  components/   Nav, Footer, EmailGate (modal), PayoutPanel, RainScene, charts, cards
  pages/        Home, Quote, CoverDetail, Checkout, Confirmation, Dashboard, HowItWorks, NotFound
  lib/          pricing engine, seeded RNG, formatting, policy store, lead submission
  data/         cities + monthly rain climatology, forecast agencies, featured events
apps-script/    Google Apps Script web app that appends leads to the sheet
```
