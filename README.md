# upassetthailand.com

Website for UP Asset Thailand (Next.js, deployed on Vercel).

- Pages are generated from the design files made in the Claude design canvas: `npm run convert -- <folder of .dc.html files>` writes `src/generated/`.
- Leads from every form go to `/api/lead`, which appends a row to the Google Sheet through the Apps Script in `docs/leads-apps-script.gs` (env: `LEADS_WEBHOOK_URL`, `LEADS_SECRET`).
- Optional env: `NEXT_PUBLIC_GA_ID` (GA4), `NEXT_PUBLIC_META_PIXEL_ID`.

## Languages and phones (added Dec 2026)
- Every page exists in English (`/`), Thai (`/th`), Chinese (`/zh`), Russian (`/ru`) and Myanmar (`/my`).
- Translations live in `src/i18n/<language>.json`: the English text on the left, the translation on the right.
  After changing a design or a translation, run `node scripts/convert.mjs <design folder> --extract`;
  it rebuilds every page and lists any English text that still has no translation.
- Phone layout: `scripts/responsify.mjs` turns the 1440 px designs into phone layouts automatically;
  hand-made phone rules sit in each design's `<style>` (classes `st-*` on the homepage story, `m-*` on XIM)
  and in `src/site.css` (header, menu button, chat buttons).
