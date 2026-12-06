---
name: club-house-style
description: Svetozar Skalper Corporation club-house visual and voice style — void background, holo gradient, Orbitron display, elevator/floors metaphor, anonymous VIP club voice, no-build/no-tracker, reduced-motion parity, media budgets constrained
---

# Club House Style

## Palette

The only accent family is the five-token holo gradient, derived from the brand CSS custom properties:

| Token | HEX | CSS custom property | Usage |
|---|---|---|---|
| Void | `#0d0810` | `--void` | Background color — page bg, surface base |
| Cyan | `#3df2ff` | `--cyan` | Primary accent links, focus ring, terminal spans |
| Violet | `#8040ff` | `--violet` | Holo gradient midpoint, terminal span 2, vip sigils |
| Magenta | `#ff4fc0` | `--magenta` | Holo gradient accent, hotel dice win color, party tokens |
| Amber | `#ffb347` | `--amber` | Holo gradient endpoint, hover states, casino chips, doorway glow |

## Typography

- **Display:** `Orbitron` (`--"display: "Orbitron", var(--mono)--)`) — used for floor numbers, section headers, VIP class names, elevator buttons, member names, exit titles — everywhere a headline-like weight is needed.
- **Body:** `var(--mono)` = `ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace` (`--"mono: ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace--`) — used for terminal output, code snippets, button labels, form text, everything read-aloud.

## Visual Metaphor: Elevator & Floors

The site is structured as an elevator descending from the ground floor (Door) down to the basement levels (Lobby → Club → Lab → Vault → Casino → Dancefloor → Garden → Confessional → Rules → Team) and the Exit. Every floor has:

- A `.floor` section with padding and a top border (`border-top: 1px solid var(--line)`)
- A `.floor__head` grid with a code-sized display header (`--display` font) and a lead paragraph
- Floor-specific custom classes (`.vip`, `.case`, `.casino`, `.flyer`, `.garden`, `.confess`, `.plaque`, `.crew`) that reference the palette tokens via CSS custom properties

The elevator sidebar (` .elevator`) shows the current floor (`#floor-now`) and provides button controls (` .elevator__buttons`) to jump between floors. The display uses Orbitron font and cyan text with a text-shadow glow.

## Voice & Tone: Anonymous Sci‑Fi VIP Club

- **No names, no faces:** Refer to members as "nobody," "guest," "member." No corporate speak, no marketing fluff.
- **Technical jokes and self-deprecation:** Humor about blockchain, trading, LLM work, breaking things, etc. Punch down at the industry, not up at individuals.
- **No exclamation-mark stacking:** Sentences end with periods. No `!!!` or `!!` for emphasis.
- **Anonymous VIP club voice:** As if speaking behind a velvet rope — cool, slightly mysterious, always technical.
- **Reduced-motion parity:** Every animation must have a `prefers-reduced-motion` equivalent. The site already ships this at `assets/css/site.css` line 812-815:

```css
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after { animation: none !important; transition: none !important; }
}
```

## Constructions: No-Build, No-Tracker, No Third-Party Scripts

- **No build step:** The site is static HTML + CSS + vanilla JS. No bundler, no transpiler, no npm install needed beyond dev dependencies.
- **No trackers:** No cookies, no analytics, no network beacons, no third-party scripts.
- **No external fonts served via CDN:** Orbitron is bundled/hosted locally (`assets/fonts/Orbitron.ttf`).
- **All assets self-contained:** Images, fonts, and scripts live inside the repo; no external CDN calls.

## Media Budgets

- **Raster images ≤ 1.5 MB each:** All `assets/img/` and `assets/fonts/` files must stay under 1.5 MB. Use WebP format for photographs; SVGs for icons.
- **Total assets ≤ 8 MB:** Sum of all `assets/` directory size must not exceed 8 MB. This includes CSS, JS, fonts, and images.
- **Orbitron font:** The `Orbitron.ttf` font file is the primary asset; keep it trimmed or subset if needed.

## Custom Properties Cited from `assets/css/site.css`

- `--void: #0d0810`
- `--ink: #0b0f1a`
- `--panel: #1b2139`
- `--chrome: #1b1530`
- `--cyan: #3df2ff`
- `--violet: #8040ff`
- `--magenta: #ff4fc0`
- `--amber: #ffb347`
- `--gold: #fae21b`
- `--steel: #9aa3b5`
- `--text: #e1e4eb`
- `--soft: #c8cbe1`
- `--line: rgba(154, 163, 181, 0.18)`
- `--holo: linear-gradient(115deg, var(--cyan) 0%, var(--violet) 38%, var(--magenta) 72%, var(--amber) 100%)`
- `--mono: ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace`
- `--display: "Orbitron", var(--mono)`
- `--radius: 14px`
- `--gutter: clamp(20px, 5vw, 64px)`
- `--rail: 0px`

## Wiring into the Squad JSON

The `club-house-style` skill must be referenced in the squad definition at three levels:

1. **Top-level `skills` array** in `.opencode/squad/svetozar-skalper-squad.json` (currently `"skills": []` at line 1509) — add the string `"club-house-style"`.

2. **Domain lead `## Tooling & Skills` section** in each of the four domain agent files:
   - `.opencode/agents/svetozar-skalper-squad/frontend.md` — add `club-house-style` to the skills list
   - `.opencode/agents/svetozar-skalper-squad/media.md` — add `club-house-style` to the skills list
   - `.opencode/agents/svetozar-skalper-squad/org-ops.md` — add `club-house-style` to the skills list
   - `.opencode/agents/svetozar-skalper-squad/review.md` — add `club-house-style` to the skills list

3. **Domain `-task` leaf `## Tooling & Skills` section** in each of the four `-task` files:
   - `.opencode/agents/svetozar-skalper-squad/frontend-task.md` — add `club-house-style` to the skills list
   - `.opencode/agents/svetozar-skalper-squad/media-task.md` — add `club-house-style` to the skills list
   - `.opencode/agents/svetozar-skalper-squad/org-ops-task.md` — add `club-house-style` to the skills list
   - `.opencode/agents/svetozar-skalper-squad/review-task.md` — add `club-house-style` to the skills list

## Skill Wiring Mandate (non-negotiable)

> **Every skill file in `.opencode/skills/` MUST be referenced in the domain's `grants.skills` array AND named in the domain agent's `## Tooling & Skills` section.** A skill file without a grants entry is an orphan; a grants entry without a file is a dead reference.

After adding `club-house-style` to the top-level `skills` array and to each domain's `## Tooling & Skills` section, run:

```bash
python3 ~/.config/opencode/scripts/squad/squadctl.py validate --squad .opencode/squad/svetozar-skalper-squad.json
```

to confirm the squad still passes validation.