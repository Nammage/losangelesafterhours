# LosAngelesAfterHours

Marketing site for a Los Angeles business phone number that keeps answering after hours.

## Files

- `index.html` – the whole site (markup, styles and script in one file, no build step)
- `api/lead.js` – Vercel serverless function that receives the "Request my number" form

## Deploy to Vercel

From this folder:

```
npx vercel          # preview deploy
npx vercel --prod   # production
```

Or push the folder to a GitHub repo and import it at vercel.com/new. No framework preset or build command is needed.

## Where leads go

Each form submission is written to the function logs (`NEW_LEAD ...`). To route leads to Slack, Zapier, Make or a CRM, add an environment variable in the Vercel project:

```
LEAD_WEBHOOK_URL = https://...
```

Each lead is POSTed there as JSON (with a `text` field, so a Slack incoming webhook works as-is).

## Before launch

- Confirm the feature list and FAQ answers match what the service actually does.
- Pricing: Starter $29/month (75 minutes) and Business $99/month (200 minutes). Confirm the Starter minutes and decide what happens when a plan runs out of minutes.
- The calls in the hero inbox are examples and use fictional 555-01XX numbers.
- The font (Geist) loads from Google Fonts.
