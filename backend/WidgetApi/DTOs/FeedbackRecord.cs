namespace WidgetApi.DTOs;

// PDS §5.4.3 — feedback document stored in CosmosDB (or in-memory for 2a)
public sealed class FeedbackRecord
{
    public string Id { get; set; } = string.Empty;              // same as MessageId (CosmosDB document id)
    public string MessageId { get; set; } = string.Empty;
    public string ConversationId { get; set; } = string.Empty;  // partition key
    public string UserId { get; set; } = string.Empty;
    public string SessionId { get; set; } = string.Empty;
    public string TenantId { get; set; } = string.Empty;
    public string Feedback { get; set; } = string.Empty;        // "thumbsUp" | "thumbsDown"
    public string UserMessage { get; set; } = string.Empty;
    public string AiResponse { get; set; } = string.Empty;
    public string Timestamp { get; set; } = string.Empty;       // ISO 8601 UTC
    public string WidgetVersion { get; set; } = "1.0.0";
}
