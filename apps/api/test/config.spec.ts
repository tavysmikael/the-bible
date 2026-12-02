import { validateEnvironment } from '../src/config.js';

describe('ambiente do servidor', () => {
  it('falha cedo sem expor credenciais', () => {
    expect(() => validateEnvironment({ DATABASE_URL: 'senha-super-secreta', PORT: 0 })).toThrow(
      'DATABASE_URL, PORT',
    );
    expect(() => validateEnvironment({ DATABASE_URL: 'senha-super-secreta' })).not.toThrow(
      'senha-super-secreta',
    );
  });
  it('rejeita protocolo inesperado e aceita PostgreSQL', () => {
    expect(() => validateEnvironment({ DATABASE_URL: 'https://example.com' })).toThrow();
    expect(validateEnvironment({ DATABASE_URL: 'postgresql://localhost/biblia' }).PORT).toBe(3000);
  });
});
