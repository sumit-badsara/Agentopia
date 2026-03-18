# Agentopia

Browser-based terminal agent orchestrator. Spawn, manage, and monitor Claude Code agents from a Kanban-style dashboard.

## Prerequisites

- **Node.js** >= 18
- **Claude Code CLI** installed and authenticated (`claude` command available in your terminal)

## Setup

```bash
# Install dependencies
npm install

# Start both server (port 3001) and client (port 5173)
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Usage

- **+** (top-left) — Spawn a new agent (Scratch, Agent Team, or Custom template)
- **≡** (top-right) — Access Templates, Settings

Agents flow through three columns: **Planning** → **Executing** → **Completed**

## Project Structure

```
server/     Express + node-pty + WebSocket backend
client/     React + Vite + Tailwind frontend
```
