import type { FeedbackValue } from '../types/messages'

interface Props {
  messageId: string
  feedback?: FeedbackValue
  pending?: boolean
  onFeedback: (messageId: string, value: FeedbackValue) => void
}

// FR-007–FR-010: thumbs up/down per AI message; submit once and final
export function FeedbackButtons({ messageId, feedback, pending, onFeedback }: Props) {
  const submitted = !!feedback
  const disabled = submitted || pending

  return (
    <div className="flex items-center gap-1 mt-1" role="group" aria-label="Rate this response">
      <button
        onClick={() => !disabled && onFeedback(messageId, 'thumbsUp')}
        disabled={disabled}
        aria-label={feedback === 'thumbsUp' ? 'You rated this helpful' : 'Mark as helpful'}
        aria-pressed={feedback === 'thumbsUp'}
        title={submitted ? 'Feedback recorded' : 'Helpful'}
        className={[
          'p-1 rounded text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400',
          disabled ? 'cursor-default' : 'hover:bg-gray-200 cursor-pointer',
          feedback === 'thumbsUp' ? 'text-green-600' : 'text-gray-400',
        ].join(' ')}
      >
        👍
      </button>
      <button
        onClick={() => !disabled && onFeedback(messageId, 'thumbsDown')}
        disabled={disabled}
        aria-label={feedback === 'thumbsDown' ? 'You rated this unhelpful' : 'Mark as unhelpful'}
        aria-pressed={feedback === 'thumbsDown'}
        title={submitted ? 'Feedback recorded' : 'Not helpful'}
        className={[
          'p-1 rounded text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400',
          disabled ? 'cursor-default' : 'hover:bg-gray-200 cursor-pointer',
          feedback === 'thumbsDown' ? 'text-red-500' : 'text-gray-400',
        ].join(' ')}
      >
        👎
      </button>
    </div>
  )
}
