import type { Prefs } from '../types'
import { RULES } from '../lib/triage'
import { STALE_AFTER_HOURS } from '../lib/freshness'

interface Props {
  prefs: Prefs
  onPrefs: (patch: Partial<Prefs>) => void
}

export function AboutPage({ prefs, onPrefs }: Props) {
  return (
    <div className="about">
      <header className="page-head">
        <h1 className="page-title">About the data</h1>
        <p className="page-lede">
          Patchlight is a calm radar for vulnerabilities that are actually being exploited. It shows a short, explainable queue instead of
          thousands of CVE rows, and it says plainly where every fact comes from.
        </p>
      </header>

      <section className="panel" aria-labelledby="sources-heading">
        <h2 id="sources-heading" className="panel-title">
          Sources
        </h2>
        <dl className="facts facts-stack">
          <div>
            <dt>CISA Known Exploited Vulnerabilities (KEV)</dt>
            <dd>
              The backbone. Every entry in the queue comes from CISA’s catalog of vulnerabilities with confirmed in-the-wild exploitation, including
              the date added, the federal remediation due date, the ransomware flag and CISA’s notes and links.{' '}
              <a href="https://www.cisa.gov/known-exploited-vulnerabilities-catalog" target="_blank" rel="noopener noreferrer">
                cisa.gov
              </a>
              . Limitation: cisa.gov does not allow browsers on other sites to read the feed directly, so Patchlight ships a snapshot of the
              catalog that is refreshed once a day by a scheduled job, and, when hosted on Cloudflare Pages, also reads it through a small
              same-origin proxy. The status line always says which copy you are looking at and when CISA released it.
            </dd>
          </div>
          <div>
            <dt>NVD (National Vulnerability Database)</dt>
            <dd>
              Two uses. The CVSS base score on every row comes from a table the daily snapshot job pulls from NVD for the whole catalog
              (NVD’s own score first, then the CNA’s; the newest CVSS version first), so the queue needs no NVD request from your browser.
              A detail page then fetches the full record on demand: description, vector, weakness ids and tagged references.{' '}
              <a href="https://nvd.nist.gov/developers/vulnerabilities" target="_blank" rel="noopener noreferrer">
                nvd.nist.gov
              </a>
              . Limitation: without an API key NVD allows 5 requests per 30 seconds per address. Patchlight queues requests about six seconds
              apart and keeps results in this browser for a week, so a page can take a moment the first time.
            </dd>
          </div>
          <div>
            <dt>CVE.org record (cvelistV5)</dt>
            <dd>
              Used only when NVD cannot answer. It is the canonical record published by the assigning CNA via the CVE Program’s public
              repository.{' '}
              <a href="https://github.com/CVEProject/cvelistV5" target="_blank" rel="noopener noreferrer">
                github.com/CVEProject/cvelistV5
              </a>
              .
            </dd>
          </div>
          <div>
            <dt>FIRST EPSS</dt>
            <dd>
              The Exploit Prediction Scoring System estimates the probability that a CVE will see exploitation attempts in the next 30 days.
              Patchlight fetches scores for the “Patch now” and “Watch” groups and shows them as supporting context, never as the reason an item
              is in a group.{' '}
              <a href="https://www.first.org/epss/" target="_blank" rel="noopener noreferrer">
                first.org/epss
              </a>
              . Scores are refreshed daily by FIRST and cached here for 24 hours.
            </dd>
          </div>
        </dl>
        <p className="muted small">
          All sources are free and public and need no account or API key. The CVSS table is pulled from NVD once a day by a scheduled job and
          shipped with the site as a static file, so your browser asks this site, not NVD, for row severities; everything else is called
          directly from your browser. Nothing about you leaves this page except those requests: EPSS lookups carry the ids in “Patch now” and “Watch” (which your watchlist shapes), and NVD or CVE.org
          lookups carry the id of each page you open.
        </p>
      </section>

      <section className="panel" aria-labelledby="rules-heading">
        <h2 id="rules-heading" className="panel-title">
          How the groups are decided
        </h2>
        <p>
          There is no hidden score. Each entry is placed by a few plain rules, counted in days from the date CISA added it, and every entry
          shows the rule that placed it.
        </p>
        <dl className="facts facts-stack">
          <div>
            <dt>Patch now</dt>
            <dd>
              CISA’s remediation due date is today or later; or it was added within the last {RULES.patchNowAgeDays} days; or CISA reports
              ransomware use and it was added within {RULES.patchNowRansomwareDays} days; or it matches something you follow and was added within{' '}
              {RULES.patchNowWatchDays} days. Sorted by soonest due date.
            </dd>
          </div>
          <div>
            <dt>Watch</dt>
            <dd>
              Added within the last {RULES.watchAgeDays} days but past its due date; or matches something you follow and was added within a
              year; or ransomware use is known and it was added within {RULES.watchRansomwareDays} days.
            </dd>
          </div>
          <div>
            <dt>Context</dt>
            <dd>Everything else in the catalog, newest first. Collapsed by default so the queue stays short; search reaches into it.</dd>
          </div>
          <div>
            <dt>Severity</dt>
            <dd>
              The badge on each row is the CVSS base score with the rating NVD publishes for it; where NVD publishes no rating, the CVSS v3
              ranges apply (Critical 9.0 to 10.0, High 7.0 to 8.9, Medium 4.0 to 6.9, Low 0.1 to 3.9). Older entries scored only under CVSS 2
              keep NVD’s v2 rating, which never says “critical”. Severity never moves an entry between groups: the groups follow CISA’s dates,
              because every entry here is already exploited. To look at the catalog by severity instead, use the Severity filter or order a
              group by CVSS score.
            </dd>
          </div>
        </dl>
        <p className="muted small">
          The due dates are set by CISA for US federal agencies. They are a useful public signal of urgency for everyone else, not a legal
          deadline. What you should patch first still depends on what you run and how it is exposed.
        </p>
      </section>

      <section className="panel" aria-labelledby="fresh-heading">
        <h2 id="fresh-heading" className="panel-title">
          Live, cached, snapshot or sample
        </h2>
        <ul className="plain-list" role="list">
          <li>
            <strong>Live</strong>: the catalog was read through the site’s proxy during this visit. The proxy keeps a copy for up to an hour, and
            the status line shows when that copy was fetched.
          </li>
          <li>
            <strong>Snapshot</strong>: the copy committed with the site, refreshed daily. This is the normal state on hosts without the proxy.
          </li>
          <li>
            <strong>Cached in this browser</strong>: the last copy this browser saw, shown when it is newer than the snapshot or when nothing
            else could be loaded.
          </li>
          <li>
            <strong>Sample data</strong>: nothing could be loaded. A small subset of real catalog entries, frozen at build time, keeps the
            interface usable. A banner says so and it is never presented as current.
          </li>
        </ul>
        <p className="muted small">
          A copy is flagged as possibly out of date when CISA’s release date is more than {STALE_AFTER_HOURS / 24} days old.
        </p>
      </section>

      <section className="panel" aria-labelledby="prefs-heading">
        <h2 id="prefs-heading" className="panel-title">
          Preferences
        </h2>
        <label className="check">
          <input type="checkbox" checked={prefs.enrichFromApis} onChange={(e) => onPrefs({ enrichFromApis: e.target.checked })} />
          <span>Look up full records and EPSS from NVD, CVE.org and FIRST (the daily CVSS table ships with the site and is always shown)</span>
        </label>
        <label className="check">
          <input type="checkbox" checked={prefs.expandContext} onChange={(e) => onPrefs({ expandContext: e.target.checked })} />
          <span>Show the “Context” group expanded by default</span>
        </label>
        <p className="muted small">
          Preferences and your watchlist are stored only in this browser. Tip: press <kbd>/</kbd> on the queue to jump to the search box.
        </p>
      </section>

      <section className="panel" aria-labelledby="license-heading">
        <h2 id="license-heading" className="panel-title">
          Licensing and attribution
        </h2>
        <p className="about-notice">This product uses the NVD API but is not endorsed or certified by the NVD.</p>
        <dl className="facts facts-stack">
          <div>
            <dt>CISA KEV</dt>
            <dd>
              CISA publishes the catalog under the Creative Commons CC0 1.0 dedication (
              <a href="https://www.cisa.gov/sites/default/files/licenses/kev/license.txt" target="_blank" rel="noopener noreferrer">
                license
              </a>
              ). Patchlight redistributes a snapshot of it. CISA’s logo and the DHS seal are not used and CISA does not endorse this site.
            </dd>
          </div>
          <div>
            <dt>NVD</dt>
            <dd>
              Descriptions, CVSS metrics and references come from the NVD API under its{' '}
              <a href="https://nvd.nist.gov/developers/terms-of-use" target="_blank" rel="noopener noreferrer">
                terms of use
              </a>
              . NVD content is shown unmodified; where Patchlight falls back to the CVE.org record it says so.
            </dd>
          </div>
          <div>
            <dt>CVE and CWE</dt>
            <dd>
              CVE records are reproduced under the{' '}
              <a href="https://www.cve.org/Legal/TermsOfUse" target="_blank" rel="noopener noreferrer">
                CVE Terms of Use
              </a>
              , which grant a royalty-free licence to reproduce and distribute CVE provided MITRE’s copyright designation and that licence are
              reproduced. CWE identifiers link to{' '}
              <a href="https://cwe.mitre.org/about/termsofuse.html" target="_blank" rel="noopener noreferrer">
                cwe.mitre.org
              </a>
              . CVE records and CWE are © The MITRE Corporation; CVE and CWE are trademarks of The MITRE Corporation.
            </dd>
          </div>
          <div>
            <dt>FIRST EPSS</dt>
            <dd>
              EPSS scores are published daily by FIRST and generated by Empirical Security; FIRST asks for attribution when the scores are used in
              a product (
              <a href="https://www.first.org/epss/faq" target="_blank" rel="noopener noreferrer">
                FAQ
              </a>
              ). The EPSS name is used only to identify the source.
            </dd>
          </div>
          <div>
            <dt>Typefaces and code</dt>
            <dd>
              Archivo (Omnibus-Type) and JetBrains Mono (JetBrains) are used under the SIL Open Font License 1.1. Patchlight’s own code is open
              source under the MIT licence; the repository’s THIRD_PARTY_NOTICES file lists every dependency and licence text.
            </dd>
          </div>
        </dl>
      </section>

      <section className="panel" aria-labelledby="scope-heading">
        <h2 id="scope-heading" className="panel-title">
          What Patchlight is not
        </h2>
        <p>
          It is not a vulnerability-management platform. It does not scan your systems, does not know your inventory beyond the vendors you
          choose to follow, and does not host or run exploit code. Links marked as public exploit references come from the source record’s own
          tags and are shown for defensive research only.
        </p>
      </section>
    </div>
  )
}
