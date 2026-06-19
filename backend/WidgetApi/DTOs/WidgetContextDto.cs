namespace WidgetApi.DTOs;

// FR-012 / PDS §5.1.3 — context object passed with every chat request
public sealed class WidgetContextDto
{
    public string UserId { get; set; } = string.Empty;
    public string SessionId { get; set; } = string.Empty;
    public string TenantId { get; set; } = string.Empty;
    public string? Locale { get; set; }
    public string? DisplayName { get; set; }
    public Dictionary<string, object>? Metadata { get; set; }
}
