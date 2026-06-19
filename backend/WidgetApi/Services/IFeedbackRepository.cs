using WidgetApi.DTOs;

namespace WidgetApi.Services;

// Persistence abstraction — in-memory for 2a; CosmosDB in 2b (interface must stay stable)
public interface IFeedbackRepository
{
    // Returns true if feedback has already been submitted for this messageId (FR-008 duplicate guard)
    Task<bool> ExistsAsync(string messageId, CancellationToken ct = default);

    // Persists a new feedback record and returns it (§5.4.3)
    Task<FeedbackRecord> AddAsync(FeedbackRecord record, CancellationToken ct = default);
}
