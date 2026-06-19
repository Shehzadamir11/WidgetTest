// FR-005: animated typing indicator shown while awaiting AI response
export function TypingIndicator() {
  return (
    <div className="flex items-end gap-1 px-4 py-2" aria-label="AI is typing">
      <div className="flex items-center gap-1 bg-gray-100 rounded-2xl rounded-bl-sm px-4 py-3">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
            style={{ animationDelay: `${i * 150}ms` }}
          />
        ))}
      </div>
    </div>
  )
}
