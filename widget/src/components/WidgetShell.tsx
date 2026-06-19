import { useEffect, useState } from 'react'
import { useChatStore } from '../store/chatStore'
import { validateWidgetContext } from '../types/context'
import type { WidgetContext } from '../types/context'
import { ChatHeader } from './ChatHeader'
import { MessageList } from './MessageList'
import { MessageInput } from './MessageInput'
import { ErrorBanner } from './ErrorBanner'

interface Props {
  // In session 1a, context is injected directly as a prop (dev provider).
  // Session 1b will replace this with postMessage intake.
  initialContext: WidgetContext
}

// FR-001: embedded overlay; FR-002: minimise/maximise toggle
export function WidgetShell({ initialContext }: Props) {
  const [open, setOpen] = useState(true)
  const [contextError, setContextError] = useState<string | null>(null)

  const { messages, isTyping, error, context, setContext, sendMessage, submitFeedback, dismissError } =
    useChatStore()

  useEffect(() => {
    try {
      const validated = validateWidgetContext(initialContext)
      setContext(validated)
    } catch (err) {
      setContextError(err instanceof Error ? err.message : 'Invalid widget context')
    }
  }, [initialContext, setContext])

  // Launcher button (widget closed)
  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-blue-600 text-white shadow-lg hover:bg-blue-700 transition-colors flex items-center justify-center"
        aria-label="Open AI Assistant"
        title="Open AI Assistant"
      >
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-4 4-1-4z" />
        </svg>
      </button>
    )
  }

  return (
    <div
      className="fixed bottom-6 right-6 z-50 flex flex-col w-96 h-[600px] max-h-[90vh] bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden"
      role="dialog"
      aria-label="AI Assistant"
    >
      <ChatHeader
        displayName={context?.displayName}
        onMinimise={() => setOpen(false)}
        onClose={() => setOpen(false)}
      />

      {contextError ? (
        <div className="flex-1 flex items-center justify-center p-4 text-center text-red-600 text-sm">
          <div>
            <p className="font-semibold mb-1">Widget configuration error</p>
            <p>{contextError}</p>
          </div>
        </div>
      ) : (
        <>
          {/* FR-003: scrollable conversation history */}
          <MessageList
            messages={messages}
            isTyping={isTyping}
            onFeedback={submitFeedback}
          />

          {/* FR-006: non-blocking error banner above input */}
          {error && <ErrorBanner message={error} onDismiss={dismissError} />}

          <MessageInput
            onSend={sendMessage}
            disabled={isTyping || !context}
          />
        </>
      )}
    </div>
  )
}
