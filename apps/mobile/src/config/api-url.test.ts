import { resolveApiUrl } from './api-url';

describe('endereço da API', () => {
  it('usa o IP do Metro e a porta da API', () => {
    expect(resolveApiUrl(undefined, '192.168.1.20:8081', true)).toBe('http://192.168.1.20:3000');
    expect(resolveApiUrl('', '[::1]:8081', true)).toBe('http://[::1]:3000');
  });
  it('prioriza override válido e não aceita protocolos inesperados', () => {
    expect(resolveApiUrl('https://api.example.com/', '192.168.1.2:8081', true)).toBe(
      'https://api.example.com',
    );
    expect(() => resolveApiUrl('file:///tmp/api', undefined, true)).toThrow('INVALID_API_URL');
  });
  it('não adivinha endereço em produção nem usa túnel como API', () => {
    expect(() => resolveApiUrl(undefined, undefined, true)).toThrow('MISSING_API_URL');
    expect(() => resolveApiUrl(undefined, '192.168.1.2:8081', false)).toThrow('MISSING_API_URL');
    expect(() => resolveApiUrl(undefined, 'abc.exp.direct', true)).toThrow('MISSING_API_URL');
  });
});
