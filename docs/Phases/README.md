# Claude Code — Session Plan

Seven focused sessions across four phases. Run them in order, one per Claude Code session.
Each session file is a self-contained prompt: open the project folder in VS Code, start
Claude Code, and paste the contents of the relevant file.

## How it works
- **Session 0 writes `PROJECT.md` and `docs/PDS.md`.** Every later session begins by reading
  both, so context survives across sessions without bloating any single one.
- Each session ends at a clean checkpoint with a printed checklist and updates the status
  table in `PROJECT.md`, then stops for your review.
- Review the checklist, commit, then start a fresh Claude Code session for the next file.

## Order
| # | File | Phase | Outcome |
|---|------|-------|---------|
| 0 | `session-0-bootstrap.md` | Bootstrap | Repo skeleton, PROJECT.md, PDS.md, git init |
| 1 | `session-1a-widget-scaffold.md` | 1 — Widget | Widget runs locally on a mock backend |
| 2 | `session-1b-widget-iframe.md` | 1 — Widget | iFrame host + postMessage handshake + polish |
| 3 | `session-2a-backend-scaffold.md` | 2 — Backend | .NET 8 Functions: endpoints + validation (Cosmos stubbed) |
| 4 | `session-2b-backend-cosmos.md` | 2 — Backend | Cosmos persistence + widget wired end-to-end |
| 5 | `session-3a-infra-bicep.md` | 3 — Infra | Bicep IaC for all Azure resources (no deploy) |
| 6 | `session-3b-infra-cicd.md` | 3 — Infra | CI/CD workflows + Azure deployment runbook |

## Why these splits
- **Phase 1 → 2 sessions:** building the components against a mock (1a) is a different mental
  mode from the cross-origin iframe/postMessage wiring (1b). Splitting keeps each tight.
- **Phase 2 → 2 sessions:** endpoints+validation with a stubbed repo (2a) run with zero
  external dependencies; Cosmos + end-to-end wiring (2b) adds the emulator and the widget hookup.
- **Phase 3 → 2 sessions:** authoring Bicep (3a) and authoring pipelines+runbook (3b) are
  separable and individually reviewable; neither deploys automatically.

## Tips
- Before session 0, drop the PDS at `docs/PDS-Widget-Platform-v1_0.docx`.
- If a session runs long, you can stop early — `PROJECT.md` records progress so the next
  session (or a re-run) can resume.
- Keep the "stop for review" lines. Correcting a plan/checkpoint is far cheaper than
  correcting a large pile of generated code.
