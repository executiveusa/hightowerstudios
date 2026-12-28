# Hightower Studios

Website for Hightower Studios, a Texas-based, female-owned studio. It sells a register for Texas smoke, vape and CBD shops that makes the records banks ask for.

| Path | What it is |
| --- | --- |
| `site/` | The website. Plain HTML, CSS and JavaScript, no build step |
| `site/rules.js` | The Texas checks the register demo runs |
| `site/shops.json` | Shop names, cities and registration dates from the DSHS list. Refresh it when DSHS updates |
| `licenses/` | Font licenses |
| `cook/` | Design rounds and scores |
| `api/lead.js` | Saves each contact form lead to private Vercel Blob storage |
| `tests/` | Tests for the lead form and the Texas checks |
| `Emerald Tablets™/` | Rules every agent follows here |

Run it: `npm run dev`, then open http://localhost:5400. Test it: `npm install && npm test`.

## Live

- Site: https://hightowerstudios.vercel.app. Every push to `main` goes live.
- Leads: Vercel, Storage, `hightower-leads` (private), folder `leads/`, one file per lead, sorted by date.
- Alerts: not set up. Set `LEAD_WEBHOOK_URL` in Vercel to text or email Berta about each lead.

## Editing

Sample customers, products and scorecard questions are lists at the top of each part of `site/app.js`. The numbers above the shop lookup are typed in `site/index.html`, so update them with the list. Don't add client names, results or reviews that aren't real and approved.
