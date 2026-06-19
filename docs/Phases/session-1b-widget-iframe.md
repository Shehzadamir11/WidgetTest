# Session 1b — Phase 1 Widget: iFrame Host + postMessage + Polish

> **Read `PROJECT.md` and `docs/PDS.md` first.** Work in `widget/` and `widget-host-demo/`.
> Goal: demonstrate the real iFrame embedding model locally — a parent page injects the
> widget in an `<iframe>` and passes context via `window.postMessage`. (FR-011..014, §5.1.2)

## Build
### Widget side (`widget/`)
- Replace the hardcoded dev context provider from 1a with a real postMessage intake:
  - Listen for a typed `INIT_CONTEXT` message from the parent.
  - **Validate the origin** against an allowlist from `VITE_ALLOWED_PARENT_ORIGINS`. (NFR-013, §8.4)
  - Validate the context payload shape; if invalid or missing, render a clear inert state
    rather than crashing. (R-06)
  - Send a `WIDGET_READY` message back to the parent on mount so the handshake is two-way.
- Support a `SET_CONTEXT` / token-refresh message so the parent can push an updated JWT
  mid-session (stub the token field now; APIM validates it in Phase 3). (R-05)
- Minimise vs close semantics for the iframe model: minimise collapses the widget to a
  launcher state and notifies the parent (so the parent can shrink the iframe); close
  unmounts. Emit `WIDGET_RESIZE` messages so the parent can size the iframe.

### Host demo (`widget-host-demo/`)
- A plain static HTML+JS page (no framework) that:
  - Renders a mock "parent app" with an editable context form (userId, sessionId, tenantId,
    locale, displayName).
  - Embeds the widget dev server in an `<iframe>`.
  - Posts `INIT_CONTEXT` after receiving `WIDGET_READY`.
  - Listens for `WIDGET_RESIZE` and resizes the iframe accordingly.
  - Has a button to push a `SET_CONTEXT` update (simulating token refresh).
- Document how to run both together (widget on its dev port, host page served statically).

### Polish & quality floor
- Responsive down to mobile width; the iframe/launcher behaves on small screens.
- Visible keyboard focus on all interactive elements; `prefers-reduced-motion` respected.
- ARIA: dialog role on the panel, labelled buttons, live region for new messages.
- Tidy the README: a single "run Phase 1 locally" walkthrough covering widget + host demo,
  mock mode, and the postMessage handshake.

## End-of-session checklist (print, then stop)
- [ ] Host demo loads the widget in an iframe; `WIDGET_READY` → `INIT_CONTEXT` handshake works
- [ ] Editing context in the parent and re-initialising flows new values into requests
- [ ] Bad/missing context shows an inert state, not a crash
- [ ] Origin allowlist rejects an unexpected origin (test by changing the allowlist)
- [ ] Minimise collapses + notifies parent; close unmounts; iframe resizes
- [ ] Keyboard nav, focus rings, reduced motion all verified
- [ ] Update `PROJECT.md`: mark 1b done; note Phase 1 complete
- [ ] Commit
**Phase 1 is done.** Stop for my review before starting Phase 2.
