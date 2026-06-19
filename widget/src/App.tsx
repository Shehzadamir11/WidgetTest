import { WidgetShell } from './components/WidgetShell'
import { setMockForceError } from './api'

// Dev helper: toggle mock errors from the browser console
//   window.__widgetForceError(true)  → next API call throws → ErrorBanner appears
//   window.__widgetForceError(false) → restore normal behaviour
declare global {
  interface Window {
    __widgetForceError: (value: boolean) => void
  }
}
window.__widgetForceError = setMockForceError

export function App() {
  return <WidgetShell />
}
