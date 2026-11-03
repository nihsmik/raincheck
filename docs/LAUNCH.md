# Raincheck launch test on Reddit

Goal: find out whether strangers who hear about Raincheck for the first time are interested enough to leave an email. Every email lands in the Google Sheet with the button it came from (`source`), the page (`path`), the quote the person was holding (`context`) and the channel (`utm`).

## Where to post

Most consumer subreddits (r/weddingplanning, r/Weddingsunder10k, r/insurance) ban promotion and remove link posts on sight, so the test runs in communities that exist for sharing new products.

| Order | Subreddit | Why | Rules to respect | Link to use |
|---|---|---|---|---|
| 1 (primary) | r/SideProject | Built for exactly this: "I made a thing, here's the link". Large, friendly, link posts allowed. | Text post with the link in the body. Reply to every comment. | `https://ephemeral-lokum-2f5bd7.netlify.app/?utm_source=reddit&utm_campaign=sideproject` |
| 2 | r/alphaandbetausers | People there sign up for early-access lists on purpose. | Title must say what it is and what you need (feedback / beta users). | `...?utm_source=reddit&utm_campaign=alphabeta` |
| 3 | r/roastmystartup | Harsh, specific feedback on the idea and pricing. Good material for the presentation. | Post only after 1 and 2; expect criticism, don't argue. | `...?utm_source=reddit&utm_campaign=roast` |
| 4 (optional) | r/webdev, "Showoff Saturday" | Developer audience, feedback on the UI. Saturdays only. | Flair the post "Showoff Saturday". | `...?utm_source=reddit&utm_campaign=webdev` |

Spacing: one subreddit per day, Tuesday to Thursday, 9 to 11 am US Eastern. Posting the same link in several subreddits within an hour trips Reddit's spam filter. The account should have a little comment history first.

## Post 1: r/SideProject

**Title**

> I built "Raincheck": rain insurance priced like a prediction market. Pick a city and a date, pay $100, get $285 if it rains on your wedding.

**Body**

> Last year a friend's outdoor wedding got rained out. Vendors paid, nothing refunded, no insurance would have covered "it rained".
>
> So I built Raincheck. It's parametric: you pick a place, a date and the hours that matter, and if the official weather station records rain above your threshold, you get paid. No claim, no adjuster, the rain gauge decides.
>
> The part I'm most curious about is the pricing. Instead of an underwriter's guess, the price per $1 of cover is the consensus chance of rain from six forecast agencies (ECMWF, NOAA, UK Met Office, JMA, DWD, Météo-France), plus a small margin. 32% chance of rain means about 41¢ per $1. You type what you want to pay and see what you'd get back. Buy early, before the models converge on rain, and the price is locked.
>
> Live demo (dark mode, no sign-up needed to play with the quote): https://ephemeral-lokum-2f5bd7.netlify.app/?utm_source=reddit&utm_campaign=sideproject
>
> It's a front-end prototype with simulated forecasts, built with React + Tailwind. Honest questions I'd love answers to:
>
> 1. Would you buy this for a wedding, a festival, a trip? At what price?
> 2. Is "pay $100, get $285" clearer than "coverage $285 for a $100 premium"?
> 3. Which city should I add first?
>
> Roast the idea, the pricing or the UI. All of it helps.

Attach two screenshots: the quote page with the payout panel, and a cover card grid. Reddit posts with images get several times the views of text-only posts.

**Reply templates**

- "Isn't this just gambling?" → "Kalshi lets you bet on the weather. Raincheck is the hedge: you only buy it when you have something to lose on that day, and the payout is capped at what you chose to cover. Same math, opposite purpose."
- "Who pays out?" → "A risk pool plus reinsurance, like any parametric product (Arbol and Sensible Weather do this for travel and farms). The prototype doesn't move real money yet."
- "The forecast 30 days out is useless." → "Right, which is why 30 days out the price sits near the seasonal average. That's the cheap moment to buy. As the date nears and the models agree on rain, the price climbs."

## Post 2: r/alphaandbetausers

**Title**

> [Beta users wanted] Raincheck: get paid if it rains on your event. Looking for people planning an outdoor event in the next 6 months.

**Body**: the first three paragraphs of Post 1, then:

> I'm looking for early-access users to shape the launch: which cities, which rainfall thresholds, what payout sizes make sense. Leave your email on the site and I'll send the first real quotes when we go live. Link: https://ephemeral-lokum-2f5bd7.netlify.app/?utm_source=reddit&utm_campaign=alphabeta

## Post 3: r/roastmystartup

**Title**

> Raincheck: parametric rain insurance for weddings and festivals, priced from a 6-agency forecast consensus. Roast the pricing model.

**Body**: Post 1 body, with the three questions replaced by:

> What I'm unsure about: adverse selection (people buying only when the forecast already looks bad), whether 1.2× loading is enough, and whether consumers will ever trust a product where the gauge, not they, decides. Link: https://ephemeral-lokum-2f5bd7.netlify.app/?utm_source=reddit&utm_campaign=roast

## XYZ hypotheses

Format: at least X% of Y will Z. Y is measured from Reddit's post insights (views are shown to the post author), Z from the Google Sheet. Window: 7 days after each post.

| # | Hypothesis | Measure | Pass |
|---|---|---|---|
| H1 (primary) | At least 2% of people who view the r/SideProject post will leave their email on Raincheck. | leads with `utm_campaign=sideproject` ÷ post views | ≥ 2% with ≥ 500 views |
| H2 (hook) | At least 50% of emails will be left from the pricing flow (source `quote_buy`, `detail_buy` or `checkout_pay`) rather than from Log in / Sign up / footer. | count by `source` column | ≥ 50% of all leads |
| H3 (segment) | At least 30% of top-level comments across the three posts will name a concrete event (wedding, festival, trip, sports, business). | manual count of comments | ≥ 30% |

Why these numbers: a cold landing page converts 1 to 3% of visitors to email; Reddit post views overcount (many never click), so 2% of views is a demanding bar. H2 tests the core bet that seeing "pay $100, get $285" is what creates intent. H3 checks that the use cases in the pitch are the ones people actually have.

## Results template (fill in after 7 days)

| Post | Date | Views | Upvotes | Comments | Emails (by utm) | Conversion |
|---|---|---|---|---|---|---|
| r/SideProject | | | | | | |
| r/alphaandbetausers | | | | | | |
| r/roastmystartup | | | | | | |

| Hypothesis | Result | Verdict | What we learned |
|---|---|---|---|
| H1 | | pass / fail | |
| H2 | | pass / fail | |
| H3 | | pass / fail | |
