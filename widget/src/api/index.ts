import type { ApiClient } from './ApiClient'
import { MockApiClient } from './MockApiClient'
import { HttpApiClient } from './HttpApiClient'

// Factory: use real HTTP client only when VITE_API_BASE_URL is configured
export function createApiClient(): ApiClient {
  if (import.meta.env.VITE_API_BASE_URL) {
    return new HttpApiClient()
  }
  return new MockApiClient()
}

export const apiClient: ApiClient = createApiClient()

export type { ApiClient }
export { setMockForceError } from './MockApiClient'
