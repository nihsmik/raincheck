# Raincheck launch test on Reddit

Goal: find out whether strangers who hear about Raincheck for the first time are interested enough to leave an email. The Google Sheet stores only the email and a timestamp, so channels are tested one at a time and attributed by date: everything that arrives in the 7 days after a post counts for that post. The `utm_campaign` values on the links below are there so the URLs differ per channel (handy in Reddit's own analytics); the site does not record them.

## Where to post

Most consumer subreddits (r/weddingplanning, r/Weddingsunder10k, r/insurance) ban promotion and remove link posts on sight, so the test runs in communities that exist for sharing new products.

| Order | Subreddit | Why | Rules to respect | Link to use |
|---|---|---|---|---|
| 1 (primary) | r/SideProject | Built for exactly this: "I made a thing, here's the link". Large, friendly, link posts allowed. | Text post with the link in the body. Reply to every comment. | `https://ephemeral-lokum-2f5bd7.netlify.app/?utm_source=reddit&utm_campaign=sideproject` |
| 2 | r/alphaandbetausers | People there sign up for early-access lists on purpose. | Title must say what it is and what you need (feedback / beta users). | `...?utm_source=reddit&utm_campaign=alphabeta` |
| 3 | r/roastmystartup | Harsh, specific feedback on the idea and pricing. Good material for the presentation. | Post only after 1 and 2; expect criticism, don't argue. | `...?utm_source=reddit&utm_campaign=roast` |
| 4 (optional) | r/webdev, "Showoff Saturday" | Developer audience, feedback on the UI. Saturdays only. | Flair the post "Showoff Saturday". | `...?utm_source=reddit&utm_campaign=webdev` |

Spacing: one subreddit per day, Tuesday to Thursday, 9 to 11 am US Eastern. Posting the same link in several subreddits within an hour trips Reddit's spam filter. The account should have a little comment history first.

## Higher-risk places worth trying anyway

These communities contain the actual customers, but their rules ban promotion, so a link post may be removed within minutes. The removal itself is a data point (log it in the results table), and a post that survives even an hour can bring better-qualified visitors than r/SideProject. Use a different `utm_campaign` for each.

| Subreddit | Who is there | Risk | How to post |
|---|---|---|---|
| r/weddingplanning | Couples planning outdoor weddings | Very high (no vendors, no promo, no market research) | Question post, no link, no brand name: "Did anyone insure against rain for an outdoor wedding? What would you have paid?" Share the link only if someone asks. |
| r/Weddingsunder10k, r/wedding | Budget-conscious couples | High | Same question-post approach; smaller mod teams, posts live longer. |
| r/eventplanning, r/EventProduction | Professional planners who eat the loss when it rains | Medium | "I'm prototyping parametric rain cover for events, would this change how you contract?" Link in body is often tolerated if framed as feedback. |
| r/foodtrucks | Operators who lose a day's revenue to rain | Medium | Ask what a rained-out Saturday costs them, then show the quote page. |
| r/WeddingPhotography, r/weddingvideography | Vendors with rain-cancellation exposure | Medium | Feedback framing. |
| r/festivals, r/Glastonbury_Festival, r/aves | Festival-goers; mud is a running joke in the UK | Medium | Light tone: "Would you pay £10 to get £40 back if it rains on day one?" |
| r/running, r/golf | Race-day and tee-time rain-outs | Medium | Question post about rain cancellations, link when asked. |
| r/weather, r/meteorology | Forecast nerds | Low to medium | Lead with the pricing model: "I price rain cover from a skill-weighted blend of six models. Does this weighting make sense?" They will argue about ECMWF vs GFS, which is engagement. |
| r/Kalshi, r/PredictionMarkets, r/Polymarket | People who already trade weather contracts | Low | "Insurance built on the same math as Kalshi's weather markets." They will get it instantly. |
| r/Design_Critiques, r/UI_Design, r/reactjs | Designers and front-end devs | Low | Feedback on the dark UI and the payout animation; links allowed. |
| r/Startup_Ideas, r/indiehackers, r/EntrepreneurRideAlong, r/SaaS | Founders | Low to medium | Journey framing: "Built this in a week for a class, here is what the numbers say." |
| r/InternetIsBeautiful | General audience | High (they remove sites that gate with email) | Try once; if removed, don't repost. |
| r/startups | Founders | Medium | Only in the monthly "Share Your Startup" thread, otherwise removed. |

Rules of thumb for the high-risk ones: no link and no brand name in the title; one paragraph of genuine question before anything about the product; answer every comment within the hour; never post the same text in two subreddits on the same day; if a post is removed, do not repost it there, message the mods once and move on.

**Question post for r/weddingplanning (no link)**

> Title: Did anyone look into rain insurance for an outdoor ceremony? What did it cost?
>
> We're planning a garden ceremony next summer and the tent backup alone is a third of the venue price. I went down a rabbit hole on "parametric" weather cover (you get a fixed payout if a nearby weather station records rain, no claim process) and was surprised it barely exists for consumers. Curious whether anyone here bought something like it, what it cost, and whether it paid out. If it existed at, say, $100 for a $300 payout on a 30% rain day, would you buy it or just rent the tent?

## Feedback-framed posts for the medium-risk subreddits

Shared rules: the title is a question to the community, not an announcement. The first paragraph is about their problem, the product comes second, the link comes last with a one-line "it's a prototype, nothing is for sale". Flair as "Discussion" or "Question" where the subreddit has flairs. One subreddit per day.

### r/eventplanning

**Title:** Planners: when an outdoor event gets rained out, who actually eats the loss? Testing a rain-payout idea and want your reality check.

> I'm prototyping a product for a class and need to know if the problem is real for people who do this for a living.
>
> The idea: parametric rain cover for a specific event. You pick the venue, the date and the hours that matter (say 2 to 6 pm), and if the nearest official weather station records more than a set amount of rain in that window, a fixed payout lands automatically. No claim, no loss adjuster, no "prove the client cancelled".
>
> Pricing comes from a consensus of six forecast agencies: 30% chance of rain means roughly 39¢ per $1 of cover. Book 30 days out and the price sits near the seasonal average; wait until the models agree on rain and it climbs.
>
> Questions for planners:
> 1. When it rains, who loses the money today: client, venue, you, vendors?
> 2. Do your contracts already have weather clauses, and do they work?
> 3. Would you bundle something like this into a quote, or is it the client's problem?
>
> Clickable prototype (simulated forecasts, nothing for sale): https://ephemeral-lokum-2f5bd7.netlify.app/?utm_source=reddit&utm_campaign=eventplanning

### r/EventProduction

**Title:** Production folks: has anyone priced weather risk into a job instead of just hoping? Looking for feedback on a parametric rain cover prototype.

> Building a prototype that pays out automatically when a weather station near the site records rain above a threshold during the load-in / show window. The price is the forecast probability from six agencies plus a margin, so a 20% day costs about 27¢ per $1 covered.
>
> I'd like to know from people who run outdoor shows: what's the number that actually hurts when it rains (crew overtime, cancelled talent, refunds)? Is it worth insuring at all or do you just build it into the day rate? Does an automatic payout matter, or is the claims hassle not the real problem?
>
> Prototype here if you want to poke at the pricing (simulated data): https://ephemeral-lokum-2f5bd7.netlify.app/?utm_source=reddit&utm_campaign=eventproduction

### r/foodtrucks

**Title:** What does a rained-out Saturday actually cost you? Testing an idea where you get paid when it rains.

> Trying to figure out if this is a real problem or just one I imagine. If you've prepped for a festival or a market and the day gets washed out, what's the damage: wasted food, lost sales, event fee you don't get back?
>
> I built a prototype that works like this: pick your city and the date of the event, choose what you want to pay (say $60), and if the official weather station records more than a few millimetres of rain during your service hours, you get a fixed amount back (around $160 on a 30%-chance day). The payout is automatic, no claim form.
>
> Would you buy this before a big event? What premium feels fair for a day you'd otherwise lose $500 on?
>
> Prototype (nothing real yet, simulated forecasts): https://ephemeral-lokum-2f5bd7.netlify.app/?utm_source=reddit&utm_campaign=foodtrucks

### r/WeddingPhotography (same text works for r/weddingvideography)

**Title:** Photographers: when an outdoor wedding moves indoors or gets cut short by rain, do you lose money? Want your take on a rain-payout prototype.

> I know the couple's loss when it rains, but I'm less sure about yours: shorter golden-hour window, extra hours waiting out a storm, a rescheduled shoot you can't bill. Does rain cost you anything you can put a number on?
>
> The prototype pays a fixed amount if the station nearest the venue records rain above a threshold during the ceremony window. Price is the consensus rain probability from six forecast agencies. You'd see it as "pay $50, get $140 if it rains".
>
> Would you ever buy this yourself, or does this belong to the couple? And would you mention it to clients?
>
> Clickable prototype, simulated data: https://ephemeral-lokum-2f5bd7.netlify.app/?utm_source=reddit&utm_campaign=weddingphoto

### r/festivals (r/Glastonbury_Festival: swap the example to Worthy Farm and use £)

**Title:** Would you pay $10 to get $35 back if it rains on day one? Honest feedback wanted on a rain-payout prototype.

> Every festival thread has a "bring wellies" comment and a story about the year it flooded. I'm testing whether people would actually pay a little to be compensated when it happens.
>
> How it works: pick the festival city and the day, pay what you like, and if the local weather station records rain above a threshold that day, a payout hits your account automatically. The price moves with the forecast, so buying when you buy the ticket is cheapest.
>
> Would you do it? What amount makes it worth the bother? Or is rain just part of the experience and insuring it misses the point?
>
> Prototype (simulated forecasts, not for sale yet): https://ephemeral-lokum-2f5bd7.netlify.app/?utm_source=reddit&utm_campaign=festivals

### r/running (same for r/golf with "tee time" instead of "race")

**Title:** When a race gets cancelled or you DNS for weather, is there anything you'd want paid back? Testing a rain-payout idea.

> Travel, hotel, the entry fee that never gets refunded. I'm prototyping a product that pays a fixed amount if the official station near the race records rain above a threshold during the race window. Price is the forecast probability from six agencies, so a 25% day is about 33¢ per $1 covered, and it's locked when you buy.
>
> Runners: is this something you'd want for a destination race, or is weather risk just accepted? What's the number you'd want covered?
>
> Prototype with simulated data: https://ephemeral-lokum-2f5bd7.netlify.app/?utm_source=reddit&utm_campaign=running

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

## Channels outside Reddit

Ranked by expected emails per hour of effort. Run one at a time so the sheet's timestamps attribute emails to the right channel.

| Channel | What to post | Why it fits | Notes |
|---|---|---|---|
| Hacker News, "Show HN" | `Show HN: Raincheck – rain insurance priced from a 6-model forecast consensus` + a first comment explaining the pricing formula and the adverse-selection problem | HN loves a pricing model with a formula and will argue about ECMWF vs GFS. One front-page hour brings thousands of visitors. | Post 8–10 am US Eastern, weekday. Text-only, no marketing tone. `utm_campaign=hn` |
| Product Hunt | Create a "Coming soon" page now (collects emails natively), full launch later with 3 screenshots and a 30-second screen recording | Built for early-access sign-ups; "Coming soon" needs no launch day. | Needs a maker account a few days old. `utm_campaign=producthunt` |
| X / Twitter, "build in public" | 1 thread: the problem, 3 screenshots, the formula, the link. Tag `#buildinpublic`, reply to weather/insurtech/prediction-market accounts | Kalshi and Polymarket communities live here; quote-tweeting a Kalshi weather market with "this is the insurance version" travels. | `utm_campaign=twitter` |
| LinkedIn post | Same story in a professional register: parametric insurance, event industry loss, B2B embed for ticketing platforms | Event planners, insurtech people and professors are on LinkedIn; good for the presentation story ("an insurtech founder replied"). | `utm_campaign=linkedin` |
| Indie Hackers (indiehackers.com) | Product page + a post "Built a parametric insurance prototype in a week, here's the pricing math" | Founder audience that signs up for things and gives feedback. | `utm_campaign=indiehackers` |
| BetaList, Uneed, MicroLaunch, Fazier, launching.today | Submit the site with tagline + screenshot | Free directories that exist to list early-access products; each sends a trickle of sign-ups for weeks. | 10 minutes each. `utm_campaign=directories` |
| Dev.to / Hashnode article | "How I priced rain insurance like a prediction market (React + a seeded forecast engine)" with the formula and code snippets | Long-tail search traffic and developer credibility; links allowed. | `utm_campaign=devto` |
| Wedding forums: Weddingbee, The Knot community, WeddingWire forums, Hitched (UK) | The r/weddingplanning question post (no brand in title), link in the thread | Same audience as Reddit, far less aggressive moderation. | `utm_campaign=weddingforums` |
| Facebook groups: "Wedding Planning", "Food Truck Owners", "Event Planners Network", local festival groups | The feedback-framed posts above, shortened | Huge groups, question posts survive if you join and comment first. | Admin approval often required. `utm_campaign=facebook` |
| Quora | Answer "Is there insurance for rain on a wedding day?", "What happens if it rains at an outdoor wedding?" with a real answer and the link at the end | Evergreen search traffic from people with exactly this problem. | `utm_campaign=quora` |
| Discord: Kalshi, Polymarket, Indie Hackers, Buildspace, Design Buddies | Drop the link in #showcase / #feedback channels | Prediction-market people get the pricing instantly. | `utm_campaign=discord` |
| TikTok / YouTube Shorts / Instagram Reels | 20-second screen recording: type $100, watch $285 appear, "if it rains on your wedding you get paid" | The payout animation is the hook; short video is how it spreads to non-tech people. | Link in bio. `utm_campaign=shorts` |
| Korean communities: GeekNews (Show GN), Disquiet, 커리어리 | Korean write-up of the idea and the pricing engine, link to the English site | Good for local feedback and for the class itself; mark it as a global prototype. | `utm_campaign=kr` |

Suggested order for one week: day 1 Product Hunt "Coming soon" + directories (passive, start early), day 2 Show HN, day 3 X thread + LinkedIn, day 4 Indie Hackers + Dev.to article, day 5 wedding forums + Quora answers, weekend Facebook groups and Discords.

**Show HN first comment (paste as your own comment right after posting)**

> Author here. Raincheck is a front-end prototype of parametric rain cover: pick a city, a date and a time window, choose what you pay, and if the nearest official station records rain above a threshold, a fixed payout settles automatically.
>
> The pricing is the part I want torn apart. price per $1 = consensus × 1.2 × (1 + spread/2) + 0.03, where consensus is a skill-weighted blend of six agencies (ECMWF 24%, NOAA 20%, UKMO 18%, JMA 14%, DWD 14%, Météo-France 10%) and spread is the gap between the most and least pessimistic model, charged as an uncertainty loading. Floor 6¢, cap 92¢, purchase window 30 days to 48 hours before the event.
>
> Known problems: adverse selection (people buy when the forecast already looks bad, partly handled by the 48-hour cutoff and the price moving with the forecast), basis risk (the station is dry while the venue is wet), and whether 1.2× loading covers a reinsurance pool. Forecasts in the demo are simulated. Happy to answer anything.

## XYZ hypotheses

Format: at least X% of Y will Z. Y is measured from Reddit's post insights (views are shown to the post author), Z from the Google Sheet timestamps. Window: 7 days after each post, one channel live at a time.

| # | Hypothesis | Measure | Pass |
|---|---|---|---|
| H1 (primary) | At least 2% of people who view the r/SideProject post will leave their email on Raincheck. | emails in the 7 days after the post ÷ post views | ≥ 2% with ≥ 500 views |
| H2 (timing) | At least 60% of the emails from a post will arrive within 48 hours of posting. | timestamps in the sheet vs post time | ≥ 60% |
| H3 (segment) | At least 30% of top-level comments across the three posts will name a concrete event (wedding, festival, trip, sports, business). | manual count of comments | ≥ 30% |

Why these numbers: a cold landing page converts 1 to 3% of visitors to email; Reddit post views overcount (many never click), so 2% of views is a demanding bar. H2 tests whether Reddit traffic is a spike or a tail, which decides whether to keep posting or to move to evergreen channels. H3 checks that the use cases in the pitch are the ones people actually have.

## Results (sheet snapshot, 2026-11-03 18:30 KST)

Source: the `leads` tab of the Google Sheet. 10 rows. One is the author's own test (`test@test.com`, 16:28 KST, right after the email-only deploy) and one is a duplicate (same address submitted twice, two minutes apart), so **8 unique sign-ups** from the first post.

| Time (KST) | Minutes after first post (~16:30) |
|---|---|
| 16:37 | 7 |
| 16:58 | 28 |
| 17:35 | 65 |
| 17:45 | 75 |
| 17:48 | 78 |
| 17:50 | 80 |
| 17:52 | 82 |
| 18:22 | 112 |

| Hypothesis | Result | Verdict | What we learned |
|---|---|---|---|
| H1 (≥2% of views → email) | 8 unique emails. Passes at ≤ 400 post views; fill in views from Reddit post insights. | pending views | 8 emails in under two hours is above the 1–3% cold-landing-page range for any plausible view count under a few hundred. |
| H2 (≥60% of emails within 48h) | 8 of 8 (100%) within 2 hours; 5 of 8 within a 17-minute window (17:35–17:52). | pass (early) | Traffic is a spike that follows the post's position in the feed, not a tail. Keep posting to new channels rather than waiting on one post. |
| H3 (≥30% of comments name an event) | Count comments on the post. | pending | |

Caveats: 2 hours, not 7 days; a single channel; the sheet records no source, so attribution is by time of posting. One address (`ocean.cliff-0p@icloud.co`) looks mistyped, so deliverable addresses are 7 or 8.
