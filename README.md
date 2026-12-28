# Hightower Studios

Website for Hightower Studios, a Texas-based, female-owned studio that gets businesses caught up on AI.

| Path | What it is |
| --- | --- |
| `site/` | The website. Plain HTML, CSS and JavaScript, no build step |
| `api/lead.js` | Saves each contact form lead to private Vercel Blob storage |
| `tests/` | Tests for the lead form |
| `Emerald Tablets™/` | Rules every agent follows here |

Run it: `npm run dev`, then open http://localhost:5400. Test it: `npm install && npm test`.

## Live

- Site: https://hightowerstudios.vercel.app. Every push to `main` goes live.
- Leads: Vercel, Storage, `hightower-leads` (private), folder `leads/`, one file per lead, sorted by date.
- Alerts: not set up. Set `LEAD_WEBHOOK_URL` in Vercel to text or email Berta about each lead.

## Editing

Pain points, sample business and scorecard questions are lists at the top of each part of `site/app.js`. Don't add client names, results or reviews that aren't real and approved.
