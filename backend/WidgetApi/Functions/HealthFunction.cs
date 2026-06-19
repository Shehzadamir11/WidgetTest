using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Azure.Functions.Worker;
using WidgetApi.DTOs;

namespace WidgetApi.Functions;

public sealed class HealthFunction
{
    private static readonly string Version =
        typeof(HealthFunction).Assembly.GetName().Version?.ToString(3) ?? "1.0.0";

    // NFR-021: health check endpoint
    [Function("Health")]
    public IActionResult Run(
        [HttpTrigger(AuthorizationLevel.Anonymous, "get", Route = "health")] HttpRequest _)
    {
        return new OkObjectResult(new HealthResponse
        {
            Status    = "healthy",
            Version   = Version,
            Timestamp = DateTime.UtcNow.ToString("O"),
        });
    }
}
