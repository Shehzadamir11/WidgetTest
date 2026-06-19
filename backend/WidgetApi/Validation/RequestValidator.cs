using Microsoft.AspNetCore.Mvc;
using WidgetApi.DTOs;

namespace WidgetApi.Validation;

public static class RequestValidator
{
    private static readonly HashSet<string> ValidFeedbackValues =
        new(StringComparer.Ordinal) { "thumbsUp", "thumbsDown" };

    // FR-019: validate chat request; returns null on success, ProblemDetails on failure
    public static ProblemDetails? ValidateChatRequest(ChatRequest? req)
    {
        var errors = new Dictionary<string, string[]>();

        if (req is null)
        {
            errors["body"] = ["Request body is required."];
            return ToProblemDetails(errors);
        }

        if (string.IsNullOrWhiteSpace(req.Message))
            errors["message"] = ["message is required."];
        else if (req.Message.Length > 2000)
            errors["message"] = ["message must not exceed 2000 characters."]; // §6.1

        if (string.IsNullOrWhiteSpace(req.ConversationId))
            errors["conversationId"] = ["conversationId is required."];

        var ctxErrors = ValidateContext(req.Context);
        foreach (var (k, v) in ctxErrors) errors[$"context.{k}"] = v;

        return errors.Count > 0 ? ToProblemDetails(errors) : null;
    }

    // FR-019: validate feedback request
    public static ProblemDetails? ValidateFeedbackRequest(FeedbackRequest? req)
    {
        var errors = new Dictionary<string, string[]>();

        if (req is null)
        {
            errors["body"] = ["Request body is required."];
            return ToProblemDetails(errors);
        }

        if (string.IsNullOrWhiteSpace(req.MessageId))
            errors["messageId"] = ["messageId is required."];
        if (string.IsNullOrWhiteSpace(req.ConversationId))
            errors["conversationId"] = ["conversationId is required."];
        if (string.IsNullOrWhiteSpace(req.UserId))
            errors["userId"] = ["userId is required."];
        if (string.IsNullOrWhiteSpace(req.SessionId))
            errors["sessionId"] = ["sessionId is required."];
        if (string.IsNullOrWhiteSpace(req.TenantId))
            errors["tenantId"] = ["tenantId is required."];
        if (!ValidFeedbackValues.Contains(req.Feedback))
            errors["feedback"] = ["feedback must be 'thumbsUp' or 'thumbsDown'."];
        if (string.IsNullOrWhiteSpace(req.UserMessage))
            errors["userMessage"] = ["userMessage is required."];
        if (string.IsNullOrWhiteSpace(req.AiResponse))
            errors["aiResponse"] = ["aiResponse is required."];

        return errors.Count > 0 ? ToProblemDetails(errors) : null;
    }

    private static Dictionary<string, string[]> ValidateContext(WidgetContextDto? ctx)
    {
        var errors = new Dictionary<string, string[]>();
        if (ctx is null)
        {
            errors["context"] = ["context object is required."];
            return errors;
        }
        if (string.IsNullOrWhiteSpace(ctx.UserId))
            errors["userId"] = ["context.userId is required."];
        if (string.IsNullOrWhiteSpace(ctx.SessionId))
            errors["sessionId"] = ["context.sessionId is required."];
        if (string.IsNullOrWhiteSpace(ctx.TenantId))
            errors["tenantId"] = ["context.tenantId is required."];
        return errors;
    }

    // §5.2.2: RFC 7807 ProblemDetails
    private static ProblemDetails ToProblemDetails(Dictionary<string, string[]> errors) =>
        new()
        {
            Type   = "https://tools.ietf.org/html/rfc7807",
            Title  = "Validation failed",
            Status = 400,
            Detail = "One or more validation errors occurred.",
            Extensions = { ["errors"] = errors },
        };
}
