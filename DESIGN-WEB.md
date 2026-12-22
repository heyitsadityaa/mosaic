# MOSAIC — Web Landing Design Specification

Companion to `DESIGN.md`. The app screens live in `DESIGN.md`; this file
describes the **web landing page only** — its layout, responsive behavior,
copy, components, motion, and Penpot build plan.

The landing page is a marketing surface, not a product screen. It uses the
same monochrome design language as the app, the same typefaces, the same heat
ramp, and the same sharp controls — but it is composed as an editorial web page
rather than a mobile interface.

**Status legend:** `[DONE]` verified in Penpot · `[REUSE]` verified app asset ·
`[PARTIAL]` started, resume inside · `[TODO]` not built · `[SPEC]` written, not
built.

**Current status:** specification complete; all web boards `[TODO]`.

**Web implementation:** built in `apps/web` (Next.js static export). The
implemented site follows this spec with the scope additions and build notes in
§14 — configurable link slots, optional MDX blog, direct download links, and
live DOM/CSS app mockups.

Every section is self-contained. To build, paste this file into a Penpot
session and say **"implement §X only"** (for example, "implement §4.2 only").
Any design change = edit this file, then re-run the affected section.
Tool-specific node IDs and page references stay in the tool session, never in
this file.

---

## 0. Product and positioning

### 0.1 The page

- **Product:** MOSAIC — a multi-habit focus tracker with per-habit heatmaps.
- **Page:** a single responsive marketing page that explains the product,
  shows the real app, and sends the visitor to the app download.
- **Primary conversion:** `GET THE APP` (direct app download link).
- **Secondary conversion:** `SIGN IN` for existing users.
- **Audience:** people who already want a quieter habit tracker; people who
  like heatmaps, focus timers, and monochrome tools; people comparing MOSAIC
  with gamified habit apps.
- **Tone:** Swiss editorial, direct, unhurried, confident. Short sentences.
  No hype. No exclamation marks.

### 0.2 The one-sentence promise

> A monochrome habit tracker for people who count quietly. Start a timer, keep
> a record, and let the grid show the truth.

### 0.3 Goals

1. Explain the product in one screen: habits, focus timer, heatmap.
2. Show the real app, not a fictional product.
3. Make the Phase 1 constraints feel like principles, not missing features.
4. Convert to the app download without fake urgency.
5. Prove the design system works on the web at 1440, 834, and 390.

### 0.4 Non-goals

- No pricing page, plan comparison, or billing claims.
- No testimonials, user counts, ratings, press logos, or "featured in" bars.
- No blog, docs, changelog, or account settings at launch.
- No dark-pattern modals, cookie wall, or newsletter popup.
- No invented product metrics, cross-habit totals, all-time stats, or daily
  goals.
- No stock photography or unrelated illustrations. The product UI is the
  visual.

### 0.5 Relationship to `DESIGN.md`

`DESIGN.md` is the source of truth for:

- The product's Phase 1 scope and backend contract.
- The app's screen geometry, copy, and components.
- The monochrome palette, type ramp, spacing, radii, and motion.

This file inherits all of it and adds the web-specific layout system. When the
two disagree about an app component, `DESIGN.md` wins. When they disagree
about a web-only measurement, this file wins.

### 0.6 What this spec refuses to invent

The landing page must not claim or show:

| Not allowed | Why |
|---|---|
| `4H GOAL`, daily goals | No goal field or endpoint |
| `CELLS` count | No such metric |
| Stopwatch | No stopwatch model |
| Aggregate "today" across habits | No cross-habit endpoint |
| All-time totals | Stats are year / month / week only |
| Cross-habit rollups | Stats are per habit |
| Habit colors or color pickers | The color field is reserved and unused |
| Archive restore | No restore endpoint |
| Past-day edits | Day-lock makes past days read-only |
| Persisted active session | Timer is local; closing the app loses it |
| Email/password sign-in | Phase 1 is Google-only |
| Free / paid / trial claims | No pricing decision exists |
| "Works offline", "syncs everywhere" | Not specified |
| Fake app-store ratings or badges | Not earned yet |

The landing page may say `iOS & ANDROID` only if both are actual launch
targets. If store availability changes, edit the fine print before launch.

---

## 1. Design language

### 1.1 Mood and direction

- **Mood:** monochrome neo-brutalist / Swiss editorial.
- **Direction:** a printed product index. Oversized Inter, hairline rules,
  asymmetric columns, one heatmap full of color, and the flip clock as the
  only object with mechanical weight.
- **Personality:** quiet, exact, a little severe. It should feel designed by
  someone who removes things for a living.
- **Rejected:** SaaS gradients, glass cards, floating dashboard mockups with
  shadows, rounded pill buttons, neon accents, illustrations of people,
  "productivity" stock photos, gamified badges.

### 1.2 Palette

| Token | Value | Role |
|---|---|---|
| `--web-ground-light` | `#FFFFFF` | Page ground, light |
| `--web-ground-dark` | `#000000` | Page ground, dark |
| `--web-surface-light` | `#F4F4F4` | Raised panels, manifesto band |
| `--web-surface-dark` | `#111111` | Raised panels, dark bands |
| `--web-line-light` | `#E6E6E6` | Hairline, light |
| `--web-line-dark` | `#1F1F1F` | Hairline, dark |
| `--web-ink` | `#000000` | Primary text/icons on light |
| `--web-chalk` | `#FFFFFF` | Primary text/icons on dark |
| `--web-muted` | `#6B6B6B` | Secondary text on light |
| `--web-muted-dark` | `#9B9B9B` | Secondary text on dark |
| `--web-heat-low` | `#86EFAC` | Heatmap bucket 1 |
| `--web-heat-mid` | `#22C55E` | Heatmap bucket 2 |
| `--web-heat-high` | `#15803D` | Heatmap bucket 3 |
| `--web-cell-light` | `#EDEDED` | Empty heatmap cell, light |
| `--web-cell-dark` | `#1A1A1A` | Empty heatmap cell, dark |

### 1.3 Color budget

Color appears only in:

1. The heatmap ramp — cells, legends, and the streak square.
2. The Profile avatar ring — lime → sky gradient, only inside the Profile
   screen asset.
3. The Google "G" — only if a Google sign-in control is shown; the landing
   page does not show one.

Everything else is ink, chalk, muted grey, hairline grey, or cell grey.
No habit colors. No success green. No error red. No link blue. No tinted
surfaces. No colored gradients.

**The landing page's only large color moment is the record section.** If a
screen or section feels flat, add structure, not color.

### 1.4 Typography

| Token | Desktop | Tablet | Mobile | Weight | Tracking | Leading |
|---|---|---|---|---|---|---|
| `--web-display` | 128 | 96 | 56 | 700 | −0.045em | 0.94 |
| `--web-h2` | 80 | 56 | 40 | 700 | −0.04em | 1.05 |
| `--web-h3` | 32 | 28 | 24 | 600 | −0.02em | 1.2 |
| `--web-body-lg` | 20 | 18 | 17 | 400 | 0 | 1.6 |
| `--web-body` | 18 | 17 | 16 | 400 | 0 | 1.65 |
| `--web-body-sm` | 15 | 15 | 14 | 400 | 0 | 1.55 |
| `--web-label` | 11 | 11 | 10 | 700 | 0.12em | 1.3 |
| `--web-label-sm` | 10 | 10 | 10 | 600 | 0.12em | 1.3 |
| `--web-mono-display` | 60 | 60 | 38 | 800 | −0.03em | 1 |
| `--web-mono` | 20 | 20 | 18 | 800 | −0.02em | 1 |
| `--web-mono-sm` | 15 | 15 | 14 | 700 | −0.01em | 1.2 |

- `--font-sans`: **Inter** for all UI and editorial text.
- `--font-mono`: **JetBrains Mono** only for clock digits, durations, timer
  stats, and the big numeric clock. Never for navigation or body copy.
- Caps labels are uppercase, 10–11px, weight 600–700, tracking 0.1–0.12em.
- Centered tracked caps get `text-indent: 0.12em` for optical centering.
- Display headings may break on a deliberate line, never by accident.
- Do not use weight 100–300 on the landing page. Minimum body weight is 400.

### 1.5 Spacing

Use an 8pt rhythm with the existing 4pt half-step:

`4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 120, 160`

Reference section padding:

| Breakpoint | Top/bottom padding | Section gap |
|---|---|---|
| Desktop | 120 | 0 — hairlines do the dividing |
| Tablet | 96 | 0 |
| Mobile | 72 | 0 |

Reference content gaps:

| Breakpoint | Column gutter | Card gap | Text gap |
|---|---|---|---|
| Desktop | 24 | 24 | 24 / 32 |
| Tablet | 20 | 20 | 20 / 28 |
| Mobile | 14 | 16 | 16 / 24 |

### 1.6 Radius, borders, shadows

| Element | Radius |
|---|---|
| Primary / secondary buttons, inputs, screen frames, menu | 0 |
| Habit cards, PiP card, heatmap panel | 12 |
| Heatmap cells | 3 |
| Flip clock cells | 4 / 6 |
| Tab indicator / pagination squares | 0 |
| Avatar | 999 (inside screen assets only) |

- **No shadows anywhere on the landing page.**
- **No border on a container when a surface change is enough.**
- Structure comes from 1px hairlines. Panels on tinted grounds may add a 1px
  line; cards on the ground use the surface fill.
- The only permitted gradient is the Profile avatar ring inside a cloned app
  screen.
- Buttons are sharp. Cards are soft. The tension is intentional; do not round
  buttons or square off cards.

### 1.7 Grid

| Breakpoint | Canvas | Margins | Content | Columns | Gutter | Column |
|---|---|---|---|---|---|---|
| Desktop | 1440 | 96 | 1248 | 12 | 24 | 82 |
| Tablet | 834 | 64 | 706 | 6 | 20 | 101 |
| Mobile | 390 | 24 | 342 | 4 | 14 | 75 |

- Desktop column span = columns + gutters. Example: 6 columns = 612px.
- Tablet 3 columns = 3×101 + 2×20 = 343px.
- Mobile 4 columns = 342px.
- Content never exceeds the content width; full-bleed bands are allowed at
  section level, not inside text columns.
- The app screens are fixed 390×844 assets; they may bleed on mobile and are
  centered in a column on larger screens.

### 1.8 Imagery

- The product screens are the imagery.
- Clone the existing verified app boards where possible; never redraw an app
  screen from memory.
- No stock photos, no abstract 3D, no fake illustrations of people, no icon
  sets as decoration.
- The 3×3 mark is the only brand illustration. It may appear at 24, 40, 64,
  and 120px.
- Screen mockups are always framed by a 1px line, never a drop shadow or a
  device shell.

---

## 2. Responsive system

### 2.1 Breakpoints

| Name | Range | Reference board |
|---|---|---|
| Mobile | < 768 | 390×10340 |
| Tablet | 768–1199 | 834×9030 |
| Desktop | ≥ 1200 | 1440×7280 |

The reference heights are targets, not clipping rules. Sections grow with
content. The Penpot boards are built at the reference heights; the web
implementation uses content-driven height.

### 2.2 Section reflow matrix

| Section | Desktop 1440 | Tablet 834 | Mobile 390 |
|---|---|---|---|
| Nav | Full links + CTA | CTA + menu | Mark + menu |
| Hero | 6-col copy / 6-col screen | Stacked, screen centered | Stacked; full-bleed screen |
| Manifesto | One line, 32px | Two lines, 28px | Two lines, 24px |
| The Grid | Heading left / body right; 3 cards | Stacked heading; 2 + 1 cards | Stacked; 3 cards |
| The Timer | Copy left / clock right | Stacked; clock centered | Stacked; portrait clock |
| The Record | Copy left / heatmap right | Stacked; full-width heatmap | Stacked; 342 heatmap |
| The Principles | 3 × 2 cells | 2 × 3 cells | 1 × 6 cells |
| The App | 3 screens at 1:1 | 3 screens scaled to 218 | 1 screen, pagination |
| CTA | Heading left / action right | Stacked | Stacked, full-width button |
| Footer | 4 columns | 2 columns | Stacked |

### 2.3 Navigation behavior

- The nav is sticky at the top on all breakpoints.
- Background is the page ground; a 1px line separates it from content.
- Desktop: mark + wordmark, 3 links, `SIGN IN`, `GET THE APP`.
- Tablet: mark + wordmark, `GET THE APP`, menu button. Links and sign-in move
  into the menu.
- Mobile: mark + wordmark, menu button. No CTA in the bar.
- Menu opens as a full-screen sharp sheet, not a dropdown.
- No hover color; links underline on hover/focus.
- No shrink-on-scroll animation. The bar stays 80 / 80 / 64.

### 2.4 Touch and legibility

- Minimum touch target: 44×44.
- Minimum body text: 16px on mobile.
- Maximum body line length: 68 characters; landing copy should sit around
  55–65.
- No horizontal scrolling at 390.
- Long words never overflow; use `overflow-wrap: anywhere` only as a last
  resort.
- The 390 layout uses the app's 24px lane.

---

## 3. Page architecture

### 3.1 Section order

| # | Section | Anchor | Purpose |
|---|---|---|---|
| 1 | Nav | — | Brand, links, conversion |
| 2 | Hero | `#top` | Promise + real product + primary CTA |
| 3 | Manifesto | — | State the color rule |
| 4 | 01 / The Grid | `#product` | Multi-habit heatmaps |
| 5 | 02 / The Timer | `#how-it-works` | Focus timer, PiP, session save |
| 6 | 03 / The Record | `#analytics` | Heatmap, streak, total, average |
| 7 | 04 / The Principles | `#principles` | Phase 1 constraints as values |
| 8 | 05 / The App | — | Three tabs, real screens |
| 9 | CTA | — | Download |
| 10 | Footer | — | Navigation, legal, brand |

Nav links map to `#product`, `#how-it-works`, `#principles`. `SIGN IN` links to
the app's sign-in route. `GET THE APP` links directly to the configured download
destination (default: the latest GitHub Release).

### 3.2 Reference heights

| Board | Height | Notes |
|---|---|---|
| Desktop | 7280 | 1440 wide |
| Tablet | 9030 | 834 wide |
| Mobile | 10340 | 390 wide |

Section heights are listed in §4. If content grows, grow the board; do not
clip. The build should verify that each section's content fits its height.

### 3.3 Page shell

```
┌──────────────────────────────────────────────────────────────┐
│ NAV                                                          │
├──────────────────────────────────────────────────────────────┤
│ HERO                                                         │
├──────────────────────────────────────────────────────────────┤
│ MANIFESTO                                                    │
├──────────────────────────────────────────────────────────────┤
│ 01 / THE GRID                                                │
├──────────────────────────────────────────────────────────────┤
│ 02 / THE TIMER                    (black band)               │
├──────────────────────────────────────────────────────────────┤
│ 03 / THE RECORD                                              │
├──────────────────────────────────────────────────────────────┤
│ 04 / THE PRINCIPLES                                          │
├──────────────────────────────────────────────────────────────┤
│ 05 / THE APP                                                 │
├──────────────────────────────────────────────────────────────┤
│ CTA                               (black band)               │
├──────────────────────────────────────────────────────────────┤
│ FOOTER                            (black band)               │
└──────────────────────────────────────────────────────────────┘
```

### 3.4 Section anatomy

Every numbered section (01–05) follows the same skeleton:

1. 1px top rule across the full canvas.
2. 120 / 96 / 72px top padding.
3. Eyebrow row: `01 / THE GRID` left, short descriptor right.
4. Heading and body in a two-column arrangement.
5. Content block.
6. Bottom padding.
7. Next section's top rule.

The hero and manifesto skip the numbered eyebrow. The CTA and footer are dark
bands with their own internal rhythm.

### 3.5 Dark theme mapping

| Section | Light | Dark |
|---|---|---|
| Nav / Hero / Grid / Record / Principles / App | `#FFFFFF` ground | `#000000` ground |
| Manifesto | `#F4F4F4` surface | `#111111` surface |
| Timer | `#000000` band | `#111111` band |
| CTA / Footer | `#000000` band | `#111111` band |
| Hairline | `#E6E6E6` | `#1F1F1F` |
| Primary text | `#000000` | `#FFFFFF` |
| Secondary text | `#6B6B6B` | `#9B9B9B` |
| Empty heat cell | `#EDEDED` | `#1A1A1A` |

Dark boards are exact geometry mirrors. The timer band uses the dark clock
variant in both themes: white cells, ink digits, black seam.

---

## 4. Sections

### 4.1 Nav — `[SPEC]`

**Desktop 1440×80**

- Background: ground; 1px bottom line.
- Padding: 0 96px.
- Left group: mark 28px + `MOSAIC` wordmark 13/700, letter-spacing 0.16em,
  gap 12. The whole group links to `#top`.
- Center group: `PRODUCT`, `HOW IT WORKS`, `PRINCIPLES` — 11/700 caps,
  tracking 0.12em, muted; gap 32. Hover/focus: ink, 1px underline offset 6.
- Right group: `SIGN IN` text link 11/700 caps + primary `GET THE APP`
  148×44, gap 20.
- No border on `GET THE APP`; filled ink (dark: chalk).

**Tablet 834×80**

- Padding: 0 64px.
- Left: mark 28 + wordmark.
- Right: `GET THE APP` 148×44 + menu button 44×44 outlined, gap 12.
- Center links hidden.

**Mobile 390×64**

- Padding: 0 24px.
- Left: mark 24 + wordmark 12.5/700.
- Right: menu button 40×40 outlined with 18px menu glyph.
- No CTA in the bar.

**Sticky behavior:** fixed to the top; the page content starts under it.
Do not animate the height. A 1px line appears at all times, not only on scroll.

---

### 4.2 Hero — `[SPEC]`

**Desktop 1440×1000**

- The nav's bottom line sits at y=80; copy starts at y=100.
- Copy: columns 1–6, max-width 620.
- Eyebrow: `MOSAIC · HABIT TRACKER · PHASE 1` 11/700 caps muted.
- H1: `FOCUS,` / `IN CELLS.` — 128/120, 700, tracking −0.045em. Two lines.
  Keep `IN CELLS.` on one line; only the break after `FOCUS,` is forced.
- Body: 20/32, muted, max-width 520, margin-top 32.
  `A monochrome habit tracker for people who count quietly. Start a timer,
  keep a record, and let the grid show the truth.`
- CTA row, margin-top 40, gap 24:
  - Primary `GET THE APP` 200×56.
  - Text link `SEE HOW IT WORKS` 11/700 caps with a 16px down arrow.
- Meta, margin-top 24: `GOOGLE SIGN-IN ONLY · iOS & ANDROID` 11/600 caps muted.
- Scroll cue, positioned at the bottom left of the copy column, y=940:
  `SCROLL ↓` 10/700 caps muted. Hidden on tablet and mobile.

**Visual: columns 7–12, x=660, y=80, 588×900**

- Clone the verified `05 Timer Minimized · Light` screen at 390×844.
- Center it: x=99 within the visual column.
- Wrap it in a 1px line. No radius, no device shell, no shadow.
- Caption under the screen at y=868: `05 · TIMER MINIMIZED · LIGHT`
  10/700 caps muted, centered.
- Optional callout: a 1px leader line from the PiP card to a label `LIVE PIP`
  10/700 caps at the right edge. The callout is decorative annotation, not a
  UI element. Keep it outside the screen.
- No overlapping heatmap panel in the hero; the screen already contains the
  product's real heatmap and PiP. The record section provides the enlarged
  heatmap.

**Dark:** clone `05 Timer Minimized · Dark`; caption
`05 · TIMER MINIMIZED · DARK`.

**Tablet 834×1560**

- Copy starts at y=64, full content width 706, max-width 620.
- H1 96/90.
- Body 18/30, max-width 560.
- CTA row same.
- Visual starts at y=640: screen 390×844 centered in the content width
  (x=158 within content), caption below. Section bottom 1560.

**Mobile 390×1650**

- Nav is separate 64px.
- Copy padding: 48 top, 24 sides.
- Eyebrow 10/700.
- H1 56/52, two lines.
- Body 16/26, max-width 342.
- CTA: primary 342×56 full width; text link centered below, margin-top 20.
- Meta 10/600, margin-top 20.
- Visual: full-bleed screen at y≈640. Screen 390×844, no side margins, 1px
  top/bottom line. Caption below in the 24px lane:
  `05 · TIMER MINIMIZED · LIGHT`.
- No scroll cue on mobile.
- The screen bleeds edge-to-edge and sits above the manifesto band.

**Why the hero screen is screen 05:** it shows the dashboard, three habits,
three mini heatmaps, and the minimized timer in one verified frame. It is the
product in a single image.

---

### 4.3 Manifesto — `[SPEC]`

**Desktop 1440×160**

- Background: `--web-surface-light` (dark: `--web-surface-dark`).
- 1px top and bottom lines.
- Content 1248, vertically centered.
- Layout: 24px mark left; statement to its right; 8px filled square at the
  right end.
- Statement: `COLOR IS DATA.` 32/38, 700, ink; `EVERYTHING ELSE IS INK.`
  32/38, 400, muted, gap 8. Both on one line if space allows.
- At 1440: total statement width ~820; fits 1248.
- On hover, no change. No marquee, no auto-scroll.

**Tablet 834×200**

- Content 706; mark 24; statement 28/34, two lines.
- Padding 32 64.

**Mobile 390×240**

- Content 342; mark 24 above statement.
- Statement 24/30, two lines.
- Padding 40 24.

---

### 4.4 01 / The Grid — `[SPEC]`

**Desktop 1440×900**

- Top rule; padding 120 96.
- Eyebrow: `01 / THE GRID` left; `THIRTEEN WEEKS` right, 11/600 caps muted.
- Heading row, margin-top 24:
  - H2 `ONE GRID` / `PER HABIT.` — 80/84, 700, 5 columns.
  - Body, columns 7–11, offset 1: 20/32 muted, max-width 500.
    `Deep Work, Reading, Gym — separate histories, separate grids. Thirteen
    weeks at a glance, one cell for every day. The only color is the work
    itself.`
  - Feature list under body, margin-top 32, gap 12:
    - `13 WEEKS AT A GLANCE`
    - `TODAY'S CELL, MARKED`
    - `NO HABIT COLORS`
    Each 11/700 caps, muted, with an 8px ink square before the label.
- Cards row, margin-top 64: three `Web / Habit Card` at 400×196, gap 24.
  - Deep Work / `12D STREAK` / `02:30:55` / today high.
  - Reading / `4D STREAK` / `00:30:00` / today mid.
  - Gym / `0D STREAK` / `00:00:00` / today empty.
- Bottom padding 120.

**Tablet 834×1200**

- Header stacked: eyebrow, H2 56/60, body 18/30, features.
- Cards: two 337×196 in a row, third 337×196 below, gap 20.
- Or three cards stacked if the two-up cards feel cramped; prefer 2 + 1.

**Mobile 390×1500**

- Padding 72 24.
- Eyebrow 10; H2 40/44; body 16/26.
- Features 10/700, gap 10.
- Cards stacked, 342×196, gap 16.

---

### 4.5 02 / The Timer — `[SPEC]`

**Desktop 1440×900 — black band**

- Background: `#000000`; top/bottom 1px line `#1F1F1F`.
- Padding 120 96; content 1248.
- Left 6 columns:
  - Eyebrow `02 / THE TIMER` 11/700 caps, muted-dark.
  - H2 `START.` / `FOCUS.` / `LAND.` — 80/76, chalk, 3 lines.
  - Body, margin-top 24: `One timer, one habit. Start from a card, minimize
    it to the corner, and end the session when the work is done. It lands in
    today's grid.` 20/32, `--web-muted-dark`, max 460.
  - Steps, margin-top 48, three rows with 1px top rules `#1F1F1F`:
    1. `01 START FROM A HABIT` — `Press play on any habit card.`
    2. `02 MINIMIZE TO THE CORNER` — `The timer follows you across the app.`
    3. `03 END AND IT'S LOGGED` — `One session, added to today.`
    Label 11/700 caps chalk; body 15/24 muted-dark; row padding 18 0.
- Right 6 columns:
  - Big flip clock `00:42:18` per §5.7 — 72×112 cells, 60/800 mono, ~511
    wide, centered in the 612 column at y=140.
  - Label under clock, margin-top 24: `FOCUS SESSION · DEEP WORK` 11/700 caps
    chalk.
  - `STARTED 9:41` 11/400 muted-dark, margin-top 8.
  - Controls, margin-top 32, centered: pause circle 64 (chalk bg, ink glyph) +
    `END SESSION` 342×52 filled chalk with ink text, 11/700 caps, gap 24.
- No status bar, no tab bar, no home indicator. This is a web band, not a
  phone screen.

**Tablet 834×1120**

- Padding 96 64.
- Copy full width, H2 56/60, body 18/30.
- Clock centered at 511 wide, margin-top 64.
- Controls centered.
- Steps 3 rows, full width.

**Mobile 390×1280**

- Padding 72 24.
- H2 40/44, body 16/26.
- Clock compact 328 wide, centered.
- Label and started line centered.
- Pause circle centered, then `END SESSION` 342×56 full width below, gap 24.
- Steps stacked; labels 10/700.

**Clock color on the dark band:** white cells, ink digits, seam
`rgba(0,0,0,0.25)` in both themes. The band is always dark; this is the
sanctioned dark clock variant, not a theme violation.

---

### 4.6 03 / The Record — `[SPEC]`

**Desktop 1440×940**

- Top rule; padding 120 96.
- Left 5 columns (506): eyebrow `03 / THE RECORD`; H2 `THE WORK,` /
  `MEASURED.` 80/84; body 20/32, margin-top 24:
  `A streak, a total, and an average per day. Per habit, for a year, a month,
  or a week. No cross-habit rollups; nothing that flattens one habit into
  another.`
- Feature list, margin-top 32, border-top 1px line, padding-top 20:
  - `STREAK` with one 8px heat-low square; value `12D`.
  - `TOTAL FOCUS`; value `06:12:00`.
  - `AVG / DAY`; value `00:12:00`.
  Labels 10/700 caps muted; values 24/700 Inter for the streak, 20/800 mono
  for durations. Each row 12px gap.
- Note, margin-top 24, 12/400 muted, max 300:
  `Stats are per habit. All-time totals and cross-habit rollups are not part
  of Phase 1.`
- Right 7 columns (718):
  - Heatmap panel 640×420, surface fill, 1px line, radius 12, padding 32.
  - Header: `ACTIVITY` 12/700 caps + `LAST 3 MONTHS` 11/500 muted.
  - Month row: `JUL / AUG / SEP / OCT` 10px caps muted.
  - 7×13 grid: 32×32 cells, gap 6, radius 3; weekday labels MON/WED/FRI in
    40px slot; today cell 2px ink border; legend LESS + four 14px swatches +
    MORE.
  - Stats row below panel, margin-top 32, 3 columns, border-top 1px line,
    padding-top 20: `STREAK 12D`, `TOTAL FOCUS 06:12:00`,
    `AVG / DAY 00:12:00`.
  - Values on one line; columns flex-1.
- Bottom padding 120.

**Tablet 834×1320**

- Header stacked: eyebrow, H2 56/60, body 18/30.
- Heatmap panel 700×430, cells 28, full content width.
- Stats row below, 3 columns.
- Note below.

**Mobile 390×1450**

- Padding 72 24.
- Eyebrow 10; H2 40/44; body 16/26.
- Heatmap full-bleed within the 342 lane, no surface panel padding, using the
  app's full heatmap variant: 34px weekday slot + 13×20px cells + 4 gaps =
  342. Today border 1.5px.
- Stats stacked as three rows with 1px top rules; label 10/700, value 20/700
  or mono 18/800. `STREAK 12D` gets the heat square.
- Note 12/400.

---

### 4.7 04 / The Principles — `[SPEC]`

**Desktop 1440×900**

- Top rule; padding 120 96.
- Header:
  - Eyebrow `04 / THE PRINCIPLES`.
  - H2 `QUIET` / `BY DESIGN.` 80/84, left 5 columns.
  - Body right, columns 7–11: `Six rules that keep the app honest.`
    20/32 muted.
- Grid, margin-top 64: 3 columns × 2 rows, each cell 400 wide, padding 28 0,
  1px top rule. 24px gap.
  1. `01 COLOR IS DATA` — `The heatmap is the only chroma in the interface.
     Green means work; everything else is ink and ground.`
  2. `02 ONE TIMER` — `One focus session at a time. MOSAIC never switches
     timers behind your back.`
  3. `03 TODAY ONLY` — `Today's sessions are editable. Yesterday is a record,
     not a draft.`
  4. `04 NO NOISE` — `No feeds, no badges, no confetti. The grid is the
     reward.`
  5. `05 LIGHT / DARK / SYSTEM` — `The interface follows the OS. Grounds stay
     pure white or pure black; hairlines do the rest.`
  6. `06 GOOGLE SIGN-IN` — `One account, no passwords. Sign in with Google and
     start logging.`
- Cell title: 24/600. Body: 15/24 muted, max 300. Number: 11/700 muted.
- A single 8px ink square sits at the top right of each cell; the streak square
  in the record is the only colored square.

**Tablet 834×1250**

- 2 columns × 3 rows, cells 343 wide, title 24, body 15.
- Header stacked.

**Mobile 390×1550**

- 1 column × 6 rows, padding 24 0, title 24, body 15/24.
- Header H2 40/44.

---

### 4.8 05 / The App — `[SPEC]`

**Desktop 1440×1400**

- Top rule; padding 120 96.
- Header:
  - Eyebrow `05 / THE APP`.
  - H2 `THREE TABS.` / `NO DETOURS.` 80/84, left.
  - Body right: `Habits, Analytics, Profile. Three tabs, one quiet system.`
    20/32 muted, max 460.
- Screen row, margin-top 64: three 390×844 app screens, 20px gap, centered.
  - `03 Habits` — light/dark clone.
  - `07 Analytics` — light/dark clone.
  - `08 Profile` — light/dark clone.
  - Each framed by a 1px line, radius 0, no shadow.
  - Caption under each, 10/700 caps muted: `01 HABITS`, `02 ANALYTICS`,
    `03 PROFILE`.
- The row total = 3×390 + 2×20 = 1210; centered in 1248.
- Bottom padding 120.

**Tablet 834×1100**

- Three screens scaled proportionally to 218×473, gap 20, total 694, centered.
- Captions 10/700.
- If vector scaling is not available, rebuild the screens at 218 wide or use
  SVG copies; do not distort.
- Header H2 56/60.

**Mobile 390×1200**

- Header 72 24; H2 40/44.
- One full-bleed screen 390×844; start with `03 Habits`.
- Caption below in the 24 lane: `01 / 03 · HABITS` 10/700 caps muted.
- Pagination: three 8px squares, centered, gap 8; active filled ink, inactive
  outlined muted. Label `01 / 03` optional.
- The other screens are not shown on the static mobile board; the pagination
  communicates the set. In implementation, this becomes a scroll-snap
  carousel or a simple tab control with the same squares.

**Screen assets:**

- Clone the existing app boards; never modify the originals.
- The hero uses `05 Timer Minimized`.
- The app strip uses `03 Habits`, `07 Analytics`, `08 Profile`.
- The Timer section's clock is a native web component, not the screen 06
  board. Do not paste the landscape board into the band.

---

### 4.9 CTA — `[SPEC]`

**Desktop 1440×560 — black band**

- Background `#000000`; top/bottom 1px line `#1F1F1F`.
- Padding 96 96; content 1248.
- Left 7 columns:
  - Eyebrow `PHASE 1` 11/700 caps muted-dark.
  - H2 `START WITH` / `ONE HABIT.` 80/84 chalk, margin-top 24.
- Right 5 columns, aligned bottom:
  - Primary `GET THE APP` 220×56, chalk fill, ink text.
  - Fine print, margin-top 16: `GOOGLE SIGN-IN ONLY · iOS & ANDROID`
    11/600 caps muted-dark.
  - Secondary line, margin-top 8: `NO FEEDS · NO BADGES · NO NOISE`
    10/700 caps `#6B6B6B` on black? Use `--web-muted-dark` at 10/700. On
    black, `#9B9B9B` passes.
- No mark, no illustration, no gradient.

**Tablet 834×640**

- Padding 96 64, stacked.
- H2 56/60; button 342×56.
- Fine print.

**Mobile 390×700**

- Padding 72 24.
- H2 40/44; button 342×56.
- Fine print 10/600.

---

### 4.10 Footer — `[SPEC]`

**Desktop 1440×440 — black band**

- Background `#000000`; top line `#1F1F1F`; padding 96 96 40.
- Top row:
  - Brand block 400 wide: mark 40 + `MOSAIC` 13/700 0.16em; tagline
    `A quiet record of the work.` 15/24 muted-dark, margin-top 16.
  - Three link columns: `PRODUCT` (Habits, Focus timer, Analytics, Profile),
    `RESOURCES` (Principles, Source), `LEGAL` (Privacy, Terms).
    Column label 11/700 caps muted; links 15/24 chalk, gap 12; hover/focus
    underline.
- Bottom row, margin-top 64, border-top 1px `#1F1F1F`, padding-top 24:
  - `© 2026 MOSAIC` 11/600 caps muted-dark.
  - `BUILT IN MONOCHROME` 11/600 caps muted-dark, centered.
  - `BACK TO TOP ↑` 11/700 caps chalk, right.
- No social icons. No app-store badges. No language switcher.

**Tablet 834×560**

- Brand + two link columns; legal under resources.
- Bottom row stacked with 12px gaps.

**Mobile 390×700**

- Padding 64 24 32.
- Brand block; link columns 2×2; legal full width.
- Bottom row: copyright, `BUILT IN MONOCHROME`, back-to-top stacked,
  left-aligned.

---

### 4.11 Mobile menu — `[SPEC]`

- Full-screen sheet, ground fill, no scrim.
- 390×844 reference. All corners sharp.
- Top row 64: mark 24 + `MOSAIC` + close 40×40.
- Links: `PRODUCT`, `HOW IT WORKS`, `PRINCIPLES` 40/44/700, with 1px top
  rules, padding 20 0. `SIGN IN` 16/600 muted at the end.
- Bottom: `GET THE APP` 342×56 filled, margin-top auto, bottom padding 32.
- Motion: translateY 100% → 0, 250ms cubic-bezier(0.23,1,0.32,1); reduced
  motion instant.
- Body scroll locked while open.
- The sheet is a component state, not a separate page board. Place it in
  `W07 · Components & Notes`.

---

## 5. Components

### 5.1 Mark and wordmark

- **Mark:** 3×3 grid, 60×60 viewBox, 16px tiles at x/y 0, 22, 44. Five filled
  diagonal tiles: (0,0), (22,22), (44,44), (44,0), (0,44). Four outlined
  tiles, 14px at (23,1), (1,23), (45,23), (23,45), stroke 2px.
- **Sizes:** 24 nav mobile, 28 nav desktop, 40 footer, 64 hero/CTA
  optional, 120 decorative. Scale stroke proportionally at small sizes;
  never use a 1px stroke on the 64px mark.
- **Wordmark:** `MOSAIC`, Inter 700, 13px, letter-spacing 0.16em, uppercase.
  Nav uses 13; mobile uses 12.5; footer 13.
- **Lockup:** mark + 12px gap + wordmark. No tagline inside the lockup.

### 5.2 Buttons and links

| Component | Height | Padding | Radius | Text | Fill |
|---|---|---|---|---|---|
| Primary | 56 | 0 28 | 0 | 11/700 caps 0.12em | ink → ground-contrast |
| Primary small (nav) | 44 | 0 20 | 0 | 11/700 caps | ink |
| Secondary | 56 | 0 28 | 0 | 11/700 caps | transparent, 1px border |
| Text link | 44 min | 0 | 0 | 11/700 caps | none |

- Primary light: `#000` fill, `#FFF` text. Dark: `#FFF` fill, `#000` text.
- Primary hover: background transparent, 1px ink border, ink text. 150ms.
- Primary focus: 2px ink outline, 2px offset.
- Pressed: scale 0.98, 150ms.
- Secondary: 1px ink border, ink text; hover fills ink with ground text.
- Text link: 8px ink square + label; hover/focus underline offset 4. Arrow
  glyph 16px with 14px gap.
- No rounded buttons. No shadows. No color.

### 5.3 Eyebrow and section header

- Eyebrow: 11/700 caps, tracking 0.12em, muted. Two parts separated by ` / `.
  Example: `01 / THE GRID`.
- Right descriptor: 11/600 caps, tracking 0.1em, muted.
- 1px top rule sits above the section, not above the eyebrow.
- Heading: 80/84 desktop, 56/60 tablet, 40/44 mobile, weight 700,
  tracking −0.04em.
- Body: 20/32 desktop, 18/30 tablet, 16/26 mobile.
- No decorative kicker above the eyebrow.

### 5.4 Habit card — web

- **Desktop:** 400×196, radius 12, surface fill, padding 20.
- **Tablet:** 337×196.
- **Mobile:** 342×196.
- Top row: name 20/600 line-height 28, truncate one line; overflow glyph 18
  right.
- Meta row, margin-top 6: streak 10/700 caps muted left; today total
  JetBrains Mono 15/700 right. No color swatch.
- Bottom row, margin-top 16: mini heatmap left; play circle 48 desktop/tablet,
  40 mobile, right.
- Play circle: ink fill (dark: chalk), triangle 16px; press scale 0.97.
- Whole card taps to Habit detail; play starts the timer. Press scale 0.99.
- No shadow. On dark, surface `#111` plus 1px line `#1F1F1F`.

### 5.5 Mini heatmap

- Desktop: 240×96; 17 columns × 7 rows, 10×10 cells, gap 4, radius 2.
- Tablet: 200×80; 17×7, 8×8 cells, gap 3.
- Mobile: 184×74; 17×7, 8×8 cells, gap 3 (matches the app).
- No labels, no legend. Today's cell gets a 1px ink/chalk border.
- Empty cells use cell grey; levels use heat-low / mid / high.
- Fade as one block on reveal; never stagger per cell.

### 5.6 Full heatmap

- **Desktop record panel:** 640×420, surface, 1px line, radius 12, padding 32.
  - 13 weeks × 7 rows, 32×32 cells, gap 6, radius 3.
  - Weekday slot 40px; labels MON/WED/FRI 10px caps muted.
  - Month labels JUL/AUG/SEP/OCT 10px caps muted.
  - Today cell 2px ink border.
  - Legend LESS + four 14×14 swatches + MORE, 10px caps muted.
- **Tablet:** 700×430, cells 28.
- **Mobile:** 342 wide, cells 20, weekday slot 34, gap 4; no outer panel
  padding. This is the app's full heatmap geometry.
- Levels: 0 / 1s–29m59 / 30m–1h29m59 / 1h30m+, per `DESIGN.md` §2.5.
- Empty = level 0. Zero is a cell, not a missing row.
- Legend `LESS → MORE`; no numeric labels on the marketing page.

### 5.7 Flip clock

**Big (timer band, desktop/tablet)**

- Cell 72×112, radius 6.
- Digits JetBrains Mono 60/800, line-height 1, tracking −0.03em.
- Seam 2px at exact middle.
- Colon: 14px wide, 7px dots, 20px gap.
- Pairs gap 5; groups gap 8.
- Width ≈511.

**Compact (mobile timer band)**

- Cell 46×72, radius 4.
- Digits 38/800, seam 1.5px.
- Colon 5px dots, 14px gap.
- Width 328.

**Color on dark band:** chalk cells, ink digits, seam
`rgba(0,0,0,0.25)`. On a light ground: ink cells, chalk digits, seam
`rgba(255,255,255,0.3)`. The timer band always uses the dark-on-light-clock
variant because the band itself is dark.

Format everywhere: `hh:mm:ss`. Durations are never bare `mm:ss`.

### 5.8 PiP card

- 168×76, radius 12, surface fill, 1px line, padding 12.
- Top row: 6px status square + `DEEP WORK` 10/600 caps muted; expand glyph
  12px right.
- Running: filled square. Paused: outlined square + `PAUSED ·` prefix.
- Timer: JetBrains Mono 20/800, margin-top 6.
- No shadow, no scrim, no drag affordance.
- The hero uses screen 05, which already includes the PiP. The component
  itself lives in `W07` for reuse.

### 5.9 Screen frame

- 390×844 app screen clone, 1px line, radius 0, no shadow.
- Caption 10/700 caps muted, 12px below.
- Never place a screen on a tilted angle, never add a browser chrome, never
  round the frame.
- Dark screens use the dark clone; never invert a light screen with a filter.

### 5.10 Stat blocks

- Label 10/700 caps muted.
- Value: Inter 24/700 for counts; JetBrains Mono 20/800 for durations.
- Row: 1px top/bottom line, padding 14 0.
- Streak gets one 8px heat-low square before the value.
- Values sit on one line. No colored backgrounds.

### 5.11 Footer links

- 15/24, chalk, no underline at rest; 1px underline on hover/focus offset 4.
- Column labels 11/700 caps muted.
- Gap 12 between links.

### 5.12 Icons

- 1.5–2px strokes, square caps, no rounded joins except the play glyph.
- Menu: three 18px rules.
- Close: 20px X, 2px stroke.
- Arrow: 16px, 2px stroke; diagonal and down variants.
- Play: filled triangle; pause: two 6×22 bars.
- Overflow: three 4px dots vertical.
- Do not use icon fonts or colored icons.

### 5.13 States

| State | Treatment |
|---|---|
| Hover | Underline for links; filled ↔ outlined inversion for buttons |
| Focus | 2px ink/chalk outline, 2px offset; never a glow |
| Pressed | scale 0.98 (button), 0.99 (card), 0.97 (play circle) |
| Disabled | Not used on the landing page |
| Loading | Not used on the landing page; static |
| Error | Not used on the landing page; static |

---

## 6. Motion

### 6.1 Page load

- Hero eyebrow, H1, body, CTA, meta: opacity 0→1 + translateY 12→0,
  500ms, cubic-bezier(0.23,1,0.32,1), stagger 60ms.
- Hero screen: opacity 0→1 + scale 0.98→1, 600ms, delay 120ms.
- No animation on the heatmap cells; the screen is one asset and fades as one.
- Reduced motion: opacity only, no transform, no stagger.

### 6.2 Scroll reveal

- Numbered section headers and cards: opacity 0→1 + translateY 12→0,
  400ms, threshold 20%, once.
- Cards in a row share the same delay; no cascade.
- The heatmap panel fades as one block.
- No parallax. No sticky-pinned headings. No horizontal scroll hijacking.

### 6.3 Interaction

- Button press: scale 0.98, 150ms.
- Card press: scale 0.99, 150ms.
- Play circle press: scale 0.97, 150ms.
- Link hover: underline appears, 120ms.
- Menu: translateY 100%→0, 250ms; reduced motion instant.
- Clock: two-phase rotateX, 0.6s (300ms per phase), changed digits only;
  reduced motion instant. Uses the linked 8StarLabs UI Flip Clock CSS keyframes
  (§14.6).

### 6.4 Explicitly rejected

- Per-cell heatmap stagger.
- Animated tab indicator.
- Animated charts or counters.
- Parallax hero.
- Auto-playing marquee.
- Scroll-jacking.
- Custom rotation animation between breakpoints.
- Any motion on the screen mockups themselves.

---

## 7. Accessibility

- **Contrast:** body ink on ground, muted `#6B6B6B` on white (≥4.5:1), muted
  dark `#9B9B9B` on black (≥4.5:1). Caps labels keep the same ratios.
- **Focus:** 2px outline, 2px offset, ink on light / chalk on dark. Visible on
  all interactive elements.
- **Links:** underline on hover and focus; never color-only.
- **Touch targets:** 44×44 minimum.
- **Type:** no text below 10px; body no smaller than 16px on mobile.
- **Motion:** respect `prefers-reduced-motion`; disable transforms, stagger,
  and clock flips.
- **Screen mockups:** alt text names the screen; the heatmap has a text
  description in implementation.
- **Heatmap:** levels have a `LESS → MORE` legend; cells expose date and
  duration to assistive tech; today's cell uses a border plus
  `aria-current="date"`.
- **Headings:** one `h1`; sections use `h2`; component titles use `h3`.
- **Nav:** skip-to-content link in implementation; the sticky nav does not
  trap focus.
- **Menu:** focus is trapped while open, Escape closes, focus returns to the
  menu button.
- **No color-only meaning:** the heat ramp is data, but every level also has a
  tooltip/label in implementation; the landing copy explains the ramp.
- **No autoplay:** the timer is static in the mockup; no audio or video.

---

## 8. Copy bank

### 8.1 Navigation and hero

`MOSAIC` · `PRODUCT` · `HOW IT WORKS` · `PRINCIPLES` · `SIGN IN` ·
`GET THE APP` · `MENU` · `CLOSE`

`MOSAIC · HABIT TRACKER · PHASE 1`

`FOCUS,` / `IN CELLS.`

`A monochrome habit tracker for people who count quietly. Start a timer, keep
a record, and let the grid show the truth.`

`SEE HOW IT WORKS` · `SCROLL ↓`

`GOOGLE SIGN-IN ONLY · iOS & ANDROID`

`COLOR IS DATA.` / `EVERYTHING ELSE IS INK.`

### 8.2 The Grid

`01 / THE GRID` · `THIRTEEN WEEKS`

`ONE GRID` / `PER HABIT.`

`Deep Work, Reading, Gym — separate histories, separate grids. Thirteen weeks
at a glance, one cell for every day. The only color is the work itself.`

`13 WEEKS AT A GLANCE` · `TODAY'S CELL, MARKED` · `NO HABIT COLORS`

`Deep Work` · `12D STREAK` · `02:30:55`
`Reading` · `4D STREAK` · `00:30:00`
`Gym` · `0D STREAK` · `00:00:00`

### 8.3 The Timer

`02 / THE TIMER`

`START.` / `FOCUS.` / `LAND.`

`One timer, one habit. Start from a card, minimize it to the corner, and end
the session when the work is done. It lands in today's grid.`

`01 START FROM A HABIT` — `Press play on any habit card.`
`02 MINIMIZE TO THE CORNER` — `The timer follows you across the app.`
`03 END AND IT'S LOGGED` — `One session, added to today.`

`FOCUS SESSION · DEEP WORK` · `STARTED 9:41` · `PAUSE` · `END SESSION`

`00:42:18`

### 8.4 The Record

`03 / THE RECORD`

`THE WORK,` / `MEASURED.`

`A streak, a total, and an average per day. Per habit, for a year, a month, or
a week. No cross-habit rollups; nothing that flattens one habit into another.`

`STREAK` · `12D` · `TOTAL FOCUS` · `06:12:00` · `AVG / DAY` · `00:12:00`

`ACTIVITY` · `LAST 3 MONTHS` · `LESS` · `MORE` · `JUL` · `AUG` · `SEP` · `OCT`
· `MON` · `WED` · `FRI`

`Stats are per habit. All-time totals and cross-habit rollups are not part of
Phase 1.`

### 8.5 The Principles

`04 / THE PRINCIPLES`

`QUIET` / `BY DESIGN.`

`Six rules that keep the app honest.`

`01 COLOR IS DATA` — `The heatmap is the only chroma in the interface. Green
means work; everything else is ink and ground.`

`02 ONE TIMER` — `One focus session at a time. MOSAIC never switches timers
behind your back.`

`03 TODAY ONLY` — `Today's sessions are editable. Yesterday is a record, not a
draft.`

`04 NO NOISE` — `No feeds, no badges, no confetti. The grid is the reward.`

`05 LIGHT / DARK / SYSTEM` — `The interface follows the OS. Grounds stay pure
white or pure black; hairlines do the rest.`

`06 GOOGLE SIGN-IN` — `One account, no passwords. Sign in with Google and start
logging.`

### 8.6 The App

`05 / THE APP`

`THREE TABS.` / `NO DETOURS.`

`Habits, Analytics, Profile. Three tabs, one quiet system.`

`01 HABITS` · `02 ANALYTICS` · `03 PROFILE` · `01 / 03`

### 8.7 CTA and footer

`PHASE 1`

`START WITH` / `ONE HABIT.`

`GET THE APP` · `GOOGLE SIGN-IN ONLY · iOS & ANDROID` ·
`NO FEEDS · NO BADGES · NO NOISE`

`A quiet record of the work.`

`PRODUCT` · `Habits` · `Focus timer` · `Analytics` · `Profile`
`RESOURCES` · `Principles` · `Source`
`LEGAL` · `Privacy` · `Terms`

`© 2026 MOSAIC` · `BUILT IN MONOCHROME` · `BACK TO TOP ↑`

### 8.8 Sample data

Deep Work · Reading · Gym · Deep Work · 12D STREAK · 4D STREAK · 0D STREAK ·
02:30:55 · 00:30:00 · 00:00:00 · 00:42:18 · 06:12:00 · 00:12:00 · 12d ·
ACTIVITY · LAST 3 MONTHS · JUL · AUG · SEP · OCT · MON · WED · FRI ·
LESS · MORE

No `4H GOAL`, no `CELLS`, no `STOPWATCH`, no `CURRENT SESSION` aggregate.

---

## 9. Penpot page and board inventory

### 9.1 Page

Create a new Penpot page named **`07 Web`** in the MOSAIC file. Do not modify
the existing app screens or their page. If `07 Web` conflicts visually with
`07 Analytics`, keep both and use the board names below; the web page is a
separate page, not a screen.

### 9.2 Boards

| Board | Size | Contents | State |
|---|---|---|---|
| `W00 · Web Brief` | 1440×2200 | Tokens, grid, type ramp, motion, copy bank, status | `[TODO]` |
| `W01 · Desktop Light` | 1440×7280 | Full landing page | `[TODO]` |
| `W02 · Desktop Dark` | 1440×7280 | Full inversion | `[TODO]` |
| `W03 · Tablet Light` | 834×9030 | Full reflow | `[TODO]` |
| `W04 · Tablet Dark` | 834×9030 | Full inversion | `[TODO]` |
| `W05 · Mobile Light` | 390×10340 | Full reflow | `[TODO]` |
| `W06 · Mobile Dark` | 390×10340 | Full inversion | `[TODO]` |
| `W07 · Components` | 1440×2400 | Masters, states, menu sheet, cards, clock, heatmap | `[TODO]` |
| `W08 · Responsive Notes` | 1440×1200 | Breakpoint diagrams, reflow matrix, annotations | `[TODO]` |

**Placement**

- Light boards in a row below the brief, left to right: desktop, tablet,
  mobile.
- Dark boards in a second row below the light boards, aligned to the same
  x positions.
- `W07` and `W08` to the right of the boards, separated by 200px.
- Add a 24px board label above each board, outside the frame:
  `W01 · DESKTOP · LIGHT`, etc.
- Keep 200px gaps between boards.

### 9.3 Asset reuse

- Clone the existing `05 Timer Minimized · Light/Dark` screen for the hero.
- Clone `03 Habits`, `07 Analytics`, `08 Profile` for the app strip.
- Never edit the originals. Name clones `WEB · Hero Screen`, `WEB · Habits`,
  etc.
- Reuse the file's Inter and JetBrains Mono styles and its color tokens. Do not
  create near-duplicate colors with different hex values.
- If a clone needs to scale, use a vector copy (SVG group) or a component
  variant; do not distort text or use a raster filter.
- If an existing screen is missing, rebuild only that screen from `DESIGN.md`;
  do not invent a different visual language.

### 9.4 Build sequence

1. **Inspect** — open the file; list pages, boards, components, tokens, fonts.
2. **Brief** — create `07 Web`, `W00`, and `W07`; post the design brief.
3. **Desktop Light** — build `W01` in this order: nav, hero, manifesto, grid,
   timer, record, principles, app, CTA, footer.
4. **Desktop Dark** — duplicate the section tree, swap roles, replace screens
   with dark clones; verify geometry.
5. **Mobile Light/Dark** — reflow `W05`/`W06`; hero screen full-bleed; cards
   stacked; clock compact; app strip single screen.
6. **Tablet Light/Dark** — reflow `W03`/`W04`; 6-column grid; 2+1 cards;
   scaled app screens.
7. **Responsive notes** — `W08` with the matrix and annotations.
8. **QA and exports** — export each board to PNG/SVG for review; fix overflow,
   contrast, and geometry.
9. **Release** — close/release the Penpot plugin session when done.

### 9.5 Layer naming

Use semantic names, not auto-generated ones:

```
W01 · Desktop Light
  NAV
  HERO
    Copy
    Screen
  MANIFESTO
  GRID
    Header
    Cards
  TIMER
  RECORD
  PRINCIPLES
  APP
  CTA
  FOOTER
```

Inside components, use `Mark`, `Wordmark`, `Label`, `Value`, `Heatmap`,
`Play`, `Seam`, etc. Never leave `Rectangle 12` or `Group 43` in a delivered
board.

### 9.6 Penpot build notes

- Use flex layouts for rows and columns. Use absolute positioning only for
  overlays and the hero screen frame.
- Board position is sometimes ignored on creation; snap it afterward and
  verify with node info.
- Text auto-width must be reset after `resize`; check `growType`.
- Build one section per write, then verify its geometry.
- No shadows. If a shape has a shadow, remove it before QA.
- Every 1px line is a real 1px rectangle or stroke, not a 0.5px blur.
- Export the full board at 1x for review; also export the hero and record
  sections for close inspection.
- Release the plugin session at the end of every build session.

---

## 10. Verification checklist

### Global

- [ ] 1440, 834, and 390 reference boards exist.
- [ ] Desktop/tablet/mobile light and dark geometry match exactly.
- [ ] No horizontal overflow at 390.
- [ ] Nav is 80 / 80 / 64 and sticky.
- [ ] Mobile menu opens full-screen and closes.
- [ ] Content margins are 96 / 64 / 24.
- [ ] Type scale matches §1.4 at every breakpoint.
- [ ] Body copy never exceeds 68 characters per line.
- [ ] All caps labels are 10–11px, 600–700, 0.1–0.12em.
- [ ] JetBrains Mono appears only on clocks, durations, and timer stats.
- [ ] No text is below 10px.

### Color and surface

- [ ] No color outside the heat ramp, the Profile avatar ring, and the Google
      "G" (if shown).
- [ ] No habit colors, color pickers, or colored charts.
- [ ] No success green, error red, or link blue.
- [ ] No shadows anywhere.
- [ ] No gradients except the Profile avatar ring inside the screen asset.
- [ ] Buttons, inputs, screen frames, and the menu have radius 0.
- [ ] Cards and PiP have radius 12.
- [ ] Heatmap cells have radius 3.
- [ ] Clock cells have radius 4 / 6.

### Sections

- [ ] Hero H1 fits at 1440, 834, and 390.
- [ ] Hero screen is a clone of 05 and is not distorted.
- [ ] Manifesto says `COLOR IS DATA. EVERYTHING ELSE IS INK.`
- [ ] Three habit cards appear with Deep Work / Reading / Gym sample data.
- [ ] The timer band uses the 72×112 clock at desktop/tablet and 46×72 on
      mobile.
- [ ] The timer band has no status bar, tab bar, or home indicator.
- [ ] The record heatmap is 13×7 with month labels, weekday labels, legend,
      and today's border.
- [ ] The record stats are 12D / 06:12:00 / 00:12:00.
- [ ] The principles grid has six cells and no invented claims.
- [ ] The app strip shows Habits / Analytics / Profile.
- [ ] CTA says `START WITH ONE HABIT.`
- [ ] Footer has no social icons or fake store badges.

### Content

- [ ] No `4H GOAL`, `CELLS`, `STOPWATCH`, `CURRENT SESSION` aggregate.
- [ ] No all-time totals or cross-habit rollups.
- [ ] No archive restore.
- [ ] No past-day edit affordance.
- [ ] No email/password sign-in.
- [ ] No fake user counts, ratings, testimonials, or press logos.
- [ ] No pricing, free, trial, or subscription claim.
- [ ] No "works offline" or "syncs everywhere".
- [ ] Store fine print matches actual availability.

### Accessibility

- [ ] Focus visible on every interactive element.
- [ ] Links underline on hover/focus.
- [ ] Touch targets ≥44px.
- [ ] Reduced-motion path documented.
- [ ] Heatmap has a non-color legend and accessible labels.
- [ ] Mobile menu traps focus and closes on Escape.

---

## 11. Decisions locked for this spec

1. **Page name:** `07 Web`.
2. **CTA:** `GET THE APP` — direct download destination.
3. **Breakpoints:** 1440, 834, 390; light and dark for each.
4. **Hero copy:** `FOCUS, IN CELLS.`
5. **Hero visual:** the verified Timer Minimized screen, not a fabricated
   dashboard.
6. **Heatmap color:** the existing green ramp; no new accent.
7. **App strip:** three tabs — Habits, Analytics, Profile.
8. **No pricing, FAQ, testimonials, or newsletter at launch.**

## 12. Open items for build

These are the only unresolved build-time details:

- Does the Penpot file contain cloneable `05`, `03`, `07`, and `08` boards? If
  yes, clone them; if not, rebuild those screens from `DESIGN.md`.
- Is vector scaling available for the tablet app strip? If not, rebuild the
  three screens at 218 wide or use SVG copies.
- Are both iOS and Android actually launching in Phase 1? If not, change the
  hero/CTA fine print to the real platform.
- Does the file have existing Inter / JetBrains Mono styles and color tokens?
  If yes, reuse; if not, create a `MOSAIC Web` token set.
- Confirm footer destinations. `Principles` anchors to `#principles`; `Source`
  points to the public repository only if it is public; `Privacy` and `Terms`
  must be real pages before launch. Remove any link that has no destination.

## 13. Session split

| Session | Implements | Boards |
|---|---|---|
| 1 | Brief, tokens, components, menu state | W00 + W07 |
| 2 | Desktop light | W01 |
| 3 | Desktop dark | W02 |
| 4 | Mobile light + dark | W05 + W06 |
| 5 | Tablet light + dark | W03 + W04 |
| 6 | Responsive notes + QA | W07 + W08 |

Each session prompt = this whole file + "Implement §X only".

---

## 14. Implementation amendments (apps/web)

The marketing site is implemented as the `@mosaic/web` workspace package in
`apps/web` using Next.js App Router with `output: "export"` and
`distDir: "dist"`, which writes the static export to `apps/web/dist/` while
build manifests remain in `.next/`. All landing sections in §4 are built with
the tokens, typography, grid, and motion rules from §1–§7. This section
records where the shipped site intentionally extends or adapts the original
specification. `apps/web/README.md` documents commands, configuration, and
deployment.

### 14.1 Scope exceptions to §0.4

- **Blog is allowed.** §0.4 listed a blog as a launch non-goal; the site now
  includes an optional MDX log at `/blog/` and `/blog/<slug>/`. It stays fully
  hidden from the landing page (nav, footer, sitemap, `/blog/` `noindex`) until
  at least one post is published.
- **No `/download` route.** The primary CTA links directly to the configured
  download destination instead of routing through an intermediate page.
- **Configurable outbound links.** Store, Product Hunt, sign-in, and legal
  links are config-driven in `apps/web/content/site.ts`. An empty value hides
  the link everywhere rather than rendering a dead destination.
- **No Phase 1 labels.** User-facing copy describes current behavior directly
  rather than framing it as a Phase 1 scope limit.
- **App screens are live DOM/CSS.** The verified Penpot boards were not
  available to clone. `05 Timer Minimized`, `03 Habits`, `07 Analytics`, and
  `08 Profile` are rebuilt from `DESIGN.md` as theme-aware, non-interactive
  static mockups (`role="img"` with descriptive labels) — not screenshots or
  filters.

### 14.2 Configurable links and CTA resolution

`apps/web/content/site.ts` is the single source of truth. Defaults ship with
`links.github` set to the public repository, `links.download` set to the
repository's latest GitHub Release (`/releases/latest`) so the primary CTA opens
it directly, and every other link blank; `platforms` is empty.

- **Primary CTA:** if any of `links.download`, `links.playStore`, or
  `links.appStore` is set → `GET THE APP` opens the first configured destination
  directly in a new tab (`download` → `playStore` → `appStore`). With the default
  config, `GET THE APP` and `DIRECT DOWNLOAD` share the latest GitHub Release
  URL. Otherwise, if `links.github` is set → `STAR ON GITHUB ↗` links to the
  repository. Otherwise no primary CTA is rendered. The primary CTA appears only
  in the hero section.
- **GitHub star button:** when `links.github` is set, a `STAR US ↗` button links
  to the repository from the header (in place of the primary CTA) and mobile
  menu, with outlined secondary variants in the hero and CTA section, alongside
  the footer `Source` link.
- **Fine print:** `GOOGLE SIGN-IN ONLY` by default. ` · iOS & ANDROID` (or the
  configured subset) is appended only when the platforms are known, inferred
  from `links.appStore` (iOS) / `links.playStore` (Android) or declared in
  `platforms`. This replaces the static §4.2 / §4.9 fine print.
- **Product Hunt:** a plain monochrome `PRODUCT HUNT ↗` text link in the CTA
  secondary links and footer when configured. No badge or logo.
- **Sign-in and legal:** `SIGN IN` in the desktop nav and mobile menu appears
  only when `links.signIn` is set. The footer `LEGAL` column appears only when
  `links.privacy` or `links.terms` is set.
- **Store/download links:** configured links render as secondary text links in
  the CTA; the footer covers stores and Product Hunt but omits
  `DIRECT DOWNLOAD`. Nothing is shown for unconfigured stores.
- **Footer anchors:** `Habits`, `Focus timer`, `Analytics`, `Profile`,
  `Principles`, and `Source` link to the matching landing anchors or GitHub;
  `Blog` appears only when published posts exist.

### 14.3 Download links

There is no `/download` route. The hero-only primary `GET THE APP` CTA and the
`DIRECT DOWNLOAD` secondary link both point to `links.download` when configured;
with defaults, that is the repository's latest GitHub Release. Store links and
`DIRECT DOWNLOAD` render as plain monochrome secondary links in the CTA;
`DIRECT DOWNLOAD` is not rendered in the footer. No download route is added to
`sitemap.xml`.

### 14.4 Blog

- MDX files live in `apps/web/content/blog/`. Frontmatter: required `title`,
  `description`, `date`; optional `updated`, `tags`, `draft` (default
  published; `true` hides the post in production builds, index, RSS, and
  sitemap), and `canonical`.
- `draft: true` posts remain visible in `next dev` for preview.
- Generated routes: `/blog/`, `/blog/<slug>/`, `/blog/rss.xml`. Rendered with
  `next-mdx-remote` (RSC), `remark-gfm`, and `rehype-slug`. Reading time is
  estimated locally at ~200 words per minute.
- Without published posts, `generateStaticParams` emits a single unreferenced
  `/blog/__no-posts__` placeholder that returns `notFound()` (and `noindex`) so
  `output: "export"` has a valid `[slug]` route. It is hidden from nav, footer,
  sitemap, and RSS.
- `/blog/rss.xml` is always generated; it is empty (channel metadata only)
  while no posts are published.
- Code blocks are monochrome and use no syntax highlighter.

### 14.5 SEO and share image

- `NEXT_PUBLIC_SITE_URL` supplies the canonical origin for metadata, canonical
  links, Open Graph/Twitter URLs, RSS, sitemap, and robots. It defaults to
  `http://localhost:3000` for local previews and must be set to the production
  origin at build time.
- Browser tab titles use the title-cased brand name `Mosaic` (and
  `<page> — Mosaic` for inner pages). The tagline `A quiet record of the work.`
  is kept in the footer only and is not appended to the tab title or default
  SEO title.
- The share image is a static `public/og.png` (1200×630) referenced as
  `/og.png` from `src/lib/seo.ts`. Dynamic image routes were intentionally
  avoided so the static export produces a normal `.png` URL.
- Shared metadata helpers fill `og:type` (`website`, or `article` for posts),
  `og:site_name`, `og:locale`, description, image tags, and Twitter card data
  on every page. Post metadata includes published/modified times and tags.
- `/blog/` emits `robots: noindex, follow` while no posts are published.

### 14.6 Layout and motion implementation notes

- Breakpoints match §2.1: mobile `< 768`, tablet `768–1199`, desktop
  `≥ 1200`. No horizontal page overflow at 1440, 834, or 390.
- The app-screen strip uses 218px scaled screens at tablet widths, a compact
  270px row from 1200–1407px (three full 390px screens plus gutters need at
  least 1402px), and full 390×844 screens from 1408px up.
- The desktop nav uses a three-track grid (brand / links / actions) so the
  centered links can shift instead of colliding with the added appearance
  control when optional links are configured.
- App mockups are static `role="img"` illustrations; no fake interactive
  controls are focusable. The mobile app strip uses a scroll-snap carousel with
  three pagination buttons that update scroll position and `aria-current`.
- Mobile app pagination keeps 8px visual squares per §4.8 but wraps each in a
  44×44 touch target (§2.4), so the visual gap between squares is wider than
  8px. This is the deliberate accessibility trade-off.
- Mobile hero and app-strip frames measure 390×846 including their 1px
  top/bottom hairlines (844px screen content plus rules). Hero frame centering
  and section alignment follow §4.2 / §4.8 at tablet and desktop.
- The flip clock follows the §5.7 cell sizes; rendered width is ~507px at
  desktop/tablet and ~332px on mobile (vs. the ~511 / 328 targets) due to
  intrinsic cell and colon spacing.
- CSS keyframes implement §6: hero load sequence, one-shot scroll reveals, the
  menu sheet transition, and the Timer band flip clock. The clock is a looping
  `00:42:00 → 00:43:00 → 00:42:00` `role="img"` demo with a current-time
  `aria-label`; it ticks once per second while in view and pauses off-screen.
  Each tick uses the 8StarLabs UI Flip Clock animation (0.6s CSS keyframes:
  old top flap falls in the first half, new bottom flap lands in the second)
  on changed digits only, while unchanged digits stay static. It is restyled
  to the §5.7 cell sizes, typography, chalk cells, ink digits, and seam.
  `prefers-reduced-motion` disables transforms, stagger, smooth scrolling, and
  menu animation, swaps flip-clock digits instantly, and reveals hero content
  by opacity only.
- The site defaults to the system `prefers-color-scheme` and adds a persistent
  `LIGHT / DARK / SYSTEM` segmented control in the desktop/tablet header and
  mobile menu (§2.3 originally assumed OS-only). The choice is stored in
  `localStorage` (`mosaic-theme`), applied before paint by an inline bootstrap
  script, and shared across tabs; all mockups, captions, and tokens follow it.
  This supersedes the earlier "no manual theme switch" note. The timer/CTA/
  footer bands remain dark in both themes.
