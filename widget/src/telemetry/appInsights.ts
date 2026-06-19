import { ApplicationInsights } from '@microsoft/applicationinsights-web'

// NFR-020: client-side error logging; no-op when connection string is absent
const connectionString = import.meta.env.VITE_APPINSIGHTS_CONNECTION_STRING as string | undefined

let appInsights: ApplicationInsights | null = null

if (connectionString) {
  appInsights = new ApplicationInsights({
    config: {
      connectionString,
      enableAutoRouteTracking: true,
      disableFetchTracking: false,
    },
  })
  appInsights.loadAppInsights()
}

export function trackError(error: Error, properties?: Record<string, string>): void {
  appInsights?.trackException({ exception: error, properties })
}

export function trackEvent(name: string, properties?: Record<string, string>): void {
  appInsights?.trackEvent({ name, properties })
}
