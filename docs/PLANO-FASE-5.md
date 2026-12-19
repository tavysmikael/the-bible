# Plano da Fase 5 — versículo do dia, lembretes e imagem

Autorizado pela instrução geral do usuário, reiterada em 19/12/2026. Sem nova aprovação. Implementar em feat/fase-5-versiculo-do-dia após integrar a Fase 4.

## Arquivos e comportamento

1. Catálogo versionado em `apps/mobile/assets/verse-of-day.json` com 366 referências únicas e temas equilibrados; sem duplicar textos. Curadoria deve conferir contexto e adequação das referências, além dos testes. Função pura por mês/dia LOCAL, incluindo 29/02, com exceções em 01/01 e 25/12. Testes consultam cada referência no banco gerado e verificam cobertura/duplicatas/temas.
2. `src/features/verse-of-day/`: consulta por BibleRepository, card no Início com skeleton/erro, ler capítulo, contexto ±2 versículos, favorito, reflexão local e contexto para a rota Cici (que permanece dependente das Fases 6/7).
3. Painel de imagem com modelos Claro/Escuro/Pergaminho, formatos 1:1 e 9:16, captura em alta resolução e atribuição BLIVRE. Usar react-native-view-shot para capturar uma View já medida, com fontes carregadas; exportar com expo-sharing.
4. `src/features/reminders/`: preferência validada local, tela explicativa antes da permissão do SO, canal Android, seletor de hora, planejamento puro de 14 notificações locais com textos daquele dia. Fila serial/idempotente, reagendamento no foreground, mudança de configuração/fuso e cancelamento ao desativar, apenas dos identificadores do recurso. Nenhum token push remoto.
5. Resposta da notificação navega para o Início e destaca o card, incluindo resposta inicial após abrir o app fechado; evitar processar duas vezes a mesma resposta. Tratar horário de verão, permissões negadas e falhas do SO sem afirmar agendamento bem-sucedido.
6. ADR das escolhas, aprendizado, README e PROGRESS. Roteiro físico de permissão, toque com app fechado e formatos da imagem; não confundir mocks de módulos nativos com teste real no Go.

## Versões e compatibilidade conferidas em 19/12/2026

| Biblioteca                             | Versão SDK 58  | Situação                                                                                                 |
| -------------------------------------- | -------------- | -------------------------------------------------------------------------------------------------------- |
| expo-notifications                     | 58.1.12        | Notificações locais disponíveis no Expo Go; push remoto Android exige development build e não será usado |
| react-native-view-shot                 | 6.1.1          | Incluído no Expo Go                                                                                      |
| @react-native-community/datetimepicker | 9.2.1          | Incluído no Expo Go                                                                                      |
| expo-sharing                           | 58.0.24        | Já instalado; compartilhar arquivos de saída                                                             |
| Expo / SQLite / Router                 | Base da Fase 4 | Revalidar a matriz antes da instalação                                                                   |

Instalar com `pnpm --filter @biblia/mobile exec expo install expo-notifications react-native-view-shot @react-native-community/datetimepicker --pnpm`. Conferir a API das versões instaladas antes de codificar, incluindo triggers e resposta inicial da notificação.

## Testes e entrega

Cobertura das 366 datas e referências, exceções, ano bissexto, data local; cálculo de 14 horários sem deslocamento por UTC; mudanças de fuso/hora; permissão negada, falha parcial, cancelamento e resposta duplicada; componentes/ações, espera de layout e falha de captura. Tipos, lint, formatação, suíte completa com Postgres, builds, Expo Doctor, install --check e CI do PR. Manter as branches anteriores e o checkout legado intactos.

## Fontes oficiais

- [Notifications SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/notifications/)
- [View Shot SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/captureRef/)
- [Date/time picker SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/date-time-picker/)
- [Sharing SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/sharing/)
