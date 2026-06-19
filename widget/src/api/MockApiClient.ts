import { v4 as uuidv4 } from 'uuid'
import type { ApiClient } from './ApiClient'
import type { SendChatRequest, SendChatResponse, SendFeedbackRequest, HealthResponse } from './types'

const CANNED_RESPONSES = [
  "That's a great question! Based on what you've shared, I'd recommend reviewing the documentation for more details.",
  "I understand your concern. Let me help you work through this step by step.",
  "Thanks for reaching out. Here's what I know about that topic — the key thing to keep in mind is context.",
  "Interesting! This is a common scenario. The best approach usually depends on your specific requirements.",
  "I'm happy to assist with that. Could you tell me a bit more about your use case so I can give a more tailored answer?",
]

// Set VITE_MOCK_FORCE_ERROR=true in .env to test the ErrorBanner path
let forceError = import.meta.env.VITE_MOCK_FORCE_ERROR === 'true'

export function setMockForceError(value: boolean) {
  forceError = value
}

export class MockApiClient implements ApiClient {
  private delay(): Promise<void> {
    const ms = 800 + Math.random() * 1000 // 0.8–1.8 s simulated latency
    return new Promise((resolve) => setTimeout(resolve, ms))
  }

  async sendChat(req: SendChatRequest): Promise<SendChatResponse> {
    await this.delay()
    if (forceError) {
      throw new Error('Mock error: backend unavailable (forced for testing)')
    }
    const content = CANNED_RESPONSES[Math.floor(Math.random() * CANNED_RESPONSES.length)]
    return {
      messageId: uuidv4(),
      content: content ?? CANNED_RESPONSES[0]!,
      conversationId: req.conversationId,
      timestamp: new Date().toISOString(),
    }
  }

  async sendFeedback(_req: SendFeedbackRequest): Promise<void> {
    await this.delay()
    if (forceError) {
      throw new Error('Mock error: feedback submission failed (forced for testing)')
    }
  }

  async health(): Promise<HealthResponse> {
    return { status: forceError ? 'unhealthy' : 'healthy' }
  }
}
