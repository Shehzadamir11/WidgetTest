# AI Chatbot Widget

React 18 + Vite + TypeScript + Tailwind CSS embeddable chat widget.
Session 1a scaffold — runs fully locally against a mock backend.

## Quick start

```bash
cd widget
npm install
npm run dev
```

Open `http://localhost:5173` — the widget renders as a fixed overlay in the
bottom-right corner. No real backend is required.

## Environment variables

Copy `.env.example` to `.env` and edit as needed.

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | *(blank)* | Backend URL. When blank the **MockApiClient** is used. Set to `http://localhost:7071/api` (or your APIM URL) to activate the real HTTP client. |
| `VITE_APPINSIGHTS_CONNECTION_STRING` | *(blank)* | Application Insights connection string. When blank all telemetry is silently no-op'd (NFR-020). |
| `VITE_MOCK_FORCE_ERROR` | `false` | Set to `true` to make every mock API call throw. Good for testing the **ErrorBanner**. |

## Mock mode

The `MockApiClient` (default when `VITE_API_BASE_URL` is not set):

- Returns canned AI responses after a simulated **0.8–1.8 s** delay.
- Simulates the full §6 API contract (`sendChat`, `sendFeedback`, `health`).

## Forcing an error (ErrorBanner path)

**Option A — env var:** Set `VITE_MOCK_FORCE_ERROR=true` in `.env` and restart
the dev server. Every send will throw and the red banner will appear.

**Option B — browser console (no restart):**
```js
window.__widgetForceError(true)   // next send throws
window.__widgetForceError(false)  // restore normal behaviour
```

## Build

```bash
npm run build   # outputs to dist/
```

## Project references

- [PDS §5.1](../docs/PDS.md) — component design
- [PROJECT.md](../PROJECT.md) — phase map and locked decisions
