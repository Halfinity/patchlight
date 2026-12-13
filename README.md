# Patchlight

**A calm, explainable radar for vulnerabilities that are actually being exploited.**

Most vulnerability dashboards hand you thousands of CVE rows and a score you cannot argue with. Patchlight starts
from the only public list of vulnerabilities with confirmed in-the-wild exploitation, the CISA Known Exploited
Vulnerabilities (KEV) catalog, and sorts it into three groups you can read in a minute:

- **Patch now**: inside CISA's remediation window, newly added, tied to ransomware, or matching something you follow.
- **Watch**: recent additions whose window has passed, older entries that match your watchlist.
- **Context**: the rest of the catalog, collapsed, there when you search for it.

Every entry shows the plain-language rule that placed it. There is no hidden score, no account, no backend, no
tracking, and nothing to pay for. It is a static site you can host anywhere for free.

## Why engineers keep it open

- **The sentence at the top is the briefing.** "1,826 vulnerabilities are known to be exploited. 15 need patching
  now, 59 are worth watching." Then the three groups drawn to scale, and the catalog's weekly activity for the
  last twelve weeks, so you can see at a glance whether this is a busy week.
- **Since your last visit.** The queue remembers (in your browser only) when you were last here, says how many
  entries CISA added since, marks them in the list, and offers a one-click filter.
- **Explainable, always.** Each row carries its reason ("CISA remediation due in 2 days", "Added 3 days ago and
  matches Fortinet"). The detail page lists every reason with its source.
- **Provenance you can trust.** The status line says whether you are looking at a live copy, the daily snapshot,
  a browser cache or sample data, and when CISA released that catalog version. Sample data is never presented as
  current.
- **A watchlist that travels.** Follow vendors and products, pin CVEs. Hand the list to a colleague as a link;
  nothing is uploaded, and the recipient is asked before anything is added.
- **Severity by CVSS, on every row.** A daily job pulls CVSS base scores for the whole catalog from NVD, so each row
  carries its score and rating, the headline counts the criticals, and the queue can be filtered or ordered by severity.
  Severity never moves an entry between groups: the groups follow CISA's dates.
- **Copy as text.** Any group becomes a numbered, pasteable summary with dates, reasons and NVD links, ready for a
  ticket or a chat.
- **Keyboard first.** Press `/` to search from anywhere. Everything works with a keyboard and a screen reader.
- **Severity in context.** Open an entry for the CVSS score and vector, description, weakness and tagged
  references from NVD, with FIRST EPSS exploitation probability as supporting context, never as the deciding rule.

## Design

Patchlight borrows its look from a nautical chart and its *List of Lights*: a buff land band, pale water with a
faint graticule, ink type, and chart magenta reserved for lights. Each group has a light characteristic drawn as
an animated glyph: Patch now flashes quickly, Watch flashes in groups of two every ten seconds, Context is a fixed
light. Amber means a due date, red means ransomware use, green means your own watchlist. A dark theme follows the
night palette of electronic chart displays. One typeface family (Archivo, with its width axis) carries the whole
interface; JetBrains Mono is used only for CVE ids and CVSS vectors. See `DESIGN.md` for tokens and rules.

## Data sources and their limits

| Source | Used for | Limitation | How Patchlight copes |
| --- | --- | --- | --- |
| [CISA KEV](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) JSON | The catalog itself | `cisa.gov` sends no CORS header, so browsers on another origin cannot fetch it | A snapshot is committed at `public/data/kev.json`, written by `scripts/snapshot-kev.mjs` at build time and refreshed daily by a GitHub Action. On Cloudflare Pages a small function at `/api/kev` proxies the live file with a one-hour edge cache. |
| [NVD CVE API 2.0](https://nvd.nist.gov/developers/vulnerabilities) | CVSS base scores for every KEV entry (daily table); description, CWE, references on demand | 5 requests per rolling 30 s per address without a key | The daily job sends one or two `hasKev` page requests and commits `public/data/cvss.json`. The browser sends plain GETs only for an open detail page, queued 6.5 s apart, cached for 7 days. |
| [CVE.org record (cvelistV5)](https://github.com/CVEProject/cvelistV5) | Fallback for the above | Per-CVE only | Used only when NVD fails or has no record. |
| [FIRST EPSS](https://www.first.org/epss/) | Exploitation-probability context | Lookup API, not for bulk sync | Fetched in batches of 100 for the Patch now and Watch groups only, cached 24 h. Never decides a group. |

Load order for the catalog: proxy (if present), then the committed snapshot or the browser cache (whichever CISA
released more recently), then bundled sample data (17 real entries frozen at build time, labelled as sample
everywhere).

How often it updates: the snapshot refreshes once a day (06:17 UTC) when CISA's catalog version changed; the
Cloudflare proxy re-reads cisa.gov at most once an hour; the CVSS table is re-pulled from NVD once a day by the same
job; EPSS scores are re-fetched after 24 hours; NVD records after 7 days. A copy is flagged as possibly out of date when CISA's release is older than 72 hours.

## Grouping rules

Counted in days from CISA's `dateAdded`:

- **Patch now**: due date is today or later; or added within 7 days; or ransomware use known and added within
  45 days; or matches your watchlist and added within 60 days. Sorted by soonest due date.
- **Watch**: added within 45 days (but past due); or matches your watchlist and added within a year; or
  ransomware use known and added within 180 days.
- **Context**: everything else, newest first, collapsed by default.

Change them in `src/lib/triage.ts`; the About page reads the same constants, so the two cannot drift.

## Run locally

```powershell
npm install
```

```powershell
npm run dev
```

Then open http://localhost:5173. The dev server serves the committed snapshot; the `/api/kev` proxy only exists on
Cloudflare Pages, so locally the status line reads "Snapshot".

Refresh the snapshot by hand:

```powershell
node scripts/snapshot-kev.mjs
node scripts/snapshot-cvss.mjs
```

Checks (oxlint, strict TypeScript, vitest):

```powershell
npm run check
```

Production build (refreshes the KEV snapshot first and, unless `public/data/cvss.json` was pulled in the last 20 hours, the NVD CVSS table; a failed fetch keeps the previous file):

```powershell
npm run build
```

## Architecture

```
index.html                   entry; sets the theme before first paint (public/theme.js)
public/
  data/kev.json              committed CISA KEV snapshot (refreshed daily)
  data/cvss.json             committed NVD CVSS table for every KEV entry (refreshed daily)
  manifest.webmanifest       installable as a web app
  _headers                   Cloudflare Pages headers incl. a strict Content-Security-Policy
functions/api/kev.ts         optional Cloudflare Pages Function: same-origin proxy of cisa.gov
scripts/snapshot-kev.mjs     fetches CISA KEV into public/data/kev.json
scripts/snapshot-cvss.mjs    fetches CVSS for every KEV entry from NVD into public/data/cvss.json
.github/workflows/           daily snapshot refresh
src/
  data/        kev.ts (loader with fallbacks), cvss.ts (daily score table), epss.ts, cve.ts (NVD + CVE.org), sample.ts (generated)
  lib/         triage.ts (grouping rules), search.ts (filters and order), severity.ts (CVSS rating), share.ts (watchlist links),
               exportText.ts (copy as text), visits.ts (since last visit), kevNotes.ts, time.ts,
               storage.ts, freshness.ts
  hooks/       useKev, useCvss, useEpss, useCveDetails, useWatchlist, usePrefs, useHashRoute, useLastVisit
  components/  TopBar, StatusLine, Extent, Activity, DataNotice, FilterBar, QueueGroup,
               LightCharacter, VulnRow, Badge, DetailView, WatchlistPage, AboutPage, CopyButton, States
  App.css      component styles        index.css   tokens, themes, base
```

Routing is hash-based (`#/`, `#/cve/<id>`, `#/watchlist`, `#/about`) so the site works on any static host without
rewrite rules. Everything the app remembers lives in `localStorage` under the `patchlight:v1:` prefix: watchlist,
preferences, the KEV cache, EPSS and NVD caches, and the last-visit timestamp. Nothing is sent anywhere except
the requests to the four data sources named above.

## Deploy for free

### Cloudflare Pages (recommended; includes the live proxy)

1. Push this folder to a GitHub repository.
2. In the Cloudflare dashboard choose Workers & Pages, Create, Pages, Connect to Git, and pick the repository.
3. Build settings: framework preset **Vite**, build command `npm run build`, output directory `dist`. Set
   `NODE_VERSION` = `22` if the default is older.
4. Deploy. `functions/api/kev.ts` becomes the `/api/kev` proxy automatically, and `public/_headers` applies the
   Content-Security-Policy that only allows connections to the data sources.

Or deploy straight from this machine without Git:

```powershell
npm run build; npx wrangler pages deploy dist --project-name patchlight
```

### GitHub Pages (included workflow)

`.github/workflows/deploy-pages.yml` builds the site with `BASE_PATH=/<repo>/` and publishes it to
`https://<owner>.github.io/<repo>/` on every push to `main`, after each daily snapshot refresh, and by hand.
Enable it once under Settings, Pages, with "GitHub Actions" as the source (on a free plan this needs a public
repository). There is no live cisa.gov proxy on GitHub Pages: the app reads the committed snapshot, at most a day
old, and the Cloudflare `_headers` file (CSP, cache control) is not applied.

### Any other static host (Netlify, Vercel, S3)

Build with `npm run build` and publish the `dist` folder. The app skips the proxy and uses the committed snapshot.

### Keeping the snapshot fresh

`.github/workflows/refresh-kev.yml` runs daily at 06:17 UTC, fetches the catalog and the NVD CVSS scores for every
entry, and commits `public/data/kev.json` and `public/data/cvss.json` when either changed. A failed NVD pull is shown
on the run but does not block the KEV commit. Git-connected hosts redeploy on that commit. The workflow needs the
repository's "Read and write" workflow permission (Settings, Actions, General). GitHub disables scheduled
workflows in repositories with no activity for 60 days; the daily commit counts as activity while CISA keeps
publishing, but check the Actions tab after a quiet month.

## Licensing and attribution

Patchlight's code is MIT licensed (see `LICENSE`). The data and fonts it uses have their own terms, verified from
the publishers' pages and recorded with quotes, dates and open questions in `THIRD_PARTY_NOTICES.md`. In short:

- CISA KEV: CC0 1.0. No CISA or DHS marks are used; CISA does not endorse this site.
- NVD: used under the NVD API terms, which ask every service to display: *"This product uses the NVD API but is
  not endorsed or certified by the NVD."* The notice is in the footer of every page.
- CVE and CWE: reproduced under the CVE and CWE Terms of Use, which require MITRE's copyright designation and the
  licence to accompany copies. CVE and CWE are trademarks of The MITRE Corporation.
- FIRST EPSS: free with attribution requested; no explicit licence is published, so scores are looked up per
  browser and never redistributed.
- Archivo and JetBrains Mono: SIL Open Font License 1.1; the licence files are copied into `dist/fonts/`.

Patchlight was designed after looking at OpenCVE, vulfixx, SubZer0, kagebot, HackHint's CVE tracker and
Brandefense's exploited-vulnerabilities dataset as inspiration only. None of their code, data, branding or
interface was copied. Patchlight does not host, fetch or run exploit code; links tagged as exploit references by
the source are external links shown for defensive research.

## Before a public launch

- Put the real copyright holder's name in `LICENSE` (it currently says "Patchlight contributors").
- Set the production URL in `public/manifest.webmanifest` and add an `og:image` if you want link previews with a
  picture (none is bundled; a 1200x630 PNG under `public/` is enough).
- Decide whether to request an NVD API key for the proxy host. The browser never needs one, but a key would let
  a future server-side enrichment step make 50 requests per 30 s.
- Run the daily workflow once by hand (Actions, Refresh KEV snapshot, Run workflow) after connecting the host.
- Re-read `THIRD_PARTY_NOTICES.md` and resolve the open questions it lists if you plan to redistribute EPSS scores.
