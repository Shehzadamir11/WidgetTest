import type { Message } from '../types/messages'
import type { FeedbackValue } from '../types/messages'
import { FeedbackButtons } from './FeedbackButtons'

interface Props {
  message: Message
  onFeedback: (messageId: string, value: FeedbackValue) => void
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  } catch {
    return ''
  }
}

export function MessageBubble({ message, onFeedback }: Props) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} px-4 py-1`}>
      <div
        className={[
          'max-w-[80%] rounded-2xl px-4 py-2 text-sm break-words',
          isUser
            ? 'bg-blue-600 text-white rounded-br-sm'
            : 'bg-gray-100 text-gray-900 rounded-bl-sm',
        ].join(' ')}
      >
        {message.content}
      </div>
      <span className="text-xs text-gray-400 mt-0.5 px-1">{formatTime(message.timestamp)}</span>
      {/* FR-007: feedback buttons only on AI messages */}
      {!isUser && (
        <FeedbackButtons
          messageId={message.id}
          feedback={message.feedback}
          pending={message.feedbackPending}
          onFeedback={onFeedback}
        />
      )}
    </div>
  )
}
