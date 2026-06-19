# AI Chatbot Widget Platform — Project Reference

> **Every session MUST read this file and `docs/PDS.md` before doing any work.**
> Touch only the folders assigned to your session. Do not re-litigate locked decisions.

---

## Locked Decisions

| Decision | Value |
|----------|-------|
| Embedding strategy | **iFrame embed** — widget hosted standalone; context passed via `window.postMessage` |
| Backend runtime | **.NET 8 isolated worker (C#)** |
| Infrastructure-as-code | **Bicep** |
| Build phases | Multi-session; each phase must stay independently runnable |
| AI Foundry Agent | **Out of scope** — never implement |
| IAM / identity provider | **Out of scope** — never implement |
| Parent app | **Out of scope** — never implement |

---

## Phase / Session Map

| Phase | Session | Description | Folders |
|-------|---------|-------------|---------|
| Phase 0 | Session 0 | Bootstrap: repo skeleton, PDS.md, PROJECT.md | `docs/` |
| Phase 1 | Session 1a | Widget scaffold: Vite + React, component hierarchy, mock data | `widget/` |
| Phase 1 | Session 1b | Widget iFrame integration: postMessage context, demo host page | `widget/`, `widget-host-demo/` |
| Phase 2 | Session 2a | Backend scaffold: .NET 8 Azure Functions, `/chat` & `/health` endpoints | `backend/` |
| Phase 2 | Session 2b | Backend CosmosDB: `/feedback` endpoint, CosmosDB persistence, duplicate guard | `backend/` |
| Phase 3 | Session 3a | Infra Bicep: APIM, Function App, Web App, CosmosDB, Key Vault modules | `infra/` |
| Phase 3 | Session 3b | Infra CI/CD: GitHub Actions pipelines for widget, backend, and infra | `.github/workflows/` |

---

## Status

| Session | Description | Done |
|---------|-------------|------|
| Session 0 | Bootstrap — repo skeleton, PDS.md, PROJECT.md, initial commit | ✅ |
| Session 1a | Widget scaffold | ✅ |
| Session 1b | Widget iFrame integration — Phase 1 complete ✓ | ✅ |
| Session 2a | Backend scaffold | [ ] |
| Session 2b | Backend CosmosDB | [ ] |
| Session 3a | Infra Bicep | [ ] |
| Session 3b | Infra CI/CD | [ ] |

---

## Conventions

### Language / Runtime per Layer
| Layer | Language / Runtime |
|-------|--------------------|
| Widget frontend | TypeScript + React 18 + Vite |
| Backend | C# — .NET 8 isolated worker Azure Functions |
| Infrastructure | Bicep |
| CI/CD | GitHub Actions YAML |

### Traceability
- Reference FR-/NFR- IDs from `docs/PDS.md` in code comments wherever a requirement is directly implemented.
  - Example: `// FR-007: each AI response includes thumbs-up/down feedback buttons`

### Commit Style
- Use **Conventional Commits**: `feat:`, `fix:`, `chore:`, `docs:`, `test:`, `infra:`
- Scope to the folder: `feat(widget):`, `feat(backend):`, `infra(bicep):`

### Secrets & Config
- Never commit `.env`, `local.settings.json`, or any credentials.
- All secrets belong in Azure Key Vault (see NFR-012).

### Branch Strategy
- `main` — stable, session-complete snapshots only
- `session/<name>` — working branch per session; merge to main on completion

---

## How to Resume in a Future Session

1. **Read `PROJECT.md`** (this file) — understand the locked decisions, phase map, and session status.
2. **Read `docs/PDS.md`** — understand the requirements, schemas, and API specs.
3. **Check the Status table** — identify which session you are running.
4. **Open only the folders** listed in that session's row above.
5. **Do not touch** other folders, re-litigate locked decisions, or implement out-of-scope items.
6. At end of session: update the Status table checkbox, commit, and stop.
