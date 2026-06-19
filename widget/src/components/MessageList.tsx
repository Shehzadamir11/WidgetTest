import { useEffect, useRef } from 'react'
import type { Message, FeedbackValue } from '../types/messages'
import { MessageBubble } from './MessageBubble'
import { TypingIndicator } from './TypingIndicator'

interface Props {
  messages: Message[]
  isTyping: boolean
  onFeedback: (messageId: string, value: FeedbackValue) => void
}

// FR-003: scrollable conversation history; FR-005: typing indicator
export function MessageList({ messages, isTyping, onFeedback }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  // Autoscroll to newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  return (
    <div
      ref={listRef}
      className="flex-1 overflow-y-auto py-2 space-y-1"
      // aria-live: screen readers announce new AI messages as they arrive
      aria-live="polite"
      aria-label="Conversation"
      aria-relevant="additions"
    >
      {messages.length === 0 && (
        <p className="text-center text-gray-400 text-sm mt-8 px-4">
          Send a message to start the conversation.
        </p>
      )}
      {messages.map((msg) => (
        <MessageBubble key={msg.id} message={msg} onFeedback={onFeedback} />
      ))}
      {isTyping && <TypingIndicator />}
      <div ref={bottomRef} aria-hidden="true" />
    </div>
  )
}
