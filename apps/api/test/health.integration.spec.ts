import { spawn, type ChildProcess } from 'node:child_process';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { apiErrorSchema, healthSchema, readySchema } from '@biblia/contracts';
import { z } from 'zod';

interface RunningApi {
  origin: string;
  process: ChildProcess;
}

async function startApi(databaseUrl?: string): Promise<RunningApi> {
  const reservation = createServer();
  reservation.listen(0, '127.0.0.1');
  await once(reservation, 'listening');
  const address = reservation.address();
  if (!address || typeof address === 'string') throw new Error('Porta de teste indisponível');
  const port = address.port;
  await new Promise<void>((resolve, reject) =>
    reservation.close((error) => (error ? reject(error) : resolve())),
  );
  const child = spawn(process.execPath, ['dist/main.js'], {
    env: {
      ...process.env,
      ...(databaseUrl ? { DATABASE_URL: databaseUrl } : {}),
      HOST: '127.0.0.1',
      PORT: String(port),
      LOG_LEVEL: 'silent',
    },
    stdio: 'ignore',
  });
  const origin = 'http://127.0.0.1:' + port;
  for (let attempt = 0; attempt < 100; attempt++) {
    if (child.exitCode !== null) throw new Error('A API encerrou antes de ficar disponível.');
    try {
      const response = await fetch(origin + '/health', { signal: AbortSignal.timeout(500) });
      if (response.ok) return { origin, process: child };
    } catch {
      /* Wait only for the process to bind its socket, not for the database. */
    }
    await delay(100);
  }
  child.kill('SIGTERM');
  throw new Error('A API não iniciou em dez segundos.');
}

async function stopApi(api: RunningApi | undefined): Promise<void> {
  if (!api || api.process.exitCode !== null) return;
  const exited = once(api.process, 'exit');
  api.process.kill('SIGTERM');
  await exited;
}

describe('HTTP integrado com PostgreSQL real e API compilada', () => {
  let api: RunningApi;
  let unavailable: RunningApi | undefined;
  beforeAll(async () => {
    api = await startApi();
  }, 15000);
  afterAll(async () => {
    await stopApi(unavailable);
    await stopApi(api);
  });

  it('publica saúde e consulta PostgreSQL real para prontidão', async () => {
    const response = await fetch(api.origin + '/health');
    expect(healthSchema.parse(await response.json()).status).toBe('ok');
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    const ready = await fetch(api.origin + '/ready');
    expect(ready.status).toBe(200);
    expect(readySchema.parse(await ready.json()).database).toBe('up');
  });

  it('mantém liveness e retorna 503 quando PostgreSQL está inacessível', async () => {
    unavailable = await startApi('postgresql://test:test@127.0.0.1:1/unavailable');
    const response = await fetch(unavailable.origin + '/ready');
    expect(response.status).toBe(503);
    const error = apiErrorSchema.parse(await response.json());
    expect(error.code).toBe('DATABASE_UNAVAILABLE');
    expect(error.message).not.toContain('postgresql');
    expect(response.headers.get('x-request-id')).toBe(error.requestId);
    expect((await fetch(unavailable.origin + '/health')).status).toBe(200);
  }, 15000);

  it('valida query por Zod e padroniza 400 e 404', async () => {
    const invalid = await fetch(api.origin + '/health?unexpected=true');
    expect(invalid.status).toBe(400);
    expect(apiErrorSchema.parse(await invalid.json()).code).toBe('BAD_REQUEST');
    const missing = await fetch(api.origin + '/inexistente');
    expect(missing.status).toBe(404);
    expect(apiErrorSchema.parse(await missing.json()).code).toBe('NOT_FOUND');
  });

  it('serve documentação OpenAPI', async () => {
    const response = await fetch(api.origin + '/docs-json');
    expect(response.status).toBe(200);
    const document = z
      .object({ paths: z.record(z.string(), z.unknown()) })
      .parse(await response.json());
    expect(document.paths).toHaveProperty('/health');
    expect(document.paths).toHaveProperty('/ready');
  });

  it('limita rajadas com erro estável e Retry-After', async () => {
    const responses = await Promise.all(
      Array.from({ length: 125 }, () => fetch(api.origin + '/health')),
    );
    const limited = responses.find((response) => response.status === 429);
    expect(limited).toBeDefined();
    if (!limited) throw new Error('Throttler não limitou a rajada.');
    expect(apiErrorSchema.parse(await limited.json()).code).toBe('RATE_LIMITED');
    expect(limited.headers.get('retry-after')).not.toBeNull();
  });
});
