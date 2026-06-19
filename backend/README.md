# Widget Backend — Azure Functions (.NET 8 isolated worker)

Session 2a scaffold — three HTTP endpoints with validation, stub AI agent, and in-memory feedback store.

---

## Prerequisites

| Tool | Version | Install |
|---|---|---|
| .NET 8 SDK | 8.x | https://dotnet.microsoft.com/download |
| Azure Functions Core Tools | v4 | `winget install Microsoft.Azure.FunctionsCoreTools` |
| Azurite (optional) | latest | `npm install -g azurite` — only needed for `AzureWebJobsStorage` |

---

## Run locally

### 1. Copy local settings

```bash
cp backend/WidgetApi/local.settings.json.example backend/WidgetApi/local.settings.json
```

`local.settings.json` is git-ignored — never commit it.

### 2. Start the Functions host

```bash
cd backend/WidgetApi
func start
```

The host listens on `http://localhost:7071`.

> **No Cosmos dependency** is required for session 2a — the feedback store is in-memory.

---

## Endpoints

### GET /api/health

```bash
curl http://localhost:7071/api/health
```

**200 response:**
```json
{ "status": "healthy", "version": "1.0.0", "timestamp": "2025-06-19T..." }
```

---

### POST /api/chat

```bash
curl -X POST http://localhost:7071/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Hello, what can you help me with?",
    "conversationId": "conv-001",
    "context": {
      "userId": "user-abc",
      "sessionId": "sess-xyz",
      "tenantId": "tenant-aicd",
      "locale": "en-AU"
    }
  }'
```

**200 response:**
```json
{
  "messageId": "3f2504e0-4f89-11d3-9a0c-0305e82c3301",
  "content": "That's a great question ...",
  "conversationId": "conv-001",
  "timestamp": "2025-06-19T00:00:00.000Z"
}
```

**400 — validation error (RFC 7807):**
```bash
curl -X POST http://localhost:7071/api/chat \
  -H "Content-Type: application/json" \
  -d '{ "message": "", "conversationId": "" }'
```
```json
{
  "type": "https://tools.ietf.org/html/rfc7807",
  "title": "Validation failed",
  "status": 400,
  "detail": "One or more validation errors occurred.",
  "errors": {
    "message": ["message is required."],
    "conversationId": ["conversationId is required."],
    "context.userId": ["context.userId is required."]
  }
}
```

---

### POST /api/feedback

```bash
curl -X POST http://localhost:7071/api/feedback \
  -H "Content-Type: application/json" \
  -d '{
    "messageId": "3f2504e0-4f89-11d3-9a0c-0305e82c3301",
    "conversationId": "conv-001",
    "userId": "user-abc",
    "sessionId": "sess-xyz",
    "tenantId": "tenant-aicd",
    "feedback": "thumbsUp",
    "userMessage": "Hello, what can you help me with?",
    "aiResponse": "That is a great question..."
  }'
```

**201 Created:**
```json
{ "id": "3f2504e0-4f89-11d3-9a0c-0305e82c3301" }
```

**409 Conflict — duplicate submission:**
```json
{
  "type": "https://tools.ietf.org/html/rfc7807",
  "title": "Conflict",
  "status": 409,
  "detail": "Feedback has already been submitted for messageId '3f2504e0-...'."
}
```

---

## Project structure

```
backend/
├── WidgetApi/
│   ├── WidgetApi.csproj
│   ├── Program.cs              — host builder, DI registrations
│   ├── host.json               — Functions runtime config
│   ├── local.settings.json.example
│   ├── Functions/
│   │   ├── ChatFunction.cs     — POST /api/chat
│   │   ├── FeedbackFunction.cs — POST /api/feedback
│   │   └── HealthFunction.cs   — GET /api/health
│   ├── DTOs/                   — request/response types (§6)
│   ├── Services/
│   │   ├── IAgentClient + StubAgentClient
│   │   └── IFeedbackRepository + InMemoryFeedbackRepository
│   └── Validation/
│       └── RequestValidator.cs — FR-019 validation + RFC 7807 ProblemDetails
└── README.md
```

---

## Session 2b

Session 2b will swap `InMemoryFeedbackRepository` for a real `CosmosDbFeedbackRepository` implementing the same `IFeedbackRepository` interface. No other changes required.
