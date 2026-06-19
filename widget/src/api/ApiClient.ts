import type { SendChatRequest, SendChatResponse, SendFeedbackRequest, HealthResponse } from './types'

export interface ApiClient {
  sendChat(req: SendChatRequest): Promise<SendChatResponse>
  sendFeedback(req: SendFeedbackRequest): Promise<void>
  health(): Promise<HealthResponse>
}
