interface Props {
  displayName?: string
  onMinimise: () => void
  onClose: () => void
}

export function ChatHeader({ displayName, onMinimise, onClose }: Props) {
  return (
    <div className="flex items-center justify-between px-4 py-3 bg-blue-600 text-white rounded-t-xl shrink-0">
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-green-400" title="Connected" aria-hidden="true" />
        <span className="font-semibold text-sm">
          AI Assistant{displayName ? ` · ${displayName}` : ''}
        </span>
      </div>
      <div className="flex items-center gap-1">
        {/* FR-002: minimise toggle */}
        <button
          onClick={onMinimise}
          className="p-1.5 rounded hover:bg-blue-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-1 focus-visible:ring-offset-blue-600"
          aria-label="Minimise chat"
          title="Minimise"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
          </svg>
        </button>
        <button
          onClick={onClose}
          className="p-1.5 rounded hover:bg-blue-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-1 focus-visible:ring-offset-blue-600"
          aria-label="Close chat"
          title="Close"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  )
}
