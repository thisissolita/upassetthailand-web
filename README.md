# upassetthailand.com

Website for UP Asset Thailand (Next.js, deployed on Vercel).

- Pages are generated from the design files made in the Claude design canvas: `npm run convert -- <folder of .dc.html files>` writes `src/generated/`.
- Leads from every form go to `/api/lead`, which appends a row to the Google Sheet through the Apps Script in `docs/leads-apps-script.gs` (env: `LEADS_WEBHOOK_URL`, `LEADS_SECRET`).
- Optional env: `NEXT_PUBLIC_GA_ID` (GA4), `NEXT_PUBLIC_META_PIXEL_ID`.
