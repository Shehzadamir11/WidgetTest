namespace WidgetApi.Services;

// Stub implementation — returns canned AI responses with simulated latency.
// The real AI Foundry Agent is out of scope (PDS §1.2); swap this in a future phase.
public sealed class StubAgentClient : IAgentClient
{
    private static readonly string[] CannedResponses =
    [
        "That's a great question. Based on the information provided, I'd recommend reviewing the relevant documentation for more details.",
        "I understand your concern. Let me work through this with you step by step — the key thing to keep in mind here is context.",
        "Thanks for reaching out. This is a common scenario. The best approach usually depends on your specific requirements.",
        "Interesting point. From what you've shared, the most effective path forward would be to start with the core requirements.",
        "I'm happy to help with that. Could you tell me a bit more about your use case so I can give a more tailored response?",
    ];

    public async Task<AgentResponse> SendAsync(AgentRequest request, CancellationToken ct = default)
    {
        // Simulate AI agent processing latency
        await Task.Delay(150, ct);

        // Pick a canned response deterministically from the conversationId
        var index = Math.Abs(request.ConversationId.GetHashCode()) % CannedResponses.Length;
        return new AgentResponse { Content = CannedResponses[index] };
    }
}
