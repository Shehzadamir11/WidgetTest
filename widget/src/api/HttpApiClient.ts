import axios from 'axios'
import type { ApiClient } from './ApiClient'
import type { SendChatRequest, SendChatResponse, SendFeedbackRequest, HealthResponse } from './types'

// Real HTTP implementation — active only when VITE_API_BASE_URL is set (§6 contracts)
export class HttpApiClient implements ApiClient {
  private readonly http = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    timeout: 15_000,
    headers: { 'Content-Type': 'application/json' },
  })

  async sendChat(req: SendChatRequest): Promise<SendChatResponse> {
    const { data } = await this.http.post<SendChatResponse>('/chat', req)
    return data
  }

  async sendFeedback(req: SendFeedbackRequest): Promise<void> {
    await this.http.post('/feedback', req)
  }

  async health(): Promise<HealthResponse> {
    const { data } = await this.http.get<HealthResponse>('/health')
    return data
  }
}
