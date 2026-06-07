# Handoff: 当家 · Dāngjiā — A Dossier of Founder-Led Companies

## Overview
**当家 (Dāngjiā)** is a research dossier interface for surfacing public companies whose founders, owner-operators, or long-tenure stewards remain at the helm. It replaces the screaming green/red heatmap of a typical stock dashboard with an editorial, magazine-like reading experience inspired by Japanese/Mandarin family-office editorial design (e.g. y-n10.com).

The design language is intentionally quiet, deliberate, and bilingual (English + Mandarin accents). Magnitude is encoded by **rule length**, not by hue. The single accent color (muted vermillion) is reserved for losses and emphasis.

## About the Design Files
The files in this bundle (`Stock Dashboard.html`, `app.jsx`, `tweaks-panel.jsx`) are **design references created in HTML** — a working React+Babel prototype that demonstrates the intended look, behavior, and visual language. **They are not production code to copy directly.**

Your task is to **recreate this design language in the target codebase's existing environment** (React, Vue, SwiftUI, native, etc.) using its established patterns, component libraries, and conventions. If no environment exists yet, choose the most appropriate stack for the project (a typed React + Vite + Tailwind setup is a strong default) and implement the designs there.

## Fidelity
**High-fidelity (hifi).** Pixel-perfect mockups with final colors, typography, spacing, and interactions. Recreate the UI faithfully using your codebase's libraries — but match the values listed in *Design Tokens* below exactly.

---

## Design Language Pillars

The aesthetic is built on five non-negotiable pillars. If any of these gets diluted, the design loses its character.

1. **Editorial pacing.** Each major section is a separate scrollable region, prefaced with a numbered marker (`01 ／ STATEMENT`, `02 ／ FILTER`, `03 ／ SUMMARY`, `04 ／ ROSTER`). Sections are separated by hairline rules — never by background-color blocks.
2. **Bilingual headlines.** Every section title is a Mandarin phrase paired with an English line below. The Mandarin is set in Noto Serif SC; English in the same serif (so the two read as one voice). Ratio: Mandarin first, English second, both at the same display size.
3. **Magnitude by length, not hue.** Performance bars are single-channel: a thin horizontal rule that grows outward from a center zero-line. Negative values fill leftward in vermillion; positive fill rightward in silver/ink. **Do not reintroduce green/red.**
4. **Three typefaces, three jobs.** Serif for display + names. Sans for labels + UI chrome. Monospace for numbers, metadata, and timestamps. Never mix jobs.
5. **One accent.** Muted vermillion `#c8553d` (or `oklch(0.62 0.16 18)`). Used for: losses, the "live" pulse dot, the section-number bullet, founder-led role tags, the focused input underline. Nothing else gets accent color.

---

## Screens / Views

The product is a single long-scroll page with four labeled sections. There is no multi-route navigation in the prototype — the topbar nav anchors to in-page sections.

### 00. Topbar (sticky)
- Sticky to top, full width, 22px × 56px padding
- Background: `rgba(10,10,10,0.85)` with `backdrop-filter: blur(12px)`
- Bottom border: 1px solid `--rule`
- Three columns:
  - **Left mark**: `当家` in Noto Serif SC 600 / 14px / 0.18em tracking, followed by `— Dāngjiā · A dossier of founder-led companies` in Inter 400 / smaller, muted
  - **Center nav**: `01. STATEMENT · 02. FILTER · 03. SUMMARY · 04. ROSTER` — Inter, 11px, 0.22em tracking, uppercase, dim by default, ink on hover/active
  - **Right meta**: monospace 10px — pulsing vermillion dot + `REV. 04 · MAY 04, 2026`. The dot animates `opacity 1 → .35 → 1` on a 2s loop.

### 01. STATEMENT (Hero)
- 120px top padding, 100px bottom, 56px horizontal
- **Section marker**: `● 01 ／ STATEMENT` — JetBrains Mono 11px, 0.25em tracking, the `●` in vermillion, the rest in `--ink-dim`. 48px below it.
- **Headline (h1)**: Noto Serif SC 500, `clamp(48px, 7vw, 104px)`, line-height 1.05, letter-spacing -0.01em. Three lines:
  1. `当家。`
  2. `Companies still steered by the`
  3. `people who built them.` ← this line in vermillion italic, font-weight 400
- **Lede row** (3 columns, separated by a top hairline rule, max-width 1100px):
  - `UNIVERSE` — `312 companies` — `global listings · founder-proximate`
  - `ON THE ROSTER` — `{n}/{total}` — `{pct}% of universe`
  - `VINTAGE` — `5Y + ytd` — `trailing · close-to-close`
  - Each label: JetBrains Mono 10px, 0.2em tracking, uppercase, dim
  - Each value: Noto Serif SC 500 / 44px / -0.01em / line-height 1
  - Unit suffix (`companies`, `/312`, `+ ytd`): Inter 300, 18px, dim
  - Each delta: JetBrains Mono 11px, dim, 10px below value
- **Vertical edge label** (right side, `writing-mode: vertical-rl`): `第一節 ・ SECTION ZERO ONE` — serif 16px, faint. Hidden on mobile.

### 02. FILTER (Selection)
- Section padding: 96px × 56px. Bottom hairline rule.
- **Section head**: 200px / 1fr two-column grid, 64px gap.
  - Left col: small numbered marker + kicker `CRITERIA / 条件`
  - Right col: bilingual h2 — `选材的尺度。` / `By what measure we choose.` (no body copy — let the controls speak)
- **Controls grid**: 2 columns, 32px × 64px gap.
  - **Dāngjiā Type** (left): Vertical radio list. Each row 14px × 0 padding, hairline top border. Layout: `28px / 1fr / auto` grid → dot · name+zh · count.
    - Dot: 8px circle, 1px faint border. When selected: vermillion fill + 4px soft vermillion ring (`box-shadow: 0 0 0 4px rgba(200,85,61,0.12)`).
    - Name: Noto Serif SC 500 / 17px. Selected → vermillion.
    - ZH subtitle below name: serif 12px, dim.
    - Count: JetBrains Mono 11px, dim.
    - Options: `Every helm / 全部 / no filter`, `Founder-led / 创始人主导 / F`, `Owner-operator / 持股经营 / O`, `Long-tenure steward / 长任执行 / L`
  - **Min. Insider Stake** (under helm type): Range slider 0–50%, step 0.5. Native `<input type="range">` with `accent-color: var(--accent)`. Right of slider: `≥ {n}%` in monospace 13px.
  - **Sector** (right): Pill tag bar. Each pill 8px × 14px padding, 1px border `--rule-strong`, Inter 11px, 0.18em uppercase. Selected → vermillion border + text + 5%-opacity vermillion bg.
  - **Name or Ticker** (right): Bottom-bordered text input, no box, JetBrains Mono 13px. Border becomes vermillion on focus.
- **Buttons**: 18px × 28px, 1px border, Inter 11px / 0.25em uppercase, 16px gap to inline arrow.
  - Primary: `border: 1px solid --accent`, color vermillion. Hover: vermillion fill, bg becomes ink color on dark bg.
  - Secondary: `border: 1px solid --ink`, color ink. Hover: ink fill, color bg.
- **Notice** (when "All tickers" selected): 18px × 22px, 2px left border in vermillion, 4%-opacity vermillion background, monospace 11px copy.

### 03. SUMMARY
- Same section-head pattern. Title: `名册的 侧影。 / The roster, in profile.` (the word `侧影` in vermillion italic.)
- **Summary grid**: 4 columns, top + bottom 1px borders in `--rule-strong`, vertical hairline between cells.
- **Each cell** (44px top / 36px sides / 48px bottom padding):
  - **Num tag** at top: monospace 10px `— 03·01`, faint
  - **Label**: Inter 11px, 0.22em uppercase, dim
  - **Big value**: Noto Serif SC 500 / 56px / line-height 0.95 / -0.015em. Position 3 cell uses vermillion italic 400.
  - **Unit suffix**: Inter 300, 22px, dim
  - **Footer**: monospace 10px, dim, 1.6 line-height
  - **Sparkline**: 28px tall, deterministic 24-bar bar-chart, 3px gap between bars. Bars start at `--ink-faint`, brighten to `--ink-dim` on cell hover.
- Cells: `Founder-Led {n}/{total}`, `Avg. Tenure at Dāngjiā {n} yrs`, `Longest at the Wheel {LastName}`, `Avg. Insider Stake {n}%`

### 04. ROSTER (Detail Table)
- Section head: `一家、一人。 / One company, one steward.`
- **Sort bar** (above table): flex space-between.
  - Left: monospace 11px — `{n} ENTRIES · SORTED BY {KEY} ↓`
  - Right: search pill (bottom-bordered, no box) + ascending toggle (12px square checkbox, fills vermillion when on)
- **Table** (`.ttable`):
  - Full-width, font-family JetBrains Mono 12px
  - **Header row**: top + bottom border `--rule-strong`, 18px × 16px padding cells. Inter 10px / 0.22em uppercase / dim. Hover → ink. Active sort column → vermillion. Sort indicator `↑/↓` next to label, faint by default, vermillion on active column. Click toggles asc/desc; clicking a different column resets to desc.
  - **Body rows**: 1px bottom border `--rule`. Hover → `rgba(255,255,255,0.015)` bg. 16px × 16px cell padding (10px in compact mode).
  - **Columns** (left to right):
    1. `№` — index, monospace 11px, faint, 56px wide, padded `001`
    2. `Ticker` — Noto Serif SC 500 / 18px, with company name below in Inter 300 / 11px / dim
    3. `At the Dāngjiā` — leader name in Noto Serif SC 500 / 16px, with `since {YYYY} · {sector}` below in monospace 10px / dim
    4. `Type` — role tag pill (see below)
    5. `Tenure` — `{n}` in 13px + `yrs` in 10px / dim
    6. `Insider Stake` — single-direction stake bar (vermillion fill, 0–50% scale)
    7. `Mkt Cap` — right-aligned, e.g. `$1.28T` or `$565B`
    8. `5Y Return` — bipolar magnitude bar (see below)
    9. `YTD` — bipolar magnitude bar
- **Role tag** (`.role-tag`):
  - 6px × 10px padding, 1px border, Inter 10px / 0.18em uppercase
  - Always has a 6px circular dot to its left, 8px gap
  - **F (Founder-led)**: vermillion text + soft vermillion border + 5%-opacity vermillion bg, vermillion dot
  - **O (Owner-operator)**: ink text + faint border, ink dot
  - **L (Long-tenure)**: dim text + neutral border, dim dot
- **Magnitude bar** (`.bar-row`): 64px / 1fr grid → numeric value · track. Track is 2px tall, `--rule` background, with a 1px-wide zero-line in `--ink-faint` at the 50% mark. Fill grows outward from center: positive rightward in `--ink`, negative leftward in `--accent`. Width transitions on 0.4s ease.

### 05. Footer
- 80px × 56px padding, top hairline rule.
- Two columns, end-aligned baseline:
  - Left: `当家 · Dāngjiā` in Noto Serif SC 500 / 32px, with small Inter caption `A DOSSIER OF FOUNDER-LED COMPANIES` below
  - Right: `© MMXXVI · ALL RIGHTS QUIETLY HELD` in monospace 10px / dim

---

## Interactions & Behavior

### Filtering
- Selecting a Dāngjiā Type pill instantly filters the dataset and updates Summary + Roster.
- Sector pills toggle exclusively (one at a time, including "all sectors").
- Insider stake slider live-filters as the user drags.
- "Open Roster" button smooth-scrolls to `#03 Summary` (compute target with `getBoundingClientRect()` + `window.scrollTo({ top, behavior: 'smooth' })` — **never `scrollIntoView`**).
- "Reset" clears all filters at once.

### Sorting
- Click any header cell to sort. First click → descending. Second click on same column → ascending. Click a different column → resets to descending on that column.
- Independent "Ascending" toggle in the sort bar mirrors the same state.

### Search
- Two search inputs: one in Filter (broad), one in Roster sort bar (in-result narrowing).
- Both match across ticker, company name, and leader name (case-insensitive).

### Animations
- Live dot in topbar: 2s ease-in-out infinite, opacity 1 → .35 → 1
- Magnitude bar fill: width transitions 0.4s ease on data change
- Hover transitions on rows, buttons, pills: 0.2–0.25s ease
- No page-load animations, no parallax, no scroll-triggered reveals — the editorial pacing is from layout, not motion.

### Responsive
- Below 1100px:
  - Summary grid → 2×2
  - Section-head columns collapse to single column
  - Topbar nav hidden (mark + meta only)
  - Hero edge-label hidden
  - Hero, sections, footer use 28px horizontal padding
  - Filter controls collapse to single column

---

## State Management
The whole prototype is one React component tree (no router). State held in the root `App` component:
- `roleFilter: "all" | "F" | "O" | "L"` (default `"all"`)
- `sectorFilter: string` (default `"all"`)
- `query: string` (Filter section's search input)
- `search: string` (Roster section's search input)
- `minStake: number` (0–50, default 0)
- `sortKey: string` (default `"tenure"`)
- `sortAsc: boolean` (default `false` — descending)
- Tweak state (accent hue, compact rows, ZH accents toggle) — persisted via host postMessage in the prototype; in production, persist in user prefs or local storage.

Two `useMemo`s:
- `baseRows` — applies role/sector/stake/query filters to `COMPANIES`
- `filteredRows` — applies the in-roster `search` and current sort to `baseRows`

---

## Design Tokens

### Color
| Token | Value | Use |
|---|---|---|
| `--bg` | `#0a0a0a` | Page background |
| `--bg-2` | `#111110` | (Reserved — not currently used) |
| `--ink` | `#e8e6e1` | Primary text, positive magnitude bars |
| `--ink-dim` | `#8a877f` | Secondary text, dim labels |
| `--ink-faint` | `#4a4842` | Faint text, default bar fill, zero-line |
| `--rule` | `#1f1e1b` | Hairline borders |
| `--rule-strong` | `#2a2925` | Stronger borders (table head, section frames) |
| `--accent` | `#c8553d` (= `oklch(0.62 0.16 18)`) | Sole accent color |
| `--accent-soft` | `#6b3327` | Vermillion tag borders |

### Typography
- **Display serif**: `"Noto Serif SC", "Cormorant Garamond", serif` — weights 400, 500, 600. Used for: hero headline, section h2, lede values, summary big numbers, ticker symbols, leader names, footer mark.
- **UI sans**: `"Inter", system-ui, sans-serif` — weights 300, 400. Used for: labels, nav, button text, body, sub-captions, role tags. **Body default is 300.**
- **Mono**: `"JetBrains Mono", monospace` — weights 300, 400. Used for: numeric data, table cells, metadata, timestamps, sort indicators.

### Type scale
| Use | Family | Weight | Size | Tracking | Line height |
|---|---|---|---|---|---|
| Hero h1 | Serif | 500 | clamp(48, 7vw, 104) | -0.01em | 1.05 |
| Section h2 | Serif | 500 | clamp(36, 4.4vw, 64) | -0.005em | 1.1 |
| Summary big | Serif | 500 | 56 | -0.015em | 0.95 |
| Lede value | Serif | 500 | 44 | -0.01em | 1 |
| Footer mark | Serif | 500 | 32 | normal | 1.1 |
| Ticker | Serif | 500 | 18 | 0.02em | normal |
| Leader name | Serif | 500 | 16 | normal | normal |
| Body | Sans | 300 | 14–18 | 0.04em | 1.65 |
| Section number | Mono | 400 | 11 | 0.25em uc | normal |
| Caps label | Sans | 400 | 10–11 | 0.20–0.25em uc | normal |
| Table head | Sans | 400 | 10 | 0.22em uc | normal |
| Table cell num | Mono | 400 | 12 | 0.05em | normal |
| Meta caption | Mono | 400 | 10 | 0.08em uc | 1.7 |

### Spacing
- Section vertical padding: 96px desktop / 64px mobile
- Section horizontal padding: 56px desktop / 28px mobile
- Section-head two-column gap: 64px
- Lede row gap: 64px
- Controls grid gap: 32px row × 64px col
- Summary cell padding: 44/36/48px (top/horizontal/bottom)
- Table cell padding: 16px × 16px (10px in compact mode)
- Default body line-height: 1.5; long-form 1.65–1.7

### Borders
- All hairlines: 1px solid (use `--rule` for in-section dividers, `--rule-strong` for section frames)
- Border radius: **0**. The design uses no corners. Do not add `rounded-*` anywhere.
- Buttons, pills, badges: square edges only.

### Shadows
- The only shadow is the soft selection ring on the radio dot: `box-shadow: 0 0 0 4px rgba(200,85,61,0.12)`
- No other elevation, no card shadows.

### Other
- `backdrop-filter: blur(12px)` on the sticky topbar
- All transitions: 0.2–0.4s ease
- Numeric columns: `font-variant-numeric: tabular-nums`

---

## Assets
- **Fonts**: All loaded from Google Fonts (Noto Serif SC, Cormorant Garamond, Inter, JetBrains Mono). No custom assets.
- **Icons**: None. The design avoids iconography deliberately. The few glyphs used (`●`, `→`, `×`, `⌕`, `↑`, `↓`) are typographic, not SVG.
- **Imagery**: None. The design is purely typographic.

---

## Dataset
The prototype ships with a 36-row hand-curated dataset of public companies in `app.jsx` → `COMPANIES`. Each entry has:
```
{ tk, name, leader, role: "F"|"O"|"L", since, stake, tenure, mcap, r5y, ytd, conv, sector }
```
In production, replace this with a live data source (e.g. fundamentals API, internal screener), preserving the schema. The `role` classification is qualitative — define a clear in-house rubric for assigning F/O/L. Insider stake should come from the latest 13D/13F filings; tenure from CEO appointment date.

---

## Files in this bundle
- `Stock Dashboard.html` — Page shell, all CSS, font loading
- `app.jsx` — React component tree, dataset, all interactivity
- `tweaks-panel.jsx` — Optional dev-mode panel for live-tweaking accent hue / row density (host harness — drop in production)

To preview: open `Stock Dashboard.html` in a browser. Internet required (Google Fonts + unpkg React/Babel CDN).

---

## What to preserve when porting

If you have to compromise something, preserve **in this order**:

1. The bilingual headline pattern (Mandarin + English at display size)
2. The numbered section markers (`● 01 ／ STATEMENT`)
3. Magnitude-by-length bars instead of red/green heatmap
4. The single-vermillion accent rule
5. Three-typeface discipline (serif / sans / mono — never substitute body sans for display serif)
6. Hairline rules with no card backgrounds
7. Square edges (no border-radius)
8. The editorial spacing — generous whitespace, not dense

What is **safe to adapt**:
- Exact pixel sizes (scale to your codebase's spacing system)
- Specific dataset (replace with live data)
- Tweaks panel (drop entirely in production)
- Smooth-scroll behavior (use whatever your codebase uses, just not native `scrollIntoView`)
