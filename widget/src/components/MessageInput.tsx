import { useState, useRef } from 'react'

const MAX_CHARS = 2000 // §6.1

interface Props {
  onSend: (text: string) => void
  disabled?: boolean
}

export function MessageInput({ onSend, disabled }: Props) {
  const [text, setText] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  function submit() {
    const trimmed = text.trim()
    if (!trimmed || disabled) return
    onSend(trimmed)
    setText('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    // Enter sends; Shift+Enter inserts newline
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const val = e.target.value
    if (val.length > MAX_CHARS) return
    setText(val)
    e.target.style.height = 'auto'
    e.target.style.height = `${e.target.scrollHeight}px`
  }

  const remaining = MAX_CHARS - text.length
  const nearLimit = remaining <= 200
  const charCountId = 'msg-char-count'

  return (
    <div className="border-t border-gray-200 px-3 py-2 shrink-0">
      <div className="flex items-end gap-2">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder="Type a message… (Enter to send, Shift+Enter for newline)"
          rows={1}
          maxLength={MAX_CHARS}
          aria-label="Message"
          aria-describedby={nearLimit ? charCountId : undefined}
          className="flex-1 resize-none rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 disabled:opacity-50 max-h-32 overflow-y-auto"
        />
        <button
          onClick={submit}
          disabled={!text.trim() || disabled}
          aria-label="Send message"
          className="shrink-0 rounded-xl bg-blue-600 px-4 py-2 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2"
        >
          Send
        </button>
      </div>
      {nearLimit && (
        <p
          id={charCountId}
          className={`text-xs mt-1 text-right ${remaining <= 50 ? 'text-red-500' : 'text-gray-400'}`}
          aria-live="polite"
        >
          {remaining} characters remaining
        </p>
      )}
    </div>
  )
}
