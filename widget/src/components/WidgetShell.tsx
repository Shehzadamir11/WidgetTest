import { useEffect, useState } from 'react'
import { useChatStore } from '../store/chatStore'
import { usePostMessageContext } from '../hooks/usePostMessageContext'
import { postToParent, WIDGET_DIMENSIONS } from '../postMessage/protocol'
import type { WidgetDisplayState } from '../postMessage/protocol'
import { ChatHeader } from './ChatHeader'
import { MessageList } from './MessageList'
import { MessageInput } from './MessageInput'
import { ErrorBanner } from './ErrorBanner'

// True when the widget is running inside a parent iframe
const IN_IFRAME = window.self !== window.top

// FR-001/002: overlay vs iFrame layout switch
function getShellClasses(state: WidgetDisplayState): string {
  if (IN_IFRAME) {
    // iFrame: fill the viewport — parent controls external positioning and sizing
    return state === 'open'
      ? 'flex flex-col w-full h-full bg-white overflow-hidden'
      : 'flex items-end justify-end w-full h-full'
  }
  // Standalone dev: fixed overlay in bottom-right
  return state === 'open'
    ? 'fixed bottom-6 right-6 z-50 flex flex-col w-96 h-[620px] max-h-[90vh] bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden'
    : 'fixed bottom-6 right-6 z-50'
}

export function WidgetShell() {
  const [displayState, setDisplayState] = useState<WidgetDisplayState>('open')

  const { context, contextError, isWaiting } = usePostMessageContext()

  const { messages, isTyping, error, setContext, sendMessage, submitFeedback, dismissError } =
    useChatStore()

  // Push validated context into the store whenever it changes
  useEffect(() => {
    if (context) setContext(context)
  }, [context, setContext])

  // Notify parent of display-state changes so it can resize the iframe
  useEffect(() => {
    const dims = WIDGET_DIMENSIONS[displayState]
    postToParent({ type: 'WIDGET_RESIZE', state: displayState, ...dims })
  }, [displayState])

  function minimise() {
    setDisplayState('minimised')
  }

  function close() {
    setDisplayState('closed')
  }

  function reopen() {
    setDisplayState('open')
  }

  // Closed: widget unmounted; parent receives WIDGET_RESIZE {state:'closed'} and hides iframe
  if (displayState === 'closed') {
    return null
  }

  // Minimised: launcher button only
  if (displayState === 'minimised') {
    return (
      <div className={getShellClasses('minimised')}>
        <button
          onClick={reopen}
          className="w-14 h-14 rounded-full bg-blue-600 text-white shadow-lg hover:bg-blue-700 transition-colors flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2"
          aria-label="Open AI Assistant"
          title="Open AI Assistant"
        >
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-4 4-1-4z" />
          </svg>
        </button>
      </div>
    )
  }

  // Open
  return (
    <div
      className={getShellClasses('open')}
      role="dialog"
      aria-label="AI Assistant"
      aria-modal="false"
    >
      <ChatHeader
        displayName={context?.displayName}
        onMinimise={minimise}
        onClose={close}
      />

      {/* Awaiting INIT_CONTEXT from parent */}
      {isWaiting && !contextError && (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 p-6 text-center text-gray-500 text-sm" aria-live="polite">
          <svg className="w-8 h-8 text-gray-300 animate-spin" fill="none" viewBox="0 0 24 24" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
          <p>Waiting for the parent page to initialise the widget&hellip;</p>
          <p className="text-xs text-gray-400">
            Run the host demo or set <code className="bg-gray-100 px-1 rounded">VITE_DEV_STANDALONE=true</code>
          </p>
        </div>
      )}

      {/* R-06: bad/missing context — inert state, no crash */}
      {!isWaiting && contextError && (
        <div
          className="flex-1 flex items-center justify-center p-6 text-center text-red-600 text-sm"
          role="alert"
        >
          <div>
            <p className="font-semibold mb-1">Widget configuration error</p>
            <p>{contextError}</p>
          </div>
        </div>
      )}

      {/* Ready */}
      {!isWaiting && !contextError && (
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
