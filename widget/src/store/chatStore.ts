import { create } from 'zustand'
import { v4 as uuidv4 } from 'uuid'
import { apiClient } from '../api'
import type { Message, FeedbackValue } from '../types/messages'
import type { WidgetContext } from '../types/context'
import { trackError } from '../telemetry/appInsights'

interface ChatState {
  messages: Message[]
  isTyping: boolean    // FR-005
  error: string | null // FR-006
  conversationId: string
  context: WidgetContext | null
}

interface ChatActions {
  setContext: (ctx: WidgetContext) => void
  sendMessage: (text: string) => Promise<void>
  // FR-007–FR-010: submit feedback once per AI message; fire-and-forget
  submitFeedback: (messageId: string, feedback: FeedbackValue) => void
  dismissError: () => void
}

export const useChatStore = create<ChatState & ChatActions>((set, get) => ({
  messages: [],
  isTyping: false,
  error: null,
  conversationId: uuidv4(),
  context: null,

  setContext: (ctx) => set({ context: ctx }),

  sendMessage: async (text) => {
    const { context, conversationId } = get()
    if (!context) return

    const userMsg: Message = {
      id: uuidv4(),
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
      conversationId,
    }

    set((s) => ({ messages: [...s.messages, userMsg], isTyping: true, error: null }))

    try {
      const response = await apiClient.sendChat({
        message: text,
        conversationId,
        context,
      })

      const aiMsg: Message = {
        id: response.messageId,
        role: 'ai',
        content: response.content,
        timestamp: response.timestamp,
        conversationId: response.conversationId,
      }

      set((s) => ({ messages: [...s.messages, aiMsg], isTyping: false }))
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An unexpected error occurred'
      trackError(err instanceof Error ? err : new Error(message))
      // FR-006: surface error without blocking chat
      set({ isTyping: false, error: message })
    }
  },

  submitFeedback: (messageId, feedback) => {
    const { messages, conversationId, context } = get()
    if (!context) return

    const target = messages.find((m) => m.id === messageId)
    if (!target || target.role !== 'ai' || target.feedback) return

    // FR-008: optimistic update — lock immediately before async call
    set((s) => ({
      messages: s.messages.map((m) =>
        m.id === messageId ? { ...m, feedback, feedbackPending: true } : m
      ),
    }))

    // FR-010: fire-and-forget — non-blocking
    apiClient
      .sendFeedback({
        messageId,
        conversationId,
        userId: context.userId,
        sessionId: context.sessionId,
        tenantId: context.tenantId,
        feedback,
        userMessage: (() => {
          const idx = messages.findIndex((m) => m.id === messageId)
          return idx > 0 ? (messages[idx - 1]?.content ?? '') : ''
        })(),
        aiResponse: target.content,
      })
      .catch((err) => {
        trackError(err instanceof Error ? err : new Error(String(err)))
      })
      .finally(() => {
        set((s) => ({
          messages: s.messages.map((m) =>
            m.id === messageId ? { ...m, feedbackPending: false } : m
          ),
        }))
      })
  },

  dismissError: () => set({ error: null }),
}))
