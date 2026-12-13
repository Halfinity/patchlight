# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Engineers, IT administrators and small security teams who are not vulnerability specialists. They open Patchlight a few times a week, usually at a desk between other tasks, to decide which actively exploited vulnerabilities deserve attention first. Secondary: a non-specialist manager who wants a readable summary. (Inferred from the brief; not confirmed in an interview.)

## Product Purpose

Patchlight is a free, low-noise radar for vulnerabilities that are actually being exploited. It turns the CISA Known Exploited Vulnerabilities (KEV) catalog into a short, explained queue: "Patch now", "Watch" and "Context". Success: a reader knows within seconds what to look at first, why it is there, and where the source record lives, without accounts, paid data or a backend.

## Positioning

Every placement in the queue is a stated rule (CISA due date, how recently it was added, ransomware use, the reader's own watchlist), never an opaque score. Provenance is always visible: live, snapshot, cached or sample. Other KEV viewers show the whole catalog as a table; Patchlight ranks and explains.

## Operating Context

Static single-page app (React, TypeScript, Vite, custom CSS), hash routes: queue, vulnerability detail, watchlist, about. Data: CISA KEV (committed snapshot refreshed daily by a GitHub Action, optional Cloudflare Pages proxy), FIRST EPSS scores (live, browser), NVD and CVE.org records (on demand in the detail view). Watchlist and preferences live in browser localStorage. Deployed as a free static site (Cloudflare Pages). Used alongside vendor advisories, NVD, patch-management tools and ticketing.

## Capabilities and Constraints

Search; filters (group, vendor, added-within, severity at least, ransomware, watchlist, since last visit) and order (CISA dates or CVSS score); CVSS base score and rating on every row from a daily NVD table; detail view with CVSS, dates, CISA notes and links, NVD references grouped as fixes, exploit references and other; personal watchlist (pins and followed vendors/products/CVE ids); light, dark and auto theme; loading, empty, error, stale and sample states. Constraints: no accounts, no backend, no paid APIs or keys; free-tier rate limits (NVD 5 requests per 30 seconds without a key); CISA does not allow browser fetches, so the catalog ships as a snapshot; exploit references are external links only, never code. Never invent vulnerability facts or source citations; sample data must always be labelled.

## Brand Commitments

Name "Patchlight". Voice: calm, plain, explanatory; sentence case; no hype. The three group names "Patch now", "Watch", "Context" are product vocabulary. No other visual commitments; the first visual pass was rejected by the owner as looking bad, so the visual world is open for replacement.

## Evidence on Hand

Real CISA KEV snapshot in public/data/kev.json (1,826 entries, catalog 2026.12.11). Live EPSS scores. Sample subset of 17 real KEV records in src/data/sample.ts. No testimonials, logos or screenshots; do not fabricate any.

## Product Principles

- Short and explained beats complete and ranked by magic.
- Provenance is part of the content, never hidden.
- Free and private: nothing leaves the browser except public API calls.
- Readable by a non-specialist, useful to a specialist.
- Calm by default; urgency only where the source data says so.

## Accessibility & Inclusion

Keyboard operable, visible focus, AA contrast, reduced-motion respected, responsive to 375px. English UI; the owner reads Hebrew, so RTL robustness is a plus but not required.
