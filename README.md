# AIESEC Slot Finder

Finds AIESEC projects with at least one slot that starts on/after your start date AND ends on/before your finish date,
styled like aiesec.org's search. Click a card to open it on aiesec.org.

- Global Volunteer: filter by SDG. Global Talent: filter by field (Marketing, Engineering, ...; AIESEC calls these "sub products").
- Both: country, hosting LC ("AIESEC in ..."), slot length, and a keyword search over title, organisation and LC name.
- These filters run in the browser on the loaded results. Dates, programme and "Only slots still open" need a new search.
- First-time visitors see a short guide. "How to use" in the header opens it again.

## Run locally (Node 18+, nothing to install)
    node server.js --demo     # fake data, to try the interface
    node server.js            # real data; open http://127.0.0.1:3000 and click "Connect to AIESEC"

## Connecting (no login needed)
Click "Connect to AIESEC". Two ways:
- Bookmark (easiest): drag the blue button to your bookmarks bar once. On aiesec.org/search click it, then click any filter or
  sort option on the page. A blue box appears; click "Open Slot Finder". (The public token is not stored on the page, so the
  bookmark waits for the page's next request to AIESEC and copies the authorization header from it.)
- Paste: F12 > Network > any `graphql` request > copy the `authorization` request header, paste it into the box.
The token is saved in your browser only and sent with each search. Optional: set `AIESEC_TOKEN` (in `.env` locally, or in
Vercel's environment variables) so visitors never need to connect.

## Export to Excel
After a search, click "Export to Excel (N slots)". It exports the projects currently shown (after your local filters), one row per
slot that fits, with columns: No., Country, Host LC, Project name, SDG (Field for Global Talent), Admin fee, Application deadline, Start RE, End RE, Link.
Rows with the same No. belong to the same project (project info is repeated, in grey, on later slots; there is a line and
alternating shading between projects; filters and sorting still work because nothing is merged). A second sheet records the filters used.
- Admin fee is what AIESEC Indonesia charges, set in `adminFee()` in `public/index.html`: Global Volunteer Rp 3,000,000;
  Global Talent physical or partly remote Rp 4,000,000, remote short-term (6-12 weeks) Rp 2,500,000, remote mid-length (3-6 months) Rp 3,000,000.
  It is left empty when AIESEC's data does not match any of these. The project fee (charged by the host) is not included; it is shown on aiesec.org.
- Host LC shows on each card and in the file. If AIESEC refuses the LC name fields, "Search details" says so.
The Excel library is bundled in `public/vendor/` (ExcelJS, MIT), so nothing is loaded from a CDN.

## Add to IR Hub
For Global Volunteer, tick slots and press "Add to IR Hub (N)" to open the hub's import page with them filled in (200 per click). Nothing is
saved until an admin saves it there. `fee` is the host's project fee alone, which `/api/fees` gets from AIESEC for applicants from
Indonesia; the admin fee goes separately as `admin_fee`. If the project fee is not known, `fee` is left out. Only public project details are sent, never the AIESEC token. The hub's address is `IR_HUB` in
`public/index.html`; if it is a localhost address (for testing), the button is hidden on the public site.

## Deploy to Vercel
Project layout: `public/` (the page) + `api/` (serverless functions) + `lib/core.js`. `server.js` is only for local use.

Option A - GitHub (easiest to update later)
1. Create a GitHub repo and push this folder (`.env` is git-ignored).
2. vercel.com > Add New > Project > import the repo.
3. Framework Preset: "Other". Leave Build Command and Output Directory empty (vercel.json already sets them). Deploy.

Option B - CLI
    npm i -g vercel
    vercel          # first run: log in, accept defaults
    vercel --prod

Environment variables (Project > Settings > Environment Variables, all optional):
`AIESEC_TOKEN` (shared default token), `EXCLUDE_HOME_MC`, `PER_PAGE`, `LIST_CONCURRENCY`, `CONCURRENCY`,
`IMAGE_HOSTS` (optional: comma-separated domains the photo proxy may fetch, e.g. `aiesec.org,cloudfront.net`).

Notes
- A search streams for up to ~1-2 minutes. Vercel allows up to 300 s per function on the Hobby plan (vercel.json sets this).
  Fluid compute should be on (default for new projects): Project > Settings > Functions.
- The deployed URL is public. Anyone with the link can run searches (using their own token, or yours if you set AIESEC_TOKEN)
  and that uses your Vercel function time. Turn on Deployment Protection if you want it private.
- This app calls AIESEC's API on behalf of visitors, from Vercel's servers. If AIESEC starts blocking those requests, lower
  `LIST_CONCURRENCY`/`CONCURRENCY` or tell me what the error says.

## Photos
Photos load straight from AIESEC's CDN first. If the CDN refuses (hotlink protection), the page retries through `/api/img`,
which fetches the picture server-side with aiesec.org as the referrer. If that also fails the card shows "Photo unavailable",
and the "Search details" box under the status line shows the first failing URL.
