import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { getLocales } from 'expo-localization';

export const ptBR = {
  translation: {
    appName: 'Bíblia de Bolso',
    eyebrow: 'UM TEMPO COM A PALAVRA',
    title: 'Um novo começo.',
    description: 'Um lugar tranquilo para ler, refletir e guardar o que importa.',
    foundation: 'Estamos preparando sua Bíblia',
    foundationDescription:
      'A leitura offline, o histórico e seus estudos chegarão nas próximas etapas.',
    connected: 'API conectada',
    connecting: 'Conectando à API…',
    unavailable: 'Não foi possível conectar à API.',
    connectionHelp:
      'Confira se o celular e o computador estão na mesma rede e se a API está iniciada.',
    configurationError: 'Confira a configuração da API',
    configurationHelp:
      'Defina EXPO_PUBLIC_API_URL ou inicie o Expo na rede local para detectar o endereço automaticamente.',
    retry: 'Tentar novamente',
    retryLabel: 'Tentar conectar à API novamente',
    foundationLabel: 'Fundação do aplicativo em desenvolvimento',
    credits: 'Bíblia Livre (BLIVRE) · CC BY 3.0 BR',
    authors: 'Diego Santos, Mario Sérgio e Marco Teles',
  },
};

void i18n.use(initReactI18next).init({
  resources: { 'pt-BR': ptBR },
  lng: getLocales()[0]?.languageTag ?? 'pt-BR',
  supportedLngs: ['pt-BR'],
  fallbackLng: 'pt-BR',
  initAsync: false,
  interpolation: { escapeValue: false },
});
export default i18n;
