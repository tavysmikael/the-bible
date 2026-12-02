import { createApiClient, type HttpTransport } from './client';

describe('cliente de API', () => {
  it('valida o contrato recebido em vez de confiar num cast', async () => {
    const fetcher = jest.fn<ReturnType<HttpTransport>, Parameters<HttpTransport>>();
    fetcher.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ status: 'ok', service: 'biblia-api' }),
    });
    await expect(createApiClient('http://localhost:3000', fetcher).getHealth()).resolves.toEqual({
      status: 'ok',
      service: 'biblia-api',
    });
    fetcher.mockResolvedValue({ ok: true, json: () => Promise.resolve({ status: 'broken' }) });
    await expect(createApiClient('http://localhost:3000', fetcher).getHealth()).rejects.toThrow();
  });
  it('trata falha HTTP sem exibir detalhes do servidor', async () => {
    const fetcher = jest.fn<ReturnType<HttpTransport>, Parameters<HttpTransport>>();
    fetcher.mockResolvedValue({ ok: false, json: () => Promise.resolve(null) });
    await expect(createApiClient('http://localhost:3000', fetcher).getHealth()).rejects.toThrow(
      'API_UNAVAILABLE',
    );
  });
});
