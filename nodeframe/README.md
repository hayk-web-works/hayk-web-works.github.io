# Nodeframe — Offline-First Spatial Canvas Workspace

A zero-dependency Vanilla JavaScript spatial workspace featuring an infinite pan/zoom node canvas, 12 modular productivity blocks, nested portal workspaces, a global Kanban task board, `Ctrl/Cmd+K` command palette, custom theme builder, and automatic offline persistence via `IndexedDB` (with `localStorage` fallback and portable JSON import/export).

## Architecture Highlights
- **Zero runtime dependencies:** Pure HTML5 Canvas + DOM overlay (`index.html`: 168 LOC, `styles.css`: 1,140 LOC, `app.js`: 4,539 LOC — **5,847 LOC total**).
- **12 Focused Productivity Blocks:**
  - *Write:* Note, Markdown, Checklist
  - *Organize:* Table, Flowchart (text-to-SVG syntax), Portal (nested workspaces with breadcrumb trail)
  - *Build:* Code Snippet, Sandboxed Terminal, AI Prompt
  - *Media:* Sketch, Media, Bookmark
- **Offline-First Storage:** Automatic debounced snapshots persisted to `IndexedDB` (`nodeframe_offline_db`) with `localStorage` fallback plus one-click full JSON Export/Import and `Reset Demo`.
- **Theme Engine:** Built-in `Core` (dark), `Cobalt Crimson` (high-contrast architectural light), and `Aurora Pulse` (animated traveling edge pulses + ambient motes), plus a live `+ Create Skin` color builder.
- **Navigation & Accessibility:** `Ctrl/Cmd+K` quick-jump palette, guided canvas tour, Reader Mode (view-only lock), and responsive layout tested at `1440x900` and `390x844`.

## Run Locally
Open `index.html` directly or serve via any static HTTP server:
```bash
python -m http.server 8080
```
