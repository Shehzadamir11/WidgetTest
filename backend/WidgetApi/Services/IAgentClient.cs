namespace WidgetApi.Services;

// Abstraction over the AI Foundry Agent API (out of scope per PDS §1.2 — never implement real agent)
public interface IAgentClient
{
    Task<AgentResponse> SendAsync(AgentRequest request, CancellationToken ct = default);
}

public sealed record AgentRequest
{
    public required string UserMessage { get; init; }
    public required string ConversationId { get; init; }
    // FR-017: context fields enriched onto outgoing agent request
    public required string UserId { get; init; }
    public required string TenantId { get; init; }
    public string? Locale { get; init; }
}

public sealed record AgentResponse
{
    public required string Content { get; init; }
}
