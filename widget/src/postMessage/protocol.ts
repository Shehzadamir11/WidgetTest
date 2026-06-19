// FR-011–014, §5.1.2: typed postMessage protocol between parent page and widget iFrame

// Messages the PARENT sends to the WIDGET
export type ParentToWidgetMessage =
  | { type: 'INIT_CONTEXT'; context: unknown }
  // R-05: parent can push an updated context/token mid-session (token used in Phase 3)
  | { type: 'SET_CONTEXT'; context: unknown; token?: string }

// Messages the WIDGET sends to the PARENT
export type WidgetToParentMessage =
  | { type: 'WIDGET_READY' }
  | { type: 'WIDGET_RESIZE'; state: WidgetDisplayState; width: number; height: number }

export type WidgetDisplayState = 'open' | 'minimised' | 'closed'

// Canonical dimensions communicated to the parent so it can size the iframe
export const WIDGET_DIMENSIONS: Record<WidgetDisplayState, { width: number; height: number }> = {
  open:      { width: 400, height: 620 },
  minimised: { width: 68,  height: 68  },
  closed:    { width: 0,   height: 0   },
}

export function postToParent(msg: WidgetToParentMessage): void {
  if (window.self === window.top) return // no-op when not in iframe
  window.parent.postMessage(msg, '*')
}
