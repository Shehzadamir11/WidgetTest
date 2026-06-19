# AI Chatbot Widget — Phase 1

React 18 + Vite + TypeScript + Tailwind CSS embeddable chat widget.
Communicates with its parent page via `window.postMessage` (iFrame embedding — locked decision).

---

## Run Phase 1 locally (widget + host demo)

### 1. Start the widget dev server

```bash
cd widget
npm install
npm run dev
# Widget running at http://localhost:5173
```

### 2. Serve the host demo

Open a second terminal:

```bash
# npx serve (or any static server)
npx serve widget-host-demo --listen 3000
# Host demo at http://localhost:3000
```

### 3. Configure the origin allowlist

Copy the env example if you haven't already:

```bash
cp widget/.env.example widget/.env
```

Edit `widget/.env`:

```
VITE_ALLOWED_PARENT_ORIGINS=http://localhost:3000
```

Restart the widget dev server after changing `.env`.

### 4. Open the host demo

Navigate to `http://localhost:3000` in your browser.

1. Click **Load widget** — the widget iframe loads in the bottom-right corner.
2. The widget sends `WIDGET_READY`; the host demo automatically sends `INIT_CONTEXT`.
3. The Message log panel shows the full postMessage handshake.
4. Edit the context fields and click **Send INIT_CONTEXT** to reinitialise.
5. Click **Push SET_CONTEXT** to simulate a mid-session token refresh.
6. Click **Send bad context** to test the inert error state (R-06).

---

## Environment variables

Copy `.env.example` → `.env` and edit as needed.

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | *(blank)* | Backend URL. Blank = MockApiClient. |
| `VITE_APPINSIGHTS_CONNECTION_STRING` | *(blank)* | App Insights; absent = no-op. |
| `VITE_ALLOWED_PARENT_ORIGINS` | *(blank)* | Comma-separated allowed parent origins (NFR-013). Blank = allow all **in dev only**. |
| `VITE_DEV_STANDALONE` | `false` | `true` = inject hardcoded dev context (no host demo needed). |
| `VITE_MOCK_FORCE_ERROR` | `false` | `true` = MockApiClient always throws. |

---

## Standalone dev mode (no host demo)

Set `VITE_DEV_STANDALONE=true` in `.env` to run the widget directly at
`http://localhost:5173` without serving the host demo. A hardcoded dev context is
injected automatically.

---

## postMessage protocol

| Message | Direction | Description |
|---|---|---|
| `WIDGET_READY` | Widget → Parent | Widget mounted; parent should now send `INIT_CONTEXT`. |
| `INIT_CONTEXT` | Parent → Widget | Initial context (userId, sessionId, tenantId, …). |
| `SET_CONTEXT` | Parent → Widget | Partial context update + optional JWT token mid-session. |
| `WIDGET_RESIZE` | Widget → Parent | State changed (`open` / `minimised` / `closed`) + new dimensions. |

---

## Forcing an error (ErrorBanner path)

**Env var:** `VITE_MOCK_FORCE_ERROR=true` (restart dev server).

**Browser console (no restart):**
```js
window.__widgetForceError(true)   // next send throws → red banner
window.__widgetForceError(false)  // restore normal behaviour
```

---

## Build

```bash
npm run build   # outputs to dist/
```

---

## Project references

- [PDS §5.1](../docs/PDS.md) — component design and context schema
- [PROJECT.md](../PROJECT.md) — phase map and locked decisions
