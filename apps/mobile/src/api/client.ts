import { apiRoutes, healthSchema, type HealthResponse } from '@biblia/contracts';

export type HttpTransport = (
  url: string,
  init: RequestInit,
) => Promise<{ ok: boolean; json: () => Promise<unknown> }>;

export interface BibleApiClient {
  getHealth: () => Promise<HealthResponse>;
}

export function createApiClient(baseUrl: string, fetcher: HttpTransport = fetch): BibleApiClient {
  return {
    async getHealth(): Promise<HealthResponse> {
      const response = await fetcher(baseUrl + apiRoutes.health, {
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw new Error('API_UNAVAILABLE');
      const payload: unknown = await response.json();
      return healthSchema.parse(payload);
    },
  };
}
