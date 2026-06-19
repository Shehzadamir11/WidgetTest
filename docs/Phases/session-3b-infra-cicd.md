# Session 3b — Phase 3 Infra: CI/CD + Deployment Runbook

> **Read `PROJECT.md` and `docs/PDS.md` first.** Work in `.github/workflows/` and the root README.
> Goal: GitHub Actions pipelines and a step-by-step build+deploy runbook for Azure.
> Pipelines should be **manually dispatchable** (not auto-deploying) and use placeholder secrets.

## Build (PDS §7.3)
### Workflows under `.github/workflows/`
- `infra.yml` — `workflow_dispatch` with an `environment` input (dev/staging/prod).
  Runs `az login` (OIDC placeholder), `az deployment group create` using the matching
  `infra/main.parameters.<env>.json`. Marked manual.
- `widget.yml` — build the widget (`npm ci && npm run build`) and deploy the static output
  to the Azure Web App via ZIP deploy. Inject `VITE_API_BASE_URL` + APIM subscription key
  from environment secrets at build time.
- `backend.yml` — `dotnet publish` the Functions project and ZIP-deploy via Azure Functions
  Core Tools / the Azure Functions action. Uses publish profile or OIDC.
- Use GitHub Environments (dev/staging/prod) with required reviewers on staging/prod.
  All real values are placeholder secrets documented in the README — commit nothing sensitive.

### CORS test gate (R-03)
- Add a lightweight job/step that asserts the CORS allowed-origins config is present for the
  target environment before deploy, so a misconfig fails fast in CI.

## Deployment runbook (write to root `README.md`, section "Deploying to Azure")
Provide explicit, ordered steps a developer can follow:
1. Prerequisites: az CLI, Bicep, .NET 8 SDK, Node, Functions Core Tools; an Azure subscription
   and resource group; `az login`.
2. Provision infra: `az deployment group create` with the chosen parameter file (or run `infra.yml`).
   Note the outputs (Function App name, Web App name, APIM gateway URL, Cosmos account).
3. Configure secrets in Key Vault (Agent API key/connection strings) and confirm the Function
   App Managed Identity can read them.
4. Deploy backend: ZIP deploy the Functions app; verify `GET /api/health` via APIM.
5. Configure APIM: import/confirm the API, set the validate-jwt issuer/audience, CORS allowed
   origins, and rate limits; create a product + subscription key for the widget.
6. Deploy widget: build with `VITE_API_BASE_URL` = APIM gateway URL and the subscription key,
   ZIP deploy to the Web App; set custom domain + TLS; (optional) front with Azure CDN/Front Door.
7. Smoke test end-to-end: load the host page → widget handshake → send a chat → submit feedback
   → confirm the record in Cosmos and telemetry in Application Insights.
8. Per-environment notes (dev/staging/prod) referencing §7.4 sizing.
Include a short rollback note (redeploy previous ZIP / previous infra parameters).

## End-of-session checklist (print, then stop)
- [ ] Three workflows present; deploy jobs are manual dispatch with environment gating
- [ ] No real secrets committed; required secrets documented
- [ ] CORS config gate present (R-03)
- [ ] Root README has a complete, ordered "Deploying to Azure" runbook + rollback note
- [ ] Update `PROJECT.md`: mark 3b done; note Phase 3 complete + project scaffolding finished
- [ ] Commit
**All phases scaffolded.** Stop and summarise the final repo state.
