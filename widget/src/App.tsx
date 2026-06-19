import { WidgetShell } from './components/WidgetShell'
import type { WidgetContext } from './types/context'
import { setMockForceError } from './api'

// Dev provider: hardcoded sample context (real postMessage intake added in session 1b)
const DEV_CONTEXT: WidgetContext = {
  userId: 'dev-user-001',
  sessionId: 'dev-session-abc123',
  tenantId: 'dev-tenant-aicd',
  locale: 'en-AU',
  displayName: 'Dev User',
  metadata: { env: 'development' },
}

// Expose a global toggle for testing the ErrorBanner path from the browser console:
//   window.__widgetForceError(true)  → next sendMessage will throw
//   window.__widgetForceError(false) → restore normal behaviour
declare global {
  interface Window {
    __widgetForceError: (value: boolean) => void
  }
}
window.__widgetForceError = setMockForceError

export function App() {
  return <WidgetShell initialContext={DEV_CONTEXT} />
}
