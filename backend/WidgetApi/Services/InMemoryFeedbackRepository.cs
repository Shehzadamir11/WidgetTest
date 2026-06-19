using System.Collections.Concurrent;
using WidgetApi.DTOs;

namespace WidgetApi.Services;

// Thread-safe in-memory store — replaced by CosmosDB in session 2b
public sealed class InMemoryFeedbackRepository : IFeedbackRepository
{
    private readonly ConcurrentDictionary<string, FeedbackRecord> _store = new(StringComparer.Ordinal);

    public Task<bool> ExistsAsync(string messageId, CancellationToken ct = default)
        => Task.FromResult(_store.ContainsKey(messageId));

    public Task<FeedbackRecord> AddAsync(FeedbackRecord record, CancellationToken ct = default)
    {
        _store[record.MessageId] = record;
        return Task.FromResult(record);
    }
}
