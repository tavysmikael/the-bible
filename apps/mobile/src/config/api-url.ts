import { z } from 'zod';

const publicEnvironmentSchema = z.object({
  apiUrl: z.preprocess(
    (value) => (value === '' ? undefined : value),
    z
      .url()
      .refine((value) => /^https?:\/\//.test(value))
      .optional(),
  ),
});
export function resolveApiUrl(
  override: string | undefined,
  hostUri: string | undefined,
  development: boolean,
): string {
  const result = publicEnvironmentSchema.safeParse({ apiUrl: override });
  if (!result.success) throw new Error('INVALID_API_URL');
  if (result.data.apiUrl) return result.data.apiUrl.replace(/\/+$/, '');
  if (!development || !hostUri) throw new Error('MISSING_API_URL');
  try {
    const metro = new URL(hostUri.includes('://') ? hostUri : 'http://' + hostUri);
    // A Metro tunnel serves Metro only; it cannot proxy a local backend.
    if (
      !['http:', 'https:'].includes(metro.protocol) ||
      /(?:exp\.direct|expo\.dev|ngrok\.\w+)$/.test(metro.hostname)
    )
      throw new Error('MISSING_API_URL');
    metro.protocol = 'http:';
    metro.port = '3000';
    metro.pathname = '/';
    metro.search = '';
    metro.hash = '';
    return metro.origin;
  } catch {
    throw new Error('MISSING_API_URL');
  }
}
