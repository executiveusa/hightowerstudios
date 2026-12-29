# Hightower Studios

Website for Hightower Studios, a Texas-based, female-owned studio. It designs names, trucks and websites for Houston's family-owned trade companies. `/register` shows the register it built for Texas shops.

| Path | What it is |
| --- | --- |
| `site/` | The website. Plain HTML, CSS and JavaScript, no build step |
| `site/names.json` | Word counts from Houston-area AC licenses, for the name check. No company is named |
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

The register's sample customers and products are lists at the top of `site/register.js`. The numbers on the home page are typed in `site/index.html`, and a test checks the license ones against `site/names.json`. Don't add client names, results or reviews that aren't real and approved.
