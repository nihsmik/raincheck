# Raincheck

**If it rains, you get paid.** Parametric rain cover for weddings, festivals and any day you can't move indoors.

**Live:** https://ephemeral-lokum-2f5bd7.netlify.app · **Repo:** https://github.com/nihsmik/raincheck

Pick a city and a date, choose what you pay, and see what you get back if rain at the station crosses your threshold. Prices come from live forecasts by six agencies (via Open-Meteo): the price per $1 of cover *is* the probability of rain, plus a small margin.

> MVP built for a software business course. Forecasts are live; balances are virtual credit with no cash value. Not an offer of insurance.

## What the MVP does

| | |
|---|---|
| **Accounts** | Email + password sign-up and login (Supabase Auth, no email confirmation). |
| **$10 welcome credit** | Granted by a database trigger the moment an account is created. |
| **Live pricing** | Hourly precipitation + probability from ECMWF, NOAA GFS, UK Met Office, JMA, DWD ICON and Météo-France via [Open-Meteo](https://open-meteo.com) (free, no key). Covers can be bought 2–15 days ahead. |
| **Covers (bets)** | Paid from the balance. The `place-bet` Edge Function re-prices from a fresh forecast on the server and the database debits the stake atomically, so the browser can't set its own price. |
| **Settlement** | Manual, in `/admin`: once a cover's window has closed, the admin sees measured rainfall for that window and clicks *Pay* or *No rain*. |
| **Withdrawals** | Users request one from `/wallet` (min $5). The amount is held immediately; the admin approves it, or rejects it and the credit returns. |
| **Deposits** | Button only. Clicks are logged as purchase intent. |
| **Referral** | Each user gets a code and share link. When an invited friend places a first cover, both get $5. |
| **AARRR dashboard** | `/admin` → Overview: acquisition, activation, retention, referral, revenue intent, plus clicks on unbuilt features. |

## Pages

- `/` Explore: live-priced covers for featured events
- `/quote` Build your cover: city, date, hours, rainfall threshold, premium → payout, 16-day outlook, per-agency forecasts
- `/cover/:id` Featured cover detail
- `/signup`, `/login` (`/signup?ref=CODE` pre-fills a referral code)
- `/checkout` → `/confirmation/:code` Pay from balance
- `/dashboard` My covers: live odds for active covers, settled history
- `/wallet` Balance, deposit, withdraw, referral code, transaction history
- `/admin` Admins only: AARRR, settle covers, withdrawals, users and manual credit
- `/how-it-works` Pricing formula and agency weights

## Stack

Vite · React 19 · TypeScript · Tailwind CSS v4 · React Router · Recharts · Framer Motion · Supabase (Postgres, Auth, Edge Functions) · Open-Meteo

```
src/                         React app
supabase/migrations/         Schema, row-level security, balance functions, admin RPCs, AARRR metrics
supabase/functions/place-bet Server-side pricing + atomic debit
supabase/functions/_shared   Cities, agencies, Open-Meteo client and pricing engine
                             (imported by both the app, via the @shared alias, and the Edge Function)
```

### How money moves

Balances live in `profiles.balance` with a `CHECK (balance >= 0)`. Clients can only read. Every change goes through `private.apply_tx()`, which updates the balance and appends to `transactions` (the ledger) together. The functions that call it:

| Function | Who | Effect |
|---|---|---|
| `handle_new_user` (trigger) | sign-up | +$10 `signup_bonus`, referral link recorded |
| `place_bet` | `place-bet` Edge Function only | −stake; first cover of a referred user → +$5 to both |
| `request_withdrawal` | user | −amount held, `withdrawals` row `pending` |
| `admin_settle_bet` | admin | won → +payout |
| `admin_process_withdrawal` | admin | rejected → +amount back |
| `admin_grant` | admin | ± manual adjustment |

### Pricing

For each agency: sum the model's hourly precipitation over your window, turn it into a chance of reaching your threshold (an S-curve around the threshold, averaged with the model's own precipitation probability where it publishes one), then blend 85/15 with climatology. The consensus is the weighted average over agencies whose run reaches the date; price = consensus × 1.2 × (1 + spread/2) + 3¢, clamped to 6–92¢. Code: `supabase/functions/_shared/quote.ts`.

## Run locally

```bash
npm install
npm run dev
```

## Backend (Supabase)

The project is linked to Supabase project `dintfcutieeptvwdfizs`. The app ships with the public URL and publishable key as defaults (`src/lib/supabase.ts`), so Netlify needs no environment variables. Override with `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env.local` if needed.

```bash
supabase db push --remote            # apply migrations
supabase functions deploy place-bet --use-api --no-verify-jwt
```

**Make someone an admin** (after they sign up): in the Supabase SQL editor run

```sql
update public.profiles set is_admin = true where email = 'you@example.com';
```

## Deploy to Netlify

Import the repo in Netlify. Build command `npm run build`, publish directory `dist`, SPA redirect: all in `netlify.toml` and `public/_redirects`.

## Earlier launch test

Before the MVP, the site was a front-end prototype that collected emails into a Google Sheet (`apps-script/`, no longer used by the app). The Reddit posting plan and XYZ hypotheses are in [`docs/LAUNCH.md`](docs/LAUNCH.md).
