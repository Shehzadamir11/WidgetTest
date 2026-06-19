# Session 2b — Phase 2 Backend: CosmosDB Persistence + End-to-End Wiring

> **Read `PROJECT.md` and `docs/PDS.md` first.** Work in `backend/`, then `widget/` for wiring.
> Goal: real CosmosDB feedback persistence, then connect the Phase 1 widget to the running
> backend so the whole flow works locally end-to-end.

## Build
### CosmosDB repository (§5.4)
- Add the Azure Cosmos DB SDK. Implement `CosmosFeedbackRepository : IFeedbackRepository`
  (swap out the in-memory one from 2a; keep the interface unchanged).
- Database `widgetdb`, container `feedback`, partition key `/conversationId`. (§5.4.2, FR-021)
- Feedback document schema per §5.4.3: id (= messageId), messageId, conversationId, userId,
  sessionId, tenantId, feedback (thumbsUp|thumbsDown), userMessage, aiResponse, timestamp,
  widgetVersion?. Records immutable once written. (FR-020, FR-022)
- Duplicate detection against Cosmos → **409** (FR-008 / §6.2).
- Connection via config; **support the local Cosmos DB Emulator** through a connection
  string in `local.settings.json` so it runs offline. In Azure use Managed Identity. (§8.3)
- Auto-create database/container on startup if missing (dev convenience; guard behind a flag).

### Health check
- Extend `/api/health` to optionally report Cosmos connectivity. (NFR-021)

### Wire the widget to the real backend (`widget/`)
- Set `VITE_API_BASE_URL` to the local Functions URL so the factory selects `HttpApiClient`.
- Confirm the §6 request/response contracts line up exactly between widget and backend
  (field names, casing, enums: thumbsUp/thumbsDown).
- Handle CORS for local dev (Functions side) so the widget origin is allowed. (NFR-013)
- Verify the error path: stop the backend and confirm the widget shows the ErrorBanner (FR-006).

### Docs
- Update `backend/README.md` with Cosmos emulator setup (or a real Cosmos dev account).
- Add an "end-to-end local run" section to the root `README.md`: start emulator → `func start`
  → run widget with `VITE_API_BASE_URL` set → run host demo.

## End-of-session checklist (print, then stop)
- [ ] Feedback writes land in Cosmos (emulator) with the §5.4.3 schema
- [ ] Duplicate feedback returns 409 from Cosmos-backed repo
- [ ] Widget in HTTP mode talks to local Functions: chat + feedback both work end-to-end
- [ ] Backend down → widget ErrorBanner appears, chat stays usable
- [ ] CORS configured for local origins
- [ ] Update `PROJECT.md`: mark 2b done; note Phase 2 complete
- [ ] Commit
**Phase 2 is done.** Stop for my review before starting Phase 3.
