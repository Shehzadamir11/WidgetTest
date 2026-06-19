# Session 1a — Phase 1 Widget: Scaffold + Components + Mock API

> **Read `PROJECT.md` and `docs/PDS.md` first.** Work only in `widget/`.
> Goal: a React widget that fully runs locally with `npm run dev` against a MOCK backend.
> No real backend, no iframe host yet (that's 1b).

## Build
Stack: Vite + React 18 + TypeScript + Tailwind CSS. Styles scoped so the widget cannot
leak into a parent page. State: Zustand. HTTP: Axios (set up the client now even though
only the mock is used this session).

### Components (PDS §5.1.4) — one file each under `widget/src/components/`
- `WidgetShell` — top-level container; manages open/closed (minimise/maximise) state and
  holds the context object. (FR-001, FR-002)
- `ChatHeader` — title/branding + minimise + close controls.
- `MessageList` — scrollable conversation, autoscrolls to newest. (FR-003)
- `MessageBubble` — user vs AI bubble with timestamp.
- `FeedbackButtons` — 👍/👎 per AI message; submit once and final; selected state highlighted;
  async + non-blocking. (FR-007, FR-008, FR-009, FR-010)
- `TypingIndicator` — animated, shown while awaiting a response. (FR-005)
- `MessageInput` — textarea + send; Enter to send, Shift+Enter newline; 2000-char limit. (§6.1)
- `ErrorBanner` — non-blocking error notification. (FR-006)

### Context object (PDS §5.1.3)
Define a TypeScript type:
`{ userId: string; sessionId: string; tenantId: string; locale?: string; displayName?: string; metadata?: Record<string, unknown> }`
For this session, inject a hardcoded sample context via a dev provider (real postMessage
intake comes in 1b). Validate the shape on receipt; surface a clear error if required
fields are missing.

### API layer — interface + mock (this is the important part)
Create `widget/src/api/` with:
- `ApiClient` interface: `sendChat(req)`, `sendFeedback(req)`, `health()`.
- `MockApiClient` — canned AI responses, simulated 0.8–1.8s latency, a toggle to force an
  error so the ErrorBanner path is testable. **This is the default in dev.**
- `HttpApiClient` — real implementation stub that reads `VITE_API_BASE_URL`; leave the
  methods implemented against the §6 contracts but it is NOT selected unless the env var is set.
- A factory that picks Mock vs Http based on `VITE_API_BASE_URL` presence.

### Store (Zustand)
Messages, typing flag, error state, and actions: `sendMessage`, `submitFeedback`,
`dismissError`. Feedback action updates the message's feedback field optimistically and
calls the API fire-and-forget.

### Telemetry
Wire the Application Insights JS SDK but make it a no-op when no connection string is set. (NFR-020)

### Dev ergonomics
- `.env.example` documenting `VITE_API_BASE_URL` (left blank = mock mode).
- README section in `widget/README.md`: `npm install`, `npm run dev`, how mock mode works,
  how to force the error state.

## End-of-session checklist (print, then stop)
- [ ] `npm install && npm run dev` renders the widget with the sample context
- [ ] Can send a message, see typing indicator, get a canned reply with timestamp
- [ ] Can rate a reply once; buttons lock and highlight; further clicks ignored
- [ ] Forcing an error shows the non-blocking banner; chat still usable
- [ ] No real backend required at any point
- [ ] Update `PROJECT.md` status table: mark session 1a done
- [ ] Commit
Stop for my review before session 1b.
