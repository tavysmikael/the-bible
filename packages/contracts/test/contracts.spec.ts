import { apiErrorSchema, healthSchema, readySchema } from '../src/index';

describe('contratos HTTP', () => {
  it('rejeita respostas de saúde incompatíveis', () => {
    expect(healthSchema.safeParse({ status: 'ok', service: 'outro' }).success).toBe(false);
    expect(
      healthSchema.safeParse({ status: 'ok', service: 'biblia-api', secret: 'extra' }).success,
    ).toBe(false);
  });
  it('valida prontidão e formato de erro compartilhado', () => {
    expect(readySchema.parse({ status: 'ready', database: 'up' }).database).toBe('up');
    expect(
      apiErrorSchema.safeParse({
        statusCode: 503,
        code: 'DATABASE_UNAVAILABLE',
        message: 'Indisponível',
        requestId: '123',
      }).success,
    ).toBe(true);
  });
});
