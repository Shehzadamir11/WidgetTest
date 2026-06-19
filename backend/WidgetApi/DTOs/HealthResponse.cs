namespace WidgetApi.DTOs;

// NFR-021: health check response
public sealed class HealthResponse
{
    public string Status { get; set; } = "healthy";
    public string Version { get; set; } = string.Empty;
    public string Timestamp { get; set; } = string.Empty;
}
