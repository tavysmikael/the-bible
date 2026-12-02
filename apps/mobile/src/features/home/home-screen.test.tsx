import '../../i18n';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { HomeScreen } from './home-screen';

function renderHome(getHealth: () => Promise<{ status: 'ok'; service: 'biblia-api' }>) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <HomeScreen client={{ getHealth }} />
    </QueryClientProvider>,
  );
}

describe('tela inicial', () => {
  it('mostra conexão real após a resposta e mantém atribuição visível', async () => {
    await renderHome(() => Promise.resolve({ status: 'ok', service: 'biblia-api' }));
    expect(await screen.findByText('API conectada')).toBeTruthy();
    expect(screen.getByText('Diego Santos, Mario Sérgio e Marco Teles')).toBeTruthy();
  });
  it('permite recuperar uma falha de rede', async () => {
    let attempts = 0;
    await renderHome(() => {
      attempts++;
      return attempts === 1
        ? Promise.reject(new Error('offline'))
        : Promise.resolve({ status: 'ok', service: 'biblia-api' });
    });
    const retry = await screen.findByLabelText('Tentar conectar à API novamente');
    await fireEvent.press(retry);
    await waitFor(() => expect(screen.getByText('API conectada')).toBeTruthy());
    expect(attempts).toBe(2);
  });
});
