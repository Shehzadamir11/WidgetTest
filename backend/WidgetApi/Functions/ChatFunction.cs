using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Azure.Functions.Worker;
using Microsoft.Extensions.Logging;
using WidgetApi.DTOs;
using WidgetApi.Services;
using WidgetApi.Validation;

namespace WidgetApi.Functions;

public sealed class ChatFunction(IAgentClient agentClient, ILogger<ChatFunction> logger)
{
    // §5.3.2, §6.1, FR-015, FR-017, FR-018, FR-019
    [Function("Chat")]
    public async Task<IActionResult> RunAsync(
        [HttpTrigger(AuthorizationLevel.Anonymous, "post", Route = "chat")] HttpRequest req,
        CancellationToken cancellationToken)
    {
        ChatRequest? body;
        try
        {
            body = await req.ReadFromJsonAsync<ChatRequest>(cancellationToken: cancellationToken);
        }
        catch (Exception ex) when (ex is System.Text.Json.JsonException or InvalidOperationException)
        {
            logger.LogWarning("Chat request body could not be parsed: {Error}", ex.Message);
            return new ObjectResult(new ProblemDetails
            {
                Type   = "https://tools.ietf.org/html/rfc7807",
                Title  = "Invalid JSON",
                Status = 400,
                Detail = "Request body is not valid JSON.",
            })
            { StatusCode = 400 };
        }

        // FR-019: validate payload
        var problem = RequestValidator.ValidateChatRequest(body);
        if (problem is not null)
        {
            logger.LogWarning("Chat request validation failed: {Detail}", problem.Detail);
            return new ObjectResult(problem) { StatusCode = 400 };
        }

        // FR-017: enrich outgoing agent request with context fields
        var agentRequest = new AgentRequest
        {
            UserMessage    = body!.Message,
            ConversationId = body.ConversationId,
            UserId         = body.Context.UserId,
            TenantId       = body.Context.TenantId,
            Locale         = body.Context.Locale,
        };

        AgentResponse agentResponse;
        try
        {
            agentResponse = await agentClient.SendAsync(agentRequest, cancellationToken);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Agent client call failed for ConversationId={ConversationId}", body.ConversationId);
            return new ObjectResult(new ProblemDetails
            {
                Type   = "https://tools.ietf.org/html/rfc7807",
                Title  = "Agent unavailable",
                Status = 503,
                Detail = "The AI agent did not respond. Please try again.",
            })
            { StatusCode = 503 };
        }

        // FR-018: assign UUID v4 messageId
        var response = new ChatResponse
        {
            MessageId      = Guid.NewGuid().ToString(),
            Content        = agentResponse.Content,
            ConversationId = body.ConversationId,
            Timestamp      = DateTime.UtcNow.ToString("O"),
        };

        logger.LogInformation(
            "Chat response generated. MessageId={MessageId} ConversationId={ConversationId}",
            response.MessageId, response.ConversationId);

        return new OkObjectResult(response);
    }
}
