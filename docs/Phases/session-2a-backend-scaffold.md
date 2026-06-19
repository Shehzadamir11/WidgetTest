# Session 2a — Phase 2 Backend: Functions Scaffold + Endpoints + Validation

> **Read `PROJECT.md` and `docs/PDS.md` first.** Work only in `backend/`.
> Goal: a buildable, locally-runnable .NET 8 isolated Functions app exposing the three
> endpoints with validation and a STUBBED AI call. No Cosmos yet (that's 2b).

## Build
Create `backend/WidgetApi/` — .NET 8 isolated worker Azure Functions project.

### Endpoints (HTTP triggers, PDS §5.2.1, §5.3, §6)
- `POST /api/chat`
- `POST /api/feedback`
- `GET  /api/health` (returns 200 + build/version info; NFR-021)

### DTOs & validation
- Request/response DTOs matching §6.1 (chat) and §6.2 (feedback) and the context schema (§5.1.3).
- Validate all incoming payloads. On failure return **HTTP 400 with RFC 7807 ProblemDetails**. (FR-019, §5.2.2)
- Enforce the chat `message` max length of 2000 chars (§6.1).

### Chat handler logic (§5.3.2)
1. Validate `{ message, conversationId, context }`.
2. Enrich the outgoing request with context fields (userId, tenantId, locale). (FR-017)
3. Call the AI Foundry Agent **behind an `IAgentClient` interface** — provide a
   `StubAgentClient` returning a canned response (the real Agent is out of scope per PDS).
4. Assign a `messageId` (UUID v4). (FR-018)
5. Return `{ messageId, content, conversationId, timestamp }`. (§6.1)

### Feedback handler logic (§5.3.3) — persistence STUBBED this session
1. Validate `{ messageId, conversationId, userId, sessionId, tenantId, feedback, userMessage, aiResponse }`.
2. Behind an `IFeedbackRepository` interface, use an **in-memory implementation** for now:
   - duplicate `messageId` → **HTTP 409** (FR-008 server-side guard, §6.2)
   - otherwise store + return **HTTP 201** with the record id.
   (2b swaps the in-memory repo for the real Cosmos one — keep the interface stable.)

### Config & secrets
- All config via `local.settings.json` locally; design for Key Vault references + Managed
  Identity in Azure (config-driven, no secrets in code). (NFR-012, §8.3)
- Provide `local.settings.json.example`.

### Observability
- Structured logging to (App Insights when configured). (NFR-018)

### Docs
- `backend/README.md`: prerequisites (.NET 8 SDK, Azure Functions Core Tools v4),
  `func start`, and example curl calls for all three endpoints.

## End-of-session checklist (print, then stop)
- [ ] `func start` runs the app locally
- [ ] `GET /api/health` → 200
- [ ] `POST /api/chat` with valid body → 200 with messageId + canned content
- [ ] `POST /api/chat` with invalid body → 400 ProblemDetails
- [ ] `POST /api/feedback` valid → 201; duplicate messageId → 409 (in-memory)
- [ ] No Cosmos dependency required to run yet
- [ ] Update `PROJECT.md`: mark 2a done
- [ ] Commit
Stop for my review before session 2b.
