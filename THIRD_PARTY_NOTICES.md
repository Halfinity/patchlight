# Third-party notices

Patchlight's own code is released under the MIT License (see LICENSE). Everything below is used under its own
licence or terms. This file records what was verified, where, and on which date. It does not claim that the
project is free of all third-party rights; the unresolved points are listed as such.

## Shipped to the browser

The production bundle contains Patchlight's code plus:

| Component | Licence | Notice |
| --- | --- | --- |
| React 19 and react-dom (Meta Platforms, Inc.) | MIT | Licence text in `node_modules/react/LICENSE`. |
| Archivo Variable (Omnibus-Type) via `@fontsource-variable/archivo` | SIL Open Font License 1.1 | Copyright 2020 The Archivo Project Authors (https://github.com/Omnibus-Type/Archivo). Licence text in `node_modules/@fontsource-variable/archivo/LICENSE`. Served unmodified as woff2. |
| JetBrains Mono (JetBrains) via `@fontsource/jetbrains-mono` | SIL Open Font License 1.1 | Copyright 2020 The JetBrains Mono Project Authors (https://github.com/JetBrains/JetBrainsMono). Licence text in `node_modules/@fontsource/jetbrains-mono/LICENSE`. Served unmodified as woff2. |

OFL 1.1 permits bundling, modification and commercial use; it forbids selling the fonts on their own and requires
the copyright notice and licence to accompany copies. Neither licence file shipped with the packages declares a
Reserved Font Name. The build copies both LICENSE files into `dist/fonts/` so the notices travel with the fonts.

All icons and the favicon are hand-drawn SVG in this repository. No icon set, illustration or stock asset is used.

## Data sources

Terms were read from the pages named below on 2026-12-13.

| Source | Terms | What Patchlight does |
| --- | --- | --- |
| CISA Known Exploited Vulnerabilities catalog | CC0 1.0: "The KEV database is distributed under the Creative Commons 0 1.0 License" (https://www.cisa.gov/sites/default/files/licenses/kev/license.txt). Use of the data "does not authorize you to use the CISA Logo or DHS Seal"; third-party links in the data keep their own terms. | Redistributes a snapshot (`public/data/kev.json`) and a 17-entry sample. Uses no CISA or DHS marks and claims no endorsement. |
| NIST National Vulnerability Database API 2.0 | https://nvd.nist.gov/developers/terms-of-use: services using the API "are asked to display the following notice prominently within the application: \"This product uses the NVD API but is not endorsed or certified by the NVD.\"" Modified content may not be attributed to NVD. Public rate limit: 5 requests per rolling 30 seconds without a key (https://nvd.nist.gov/developers/start-here). | Shows the notice, in those exact words, in the footer of every page and on About the data. Shows NVD content unmodified. Sends one request per 6.5 seconds with no API key from the browser. A scheduled job sends one or two `hasKev` page requests a day (2,000 records a page) to build the CVSS table shipped with the site; scores are copied unmodified with their source field. |
| CVE Program records (cve.org, CVEProject/cvelistV5) | https://www.cve.org/Legal/TermsOfUse, "CVE Usage": MITRE grants "a perpetual, worldwide, non-exclusive, no-charge, royalty-free, irrevocable copyright license to reproduce, prepare derivative works of, publicly display, publicly perform, sublicense, and distribute" CVE, "provided that you reproduce MITRE's copyright designation and this license in any such copy." | Reproduces descriptions and references from CVE records when NVD is unavailable. Carries MITRE's copyright designation and a link to the licence on About the data and in this file. CVE records are copyright The MITRE Corporation. CVE is a trademark of The MITRE Corporation. |
| CWE (cwe.mitre.org) | https://cwe.mitre.org/about/termsofuse.html: "free to use by any organization or individual for any research, development, and/or commercial purposes"; "Any copy you make for such purposes is authorized on the condition that you reproduce MITRE's copyright designation and this license in any such copy." | Displays CWE identifiers as text and links to the definition pages; copies no CWE descriptions. Copyright 2006-2026, The MITRE Corporation. CWE is a trademark of The MITRE Corporation. |
| FIRST EPSS (api.first.org/data/v1/epss) | https://www.first.org/epss/faq: EPSS scores "are published freely via CSV download and API with no registration required. Attribution is requested when EPSS data is used in publications or products." https://www.first.org/epss/data: the API "is designed for lookup, not bulk access". No SPDX licence is stated; FIRST's site footer reserves all rights. | Looks up scores for the Patch now and Watch groups only, in small batches, cached 24 hours in the browser; never bulk. Attributes FIRST and Empirical Security on About the data. Does not redistribute scores. |

Unresolved after reading those pages:

- FIRST publishes no explicit licence for EPSS data. Free use with attribution is stated; redistribution and commercial-use rights are not spelled out. Patchlight does not redistribute scores, and attribution is given. Ask FIRST before bundling scores in a snapshot.
- The CWE terms do not say whether displaying a bare CWE id counts as a copy. The notice is reproduced anyway.
- NIST's general copyright page says NIST information is public information that "may be distributed or copied", and the NVD "Start here" page calls NIST publications public domain under 17 U.S.C. The NVD terms still ask for the notice above, so it is shown prominently.
- CVE and NVD records contain text written by CVE Numbering Authorities and vendors. Those contributions reach the public through the "Submissions" clause of the CVE Terms of Use. Patchlight relies on that chain and does not clear each record independently.
- Vendor and product names in the data are the trademarks of their owners and are used only to identify the affected software.
- cisa.gov's general website-policies page could not be fetched (HTTP 404); the CC0 dedication is established only by the licence file CISA links from the catalog page.

## Hosting and automation

- Cloudflare Pages free plan (read 2026-12-13 at https://developers.cloudflare.com/pages/platform/limits/): 500 builds per month, one concurrent build, 20-minute build timeout, 20,000 files and 25 MiB per asset. Pages Functions share the Workers free quota. The Self-Serve Subscription Agreement lets Cloudflare end free services at its discretion and forbids collecting payment card data on a free property.
- GitHub Actions: standard runners are free for public repositories. Scheduled workflows run only on the default branch, can be delayed under load, and are disabled automatically after 60 days without repository activity (https://docs.github.com/en/actions/using-workflows/events-that-trigger-workflows#schedule).

## Inspiration, not copying

Patchlight was designed after looking at OpenCVE (BUSL-1.1), vulfixx (MIT), SubZer0, kagebot, HackHint's CVE tracker
and Brandefense's exploited-vulnerabilities dataset (CC-BY-4.0). No code, data, branding or interface was copied from
any of them. The visual world (a nautical chart and its List of Lights) and all copy are original to this project.

## Every installed package

Generated from `node_modules` on 2026-12-13 (51 packages). Build and test tooling is not shipped to users.
Licence identifiers are taken from each package's own package.json.

| Package | Version | Licence | Role |
| --- | --- | --- | --- |
| @fontsource-variable/archivo | 5.3.1 | OFL-1.1 | shipped to the browser |
| @fontsource/jetbrains-mono | 5.3.1 | OFL-1.1 | build or test only |
| @jridgewell/resolve-uri | 3.1.3 | MIT | build or test only |
| @jridgewell/sourcemap-codec | 1.6.0 | MIT | build or test only |
| @jridgewell/trace-mapping | 0.3.31 | MIT | build or test only |
| @oxc-project/types | 0.161.0 | MIT | build or test only |
| @oxlint/binding-win32-x64-msvc | 1.97.0 | MIT | build or test only |
| @rolldown/binding-win32-x64-msvc | 1.4.0 | MIT | build or test only |
| @rolldown/pluginutils | 1.1.2 | MIT | build or test only |
| @types/chai | 5.2.3 | MIT | build or test only |
| @types/deep-eql | 4.0.2 | MIT | build or test only |
| @types/estree | 1.0.11 | MIT | build or test only |
| @types/node | 26.6.12 | MIT | build or test only |
| @types/react | 19.3.3 | MIT | build or test only |
| @types/react-dom | 19.3.0 | MIT | build or test only |
| @typescript/typescript-win32-x64 | 7.0.2 | Apache-2.0 | build or test only |
| @vitejs/plugin-react | 6.3.1 | MIT | build or test only |
| @vitest/mocker | 5.1.2 | MIT | build or test only |
| @vitest/spy | 5.1.2 | MIT | build or test only |
| assertion-error | 2.0.1 | MIT | build or test only |
| chai | 6.3.0 | MIT | build or test only |
| csstype | 3.2.4 | MIT | build or test only |
| detect-libc | 2.1.2 | Apache-2.0 | build or test only |
| es-module-lexer | 2.3.2 | MIT | build or test only |
| estree-walker | 3.0.3 | MIT | build or test only |
| expect-type | 1.4.0 | Apache-2.0 | build or test only |
| fdir | 6.5.0 | MIT | build or test only |
| lightningcss | 1.33.0 | MPL-2.0 | build or test only |
| lightningcss-win32-x64-msvc | 1.33.0 | MPL-2.0 | build or test only |
| magic-string | 1.4.5 | MIT | build or test only |
| nanoid | 3.3.20 | MIT | build or test only |
| napi-windows-process-start-time | 0.1.0 | MIT | build or test only |
| obug | 3.0.0 | MIT | build or test only |
| oxlint | 1.97.0 | MIT | build or test only |
| picocolors | 1.1.1 | ISC | build or test only |
| picomatch | 4.0.7 | MIT | build or test only |
| postcss | 8.5.35 | MIT | build or test only |
| react | 19.3.1 | MIT | shipped to the browser |
| react-dom | 19.3.1 | MIT | shipped to the browser |
| rolldown | 1.4.0 | MIT | build or test only |
| scheduler | 0.28.0 | MIT | build or test only |
| source-map-js | 1.3.0 | BSD-3-Clause | build or test only |
| std-env | 4.3.0 | MIT | build or test only |
| tinybench | 6.2.5 | MIT | build or test only |
| tinyexec | 1.5.1 | MIT | build or test only |
| tinyglobby | 0.2.17 | MIT | build or test only |
| typescript | 7.0.2 | Apache-2.0 | build or test only |
| undici-types | 8.9.0 | MIT | build or test only |
| vite | 8.4.2 | MIT | build or test only |
| vitest | 5.1.2 | MIT | build or test only |
| why-is-node-running | 3.2.1 | MIT | build or test only |
