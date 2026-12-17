export type ProviderStatus = 'connected' | 'unconfigured' | 'down';

export interface HealthStatus {
  status: ProviderStatus;
  message: string;
}
