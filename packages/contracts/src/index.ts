import { z } from 'zod';

export const healthSchema = z.strictObject({
  status: z.literal('ok'),
  service: z.literal('biblia-api'),
});
export const readySchema = z.strictObject({
  status: z.literal('ready'),
  database: z.literal('up'),
});
export const apiErrorSchema = z.strictObject({
  statusCode: z.number().int().min(400).max(599),
  code: z.enum([
    'BAD_REQUEST',
    'NOT_FOUND',
    'RATE_LIMITED',
    'DATABASE_UNAVAILABLE',
    'INTERNAL_ERROR',
  ]),
  message: z.string(),
  requestId: z.string(),
});
export type HealthResponse = z.infer<typeof healthSchema>;
export type ReadyResponse = z.infer<typeof readySchema>;
export type ApiError = z.infer<typeof apiErrorSchema>;

export const apiRoutes = { health: '/health', ready: '/ready' } as const;
