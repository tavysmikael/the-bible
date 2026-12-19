# Plano da Fase 3 — histórico e retomada

Autorizado pelo usuário em 18/12/2026, sem nova pausa de aprovação. Uma branch/PR próprios após integrar a Fase 2.

## Arquivos e comportamento

- `apps/mobile/src/db/userdata/schema.ts` e `drizzle/`: migração aditiva para histórico por livro/capítulo, fita por livro e configuração local, sempre com UUID v7, updatedAt e deletedAt nos registros do usuário. Histórico guarda número de versículo, visitas, tempos, conclusão e pin; nunca pixels.
- `src/features/history/`: repository Drizzle, fila de gravação, agrupamento por data local, controle de sessão com debounce de 800 ms e conclusão após último versículo visível por 2 s (configurável). Testes de SQL real, agrupamento, debounce, conclusão e retomada.
- `src/features/bible/`: callback viewability estável, gravação ao desfocar e AppState, destaque da retomada e fita por toque longo. Pausar histórico impede atualizações enquanto ligado.
- Sidebar e Início: continuar lendo, recentes agrupados, busca, pin, apagar com desfazer e barra do capítulo. Telas Histórico e Progresso, limpar com confirmação, fita no seletor de capítulos, controles acessíveis.
- ADR da heurística, aprendizado com três perguntas e dois exercícios, README e progresso.

## Bibliotecas e versões conferidas em 18/12/2026

Reutilizar Expo 58.1.4, RN 0.88.2, SQLite 58.0.19, Drizzle 0.45.4 / Kit 0.31.11, Zustand 5.1.0 e Gesture Handler 3.3.0 / Reanimated 4.7.1 já incluídos no Go. Acrescentar `uuid` 14.0.3 (TypeScript/JavaScript puro, suporte oficial React Native/Expo) e `expo-crypto` 58.0.9 (matriz SDK 58, incluído no Go) como fonte de aleatoriedade; UUIDs são gerados no cliente. Não adicionar polyfill nativo externo.

## Comandos e validação

`pnpm --filter @biblia/mobile exec expo install expo-crypto --pnpm`; `pnpm --filter @biblia/mobile add uuid@14.0.3`; `pnpm --filter @biblia/mobile db:generate`; `pnpm --filter @biblia/mobile db:bundle`.

Ao terminar: `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test`, build API, export Android, Expo Doctor, install --check; PR e CI. Roteiro físico de fechar/reabrir, fonte diferente, modo avião e TalkBack separado dos testes automatizados.

## Documentação oficial

- [Expo Crypto SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/crypto/): inclusão no Go e versão 58.0.9.
- [uuid 14.0.3](https://github.com/uuidjs/uuid/tree/v14.0.3): v7, RNG e suporte React Native/Expo.
- [FlatList RN 0.88](https://reactnative.dev/docs/0.88/flatlist): viewability e scrollToIndex.
- [AppState RN 0.88](https://reactnative.dev/docs/0.88/appstate): active/inactive/background.
- [Reanimated Swipeable RNGH 3](https://docs.swmansion.com/react-native-gesture-handler/docs/components/reanimated_swipeable/): gesto com ação equivalente acessível.
