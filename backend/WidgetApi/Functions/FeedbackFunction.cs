using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Azure.Functions.Worker;
using Microsoft.Extensions.Logging;
using WidgetApi.DTOs;
using WidgetApi.Services;
using WidgetApi.Validation;

namespace WidgetApi.Functions;

public sealed class FeedbackFunction(IFeedbackRepository repository, ILogger<FeedbackFunction> logger)
{
    // §5.3.3, §6.2, FR-016, FR-019
    [Function("Feedback")]
    public async Task<IActionResult> RunAsync(
        [HttpTrigger(AuthorizationLevel.Anonymous, "post", Route = "feedback")] HttpRequest req,
        CancellationToken cancellationToken)
    {
        FeedbackRequest? body;
        try
        {
            body = await req.ReadFromJsonAsync<FeedbackRequest>(cancellationToken: cancellationToken);
        }
        catch (Exception ex) when (ex is System.Text.Json.JsonException or InvalidOperationException)
        {
            logger.LogWarning("Feedback request body could not be parsed: {Error}", ex.Message);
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
        var problem = RequestValidator.ValidateFeedbackRequest(body);
        if (problem is not null)
        {
            logger.LogWarning("Feedback request validation failed: {Detail}", problem.Detail);
            return new ObjectResult(problem) { StatusCode = 400 };
        }

        // §5.3.3 step 3: duplicate messageId guard → HTTP 409 (FR-008 server-side)
        var exists = await repository.ExistsAsync(body!.MessageId, cancellationToken);
        if (exists)
        {
            logger.LogWarning("Duplicate feedback submission for MessageId={MessageId}", body.MessageId);
            return new ObjectResult(new ProblemDetails
            {
                Type   = "https://tools.ietf.org/html/rfc7807",
                Title  = "Conflict",
                Status = 409,
                Detail = $"Feedback has already been submitted for messageId '{body.MessageId}'.",
            })
            { StatusCode = 409 };
        }

        // §5.4.3: build and persist the feedback record
        var record = new FeedbackRecord
        {
            Id             = body.MessageId,   // CosmosDB document id = messageId
            MessageId      = body.MessageId,
            ConversationId = body.ConversationId,
            UserId         = body.UserId,
            SessionId      = body.SessionId,
            TenantId       = body.TenantId,
            Feedback       = body.Feedback,
            UserMessage    = body.UserMessage,
            AiResponse     = body.AiResponse,
            Timestamp      = DateTime.UtcNow.ToString("O"),
        };

        await repository.AddAsync(record, cancellationToken);

        logger.LogInformation(
            "Feedback recorded. MessageId={MessageId} Feedback={Feedback} UserId={UserId}",
            record.MessageId, record.Feedback, record.UserId);

        // §6.2: HTTP 201 Created with the record id
        return new ObjectResult(new { id = record.Id }) { StatusCode = 201 };
    }
}
