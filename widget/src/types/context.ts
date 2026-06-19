// FR-012: context object schema — all fields per PDS §5.1.3
export interface WidgetContext {
  userId: string
  sessionId: string
  tenantId: string
  locale?: string
  displayName?: string
  metadata?: Record<string, unknown>
}

// Validates required fields; throws a descriptive error on failure
export function validateWidgetContext(raw: unknown): WidgetContext {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Widget context must be a non-null object')
  }
  const obj = raw as Record<string, unknown>
  const missing: string[] = []
  for (const field of ['userId', 'sessionId', 'tenantId'] as const) {
    if (typeof obj[field] !== 'string' || !obj[field]) missing.push(field)
  }
  if (missing.length > 0) {
    throw new Error(`Widget context missing required fields: ${missing.join(', ')}`)
  }
  return {
    userId: obj['userId'] as string,
    sessionId: obj['sessionId'] as string,
    tenantId: obj['tenantId'] as string,
    locale: typeof obj['locale'] === 'string' ? obj['locale'] : undefined,
    displayName: typeof obj['displayName'] === 'string' ? obj['displayName'] : undefined,
    metadata: obj['metadata'] && typeof obj['metadata'] === 'object'
      ? (obj['metadata'] as Record<string, unknown>)
      : undefined,
  }
}
