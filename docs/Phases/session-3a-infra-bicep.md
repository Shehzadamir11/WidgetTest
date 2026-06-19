# Session 3a — Phase 3 Infra: Bicep IaC

> **Read `PROJECT.md` and `docs/PDS.md` first.** Work only in `infra/`.
> Goal: complete, parameterised Bicep that provisions every Azure resource in the PDS.
> **Author the templates only — do NOT deploy.** Validate with `az bicep build` / `what-if` guidance.

## Build (PDS §2.2, §5, §7, §8)
Create `infra/` with a `main.bicep` orchestrator and one module per resource under `infra/modules/`:

- `appInsights.bicep` — Application Insights + Log Analytics workspace. (NFR-018..020)
- `keyVault.bicep` — Key Vault; access via Managed Identity; no secrets in templates. (NFR-012, §8.3)
- `cosmos.bicep` — Cosmos DB (Core/SQL API), database `widgetdb`, containers:
  - `feedback` partition key `/conversationId`
  - `conversations` partition key `/sessionId` (future use)
  Continuous backup; autoscale RU/s per environment. (§5.4, NFR-017)
- `functionApp.bicep` — .NET 8 isolated Function App on Premium EP1, System-Assigned
  Managed Identity, App Settings with Key Vault references, App Insights wired,
  VNet integration placeholder, inbound locked to APIM. (§7.2, §8.1, §8.4, NFR-006, NFR-011)
- `webApp.bicep` — App Service (Standard S1+) to host the built widget; app settings for
  API base URL + APIM subscription key; TLS/custom-domain placeholders. (§7.1)
- `apim.bicep` — API Management (Standard v2). Define the API with operations POST /chat,
  POST /feedback, GET /health routing to the Function App. Include **policy placeholders**:
  inbound validate-jwt, CORS (allowed origins param), rate-limit, request logging;
  backend retry (3x exponential) on 5xx; outbound error normalisation to RFC 7807. (§5.2.2, §8.1)
- Wire identity/role assignments: Function App MI → Key Vault get/list secrets; → Cosmos data plane.

### Parameters per environment (§7.4)
Provide `main.parameters.dev.json`, `.staging.json`, `.prod.json` reflecting the table:
- dev: webapp Free/Shared, function Consumption, cosmos serverless/400 RU/s
- staging: webapp S1, function EP1, cosmos provisioned 400 RU/s
- prod: webapp S2, function EP1, cosmos autoscale 400–4000 RU/s
Parameterise region, names, allowed CORS origins, JWT issuer/audience.

### Docs
- `infra/README.md`: prerequisites (az CLI, Bicep), how to `az bicep build main.bicep`,
  how to run `az deployment group what-if` for a chosen environment, and resource naming.

## End-of-session checklist (print, then stop)
- [ ] `az bicep build infra/main.bicep` compiles with no errors
- [ ] All modules present; main.bicep wires them with correct dependencies
- [ ] Three parameter files match the §7.4 environment strategy
- [ ] Managed Identity role assignments included (Key Vault, Cosmos)
- [ ] APIM API + policy placeholders defined for all three operations
- [ ] No deployment performed; no secrets committed
- [ ] Update `PROJECT.md`: mark 3a done
- [ ] Commit
Stop for my review before session 3b.
