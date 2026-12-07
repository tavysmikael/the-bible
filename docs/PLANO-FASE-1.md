# Plano da Fase 1 — design system e navegação

Estado: aprovado pelo usuário com “ok” em 07/12/2026. Implementação autorizada nesta branch. Versões e documentação conferidas em 07/12/2026; decisões finais e desvios justificados no ADR 0002.

## Entrega funcional

O app mantém a consulta tipada a /health e ganha três temas (Claro, Escuro e Pergaminho), opção de seguir o sistema, três fontes de leitura e controles de tamanho/entrelinha persistidos. Drawer na raiz, Tabs internas (Início, Bíblia, Cici e Estudo), cabeçalho com menu e perfil, configurações, créditos e placeholders honestos para recursos futuros. Toda a interface em pt-BR via i18n, acessível e utilizável sem rede nas funções desta fase.

## Bibliotecas e versões

Manter Expo 58.1.1, Expo Router 58.0.34, React Native 0.88.1 e React 19.3.0. Usar StyleSheet e tokens, conforme ADR 0001. As versões nativas abaixo seguem a matriz SDK 58, não o latest isolado de cada pacote.

| Pacote                          | Versão proposta | Uso e compatibilidade                                                         |
| ------------------------------- | --------------- | ----------------------------------------------------------------------------- |
| expo-font                       | 58.0.12         | Carregar fontes em runtime, suportado no Expo Go                              |
| expo-splash-screen              | 58.0.15         | Esperar fontes e hidratação antes da primeira tela                            |
| expo-sqlite                     | 58.0.18         | SQLiteStorage de expo-sqlite/kv-store; incluído no Go                         |
| expo-system-ui                  | 58.0.7          | Cor de fundo nativa coerente com o tema; incluído no Go                       |
| react-native-reanimated         | 4.7.1           | Drawer e bottom sheet; versão incluída no Go                                  |
| react-native-worklets           | 0.13.0          | Dependência compatível do Reanimated no Go                                    |
| react-native-gesture-handler    | 3.3.0           | Gestos de navegação e painel; incluído no Go                                  |
| @react-native-community/netinfo | 12.0.1          | Banner e estado de conectividade; incluído no Go                              |
| react-native-svg                | 15.16.0         | Base de ícones; incluído no Go                                                |
| lucide-react-native             | 1.88.0          | Ícones TypeScript sobre SVG, sem módulo nativo próprio                        |
| zustand                         | 5.1.0           | Preferências com persistência validada, sem módulo nativo                     |
| @expo-google-fonts/eb-garamond  | 0.4.3           | Assets de fonte carregados por expo-font                                      |
| @expo-google-fonts/lora         | 0.4.2           | Assets de fonte carregados por expo-font                                      |
| @expo-google-fonts/crimson-pro  | 0.4.2           | Assets de fonte carregados por expo-font                                      |
| @gorhom/bottom-sheet            | 5.2.14          | Painel acessível; pacote JS com Reanimated/Gesture Handler já incluídos no Go |

Usar pesos 400 e 600 das três famílias. Não usar plugin de embedding de fontes, que exige build próprio. A documentação geral do bottom sheet menciona versões antigas do Reanimated; o package.json da tag v5.2.14 declara suporte a Reanimated 4. A compatibilidade real será confirmada no bundle e no Expo Go antes do aceite. Se houver incompatibilidade, registrar evidência e substituir o painel por Modal do React Native, sem introduzir módulo nativo próprio.

Reutilizar TanStack Query, i18next/react-i18next, expo-localization, Zod e Jest/Testing Library existentes. Não instalar formulários, FlashList ou Drizzle nesta fase: ainda não há necessidade funcional ou medição que justifique isso. Todas as dependências são gratuitas.

## Arquivos e decisões

Os caminhos abaixo são relativos à raiz do monorepo.

- `apps/mobile/src/design-system/`: tokens, temas, tipografia e provider. Preservar os valores primitivos do Claro do briefing e criar tokens semânticos adequados a cada fundo. A cor muted #7a7166 tem contraste aproximado de 4,52:1 sobre bg #faf8f3, mas 4,14:1 sobre surface #f2eee4; textos secundários sobre cartão usarão um tom mais escuro. Registrar os pares e testes em `docs/DESIGN.md`.
- `apps/mobile/src/stores/preferences-store.ts` e `src/storage/preferences-storage.ts`: Zustand com SQLiteStorage('userdata.db'), validação Zod, limites de tamanho/entrelinha, versão do estado e tratamento de persistência corrompida. O armazenamento interno KV fica separado das futuras tabelas Drizzle. Hidratar antes de mostrar a interface para evitar troca visível de tema.
- `apps/mobile/src/providers/app-providers.tsx`: fontes, tema, Query e conectividade. NetInfo com estado desconhecido não significa offline; falha de API não significa ausência de internet. Respeitar redução de movimento e escala de fonte do sistema.
- `apps/mobile/src/components/ui/`: Text com variantes, Button, Card, ListRow, Avatar, Skeleton, EmptyState e BottomSheet. Alvos mínimos de 44 px, rótulos traduzidos, foco e fechamento acessíveis. Controles +/− para fonte e entrelinha evitam outra dependência nativa.
- `apps/mobile/src/components/navigation/`: cabeçalho e conteúdo do Drawer. Seções Navegação, Continuar lendo, Recentes e conversas Cici; estas últimas ficam explicitamente vazias até suas fases. Rodapé com tema, fonte, configurações, créditos e apoiar. Perfil oferece Entrar quando deslogado, com destino “Em breve”, sem simular autenticação.
- `apps/mobile/src/app/_layout.tsx`: Drawer raiz e ErrorBoundary global traduzido com nova tentativa; `src/app/(tabs)/_layout.tsx` e suas quatro telas: Tabs tipadas. Relocar a rota inicial existente, preservando a chamada /health. Adicionar telas de configurações, créditos, apoiar e destinos futuros necessários.
- `apps/mobile/src/i18n/`: todo texto visível e accessibilityLabel em pt-BR, com estrutura preparada para en/es. Créditos BLIVRE visíveis com autores e licença.
- Testes próximos às unidades/componentes alterados; `docs/adr/0002-design-system-e-preferencias.md`, `docs/DESIGN.md`, `docs/learning/fase-1.md`, `docs/PROGRESS.md` e README com instruções atualizadas.

A API, os contratos existentes e o banco do servidor permanecem funcionais. Não há exclusão de arquivo, branch ou volume planejada; a mudança da rota inicial é uma relocação com conteúdo preservado.

## Comandos após aprovação

1. Instalar os módulos da tabela no workspace mobile com `pnpm exec expo install ...`, executado dentro de `apps/mobile`, respeitando as versões SDK 58. Adicionar pacotes JS/fontes com `pnpm --filter @biblia/mobile add --save-exact ...`. Revisar peers e lockfile; não atualizar outras dependências sem motivo.
2. Implementar providers, persistência, tokens, componentes e navegação em incrementos executáveis. Iniciar `pnpm dev:api` e `pnpm dev:mobile`; manter PostgreSQL isolado disponível para os testes existentes.
3. Executar `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm build` e `pnpm --filter @biblia/mobile export:android`.
4. No diretório `apps/mobile`, executar `npx expo-doctor` e `npx expo install --check`. Conferir `pnpm peers check`.
5. Validar no Expo Go: reinício preserva preferências; seguir sistema reage à alteração do aparelho; fontes afetam toda a interface; tabs/drawer e todos os destinos abrem; falhas permitem nova tentativa; modo avião mostra banner e mantém ajustes disponíveis. Registrar validações que exigem aparelho como pendentes até confirmação real, sem alegar execução inexistente.
6. Criar commits convencionais, atualizar documentação e aprendizado (conceitos, locais no código, três perguntas de entrevista com respostas e dois exercícios), enviar a branch, abrir PR e aguardar CI e validação do usuário. Parar ao fim da fase.

## Verificações direcionadas

- Persistência e hidratação: estado válido, corrompido e versão antiga; limites de preferências e resposta à mudança de tema do sistema.
- Contraste mínimo 4,5:1 dos pares usados nos três temas, escala de fonte e alvos de toque; inspeção manual com leitor de tela quando dispositivo estiver disponível.
- Componentes e navegação: textos traduzidos, botões acessíveis, estados vazios/erro/offline, restauração de foco do painel e ausência de telas sem destino.
- Fonte indisponível/carregamento falho não deixa splash bloqueada indefinidamente; oferecer recuperação clara.
- A tela inicial continua validando a resposta da API e mostrando “API conectada” quando a rede e a API estão disponíveis.

## Fontes oficiais consultadas

- [Drawer e dependências atuais](https://docs.expo.dev/router/advanced/drawer/), [Tabs](https://docs.expo.dev/router/advanced/tabs/), [tratamento de erros](https://docs.expo.dev/router/error-handling/), [Expo Go atual](https://expo.dev/go).
- [Matriz nativa SDK 58](https://raw.githubusercontent.com/expo/expo/sdk-58/packages/expo/bundledNativeModules.json), [SQLite SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/), [SQLiteStorage na branch sdk-58](https://raw.githubusercontent.com/expo/expo/sdk-58/packages/expo-sqlite/src/Storage.ts).
- [Fontes no Expo Go](https://docs.expo.dev/develop/user-interface/fonts/), [Splash SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/splash-screen/), [NetInfo SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/netinfo/), [Reanimated SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/reanimated/), [SVG SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/svg/).
- [Persistência Zustand](https://zustand.docs.pmnd.rs/reference/middlewares/persist), [Lucide React Native](https://lucide.dev/guide/react-native/getting-started), [Bottom Sheet](https://gorhom.dev/react-native-bottom-sheet/), [peers da versão 5.2.14](https://raw.githubusercontent.com/gorhom/react-native-bottom-sheet/v5.2.14/package.json).
- Versões exatas, exports e peers dos pacotes JS/fontes conferidos nos metadados oficiais publicados pelos mantenedores no registry.npmjs.org. Drawer/Tabs usam exports do Expo Router; não adicionar imports diretos de pacotes externos @react-navigation nesta SDK.
