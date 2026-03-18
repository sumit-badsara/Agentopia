# Design System Master File

> **LOGIC:** When building a specific page, first check `design-system/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** Agentopia
**Generated:** 2026-03-17
**Category:** Developer Tool — Agent Orchestrator Dashboard

---

## Global Rules

### Color Palette (Dark Theme)

| Role | Hex | Tailwind | CSS Variable |
|------|-----|----------|--------------|
| Background | `#0F172A` | `slate-900` | `--color-bg` |
| Surface / Card | `#1E293B` | `slate-800` | `--color-surface` |
| Surface Elevated | `#334155` | `slate-700` | `--color-surface-elevated` |
| Border | `#475569` | `slate-600` | `--color-border` |
| Border Subtle | `rgba(255,255,255,0.08)` | — | `--color-border-subtle` |
| Text Primary | `#F8FAFC` | `slate-50` | `--color-text` |
| Text Secondary | `#94A3B8` | `slate-400` | `--color-text-muted` |
| Primary / Accent | `#3B82F6` | `blue-500` | `--color-primary` |
| Primary Hover | `#2563EB` | `blue-600` | `--color-primary-hover` |
| Success / Active | `#22C55E` | `green-500` | `--color-success` |
| Warning / Waiting | `#EAB308` | `yellow-500` | `--color-warning` |
| Destructive | `#EF4444` | `red-500` | `--color-destructive` |
| Muted Background | `#272F42` | — | `--color-muted` |

**Semantic Usage:**
- Green (`#22C55E`) = agent active, success states, "Implement" button
- Yellow (`#EAB308`) = agent waiting for input, attention needed
- Blue (`#3B82F6`) = primary actions, links, selected states
- Red (`#EF4444`) = destructive actions, errors, kill session

### Typography

| Role | Font | Weight | Size | Tracking |
|------|------|--------|------|----------|
| UI / Headings | Inter | 500–600 | 14–20px | -0.01em |
| Body / Labels | Inter | 400 | 13–14px | normal |
| Terminal / Code | JetBrains Mono | 400 | 13px | normal |
| Column Headers | Inter | 600 | 11px | 0.05em (uppercase) |

**CSS Import:**
```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
```

**Tailwind Config:**
```js
fontFamily: {
  sans: ['Inter', 'system-ui', 'sans-serif'],
  mono: ['JetBrains Mono', 'Menlo', 'monospace'],
}
```

### Spacing (8dp grid)

| Token | Value | Usage |
|-------|-------|-------|
| `xs` | `4px` | Inline icon gaps |
| `sm` | `8px` | Card internal spacing, small gaps |
| `md` | `12px` | Button padding, input padding |
| `base` | `16px` | Standard padding |
| `lg` | `24px` | Section padding, card padding |
| `xl` | `32px` | Column gaps |
| `2xl` | `48px` | Major section margins |

### Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `sm` | `6px` | Buttons, inputs, badges |
| `md` | `8px` | Cards, dropdowns |
| `lg` | `12px` | Modals, panels |
| `xl` | `16px` | Terminal panel |
| `full` | `9999px` | Status dots, pills |

### Shadows (dark theme — use sparingly)

| Level | Value | Usage |
|-------|-------|-------|
| `sm` | `0 1px 2px rgba(0,0,0,0.3)` | Subtle depth |
| `md` | `0 4px 12px rgba(0,0,0,0.4)` | Cards on hover |
| `lg` | `0 8px 24px rgba(0,0,0,0.5)` | Dropdowns, modals |
| `glow-green` | `0 0 12px rgba(34,197,94,0.3)` | Active status dot |
| `glow-yellow` | `0 0 12px rgba(234,179,8,0.3)` | Waiting status dot |
| `glow-blue` | `0 0 12px rgba(59,130,246,0.2)` | Primary button hover |

### Z-Index Scale

| Level | Value | Usage |
|-------|-------|-------|
| `base` | `0` | Normal content |
| `dropdown` | `10` | Spawn dropdown, burger menu |
| `sticky` | `20` | Top bar |
| `overlay` | `30` | Modal backdrop |
| `modal` | `40` | Modals, template browser |
| `panel` | `50` | Terminal slide-over panel |
| `toast` | `60` | Notifications |

---

## Component Specs

### Top Bar
```
Height: 48px
Background: var(--color-surface) / slate-800
Border-bottom: 1px solid var(--color-border-subtle)
Padding: 0 16px
Layout: flex, justify-between, items-center
Z-index: 20 (sticky top)

Left: "+" icon button (24x24 icon, 36x36 hit area)
Right: "≡" burger icon button (24x24 icon, 36x36 hit area)
No center content.
```

### Agent Cards

**Common card style:**
```css
.agent-card {
  background: var(--color-surface);        /* #1E293B */
  border: 1px solid var(--color-border-subtle);
  border-radius: 8px;
  padding: 16px;
  transition: border-color 200ms ease, box-shadow 200ms ease;
  cursor: default;
}
.agent-card:hover {
  border-color: var(--color-border);       /* #475569 */
}
```

**Planning Card:**
- Title: Inter 500, 14px, text-primary
- Plan summary: Inter 400, 13px, text-muted, max 3 lines, line-clamp
- Actions row: gap-8px, bottom of card
  - "Implement" button: green bg (`#22C55E`), dark text, rounded-sm
  - "Correct" button: ghost/outline style, text-muted border

**Executing Card (collapsed):**
- Height: ~48px collapsed
- Left: StatusDot (green pulsing or yellow steady) + title
- Right: ↗ expand arrow icon
- Click card body: expand to show mini terminal (last 20 lines)
- Mini terminal: font-mono, 12px, bg `#0F172A`, rounded-md, max-h-200px, overflow-y auto

**Executing Card (expanded):**
- Full card with mini terminal visible
- Terminal area: dark bg, monospace, green-tinted text for output
- Input area at bottom if status is "waiting"

**Completed Card:**
- Title + duration badge (e.g. "3m 42s", muted pill)
- Quick actions row: small buttons in ghost style
  - General: [Commit] [New Task]
  - PR type: [Commit] [Push] [Fetch Comments] [Resolve]

### Status Dot

```css
/* Active (green, pulsing) */
.status-dot-active {
  width: 8px;
  height: 8px;
  border-radius: 9999px;
  background: #22C55E;
  box-shadow: 0 0 12px rgba(34, 197, 94, 0.4);
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; box-shadow: 0 0 8px rgba(34, 197, 94, 0.4); }
  50% { opacity: 0.6; box-shadow: 0 0 16px rgba(34, 197, 94, 0.6); }
}

/* Waiting (yellow, steady glow) */
.status-dot-waiting {
  width: 8px;
  height: 8px;
  border-radius: 9999px;
  background: #EAB308;
  box-shadow: 0 0 12px rgba(234, 179, 8, 0.3);
}
```

### Buttons

```css
/* Primary (blue) */
.btn-primary {
  background: #3B82F6;
  color: #FFFFFF;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  transition: all 200ms ease;
  cursor: pointer;
}
.btn-primary:hover {
  background: #2563EB;
  box-shadow: 0 0 12px rgba(59, 130, 246, 0.2);
}

/* Success (green — for "Implement") */
.btn-success {
  background: #22C55E;
  color: #0F172A;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
}

/* Ghost (outline — for secondary actions) */
.btn-ghost {
  background: transparent;
  color: #94A3B8;
  border: 1px solid #475569;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 200ms ease;
}
.btn-ghost:hover {
  color: #F8FAFC;
  border-color: #64748B;
  background: rgba(255, 255, 255, 0.05);
}

/* Icon button (top bar + and burger) */
.btn-icon {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  color: #94A3B8;
  cursor: pointer;
  transition: all 150ms ease;
}
.btn-icon:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #F8FAFC;
}
```

### Dropdown (Spawn menu)

```
Background: var(--color-surface-elevated) / #334155
Border: 1px solid var(--color-border)
Border-radius: 8px
Box-shadow: var(--shadow-lg)
Padding: 4px
Min-width: 200px
Z-index: 10

Items:
  Padding: 8px 12px
  Border-radius: 4px
  Font: Inter 400, 13px
  Color: text-primary
  Hover: bg rgba(255,255,255,0.08)

  Each item has:
    Left icon (Lucide, 16px) + label text
    - Terminal icon + "Scratch"
    - Users icon + "Agent Team"
    - FileText icon + "Custom"
```

### Burger Menu

Same styling as dropdown, items:
- BookOpen icon + "Templates"
- Settings icon + "Settings"
- Info icon + "About"

### Terminal Panel (slide-over)

```
Position: fixed, right: 0, top: 0, bottom: 0
Width: 50vw (min 480px, max 800px)
Background: #0F172A
Border-left: 1px solid var(--color-border-subtle)
Z-index: 50
Transition: transform 300ms cubic-bezier(0.16, 1, 0.3, 1)

Header: 48px, flex, items-center
  - Back arrow icon + Agent title + StatusDot
  - Close button (X icon) on right

Body: xterm.js terminal, full remaining height
Backdrop: rgba(0, 0, 0, 0.4), click to close
```

### Template Browser (modal)

```
Overlay: rgba(0, 0, 0, 0.6), backdrop-filter: blur(4px)
Modal:
  Background: var(--color-surface)
  Border-radius: 12px
  Max-width: 640px
  Width: 90vw
  Max-height: 80vh
  Padding: 24px

Header: "Templates" title + close X
Body: grid of template cards (2 columns)
  Each card:
    Background: var(--color-muted)
    Border: 1px solid var(--color-border-subtle)
    Border-radius: 8px
    Padding: 16px
    Hover: border-color var(--color-primary)

    Title: Inter 500, 14px
    Description: Inter 400, 12px, text-muted
    Type badge: pill, uppercase, 10px
```

### Template Form (after selecting template)

```
Same modal shell.
Header: template name + back arrow
Body:
  Variable fields: label + input, stacked, gap-16px
  Input:
    bg var(--color-muted)
    border 1px solid var(--color-border-subtle)
    border-radius 6px
    padding 10px 12px
    font-size 14px
    focus: border-color var(--color-primary), ring

Footer: [Cancel] ghost button + [Launch] primary button
```

### Kanban Column Headers

```
Text: uppercase, Inter 600, 11px, letter-spacing 0.05em
Color: var(--color-text-muted)
Padding-bottom: 12px
Border-bottom: 1px solid var(--color-border-subtle) (optional)

With count badge:
  Background: var(--color-muted)
  Color: var(--color-text-muted)
  Border-radius: full
  Padding: 2px 8px
  Font-size: 11px
  Margin-left: 8px
```

---

## Layout

### Dashboard Grid

```
Container: full viewport height minus top bar (calc(100vh - 48px))
Display: grid
Grid: 3 columns, equal width (1fr 1fr 1fr)
Gap: 1px (thin border effect, or use 16px gap with no dividers)
Background: var(--color-bg)

Each column:
  Padding: 16px
  Overflow-y: auto (independent scroll per column)
  Min-width: 280px
```

### Responsive Breakpoints

| Breakpoint | Behavior |
|------------|----------|
| >= 1280px | Full 3-column kanban |
| 768–1279px | 3 columns, narrower cards |
| < 768px | Tabs for each column (mobile) |

---

## Animation Guidelines

| Element | Duration | Easing | Property |
|---------|----------|--------|----------|
| Button hover | 200ms | ease | background, box-shadow |
| Card hover | 200ms | ease | border-color, box-shadow |
| Dropdown open | 150ms | ease-out | opacity, transform (scale 0.95→1) |
| Terminal panel slide | 300ms | cubic-bezier(0.16,1,0.3,1) | transform (translateX) |
| Modal open | 200ms | ease-out | opacity, transform (scale 0.95→1) |
| Status dot pulse | 2000ms | ease-in-out | opacity, box-shadow (infinite) |
| Card expand/collapse | 200ms | ease-out | max-height |

All animations must respect `prefers-reduced-motion: reduce`.

---

## Icon Library

Use **Lucide React** (`lucide-react`).

| Context | Icon |
|---------|------|
| Spawn (+ button) | `Plus` |
| Burger menu | `Menu` |
| Scratch | `Terminal` |
| Agent Team | `Users` |
| Custom | `FileText` |
| Templates | `BookOpen` |
| Settings | `Settings` |
| About | `Info` |
| Expand terminal | `ArrowUpRight` |
| Close | `X` |
| Back | `ArrowLeft` |
| Commit | `GitCommit` |
| Push | `Upload` |
| Fetch Comments | `MessageSquare` |
| Resolve | `CheckCircle` |
| Implement | `Play` |
| Correct | `Pencil` |
| New Task | `Plus` |
| Kill/Stop | `Square` |

---

## Anti-Patterns (Do NOT Use)

- No emojis as icons — use Lucide SVGs
- No light mode (dark only for MVP)
- No missing `cursor-pointer` on clickable elements
- No layout-shifting hover transforms
- No text below 4.5:1 contrast ratio
- No transitions faster than 100ms or slower than 400ms (except panel slide)
- No `z-index: 9999` — use the defined scale
- No raw hex colors in components — use CSS variables or Tailwind tokens
- No decorative-only animations (every animation must convey meaning)

---

## Pre-Delivery Checklist

- [ ] All icons are Lucide SVGs (no emojis)
- [ ] `cursor-pointer` on all clickable elements
- [ ] Hover/focus states on all interactive elements (200ms transition)
- [ ] Text contrast >= 4.5:1 against backgrounds
- [ ] Focus rings visible for keyboard navigation
- [ ] `prefers-reduced-motion` disables pulse animation and panel slide
- [ ] z-index follows defined scale
- [ ] Responsive at 375px, 768px, 1024px, 1440px
- [ ] Terminal panel has backdrop and close affordance
- [ ] Dropdown/modal close on outside click and Escape key
- [ ] Status dots: green = pulsing, yellow = steady glow
- [ ] Column scroll is independent (no full-page scroll)
