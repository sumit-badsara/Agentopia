# Session 001 — MVP Scaffold & Core Wiring

**Date:** 2026-03-17
**Status:** Foundation built, core features wired, several bugs fixed mid-session

---

## What Was Built

Full monorepo scaffold: Express+node-pty+WebSocket server (`server/`) and React+Vite+Tailwind client (`client/`).

### Working Features
- **Agent spawning** via `+` dropdown (Scratch, Agent Team, Custom)
- **Folder picker** — directory browser dialog before spawning, so claude runs in the user's chosen project directory
- **PTY sessions** — claude CLI spawned interactively via `zsh -l -c "claude --dangerously-skip-permissions"` (had to use shell wrapper because node-pty can't resolve PATH)
- **WebSocket streaming** — real-time PTY output streamed to browser
- **3-column Kanban** — Planning / Executing / Completed columns
- **Executing cards** — collapsible, show stripped ANSI output as clean text preview
- **Terminal panel** — slide-over xterm.js panel (75vw) with macOS-style title bar (red/yellow/green dots), opens via ↗ arrow
- **Random codenames** — agents get GitHub-style names like `swift-falcon`, `amber-nebula`
- **Double-click rename** — all card titles are editable via double-click
- **Background persistence** — PTY processes survive browser disconnect; output buffer replayed on reconnect
- **Template system** — YAML templates on disk, template browser modal, variable fill-in form

### Design System
Full design system generated and persisted at `design-system/agentopia/MASTER.md` using ui-ux-pro-max plugin. Dark theme, Developer Tool palette (slate bg, green/yellow status dots, blue primary, Lucide icons, Inter + JetBrains Mono fonts).

---

## User's Explicit Requests & Preferences

1. **Top bar must be minimal** — `+` icon left, burger `≡` right, absolutely NO text in center
2. **Terminal panel must look like a real terminal** — not text on a webpage. Must have its own window container with border, macOS-style dots, black background
3. **Folder selection is mandatory** — every agent spawn must go through the folder picker first so the user chooses which project directory the agent works in
4. **No auto-renaming of sessions** — user explicitly rejected auto-title from Claude output. Use random two-word codenames (adjective-noun) like GitHub repo suggestions. User can double-click to manually rename
5. **Agents must work in background** — browser is just a viewer, PTY processes are server-side and persist regardless of browser state
6. **Mini terminal in cards must show clean text** — ANSI escape codes must be stripped. Raw terminal rendering only in the full xterm.js panel

---

## Bugs Encountered & Fixed

1. **node-pty `posix_spawnp failed`** — native addon wasn't compiled for Node v25.6.1. Fixed with `npx node-gyp rebuild --directory=node_modules/node-pty`. Then also had to switch from spawning `claude` directly to spawning via `zsh -l -c "claude ..."` because node-pty doesn't inherit shell PATH
2. **Duplicate agents on spawn** — React StrictMode in dev creates 2 WebSocket connections, causing every broadcast to be processed twice. Fixed by removing StrictMode AND adding dedup check in `session:created` handler
3. **Duplicate prompt in terminal** — `claude -p "prompt"` is one-shot mode (exits after responding). Switched to interactive mode (no `-p` flag). Initial prompt was also being sent twice via setTimeout — removed for scratch sessions
4. **ANSI garbage in mini terminal** — card preview was showing raw escape codes. Fixed with regex stripping. Had to replace CSI sequences with spaces (not empty string) to avoid word merging
5. **Terminal panel blank** — xterm.js was re-mounting on every render because `onInput` prop was an inline arrow function used as useEffect dependency. Fixed by using a ref for the callback

---

## What's Not Done Yet (from the plan)

- Planning column workflow (Implement/Correct actions sending to PTY)
- Completed card quick actions (Commit, Push, Fetch Comments, Resolve) — buttons exist but just send text to PTY naively
- Template CRUD via burger menu UI (backend works, no management UI yet)
- Status dot state detection needs tuning (executing vs waiting heuristics are basic)
- Mobile responsive layout (tabs for columns on small screens)
- Settings panel (empty handler)

---

## Key Technical Decisions

- **node-pty must be rebuilt** after `npm install` — run `npx node-gyp rebuild --directory=node_modules/node-pty`
- Claude is spawned via shell: `zsh -l -c "claude --dangerously-skip-permissions"` to inherit PATH
- Template-based sessions wait for claude's `❯` prompt before sending the template prompt
- Scratch sessions launch claude with no initial prompt — user types directly
- Output buffer capped at 500 chunks server-side, replayed to new WS clients on connect
