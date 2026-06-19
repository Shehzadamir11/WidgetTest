using Microsoft.Azure.Functions.Worker;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using WidgetApi.Services;

var host = new HostBuilder()
    // ConfigureFunctionsWebApplication enables ASP.NET Core integration:
    // functions can return IActionResult and receive HttpRequest directly
    .ConfigureFunctionsWebApplication()
    .ConfigureServices((_, services) =>
    {
        // NFR-018/020: Application Insights — no-op when connection string is absent
        services.AddApplicationInsightsTelemetryWorkerService();
        services.ConfigureFunctionsApplicationInsights();

        // Configure System.Text.Json to use camelCase and case-insensitive matching
        services.Configure<Microsoft.AspNetCore.Http.Json.JsonOptions>(opts =>
        {
            opts.SerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
            opts.SerializerOptions.PropertyNameCaseInsensitive = true;
        });

        // AI agent — StubAgentClient returns canned responses (real agent is out of scope, PDS §1.2)
        services.AddSingleton<IAgentClient, StubAgentClient>();

        // Feedback store — in-memory for 2a; swapped for CosmosDB in 2b
        services.AddSingleton<IFeedbackRepository, InMemoryFeedbackRepository>();
    })
    .Build();

await host.RunAsync();
