namespace WidgetApi.DTOs;

// §6.1 POST /api/chat 200 response
public sealed class ChatResponse
{
    public string MessageId { get; set; } = string.Empty;       // FR-018: UUID v4
    public string Content { get; set; } = string.Empty;
    public string ConversationId { get; set; } = string.Empty;
    public string Timestamp { get; set; } = string.Empty;       // ISO 8601 UTC
}
