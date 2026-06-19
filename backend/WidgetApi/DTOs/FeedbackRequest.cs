namespace WidgetApi.DTOs;

// §6.2 POST /api/feedback request body
public sealed class FeedbackRequest
{
    public string MessageId { get; set; } = string.Empty;
    public string ConversationId { get; set; } = string.Empty;
    public string UserId { get; set; } = string.Empty;
    public string SessionId { get; set; } = string.Empty;
    public string TenantId { get; set; } = string.Empty;
    public string Feedback { get; set; } = string.Empty;        // "thumbsUp" | "thumbsDown"
    public string UserMessage { get; set; } = string.Empty;
    public string AiResponse { get; set; } = string.Empty;
}
