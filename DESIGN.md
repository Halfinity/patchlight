---
name: Patchlight
description: A List of Lights for exploited vulnerabilities, set on nautical-chart materials.
colors:
  water: "#e0eaf1"
  water-deep: "#ffffff"
  water-shoal: "#c3d6e3"
  graticule: "rgba(15, 34, 56, 0.055)"
  land: "#efe5cc"
  land-2: "#e6d9b8"
  ink: "#0f2238"
  ink-2: "#44586c"
  ink-3: "#55687a"
  rule: "#c9d6e0"
  rule-strong: "#a9bccb"
  coast: "#0f2238"
  light: "#c2127a"
  light-wash: "#fbe4f1"
  light-ink: "#8c0d58"
  due: "#7a4b00"
  due-wash: "#fbeed0"
  due-line: "#e3b24a"
  ransom: "#a8231b"
  ransom-wash: "#fbe3e0"
  ransom-line: "#e58a83"
  follow: "#1a6b45"
  follow-wash: "#ddf1e6"
  follow-line: "#7cc39d"
  focus: "#0f2238"
typography:
  headline:
    fontFamily: "Archivo Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 500
    lineHeight: 1.12
    letterSpacing: "-0.024em"
  figure:
    fontFamily: "Archivo Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 750
    lineHeight: 1
    letterSpacing: "-0.03em"
    fontFeature: "tnum"
  title:
    fontFamily: "Archivo Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 650
    lineHeight: 1.15
    letterSpacing: "-0.015em"
    fontVariation: "'wdth' 90"
  register-heading:
    fontFamily: "Archivo Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 650
    lineHeight: 1.1
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 88"
  panel-title:
    fontFamily: "Archivo Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 650
    fontVariation: "'wdth' 90"
  wordmark:
    fontFamily: "Archivo Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 650
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Archivo Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  row-title:
    fontFamily: "Archivo Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 550
    lineHeight: 1.4
  label:
    fontFamily: "Archivo Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.5
  badge:
    fontFamily: "Archivo Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    letterSpacing: "0.01em"
  mono-id:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.875rem"
    fontWeight: 500
  kbd:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "11px"
    lineHeight: 1
rounded:
  figure: "2px"
  badge: "3px"
  control: "4px"
  pill: "999px"
spacing:
  hairline: "2px"
  xs: "6px"
  sm: "8px"
  md: "12px"
  lg: "18px"
  xl: "28px"
  group: "40px"
  gutter: "40px"
  gutter-phone: "16px"
  content: "1180px"
  measure: "68ch"
components:
  button:
    backgroundColor: "{colors.water-deep}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "6px 14px"
    height: "36px"
    typography: "{typography.label}"
  button-hover:
    backgroundColor: "{colors.water-deep}"
    textColor: "{colors.ink}"
  button-on:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.water-deep}"
    rounded: "{rounded.control}"
  button-small:
    padding: "4px 12px"
    height: "32px"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
  button-danger:
    backgroundColor: "{colors.ransom-wash}"
    textColor: "{colors.ransom}"
  extent-button:
    backgroundColor: "{colors.water-deep}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.control}"
    padding: "0 12px 0 10px"
    height: "34px"
    typography: "{typography.label}"
  extent-button-pressed:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.water-deep}"
  input-search:
    backgroundColor: "{colors.water-deep}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "7px 12px 7px 38px"
    height: "40px"
    typography: "{typography.body}"
  select:
    backgroundColor: "{colors.water-deep}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "5px 32px 5px 12px"
    height: "34px"
    typography: "{typography.label}"
  nav-link:
    backgroundColor: "transparent"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "36px"
  nav-link-hover:
    backgroundColor: "{colors.land-2}"
    textColor: "{colors.ink}"
  nav-link-current:
    backgroundColor: "{colors.water-deep}"
    textColor: "{colors.ink}"
  badge-kev:
    backgroundColor: "{colors.light-wash}"
    textColor: "{colors.light-ink}"
    rounded: "{rounded.badge}"
    padding: "0 7px"
    height: "22px"
    typography: "{typography.badge}"
  badge-due:
    backgroundColor: "{colors.due-wash}"
    textColor: "{colors.due}"
  badge-ransomware:
    backgroundColor: "{colors.ransom-wash}"
    textColor: "{colors.ransom}"
  badge-watch:
    backgroundColor: "{colors.follow-wash}"
    textColor: "{colors.follow}"
  badge-neutral:
    backgroundColor: "{colors.water}"
    textColor: "{colors.ink-2}"
  chip-follow:
    backgroundColor: "{colors.follow-wash}"
    textColor: "{colors.follow}"
    rounded: "{rounded.pill}"
    padding: "3px 5px 3px 12px"
    typography: "{typography.label}"
  panel:
    backgroundColor: "{colors.water-deep}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "18px 22px 22px"
  register:
    backgroundColor: "{colors.water-deep}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
  register-row:
    padding: "13px 14px 13px 16px"
  topbar:
    backgroundColor: "{colors.land}"
    textColor: "{colors.ink}"
    height: "60px"
    padding: "8px 0"
  pin:
    backgroundColor: "transparent"
    textColor: "{colors.ink-3}"
    rounded: "{rounded.control}"
    size: "32px"
  pin-on:
    textColor: "{colors.ink}"
  notice:
    backgroundColor: "{colors.water-deep}"
    rounded: "{rounded.control}"
    padding: "12px 16px"
    typography: "{typography.label}"
  skip-link:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.water-deep}"
    rounded: "{rounded.control}"
    padding: "8px 12px"
---

# Design System: Patchlight

## Overview
**Creative North Star: "The List of Lights"**

Patchlight is the printed register mariners use to read every lit beacon on a coast, set on the materials of the chart it accompanies. The page is water: a pale blue-grey ground ruled with a faint 160px graticule. The shell is land: a buff band across the top closed by a 2px ink coastline and an 8px strip of shallow water beneath it. Everything a reader works in sits on deep-water white panels with a 1px tinted rule and a single soft shadow. Text is navy ink in three depths. Chart magenta, the colour a chart uses for lights, is kept for what is lit: the light-characteristic glyph beside each group, the flare in the wordmark, the KEV mark, the headline count of lights burning, the count on the Patch now register, and the Patch now segment of the extent bar. Three sector colours carry state: amber for a remediation due date, red for ransomware use, green for the reader's own watchlist overlay.

The build refuses the dark SOC dashboard with neon glow and the SaaS card grid. There is one headline on the queue, the status sentence; everything below it is register, not cards. Figures are drawn the way a chart draws them: the three groups to scale in one bar with Context hatched like shallow water, additions per week as plain columns on a baseline. The night theme is an ECDIS-night rendition, not an inversion: deep navy water, dim ink, panels a shade lighter than the ground, and a brighter magenta so the lights still read.

One type family does all the lettering, Archivo Variable, with its width axis pulled to 88 to 90 percent on register headings the way chart lettering condenses; JetBrains Mono appears only where a string is an identifier a reader will copy. The scale is fixed rem at a 1.2 ratio and the whole page uses tabular numerals.

**Key Characteristics:**
- Chart materials: water ground, land band, white panels, navy ink; every neutral is tinted from water or ink.
- Magenta means lit: only lights and counts of lights are magenta; pressed and active states are filled ink.
- Signature move: light-characteristic glyphs that flash their group's rhythm (Q, Fl(2) 10s, F) and hold still under reduced motion.
- Register, not cards: one headline sentence, then dense rows with the placing rule printed beside each entry.
- Provenance states (stale, sample, error) use the amber and red washes, never a new colour.

## Colors
A nautical chart palette: blue-grey water, buff land, navy ink, chart magenta for lights, and three sector colours for state, each with a wash and a line tint.

### Primary
- **Chart Magenta** (#c2127a): the lit layer of every light-characteristic glyph, the wordmark flare, the KEV badge line, the Patch now extent segment and swatch, the headline count in the status sentence, the Patch now register count, and the text caret. Night theme: #ff7cc8.
- **Magenta Wash / Magenta Ink** (#fbe4f1 / #8c0d58): the KEV badge ground and text, and text selection. Night: #3a1430 / #ffa6da.

### Secondary (sector colours)
- **Due Amber** (#7a4b00, wash #fbeed0, line #e3b24a): the due-date badge, the stale-copy notice, the stale provenance label, and the High CVSS score figure. Night: #f2c15e / #332508 / #8a6a1f.
- **Ransom Red** (#a8231b, wash #fbe3e0, line #e58a83): the ransomware badge, the ransomware portion of each activity column and its key swatch, the sample-data and error notices, the error state, the danger button, the sample provenance label, and the Critical CVSS score figure. Night: #ff8f86 / #3b1612 / #8a3a33.
- **Sector Green** (#1a6b45, wash #ddf1e6, line #7cc39d): the Following badge, the follow chips, and the shared-watchlist notice. It is the reader's overlay, never the catalog's own data. Night: #8fd6b1 / #0f2c1f / #2f6b4d.

### Neutral
- **Water** (#e0eaf1): the page ground, the neutral badge ground, the about-notice ground, and the current nav link in the night theme. Night: #0b1521.
- **Deep Water** (#ffffff): panels, the register, the toolbar, controls, notices, the current nav link, and the text of filled-ink buttons. Night: #131f2d.
- **Shoal** (#c3d6e3): the 8px shallow-water strip under the coastline. Night: #1e3042.
- **Graticule** (rgba(15, 34, 56, 0.055)): the 1px latitude and longitude lines on the water, every 160px. Night: rgba(228, 236, 244, 0.045).
- **Land / Land 2** (#efe5cc / #e6d9b8): the top bar and the theme select; Land 2 is the nav and theme hover. Land is also the theme-color meta and manifest theme colour. Night: #242d3c / #303b4c.
- **Ink / Ink 2 / Ink 3** (#0f2238 / #44586c / #55687a): body text, the coastline, the Watch segment, the activity columns (the current week as an ink hatch with a 1px inset ink outline), and the 2px change bar on rows added since the last visit; secondary text, ledes and captions; tertiary text, placeholders, control icons and the idle pin. Night: #e4ecf4 / #a8b8c8 / #8d9fb1.
- **Rule / Rule Strong** (#c9d6e0 / #a9bccb): panel and row hairlines; control borders, the Context hatch, link underlines, the extent-bar frame and the activity baseline. Night: #263546 / #3a4c60.
- **Focus** (#0f2238): the 2px focus outline, offset 2px. Night: #ffffff.

### Named Rules
**The Lit Rule.** Magenta appears only on what is lit: the light-characteristic glyphs, the wordmark flare, the KEV mark, and the counts of lights (the headline count, the Patch now count and its extent segment). Change and recency are said in ink (the current-week hatch, the new-since-visit change bar), never in magenta. It never fills a pressable; pressed and active controls are filled ink. Audit: no `.btn`, `.pin`, `.nav a` or `.extent-btn` rule sets a magenta background, and `.activity` and `.row-new` rules contain no `--light`.

**The Tinted Neutral Rule.** Every grey is mixed from water or ink; the palette has no achromatic value except Deep Water white. Audit: no hex with equal channels appears in `src/index.css` other than #ffffff.

**The Sector Rule.** State is said in one of three sector colours (amber due, red ransomware, green watchlist), each used as a trio of text, wash and line. A fourth state colour is not introduced; provenance states reuse amber (stale) and red (sample, error).

## Typography
**Display and Body Font:** Archivo Variable (fontsource `wdth.css`), falling back to Helvetica Neue, Arial, sans-serif. One family carries everything from the 44px headline to 13px captions; its width axis is pulled to 88% on register headings and 90% on page, detail and panel titles, the way chart lettering condenses, and left at 100% for counts and everything else. Weights are drawn from the variable axis: 400 body, 500 controls and the headline, 550 row titles, 600 badges and small headings, 650 headings, 700 to 750 counts and the figure.

**Mono Font:** JetBrains Mono 400 and 500, falling back to ui-monospace, SFMono-Regular, Menlo. Reserved for strings a reader copies or types: CVE ids (rows and detail), the CVSS vector string, the share link field, and `kbd`. The `.mono` utility sets it at 0.93em.

The scale is fixed rem at a 1.2 ratio: `--t-1` 13px, `--t0` 15px, `--t1` 17px, `--t2` 20px, `--t3` 24px, `--t4` 30px, `--t5` 36px, `--t6` 44px. Under 720px the top three steps compress: `--t6` 30px, `--t5` 28px, `--t4` 24px. Body is `--t0`; line-height 1.5 at body, tighter as size rises. The whole document sets `font-variant-numeric: tabular-nums`.

### Hierarchy
- **Headline** (500, 2.75rem, 1.12, -0.024em, max 26ch, balanced): the status sentence, the page's one headline; its count is 750 in Chart Magenta. 30px on phones.
- **Figure** (750, 2.75rem, 1, -0.03em, tabular): the CVSS base score, set as a register figure beside its meta, never boxed.
- **Title** (650, 1.875rem, 1.15, -0.015em, width 90%, balanced): page titles and the detail title (max 34ch).
- **Register heading** (650, 1.5rem, 1.1, -0.01em, width 88%): group titles, led by the light-characteristic glyph; the count beside it is `--t1` 500 Ink 2 at width 100% (700 Chart Magenta on Patch now).
- **Panel title** (650, 1.0625rem, width 90%): panel headings over a 1px rule; panel subtitles are `--t0` 600.
- **Wordmark** (650, 1.25rem, -0.015em): Patchlight beside its flare.
- **Body** (400, 0.9375rem, 1.5): text, controls, the search field.
- **Row title** (550, 0.9375rem, 1.4): the vulnerability name in a register row; the placing rule beneath it is `--t-1` Ink 2 (Ink on Patch now rows) led by a 14px rule-strong dash.
- **Label** (400 to 500, 0.8125rem): ledes, captions, filter labels, buttons, badges' siblings, footer.
- **Badge** (600, 12px, 0.01em): badges; 12px is also the EPSS figure, reason source and link host, below the scale by design.
- **Mono id** (JetBrains Mono 500, 0.875rem): the CVE id column.
- **Kbd** (JetBrains Mono, 11px, line-height 1): keyboard hints.

### Named Rules
**The One Family Rule.** Archivo Variable does every job through weight and width; a second sans or a serif is never introduced. Mono is for identifiers only. Audit: `font-family` is set in exactly two tokens, `--font` and `--font-mono`.

**The Condensed Heading Rule.** Headings that name a register or panel condense (width 88 to 90%); the counts beside them stay at 100% so numerals keep their tabular width.

## Layout
The page is a single column, `min(1180px, 100% - 80px)` wide and centred, with a 40px gutter that drops to 16px under 720px. The top bar is a full-bleed land band (min-height 60px, 8px vertical padding, 28px between wordmark, nav and theme select) closed by a 2px ink coastline and an 8px shoal strip; 28px of water follows (20px on phones). The main column ends with 72px of water before a hairline footer.

The queue reads top to bottom: status sentence, provenance line (14px below), extent and activity side by side in an overview grid (`minmax(0, 1fr) 300px`, 40px column gap, aligned to the bottom, 24px below), the toolbar panel (28px below), then registers 40px apart. Each register is a white panel of rows on a four-column grid, `158px minmax(0, 1fr) auto 36px`, with 18px column gaps and 13px 14px 13px 16px padding; rows are separated by 1px Rule hairlines, not space. The detail page is a 5fr/7fr panel grid with 18px gaps; facts inside panels sit on a two-column grid with 14px by 20px gaps.

Spacing rhythm as used: 2px hairline offsets, 6px between badges and legend buttons, 8px between controls, 10 to 14px inside toolbars and under titles, 18 to 22px panel padding and panel gaps, 28px toolbar and section margins, 40px between registers. Prose is capped at 68ch (`--measure`); the headline at 26ch; the detail title at 34ch.

Breakpoints, all max-width: **980px** collapses the register row to two columns (id and pin on the first line, title and badges full width); **860px** stacks the detail grid and the overview; **720px** narrows the gutter, compresses the top three type steps, wraps the top bar with the nav on its own line, stacks group heads and share rows, makes facts single-column, and hides the `/` keyboard hint. `pointer: coarse` also hides the keyboard hint.

## Elevation & Depth
Flat chart materials with one soft shadow. Panels, the toolbar and the register lift from the water by a 1px Rule border and `--shadow`; nothing else casts a shadow. The land band sits above the water by colour and its coastline, not by shadow. The night theme keeps the same single shadow in black at higher alpha.

**Shadow Vocabulary**
- `0 1px 2px rgba(15, 34, 56, 0.08), 0 8px 24px -16px rgba(15, 34, 56, 0.28)` (`--shadow`): panels, the filters toolbar, the register. Night: `0 1px 2px rgba(0, 0, 0, 0.4), 0 8px 24px -16px rgba(0, 0, 0, 0.8)`.
- `inset 0 0 0 1px var(--ink)`: the outline that closes the hatched current-week column in the activity figure; an inset stroke, not a drop.

**The One Shadow Rule.** There is exactly one drop shadow token and it is tinted ink. Glows, coloured shadows and hard offset shadows do not appear. Audit: `box-shadow` occurs in four rules, three using `--shadow` and the inset outline on `.activity-col:last-child .activity-bar`, and nothing else.

## Shapes
Corners are nearly square. Controls, panels, notices, the register, the skip link and the pin use 4px (`--radius`); badges and `kbd` use 3px; figures (extent bar, swatches) use 2px; the light-characteristic bars use a 1px SVG radius. The only pill is the follow chip (999px) with its 24px round remove button. Borders are 1px throughout: Rule for panels and rows, Rule Strong for controls and the extent frame, transparent on badges until a tone sets its line colour. The coastline is the one 2px border; a 2px ink change bar runs down the left edge of rows added since the last visit. `kbd` is flat: a 1px Rule Strong border all round, 3px radius. Empty states use a 1px dashed Rule Strong border; error states solidify it in Ransom line. The about-notice is a plain Water block with no stripe. Hatching is the system's shading: the Context group is a 135-degree hatch of Rule Strong (1.5px on 5px in the bar, 1px on 3.5px in swatches), the way a chart hatches shallow water, and the current week in the activity figure is the same hatch in Ink, closed by a 1px inset ink outline.

## Components

### Light characteristic (signature)
A 56 by 14 SVG of rounded bars beside each group title, drawn as a chart's List of Lights describes a light's rhythm. Two layers: a base at 0.3 opacity (0.4 at night) and a lit layer in Chart Magenta. Patch now is Q, quick flashing: seven 6px bars at 8px pitch, lit layer stepping on and off every 0.6s (`lc-quick`, 1.2s, `steps(1, end)`, infinite). Watch is Fl(2) 10s: two pairs of 8px bars, lit for 1s, dark 1s, lit 1s, then dark until the 10s period ends (`lc-group`). Context is F, fixed: one 56px bar, always lit. A `none` variant is Rule Strong and unlit. Under `prefers-reduced-motion` all animation is removed and the lit layer holds at full.

### Status sentence
The queue's one h1 at `--t6`, 500, max 26ch, left aligned, balanced; the count of lights is an `em` set upright at 750 in Chart Magenta. The provenance line below is `--t-1` Ink 2 with a bold Ink origin label that turns Due Amber when stale and Ransom Red when sample. The visit line below that bolds the new count in Ink.

### Extent (figure)
A legend of three buttons over a 12px bar. Buttons: 34px tall, white, 1px Rule Strong border, 4px radius, `--t-1` 500 Ink 2 with a 700 tabular count and a 10px swatch; hover darkens text to Ink and border to Ink 3; `aria-pressed="true"` fills Ink with Deep Water text and turns the Watch swatch white. The bar is a flex row inside a 1px Rule Strong 2px-radius frame with 2px gaps and 4px minimum segments, each grown by its count: Patch now in Chart Magenta, Watch in Ink, Context hatched.

### Activity (figure)
Twelve columns on a 44px tall field above a 1px Rule Strong baseline, 3px apart. Columns are Ink with a 2px minimum height; the current week, still in progress, is drawn as a 135-degree Ink hatch (1.5px on 5px) closed by a 1px inset ink outline; the ransomware share stacks inside the column as Ransom line. The caption is `--t-1` Ink 2 with 650 Ink totals and a 10px swatch key.

### Buttons
Quiet, bordered controls; ink fills only when something is on. **Button** (`.btn`): white, 1px Rule Strong, 4px radius, 36px tall, 6px 14px padding, `--t-1` 500 Ink, 150ms ease-out transition on colour, border and background; hover sets the border to Ink. **On** (`.btn-on`, the active Pin and Follow on the detail page, Accept on a shared watchlist): Ink fill, Ink border, Deep Water text, unchanged on hover. **Small**: 32px, 4px 12px. **Quiet**: transparent, underlined in Rule Strong with a 0.18em offset, underline turns current colour on hover (Copy as text, Show more, Hide). **Danger**: Ransom wash, Ransom line border, Ransom text (Clear watchlist, reload after a crash). **Link button**: a bare underlined text button for Clear filters. Focus on every button is the global 2px Ink outline, 2px offset.

### Pin
A 32px square icon button in the register row: transparent, Ink 3 bookmark outline; hover shows a Rule Strong border and Ink; pressed (`aria-pressed`) fills the glyph with Ink. No fill behind the button.

### Inputs and selects
**Search**: white, 1px Rule Strong, 4px radius, 40px tall, 38px left padding for the inline Ink 3 magnifier, Ink 3 placeholder; a flat mono `/` kbd hint (11px, 1px Rule Strong, 3px radius) sits at the right until the field is focused or filled, and is hidden under 720px and on coarse pointers. **Share link** (`.share-url`): the same material without the magnifier, 36px tall, 7px 12px, JetBrains Mono at `--t-1` in Ink 2, read-only and selected on focus. **Select**: same material, 34px tall, 32px right padding for the Ink 3 chevron, `--t-1`, max 220px. Hover borders Ink 3; focus-visible removes the outline offset and borders Ink. The theme select on the land band is borderless Land with Ink 2 text, Land 2 on hover. Checkboxes are 16px with Ink accent; a disabled checkbox dims its label to 0.65 and prints a hint in Ink 3.

### Navigation (land band)
Wordmark: 22px flare in Chart Magenta with a Land centre, then Patchlight at `--t2` 650. Nav links: 36px, 0 12px, 4px radius, `--t0` 500 Ink 2; hover Land 2 and Ink; current page Deep Water and Ink (Water at night). The Watchlist link carries a 700 tabular count 6px to its right.

### Badges
22px chips with 1px line borders, 3px radius, 0 7px, 12px 600, no wrap, default cursor. KEV: Magenta wash, Magenta Ink text, Chart Magenta line. Due: amber trio. Ransomware: red trio. Following (watch): green trio. Neutral: Water ground, Rule border, Ink 2. Severity (CVSS): an ink scale, so it reads without colour and leaves the sector colours to due, ransomware and watchlist. Critical: Ink fill, Ink line, Deep Water text. High: Deep Water ground, Ink line, Ink text. Medium: Deep Water ground, Rule Strong line, Ink 2. Low: Deep Water ground, Rule line, Ink 3. The score precedes the rating as a tabular figure in the register face.

### Chips (follow)
Pill (999px) in the green trio, 3px 5px 3px 12px, `--t-1` 500, with a 24px round transparent remove button that turns Deep Water on hover.

### Register and rows
A white panel of `li` rows separated by Rule hairlines. Columns: mono id, title block (550 title underlined on hover, Ink 2 product line, placing rule with its dash), right-aligned badges and the Ink 3 EPSS figure, pin. Patch now rows print their rule in Ink; rows outside the catalog print it in Ink 3. A row added since the reader's last visit carries a 2px Ink change bar down its left edge (`.row-new::before`), as a List of Lights marks entries altered since the last edition, with a visually hidden "New since your last visit" label for screen readers.

### Panels and notices
**Panel**: white, Rule border, 4px radius, 18px 22px 22px, `--shadow`, 18px apart; title at `--t1` 650 width 90% over a 1px rule. **Notice**: white, Rule Strong border, 12px 16px, `--t-1`, inline button; stale uses the amber wash and line, sample and alert the red, share the green with a `--t1` 650 title. **About notice**: a plain Water block, 12px 14px, Ink at 500, no border or stripe.

### States
**Loading**: skeleton blocks (220 by 28 heading, 64px rows) shimmering between Deep Water and Water over 1.4s linear, inside a 1px Rule border. **Empty**: 18px 20px, 1px dashed Rule Strong, 600 title, Ink 2 body. **Error**: same block with a solid Ransom line border and Ransom wash, `role="alert"`, a Try again button. **Stale** and **sample**: notice variants plus the coloured origin word in the provenance line. **Copied**: the quiet button swaps its label for 2.2s. **Disabled**: checkbox labels at 0.65 opacity with an Ink 3 hint. **Focus**: 2px Ink outline, 2px offset, everywhere; white at night.

## Do's and Don'ts

### Do:
- **Do** tint every neutral from water or ink (#0f2238 through #e0eaf1); the only achromatic value is #ffffff for deep water.
- **Do** keep Chart Magenta (#c2127a, #ff7cc8 at night) for lights and counts of lights, and fill pressed or active controls with Ink (#0f2238).
- **Do** say state in the three sector trios only: amber (#7a4b00 / #fbeed0 / #e3b24a), red (#a8231b / #fbe3e0 / #e58a83), green (#1a6b45 / #ddf1e6 / #7cc39d).
- **Do** set register and panel headings in Archivo Variable at width 88 to 90% and keep counts at 100% with tabular numerals.
- **Do** use JetBrains Mono only for CVE ids, CVSS vectors, the share link and kbd.
- **Do** hatch rather than fill what is shaded: the Context group in Rule Strong, the current week in Ink; Patch now is magenta and Watch is ink in every figure.
- **Do** use 4px radius on controls and panels, 3px on badges, 2px on figures, and the pill only on follow chips.
- **Do** lift panels with the single tinted shadow (`--shadow`) and a 1px Rule border, and separate rows with hairlines rather than space.
- **Do** animate the light characteristics with `steps(1, end)` at their real rhythms (1.2s Q, 10s Fl(2)) and hold them lit under reduced motion.
- **Do** keep prose at 68ch, the headline at 26ch and 44px (30px under 720px), left aligned.

### Don't:
- **Don't** put magenta behind a button, link, nav item or pin; the build fills none of them with it.
- **Don't** introduce a stray grey, pure black, a second accent, or a glow; the night theme is ECDIS night (#0b1521 water, #131f2d panels, #e4ecf4 ink), not an inverted palette.
- **Don't** add a second type family or any uppercase, letter-spaced label; the register sets everything in sentence case at normal tracking.
- **Don't** box the detail page's CVSS score; it is a 44px register figure beside its meta, coloured only by severity (red Critical, amber High). The row badge is the one boxed score, and it uses the ink scale, never the sector colours.
- **Don't** add shadows beyond `--shadow` and the inset ink outline on the current-week column, or hard offset shadows anywhere.
- **Don't** render groups as a card grid; the queue is one column of registers with the placing rule printed in every row.
- **Don't** let animation run under `prefers-reduced-motion: reduce`; the global rule cancels every animation and transition.
