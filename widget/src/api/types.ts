import type { WidgetContext } from '../types/context'
import type { FeedbackValue } from '../types/messages'

// §6.1 POST /chat
export interface SendChatRequest {
  message: string
  conversationId: string
  context: WidgetContext
}

export interface SendChatResponse {
  messageId: string
  content: string
  conversationId: string
  timestamp: string
}

// §6.2 POST /feedback
export interface SendFeedbackRequest {
  messageId: string
  conversationId: string
  userId: string
  sessionId: string
  tenantId: string
  feedback: FeedbackValue
  userMessage: string
  aiResponse: string
}

export interface HealthResponse {
  status: 'healthy' | 'degraded' | 'unhealthy'
}
