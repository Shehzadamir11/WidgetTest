# Phases & Sessions — Task Tracker

> This file is the master checklist across all sessions.
> As each session is completed, its tasks are checked off and the status is updated.
> Source of truth for phase structure is `PROJECT.md`. Source of truth for requirements is `docs/PDS.md`.

---

## Phase 0 — Bootstrap `docs/`

**Status: ✅ Complete**

- [x] Read PDS and produce `docs/PDS.md` — clean Markdown summary preserving FR-/NFR- IDs, schemas (§5.1.3, §5.4.3), and API specs (§6)
- [x] Create top-level repo folder skeleton with `.gitkeep`: `docs/`, `widget/`, `widget-host-demo/`, `backend/`, `infra/`, `.github/workflows/`
- [x] Create `PROJECT.md` with locked decisions, phase/session map, status table, conventions, and how-to-resume note
- [x] Add root `.gitignore` covering Node, .NET, Vite, `.env`, `local.settings.json`
- [x] Initialise git and make initial commit

---

## Phase 1 — Widget `widget/` · `widget-host-demo/`

### Session 1a — Scaffold + Components + Mock API

**Status: [ ] Not started**

#### Stack & Setup
- [ ] Initialise Vite + React 18 + TypeScript + Tailwind CSS project in `widget/`
- [ ] Scope styles so the widget cannot leak into a parent page
- [ ] Wire Zustand for state management

#### Components — one file each under `widget/src/components/` (PDS §5.1.4)
- [ ] `WidgetShell` — top-level container; manages open/closed (minimise/maximise) state and holds the context object (FR-001, FR-002)
- [ ] `ChatHeader` — title/branding + minimise + close controls
- [ ] `MessageList` — scrollable conversation, autoscrolls to newest (FR-003)
- [ ] `MessageBubble` — user vs AI bubble with timestamp
- [ ] `FeedbackButtons` — thumbs up/down per AI message; submit once and final; selected state highlighted; async + non-blocking (FR-007, FR-008, FR-009, FR-010)
- [ ] `TypingIndicator` — animated, shown while awaiting a response (FR-005)
- [ ] `MessageInput` — textarea + send; Enter to send, Shift+Enter newline; 2000-char limit (§6.1)
- [ ] `ErrorBanner` — non-blocking error notification (FR-006)

#### Context Object (PDS §5.1.3)
- [ ] Define TypeScript type: `{ userId, sessionId, tenantId, locale?, displayName?, metadata? }`
- [ ] Inject hardcoded sample context via a dev provider (real postMessage intake comes in 1b)
- [ ] Validate shape on receipt; surface a clear error if required fields are missing

#### API Layer — `widget/src/api/`
- [ ] `ApiClient` interface: `sendChat(req)`, `sendFeedback(req)`, `health()`
- [ ] `MockApiClient` — canned AI responses, simulated 0.8–1.8s latency, toggle to force an error
- [ ] `HttpApiClient` — real implementation stub reading `VITE_API_BASE_URL` against §6 contracts (not selected unless env var is set)
- [ ] Factory that picks Mock vs Http based on `VITE_API_BASE_URL` presence

#### Zustand Store
- [ ] State: messages, typing flag, error state
- [ ] Actions: `sendMessage`, `submitFeedback`, `dismissError`
- [ ] `submitFeedback` updates message feedback optimistically, calls API fire-and-forget

#### Telemetry & Dev Ergonomics
- [ ] Wire Application Insights JS SDK as a no-op when no connection string is set (NFR-020)
- [ ] `.env.example` documenting `VITE_API_BASE_URL` (blank = mock mode)
- [ ] `widget/README.md`: `npm install`, `npm run dev`, how mock mode works, how to force error state

#### Checklist
- [ ] `npm install && npm run dev` renders the widget with the sample context
- [ ] Can send a message, see typing indicator, get a canned reply with timestamp
- [ ] Can rate a reply once; buttons lock and highlight; further clicks ignored
- [ ] Forcing an error shows the non-blocking banner; chat still usable
- [ ] No real backend required at any point
- [ ] Update `PROJECT.md` status table: mark session 1a done
- [ ] Commit

---

### Session 1b — iFrame Host + postMessage + Polish

**Status: [ ] Not started**

#### Widget Side — `widget/`
- [ ] Replace hardcoded dev context with real `postMessage` intake listening for `INIT_CONTEXT`
- [ ] Validate origin against allowlist from `VITE_ALLOWED_PARENT_ORIGINS` (NFR-013, §8.4)
- [ ] Validate context payload shape; render a clear inert state on invalid/missing context (R-06)
- [ ] Send `WIDGET_READY` message back to parent on mount (two-way handshake)
- [ ] Support `SET_CONTEXT` / token-refresh message for mid-session JWT update (R-05)
- [ ] Minimise collapses widget to launcher state and notifies parent via `WIDGET_RESIZE`
- [ ] Close unmounts the widget

#### Host Demo — `widget-host-demo/`
- [ ] Plain static HTML+JS page (no framework) rendering a mock "parent app"
- [ ] Editable context form: userId, sessionId, tenantId, locale, displayName
- [ ] Embeds the widget dev server in an `<iframe>`
- [ ] Posts `INIT_CONTEXT` after receiving `WIDGET_READY`
- [ ] Listens for `WIDGET_RESIZE` and resizes the iframe accordingly
- [ ] Button to push a `SET_CONTEXT` update (simulating token refresh)
- [ ] Documentation on how to run both together

#### Polish & Quality Floor
- [ ] Responsive down to mobile width; launcher behaves on small screens
- [ ] Visible keyboard focus on all interactive elements
- [ ] `prefers-reduced-motion` respected
- [ ] ARIA: dialog role on panel, labelled buttons, live region for new messages
- [ ] Tidy README: single "run Phase 1 locally" walkthrough covering widget + host demo, mock mode, and postMessage handshake

#### Checklist
- [ ] Host demo loads widget in iframe; `WIDGET_READY` → `INIT_CONTEXT` handshake works
- [ ] Editing context in parent and re-initialising flows new values into requests
- [ ] Bad/missing context shows an inert state, not a crash
- [ ] Origin allowlist rejects an unexpected origin
- [ ] Minimise collapses + notifies parent; close unmounts; iframe resizes
- [ ] Keyboard nav, focus rings, reduced motion all verified
- [ ] Update `PROJECT.md`: mark 1b done; note Phase 1 complete
- [ ] Commit

---

## Phase 2 — Backend `backend/`

### Session 2a — Functions Scaffold + Endpoints + Validation

**Status: [ ] Not started**

#### Project Setup
- [ ] Create `backend/WidgetApi/` — .NET 8 isolated worker Azure Functions project

#### Endpoints (HTTP Triggers, PDS §5.2.1, §5.3, §6)
- [ ] `POST /api/chat`
- [ ] `POST /api/feedback`
- [ ] `GET /api/health` — returns 200 + build/version info (NFR-021)

#### DTOs & Validation
- [ ] Request/response DTOs matching §6.1 (chat), §6.2 (feedback), and context schema (§5.1.3)
- [ ] Validate all incoming payloads; return HTTP 400 with RFC 7807 ProblemDetails on failure (FR-019, §5.2.2)
- [ ] Enforce chat `message` max length of 2000 chars (§6.1)

#### Chat Handler (§5.3.2)
- [ ] Validate `{ message, conversationId, context }`
- [ ] Enrich outgoing request with context fields: userId, tenantId, locale (FR-017)
- [ ] `IAgentClient` interface with `StubAgentClient` returning canned response (real Agent is out of scope)
- [ ] Assign `messageId` (UUID v4) (FR-018)
- [ ] Return `{ messageId, content, conversationId, timestamp }` (§6.1)

#### Feedback Handler — persistence stubbed this session (§5.3.3)
- [ ] Validate `{ messageId, conversationId, userId, sessionId, tenantId, feedback, userMessage, aiResponse }`
- [ ] `IFeedbackRepository` interface with in-memory implementation
- [ ] Duplicate `messageId` → HTTP 409 (FR-008 server-side guard, §6.2)
- [ ] Otherwise store + return HTTP 201 with record id

#### Config, Observability & Docs
- [ ] All config via `local.settings.json` locally; designed for Key Vault references + Managed Identity in Azure (NFR-012, §8.3)
- [ ] `local.settings.json.example` provided
- [ ] Structured logging to Application Insights when configured (NFR-018)
- [ ] `backend/README.md`: prerequisites, `func start`, example curl calls for all three endpoints

#### Checklist
- [ ] `func start` runs the app locally
- [ ] `GET /api/health` → 200
- [ ] `POST /api/chat` with valid body → 200 with messageId + canned content
- [ ] `POST /api/chat` with invalid body → 400 ProblemDetails
- [ ] `POST /api/feedback` valid → 201; duplicate messageId → 409 (in-memory)
- [ ] No Cosmos dependency required to run yet
- [ ] Update `PROJECT.md`: mark 2a done
- [ ] Commit

---

### Session 2b — CosmosDB Persistence + End-to-End Wiring

**Status: [ ] Not started**

#### CosmosDB Repository (§5.4)
- [ ] Add Azure Cosmos DB SDK
- [ ] Implement `CosmosFeedbackRepository : IFeedbackRepository` (swap in-memory from 2a; interface unchanged)
- [ ] Database `widgetdb`, container `feedback`, partition key `/conversationId` (§5.4.2, FR-021)
- [ ] Feedback document schema per §5.4.3: id (=messageId), messageId, conversationId, userId, sessionId, tenantId, feedback, userMessage, aiResponse, timestamp, widgetVersion?
- [ ] Records immutable once written (FR-020, FR-022)
- [ ] Duplicate detection against Cosmos → HTTP 409 (FR-008, §6.2)
- [ ] Support local Cosmos DB Emulator via connection string in `local.settings.json`; use Managed Identity in Azure (§8.3)
- [ ] Auto-create database/container on startup if missing (dev convenience; guarded behind a flag)

#### Health Check Extension
- [ ] Extend `/api/health` to optionally report Cosmos connectivity (NFR-021)

#### Wire Widget to Real Backend — `widget/`
- [ ] Set `VITE_API_BASE_URL` to local Functions URL so factory selects `HttpApiClient`
- [ ] Confirm §6 request/response contracts align exactly (field names, casing, enums: thumbsUp/thumbsDown)
- [ ] Configure CORS for local dev on Functions side (NFR-013)
- [ ] Verify error path: stop backend → widget shows ErrorBanner (FR-006)

#### Docs
- [ ] Update `backend/README.md` with Cosmos emulator setup
- [ ] Add "end-to-end local run" section to root `README.md`: emulator → `func start` → widget with `VITE_API_BASE_URL` → host demo

#### Checklist
- [ ] Feedback writes land in Cosmos (emulator) with §5.4.3 schema
- [ ] Duplicate feedback returns 409 from Cosmos-backed repo
- [ ] Widget in HTTP mode talks to local Functions: chat + feedback both work end-to-end
- [ ] Backend down → widget ErrorBanner appears, chat stays usable
- [ ] CORS configured for local origins
- [ ] Update `PROJECT.md`: mark 2b done; note Phase 2 complete
- [ ] Commit

---

## Phase 3 — Infra & CI/CD `infra/` · `.github/workflows/`

### Session 3a — Bicep IaC

**Status: [ ] Not started**

#### Bicep Modules — `infra/modules/`
- [ ] `appInsights.bicep` — Application Insights + Log Analytics workspace (NFR-018..020)
- [ ] `keyVault.bicep` — Key Vault; access via Managed Identity; no secrets in templates (NFR-012, §8.3)
- [ ] `cosmos.bicep` — Cosmos DB (Core/SQL API), database `widgetdb`; containers `feedback` (`/conversationId`) and `conversations` (`/sessionId`); continuous backup; autoscale RU/s per environment (§5.4, NFR-017)
- [ ] `functionApp.bicep` — .NET 8 isolated Function App on Premium EP1; System-Assigned Managed Identity; App Settings with Key Vault references; App Insights wired; VNet integration placeholder; inbound locked to APIM (§7.2, §8.1, §8.4, NFR-006, NFR-011)
- [ ] `webApp.bicep` — App Service (Standard S1+) to host built widget; app settings for API base URL + APIM subscription key; TLS/custom-domain placeholders (§7.1)
- [ ] `apim.bicep` — API Management (Standard v2); API with operations POST /chat, POST /feedback, GET /health; policy placeholders: inbound validate-jwt, CORS, rate-limit, request logging; backend retry 3x exponential on 5xx; outbound RFC 7807 error normalisation (§5.2.2, §8.1)
- [ ] Wire identity/role assignments: Function App MI → Key Vault get/list; → Cosmos data plane

#### Orchestrator & Parameters
- [ ] `infra/main.bicep` orchestrator wiring all modules with correct dependencies
- [ ] `main.parameters.dev.json` — webapp Free/Shared, function Consumption, cosmos serverless 400 RU/s
- [ ] `main.parameters.staging.json` — webapp S1, function EP1, cosmos provisioned 400 RU/s
- [ ] `main.parameters.prod.json` — webapp S2, function EP1, cosmos autoscale 400–4000 RU/s
- [ ] Parameters include: region, resource names, allowed CORS origins, JWT issuer/audience

#### Docs
- [ ] `infra/README.md`: prerequisites (az CLI, Bicep), `az bicep build main.bicep`, `az deployment group what-if`, resource naming

#### Checklist
- [ ] `az bicep build infra/main.bicep` compiles with no errors
- [ ] All modules present; main.bicep wires them with correct dependencies
- [ ] Three parameter files match §7.4 environment strategy
- [ ] Managed Identity role assignments included (Key Vault, Cosmos)
- [ ] APIM API + policy placeholders defined for all three operations
- [ ] No deployment performed; no secrets committed
- [ ] Update `PROJECT.md`: mark 3a done
- [ ] Commit

---

### Session 3b — CI/CD + Deployment Runbook

**Status: [ ] Not started**

#### GitHub Actions Workflows — `.github/workflows/`
- [ ] `infra.yml` — `workflow_dispatch` with `environment` input (dev/staging/prod); `az login` (OIDC placeholder); `az deployment group create` with matching parameter file; manual dispatch only
- [ ] `widget.yml` — `npm ci && npm run build`; ZIP deploy to Azure Web App; inject `VITE_API_BASE_URL` + APIM subscription key from environment secrets at build time
- [ ] `backend.yml` — `dotnet publish` Functions project; ZIP deploy via Azure Functions Core Tools / Azure Functions action; publish profile or OIDC
- [ ] GitHub Environments (dev/staging/prod) with required reviewers on staging/prod
- [ ] All real values are placeholder secrets documented in README; nothing sensitive committed

#### CORS Test Gate (R-03)
- [ ] Lightweight job/step asserting CORS allowed-origins config is present for target environment before deploy

#### Deployment Runbook — root `README.md` section "Deploying to Azure"
- [ ] Prerequisites: az CLI, Bicep, .NET 8 SDK, Node, Functions Core Tools, Azure subscription + resource group, `az login`
- [ ] Step 1 — Provision infra: `az deployment group create` with chosen parameter file (or run `infra.yml`); note outputs
- [ ] Step 2 — Configure secrets in Key Vault; confirm Function App Managed Identity can read them
- [ ] Step 3 — Deploy backend: ZIP deploy; verify `GET /api/health` via APIM
- [ ] Step 4 — Configure APIM: import API, set validate-jwt issuer/audience, CORS origins, rate limits; create product + subscription key
- [ ] Step 5 — Deploy widget: build with `VITE_API_BASE_URL` = APIM gateway URL + subscription key; ZIP deploy to Web App; set custom domain + TLS; optional CDN/Front Door
- [ ] Step 6 — Smoke test end-to-end: host page → widget handshake → chat → feedback → confirm record in Cosmos + telemetry in App Insights
- [ ] Step 7 — Per-environment notes (dev/staging/prod) referencing §7.4 sizing
- [ ] Rollback note: redeploy previous ZIP / previous infra parameters

#### Checklist
- [ ] Three workflows present; deploy jobs are manual dispatch with environment gating
- [ ] No real secrets committed; required secrets documented
- [ ] CORS config gate present (R-03)
- [ ] Root README has complete, ordered "Deploying to Azure" runbook + rollback note
- [ ] Update `PROJECT.md`: mark 3b done; note Phase 3 complete + project scaffolding finished
- [ ] Commit
