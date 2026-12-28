# Hightower Studios

Website for Hightower Studios, a Texas-based, female-owned studio that gets businesses caught up on AI.

| Path | What it is |
| --- | --- |
| `site/` | The website. Plain HTML, CSS and JavaScript, no build step |
| `api/lead.js` | Saves each contact form lead to private Vercel Blob storage |
| `tests/` | Tests for the lead form |
| `Emerald Tablets™/` | Rules every agent follows here |

Run it: `npm run dev`, then open http://localhost:5400. Test it: `npm install && npm test`.

## Go live

1. Import this repo in Vercel. `vercel.json` has the settings.
2. Connect a **private** Blob store. Until then the form copies the message for the visitor instead of sending it.
3. Optional: set `LEAD_WEBHOOK_URL` to text or email Berta about each lead.
4. Send a test lead and check that it arrives.

## Editing

Pain points, sample business and scorecard questions are lists at the top of each part of `site/app.js`. Don't add client names, results or reviews that aren't real and approved.
