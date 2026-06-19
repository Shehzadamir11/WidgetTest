# Product Design Specification — AI Chatbot Widget Platform

> **Document Reference:** PDS-WIDGET-001 | **Version:** 1.0 | **Status:** Draft | **Date:** 18 June 2026
>
> This file is a Markdown extraction of `docs/PDS-Widget-Platform-v1.0.docx`.
> All sessions MUST read this file instead of re-parsing the binary.

---

## 1. Introduction

### 1.1 Purpose
This PDS defines the technical architecture, functional requirements, non-functional requirements, component design, and integration strategy for the AI Chatbot Widget Platform.

### 1.2 Scope

**In scope:**
- React-based embeddable chatbot widget (frontend)
- Azure Function App backend (widget API layer)
- Azure API Management (APIM) gateway
- CosmosDB feedback storage (thumbs up / thumbs down)
- Context passing mechanism from parent window to widget
- Hosting strategy on Azure Web Apps

**Out of scope (never implement):**
- AI Foundry Agent API implementation and configuration
- Agent training, fine-tuning pipelines, and model management
- Parent window application architecture and implementation
- Identity provider configuration (covered by separate IAM documentation)

### 1.4 Document Conventions
- **SHALL** — mandatory requirement
- **SHOULD** — strongly recommended but not mandatory
- **MAY** — optional capability

---

## 2. System Overview

### 2.1 Solution Description
Cloud-native, embeddable conversational UI component that integrates into any parent web application. The widget communicates with an Azure-hosted backend via a managed API gateway, which proxies requests to an AI Foundry Agent. User feedback is captured in real-time and persisted to Azure CosmosDB.

### 2.2 High-Level Architecture — Five Logical Tiers

| Tier | Component | Description |
|------|-----------|-------------|
| 1 | Widget (Frontend) | React SPA hosted on Azure Web Apps. Rendered as an embeddable chatbot overlay in the parent window. |
| 2 | API Gateway | Azure API Management (APIM) providing authentication, rate limiting, routing, and observability. |
| 3 | Widget Backend | Azure Function App (.NET 8 isolated worker) handling business logic, context enrichment, and Agent API orchestration. |
| 4 | AI Agent Layer | AI Foundry Agent APIs **(out of scope)**. Responsible for NLP, intent detection, and response generation. |
| 5 | Persistence | Azure CosmosDB storing conversation feedback (thumbs up / thumbs down) per message. |

### 2.3 Request Flow (Summary)
```
Parent Window
  └─ postMessage (context) ──► React Widget (Azure Web Apps)
                                   └─ HTTPS/JWT ──► APIM
                                                      └─► Azure Function App
                                                            ├─► AI Foundry Agent (out of scope)
                                                            └─► CosmosDB (feedback store)
```

---

## 3. Functional Requirements

### 3.1 Widget — Chatbot UI

#### 3.1.1 Chat Interface
| ID | Requirement |
|----|-------------|
| FR-001 | The widget SHALL render as an embedded chatbot overlay on the parent window without requiring a full page reload. |
| FR-002 | The widget SHALL display a minimise/maximise toggle button. |
| FR-003 | The widget SHALL display a conversation history for the duration of the user session. |
| FR-004 | The widget SHALL support streaming or standard message rendering for AI responses. |
| FR-005 | The widget SHALL indicate a loading/typing state while awaiting a response from the backend. |
| FR-006 | The widget SHALL gracefully handle and display error messages when the backend is unavailable. |

#### 3.1.2 Feedback Capture
| ID | Requirement |
|----|-------------|
| FR-007 | Each AI response message SHALL include a Thumbs Up and Thumbs Down button. |
| FR-008 | A user SHALL be able to submit feedback exactly once per message (submission is final). |
| FR-009 | The selected feedback state SHALL be visually highlighted to confirm the user's choice. |
| FR-010 | Feedback submissions SHALL be sent asynchronously and SHALL NOT block the chat interface. |

#### 3.1.3 Context Passing
| ID | Requirement |
|----|-------------|
| FR-011 | The parent window SHALL be able to pass a structured context object to the widget at initialisation time. |
| FR-012 | The context object SHALL support: `userId`, `sessionId`, `tenantId`, `locale`, and an arbitrary `metadata` map. |
| FR-013 | The widget SHALL include the context object in all API requests to the backend. |
| FR-014 | Context SHALL be passed via the `window.postMessage` API (iFrame embedding strategy — locked decision). |

### 3.2 Azure Function Backend
| ID | Requirement |
|----|-------------|
| FR-015 | The backend SHALL expose a `POST /chat` endpoint accepting user messages and context and returning AI-generated responses. |
| FR-016 | The backend SHALL expose a `POST /feedback` endpoint accepting `messageId`, feedback type, `userId`, and `sessionId`. |
| FR-017 | The backend SHALL enrich outgoing requests to the AI Foundry Agent API with the context object. |
| FR-018 | The backend SHALL assign a unique `messageId` (UUID v4) to each AI response for feedback correlation. |
| FR-019 | The backend SHALL validate all incoming request payloads and return structured error responses for invalid inputs. |

### 3.3 Feedback Persistence (CosmosDB)
| ID | Requirement |
|----|-------------|
| FR-020 | All feedback submissions SHALL be persisted in CosmosDB with the full schema (see §5.4.3). |
| FR-021 | The feedback container SHALL be partitioned by `conversationId`. |
| FR-022 | Feedback records SHALL be immutable once written. |

---

## 4. Non-Functional Requirements

### 4.1 Performance
| ID | Requirement | Target | Measurement |
|----|-------------|--------|-------------|
| NFR-001 | Chat API response time (P95) | < 3 seconds (excl. AI model latency) | Azure Monitor |
| NFR-002 | Feedback write latency (P99) | < 500 ms | CosmosDB metrics |
| NFR-003 | Widget initial load time | < 2 seconds on 4G | Lighthouse / RUM |
| NFR-004 | Concurrent sessions | >= 500 simultaneous users | Load testing |

### 4.2 Availability & Reliability
| ID | Requirement |
|----|-------------|
| NFR-005 | Widget backend SHALL target 99.9% monthly uptime SLA. |
| NFR-006 | Function App SHALL use Premium plan with Always On or warm-up triggers to minimise cold starts. |
| NFR-007 | APIM SHALL be configured with retry policies for transient failures (3 attempts, exponential backoff). |
| NFR-008 | CosmosDB SHALL be configured with multi-region writes where applicable. |

### 4.3 Security
| ID | Requirement |
|----|-------------|
| NFR-009 | All communication between widget and APIM SHALL be over HTTPS (TLS 1.2 minimum). |
| NFR-010 | APIM SHALL enforce JWT validation or subscription key authentication on all endpoints. |
| NFR-011 | The Azure Function App SHALL NOT be publicly accessible; all inbound traffic SHALL route via APIM. |
| NFR-012 | Secrets SHALL be stored in Azure Key Vault and referenced via managed identity. |
| NFR-013 | CORS policy SHALL restrict cross-origin access to known parent domains. |
| NFR-014 | Input sanitisation SHALL be applied on all user-provided content before forwarding to the AI Agent API. |

### 4.4 Scalability
| ID | Requirement |
|----|-------------|
| NFR-015 | Function App SHALL scale horizontally using Premium or Consumption plan auto-scaling. |
| NFR-016 | APIM SHALL be provisioned in Standard v2 or Premium tier for auto-scaling. |
| NFR-017 | CosmosDB throughput SHALL use autoscale RU/s to handle burst feedback submissions. |

### 4.5 Maintainability & Observability
| ID | Requirement |
|----|-------------|
| NFR-018 | All Function endpoints SHALL emit structured logs to Azure Application Insights. |
| NFR-019 | APIM SHALL forward request telemetry to Application Insights. |
| NFR-020 | The widget frontend SHALL log client-side errors to Application Insights via the JavaScript SDK. |
| NFR-021 | Health check endpoints SHALL be implemented on the Function App and monitored via Azure Monitor alerts. |

---

## 5. Detailed Component Design

### 5.1 React Chatbot Widget

#### 5.1.1 Technology Stack
| Concern | Technology | Notes |
|---------|-----------|-------|
| UI Framework | React 18+ | Functional components with Hooks |
| State Management | React Context / Zustand | Lightweight; avoid Redux for widget use case |
| HTTP Client | Axios / Fetch API | With retry and timeout configuration |
| Build Tool | Vite | Fast build and HMR for development |
| Styling | Tailwind CSS or CSS Modules | Scoped styles to avoid parent window conflicts |
| Embedding Strategy | iFrame (locked) | iFrame preferred for style isolation |
| Monitoring | Application Insights JS SDK | Client-side error and usage telemetry |

#### 5.1.2 Widget Embedding Model
The **iFrame embed** model is the locked decision:
- Widget is hosted as a standalone React app on Azure Web Apps.
- Parent injects an `<iframe>` pointing to the widget URL.
- Context is passed via `window.postMessage` events.

#### 5.1.3 Context Object Schema

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `userId` | string | Yes | Unique identifier for the authenticated user |
| `sessionId` | string | Yes | Unique identifier for the current browser session |
| `tenantId` | string | Yes | Organisation or tenant identifier |
| `locale` | string | No | BCP-47 language code (e.g. `en-AU`). Defaults to `en-US` |
| `displayName` | string | No | User display name for personalised greeting |
| `metadata` | object | No | Arbitrary key-value map for application-specific context |

#### 5.1.4 UI Component Hierarchy
```
WidgetShell          — top-level container, manages open/closed state & context init
├── ChatHeader       — title bar with close/minimise controls and branding
├── MessageList      — scrollable list of conversation turns
│   └── MessageBubble    — individual message bubble (user or AI)
│       └── FeedbackButtons  — Thumbs Up / Thumbs Down per AI message
├── TypingIndicator  — animated indicator while awaiting response
├── MessageInput     — text input with send button and character limit
└── ErrorBanner      — non-blocking error notification bar
```

### 5.2 Azure API Management (APIM)

#### 5.2.1 API Routes
| Method | Path | Operation | Backend Route |
|--------|------|-----------|---------------|
| POST | `/chat` | Submit user message, receive AI response | Azure Function: `/api/chat` |
| POST | `/feedback` | Submit message feedback (up/down) | Azure Function: `/api/feedback` |
| GET | `/health` | Widget backend health check | Azure Function: `/api/health` |

#### 5.2.2 APIM Policies
- **Inbound:** JWT validation or subscription key check, CORS policy, rate limiting, request logging to Application Insights
- **Backend:** Retry policy (3 attempts, exponential backoff) for 5xx responses
- **Outbound:** Response caching where applicable, error normalisation to RFC 7807 Problem Details
- **Error:** Global error handling returning RFC 7807 Problem Details format

### 5.3 Azure Function App (Widget Backend)

#### 5.3.1 Runtime & Configuration
| Configuration Item | Value |
|-------------------|-------|
| Runtime | .NET 8 (Isolated Worker) |
| Hosting Plan | Azure Functions Premium (EP1) for production; Consumption for dev/test |
| Trigger Types | HTTP Trigger for all endpoints |
| Authentication | Managed Identity for downstream service access |
| Secret Management | Azure Key Vault references in App Settings |
| Deployment | ZIP Deploy via GitHub Actions |

#### 5.3.2 Chat Handler — Logic Flow
1. Receive `POST /api/chat` with `{ message, context }` payload
2. Validate payload schema; return HTTP 400 on validation failure
3. Enrich request with context fields (`userId`, `tenantId`, `locale`)
4. Forward enriched request to AI Foundry Agent API endpoint
5. Generate unique `messageId` (UUID v4) and attach to response
6. Return `{ messageId, content, timestamp }` to APIM

#### 5.3.3 Feedback Handler — Logic Flow
1. Receive `POST /api/feedback` with `{ messageId, conversationId, userId, sessionId, feedback }` payload
2. Validate payload; return HTTP 400 on validation failure
3. Check for duplicate feedback on `messageId`; return HTTP 409 if already submitted
4. Persist feedback document to CosmosDB feedback container
5. Return HTTP 201 Created with feedback record ID

### 5.4 CosmosDB — Feedback Store

#### 5.4.1 Account Configuration
- **API:** Core (SQL) API
- **Consistency Level:** Session (default)
- **Replication:** Single region for MVP; multi-region write for production scale
- **Backup:** Continuous backup mode enabled

#### 5.4.2 Database & Container Design
| Database | Container | Partition Key | Purpose |
|----------|-----------|---------------|---------|
| `widgetdb` | `feedback` | `/conversationId` | Stores all message feedback records |
| `widgetdb` | `conversations` | `/sessionId` | Optional: stores conversation history for replay (future) |

#### 5.4.3 Feedback Document Schema

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string (UUID) | Yes | CosmosDB document ID — same as `messageId` |
| `messageId` | string (UUID) | Yes | Unique AI response message identifier |
| `conversationId` | string | Yes | Partition key — groups messages by conversation |
| `userId` | string | Yes | User who submitted feedback |
| `sessionId` | string | Yes | Browser session at time of feedback |
| `tenantId` | string | Yes | Organisation identifier for multi-tenant isolation |
| `feedback` | enum | Yes | `thumbsUp` or `thumbsDown` |
| `userMessage` | string | Yes | Original user message text for context |
| `aiResponse` | string | Yes | AI-generated response text for fine-tuning |
| `timestamp` | ISO 8601 string | Yes | UTC timestamp of feedback submission |
| `widgetVersion` | string | No | Widget build version for analytics |

---

## 6. API Specifications

### 6.1 POST /chat

**Request Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `message` | string | Yes | User's input message text (max 2000 chars) |
| `conversationId` | string | Yes | Conversation thread identifier |
| `context.userId` | string | Yes | Authenticated user identifier |
| `context.sessionId` | string | Yes | Browser session identifier |
| `context.tenantId` | string | Yes | Tenant identifier |
| `context.locale` | string | No | BCP-47 language code |
| `context.metadata` | object | No | Arbitrary application context |

**Response — 200 OK:**

| Field | Type | Description |
|-------|------|-------------|
| `messageId` | string (UUID) | Unique identifier for this AI response |
| `content` | string | AI-generated response text |
| `conversationId` | string | Echo of request `conversationId` |
| `timestamp` | ISO 8601 | UTC timestamp of response generation |

### 6.2 POST /feedback

**Request Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `messageId` | string | Yes | ID of the AI response being rated |
| `conversationId` | string | Yes | Conversation the message belongs to |
| `userId` | string | Yes | User submitting the feedback |
| `sessionId` | string | Yes | Session at time of feedback |
| `tenantId` | string | Yes | Tenant identifier |
| `feedback` | enum | Yes | `thumbsUp` \| `thumbsDown` |
| `userMessage` | string | Yes | Original user message for context record |
| `aiResponse` | string | Yes | AI response text for fine-tuning record |

**Response Codes:**

| Code | Description |
|------|-------------|
| 201 | Feedback successfully recorded |
| 400 | Invalid request payload — validation error details in response body |
| 409 | Feedback already submitted for this `messageId` |
| 500 | Internal server error — retry recommended |

---

## 7. Hosting & Deployment Architecture

### 7.1 Widget Hosting — Azure Web Apps
- Deployed as a static build artefact to Azure App Service.
- Custom domain and TLS certificate required.
- App Service plan: Standard S1 minimum for production.
- Config injected via Azure App Service Application Settings.
- CDN integration via Azure Front Door or Azure CDN recommended.

### 7.2 Azure Function App Hosting
- Premium plan (EP1) in production to eliminate cold starts.
- Same Azure region as APIM to minimise intra-service latency.
- VNet Integration enabled for private connectivity to APIM.

### 7.3 CI/CD Pipeline
| Component | Pipeline Tool | Deployment Method |
|-----------|--------------|-------------------|
| React Widget | GitHub Actions | `npm build` → Azure Web App ZIP deploy |
| Azure Function | GitHub Actions | ZIP Deploy via Azure Functions Core Tools |
| Infrastructure | Bicep | IaC managed via pipeline |

### 7.4 Environment Strategy
| Environment | Azure Web App | Function App | CosmosDB |
|-------------|--------------|--------------|----------|
| Development | Free / Shared | Consumption plan | Serverless (400 RU/s) |
| Staging | Standard S1 | Premium EP1 | Provisioned 400 RU/s |
| Production | Standard S2 | Premium EP1 | Autoscale 400–4000 RU/s |

---

## 8. Security Design

### 8.1 Authentication & Authorisation
- Widget receives a JWT access token from the parent window via the context object.
- APIM validates the JWT on every inbound request; rejects with HTTP 401 on invalid/expired tokens.
- Function App locked to inbound traffic from APIM only (IP restriction or private endpoint).

### 8.2 Data Protection
- All data in transit encrypted using TLS 1.2 or higher.
- CosmosDB data at rest encrypted using Microsoft-managed keys (CMK available for compliance).
- PII limited to `userId` only; no free-text user data stored beyond conversation text without consent review.

### 8.3 Secret Management
- All secrets, API keys, and connection strings stored in Azure Key Vault.
- Function App accesses Key Vault via System-Assigned Managed Identity.
- Secret rotation automated using Key Vault rotation policies.

### 8.4 Network Security
- Function App deployed with VNet Integration and inbound private endpoint.
- APIM deployed with NSG rules restricting inbound access to known widget host IP ranges.
- CORS policy explicitly restricts to the widget's hosting domain.

---

## 9. End-to-End Data Flows

### 9.1 Chat Message Flow
| Step | From | To | Action |
|------|------|----|--------|
| 1 | Parent Window | Widget | Pass context object via `postMessage` |
| 2 | User | Widget | User types and submits a message |
| 3 | Widget | APIM | `POST /chat { message, conversationId, context }` with JWT |
| 4 | APIM | Function App | Validate JWT, apply rate limit, forward to Function App |
| 5 | Function App | AI Foundry | Enrich and forward request to AI Agent API |
| 6 | AI Foundry | Function App | Return AI-generated response (out of scope) |
| 7 | Function App | APIM | Attach `messageId`, return `{ messageId, content, timestamp }` |
| 8 | APIM | Widget | Forward response to widget |
| 9 | Widget | User | Render AI response with Thumbs Up / Down buttons |

### 9.2 Feedback Submission Flow
| Step | From | To | Action |
|------|------|----|--------|
| 1 | User | Widget | User clicks Thumbs Up or Thumbs Down |
| 2 | Widget | Widget | Disable feedback buttons for that message (prevent duplicate) |
| 3 | Widget | APIM | `POST /feedback { messageId, feedback, conversationId, userId, … }` |
| 4 | APIM | Function App | Validate JWT, forward to Feedback Handler function |
| 5 | Function App | CosmosDB | Write feedback document to feedback container |
| 6 | Function App | APIM | Return HTTP 201 Created |
| 7 | Widget | User | Visually confirm selected feedback state on button |

---

## 10. Assumptions & Constraints

### 10.1 Assumptions
- Parent application authenticates users and provides a valid JWT to the widget.
- AI Foundry Agent API is available and accessible from the Function App's network.
- Single Azure subscription and resource group per environment.
- Widget supports modern browsers only (Chrome, Edge, Firefox, Safari — last 2 major versions).
- Conversations are stateless from the widget's perspective; session history maintained in widget local state only.

### 10.2 Constraints
- Widget backend MUST reside in Azure Functions (.NET 8 isolated worker).
- All infrastructure MUST reside within designated Azure region(s) (data residency).
- CosmosDB is the mandated persistence store for feedback; no substitution without change control.

---

## 11. Risks & Mitigations

| ID | Risk | Likelihood | Impact | Mitigation |
|----|------|-----------|--------|-----------|
| R-01 | AI Foundry Agent API latency exceeds SLA | Medium | High | Implement timeout + fallback message; async streaming where supported |
| R-02 | Cold starts on Azure Functions increasing response time | High | Medium | Use Premium plan with pre-warmed instances in production |
| R-03 | CORS misconfiguration blocking widget in production | Medium | High | Enforce CORS policy tests in CI pipeline across all environments |
| R-04 | CosmosDB RU throttling under peak feedback load | Low | Medium | Enable autoscale RU/s; monitor with Azure Monitor alerts |
| R-05 | JWT token expiry mid-session | Medium | Medium | Widget to implement silent token refresh via parent `postMessage` |
| R-06 | Context object schema changes breaking widget | Low | High | Version the context schema; backwards-compatible changes only |

---

## 12. Open Items

| ID | Open Item | Owner | Priority | Status |
|----|-----------|-------|----------|--------|
| OI-01 | Confirm AI Foundry Agent API endpoint contract and authentication method | Architecture | High | Open |
| OI-02 | iFrame vs Web Component embedding strategy | Frontend Lead | High | **Resolved: iFrame (locked)** |
| OI-03 | Define widget branding and UX design guidelines | UX Design | Medium | Open |
| OI-04 | Confirm data residency region for CosmosDB and Function App | Platform | High | Open |
| OI-05 | Define rate limits for APIM chat and feedback endpoints | Architecture | Medium | Open |
| OI-06 | Agree on fine-tuning data consumption process from CosmosDB | ML Team | Low | Open |
| OI-07 | Confirm CORS allowed origins list for all environments | Frontend / Ops | Medium | Open |

---

## 13. Glossary

| Term | Definition |
|------|-----------|
| APIM | Azure API Management — managed gateway for API security, routing, and observability |
| AI Foundry | Microsoft Azure AI Foundry — platform for building and deploying AI agents |
| CosmosDB | Azure Cosmos DB — globally distributed, multi-model NoSQL database service |
| CORS | Cross-Origin Resource Sharing — browser security mechanism for cross-domain HTTP requests |
| JWT | JSON Web Token — compact token standard for authentication and claims transmission |
| PDS | Product Design Specification — this document |
| RU/s | Request Units per second — CosmosDB throughput unit |
| SPA | Single Page Application — web app that loads once and dynamically updates the DOM |
| VNet | Azure Virtual Network — private network for Azure resources |
| Widget | The embeddable React chatbot component — primary deliverable of this project |
