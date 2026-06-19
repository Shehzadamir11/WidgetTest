namespace WidgetApi.DTOs;

// §6.1 POST /api/chat request body
public sealed class ChatRequest
{
    public string Message { get; set; } = string.Empty;         // max 2000 chars
    public string ConversationId { get; set; } = string.Empty;
    public WidgetContextDto Context { get; set; } = new();
}
