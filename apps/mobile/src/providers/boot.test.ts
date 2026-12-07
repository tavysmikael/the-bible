import { withDeadline } from './boot';
it('permite retentar se uma inicialização nativa não responder', async () => {
  jest.useFakeTimers();
  try {
    const pending = withDeadline(new Promise<never>(() => undefined), 100);
    const rejection = expect(pending).rejects.toThrow('BOOT_TIMEOUT');
    await jest.advanceTimersByTimeAsync(100);
    await rejection;
    await expect(withDeadline(Promise.resolve('ready'))).resolves.toBe('ready');
    expect(jest.getTimerCount()).toBe(0);
  } finally {
    jest.useRealTimers();
  }
});
