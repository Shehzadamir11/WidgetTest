# Session 0 — Bootstrap & Shared Context

> **Run this first, in an empty folder opened in VS Code.**
> Place the PDS at `docs/PDS-Widget-Platform-v1_0.docx` before starting.
> Goal of this session: set up the repo skeleton and a `PROJECT.md` that every later
> session reads first. **Write no application code yet.**

## Context for Claude Code
We are building the "AI Chatbot Widget Platform" from `./docs/PDS-Widget-Platform-v1_0.docx`.
Read the PDS now. It is an Azure-native, embeddable React chatbot widget with a .NET 8
isolated Azure Functions backend, APIM gateway, and CosmosDB feedback store.

Locked decisions (do not re-litigate in any session):
- Embedding strategy: **iFrame embed** — widget hosted standalone; context passed via `window.postMessage`.
- Backend runtime: **.NET 8 isolated worker (C#)**.
- We build in phases across separate sessions. Each phase must stay independently runnable.
- Out of scope (never implement): AI Foundry Agent itself, IAM/identity provider, the parent app.

## Tasks for this session
1. Read the PDS and produce `docs/PDS.md` — a clean Markdown summary of the requirements,
   preserving the FR-/NFR- IDs and the schemas in §5.1.3, §5.4.3, and the API specs in §6.
   Later sessions will reference `docs/PDS.md` instead of re-parsing the binary.
2. Create the top-level repo structure (empty placeholder folders + .gitkeep):
   ```
   docs/  widget/  widget-host-demo/  backend/  infra/  .github/workflows/
   ```
3. Create `PROJECT.md` at the repo root. It is the single source of truth across sessions.
   It MUST contain:
   - The locked decisions above.
   - The phase/session map (Phase 0 bootstrap; Phase 1 widget = sessions 1a,1b; Phase 2
     backend = sessions 2a,2b; Phase 3 infra = sessions 3a,3b).
   - A "Status" table with one row per session and a checkbox (all unchecked except Phase 0).
   - A "Conventions" section: TypeScript for the widget, C# isolated for backend, Bicep for
     infra, FR-/NFR- IDs referenced in code comments for traceability, conventional commits.
   - A "How to resume" note instructing future sessions to read `PROJECT.md` and `docs/PDS.md`
     first, then only touch the folders for their assigned session.
4. Initialise git, add a sensible root `.gitignore` (node, dotnet, vite, .env, local.settings.json),
   and make an initial commit.

## End-of-session checklist (print this, then stop)
- [ ] `docs/PDS.md` written and accurate
- [ ] Repo folders created
- [ ] `PROJECT.md` written with status table + conventions + resume note
- [ ] git initialised, first commit made
Do not start Phase 1. Stop here for my review.
