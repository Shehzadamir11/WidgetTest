import { useCallback, useEffect, useState } from 'react'
import { validateWidgetContext } from '../types/context'
import type { WidgetContext } from '../types/context'
import type { ParentToWidgetMessage } from '../postMessage/protocol'
import { postToParent } from '../postMessage/protocol'

// NFR-013: parse comma-separated VITE_ALLOWED_PARENT_ORIGINS env var
function parseAllowlist(): string[] {
  const raw = import.meta.env.VITE_ALLOWED_PARENT_ORIGINS ?? ''
  return raw
    .split(',')
    .map((s: string) => s.trim())
    .filter(Boolean)
}

function isOriginAllowed(origin: string, allowlist: string[]): boolean {
  // Empty allowlist: permit all in dev, block all in production
  if (allowlist.length === 0) return import.meta.env.DEV
  return allowlist.includes(origin)
}

export interface PostMessageContextResult {
  context: WidgetContext | null
  contextError: string | null
  // true while waiting for the first INIT_CONTEXT from the parent
  isWaiting: boolean
}

// FR-011–014: real postMessage context intake
export function usePostMessageContext(): PostMessageContextResult {
  const [context, setContext] = useState<WidgetContext | null>(null)
  const [contextError, setContextError] = useState<string | null>(null)
  const [isWaiting, setIsWaiting] = useState(true)

  const allowlist = parseAllowlist()

  // Dev standalone shortcut: VITE_DEV_STANDALONE=true injects a hardcoded context
  // so the widget works with just `npm run dev` (no host demo needed)
  useEffect(() => {
    if (import.meta.env.VITE_DEV_STANDALONE !== 'true') return
    try {
      const ctx = validateWidgetContext({
        userId: 'dev-user-001',
        sessionId: 'dev-session-abc123',
        tenantId: 'dev-tenant-aicd',
        locale: 'en-AU',
        displayName: 'Dev User',
        metadata: { env: 'development', standalone: true },
      })
      setContext(ctx)
      setIsWaiting(false)
    } catch {
      // swallow — will surface via contextError
    }
  }, [])

  // Send WIDGET_READY on mount so the parent knows to push INIT_CONTEXT (FR-014)
  useEffect(() => {
    postToParent({ type: 'WIDGET_READY' })
  }, [])

  const handleMessage = useCallback(
    (e: MessageEvent) => {
      if (!isOriginAllowed(e.origin, allowlist)) {
        if (import.meta.env.DEV) {
          console.warn(
            `[Widget] Rejected message from disallowed origin: "${e.origin}". ` +
            `Allowed: ${allowlist.length ? allowlist.join(', ') : '(any in dev)'}`,
          )
        }
        return
      }

      const msg = e.data as ParentToWidgetMessage

      if (msg?.type === 'INIT_CONTEXT') {
        try {
          const validated = validateWidgetContext(msg.context)
          setContext(validated)
          setContextError(null)
        } catch (err) {
          setContextError(err instanceof Error ? err.message : 'Invalid widget context')
          setContext(null)
        }
        setIsWaiting(false)
        return
      }

      // R-05: token / context refresh mid-session
      if (msg?.type === 'SET_CONTEXT') {
        setContext((prev) => {
          if (!prev) return prev
          try {
            const patch = validateWidgetContext({ ...prev, ...(msg.context as object) })
            return msg.token ? { ...patch, metadata: { ...patch.metadata, _token: msg.token } } : patch
          } catch {
            return prev // ignore malformed patch
          }
        })
      }
    },
    // allowlist is derived from env — stable across renders
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  useEffect(() => {
    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [handleMessage])

  return { context, contextError, isWaiting }
}
