---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: ["src/App.css","src/index.css"]
---

# Surface brief: Patchlight queue (and the detail, watchlist and about routes it shares a shell with)

Scope: the whole single-page app shell and its four hash routes. Mode: Operate. Audience: engineers, IT admins and small security teams, a few times a week at a desk, deciding what to look at first. Job: read a short explained queue of exploited vulnerabilities, search it, open a record, keep a watchlist. Proof: the real CISA KEV snapshot (1,826 entries), live EPSS, NVD on demand. Constraints: standard web controls, keyboard operable, AA contrast, reduced motion, 375px up, light and dark themes, no new dependencies beyond a self-hosted font.

Substitution note: the owner's brief says to decide without asking questions, so the product questions were answered from the brief and the previous build; the decision round ran unattended with the assigned direction.

## Direction contract

THESIS: Patchlight is a List of Lights: the printed register mariners use to read every lit beacon on a coast, each entry carrying its light characteristic (its rhythm) rather than a score. The queue is that register for exploited vulnerabilities. It refuses the dark SOC dashboard with neon glow and the SaaS card grid.

OWN-WORLD: Chart materials. Shallow-water ground (pale blue-grey), deep-water white panels, a buff land band for the top bar with an ink coastline and a thin shallow-water fringe beneath it, navy ink text, chart magenta reserved for lights (the group light characteristics, the wordmark flare, the KEV mark). State colours: amber for a due date, red for ransomware, sector green for the reader's own watchlist as an overlay that never edits the underlying data (raised from the orienteering course layer). Palette commitment is total: every neutral is tinted from water or ink, no stray greys (raised from the Ikeda field). One family, Archivo Variable, using its width axis: slightly condensed for register headings like chart lettering, normal for everything else; JetBrains Mono only for CVE ids. Fixed rem scale at a 1.2 ratio. Night theme is the ECDIS night palette: deep navy ground, dim ink, bright magenta.

STORY: The reader sees in one sentence how many lights are burning (how many need patching now), reads the register from the most urgent group down, trusts each line because the rule that placed it is printed beside it, and knows from the provenance line which edition of the catalog they are reading. They search, filter, open a record, and pin or follow.

FIRST VIEWPORT (1440x900): Land band with wordmark (flare mark + Patchlight), nav (Queue, Watchlist, About the data) and theme select; coastline. Below on water: the status sentence at 44px (30px on phones), max 26ch, left aligned, the one headline the page has and the thing a reader remembers, with the magenta count; the provenance line beneath; then the extent bar, a proportional three-segment figure (Patch now, Watch, Context) with counts, each segment a button that scopes the group filter (raised from the acetate manual's proportional tab rail). A white toolbar panel holds the search field (primary action) and the filter selects. The Patch now register starts inside the first viewport: group heading with its light characteristic glyph (Q, quick flashing), then dense register rows: id column in mono, title, vendor and product, the placing rule, badges, due date, pin.

FORM: Admiralty List of Lights register, candidate 7 of 7 in the grounded list (assigned). seed:36f581732f3440c0. Signature move: light characteristics. Each group heading carries a drawn rhythm bar in magenta: Patch now = Q (quick flashing), Watch = Fl(2) 10s, Context = F (fixed). The bars pulse their rhythm with CSS animation; under reduced motion they are static. Action colour only on pressables (raised from the consumer-app canon): filled ink buttons for the active state of Pin and Follow, magenta never on a non-interactive decoration except the lights themselves.

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Open decisions
None blocking. The owner may re-roll the direction if the chart world does not land.
