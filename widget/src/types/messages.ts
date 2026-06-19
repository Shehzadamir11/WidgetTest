export type FeedbackValue = 'thumbsUp' | 'thumbsDown'

export interface Message {
  id: string           // UUID — messageId from API for AI messages; local uuid for user messages
  role: 'user' | 'ai'
  content: string
  timestamp: string    // ISO 8601
  conversationId: string
  // FR-007: per-AI-message feedback state
  feedback?: FeedbackValue
  feedbackPending?: boolean
}
