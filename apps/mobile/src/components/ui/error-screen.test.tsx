import '../../i18n';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { ErrorBoundary } from '../../app/_layout';
it('mostra erro global traduzido sem expor detalhes internos e permite retentar', async () => {
  const retry = jest.fn(() => Promise.resolve());
  await render(<ErrorBoundary error={new Error('SENSITIVE_INTERNAL_DETAIL')} retry={retry} />);
  expect(screen.getByText('Vamos tentar de novo?')).toBeTruthy();
  expect(screen.queryByText('SENSITIVE_INTERNAL_DETAIL')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }));
  expect(retry).toHaveBeenCalledTimes(1);
});
