# Plano da Fase 2 — Bíblia local e leitor

Estado: aguardando aprovação. Branch feat/fase-2-biblia-local, criada da main após integrar a Fase 1. Somente documentação foi alterada nesta preparação; instalações e implementação dependem de novo “ok”. Consulta de versões e fontes em 07/12/2026.

## Resultado esperado

A aba Bíblia passa a abrir livros e capítulos BLIVRE sem internet, com rolagem contínua, seletor de livro/capítulo, busca por referência ou texto, destaque do resultado, ajustes de margens e modo imersivo. Temas, fontes, escala do sistema e atribuição continuam funcionando. userdata.db ganha conexão Drizzle e migrações preservando as preferências atuais. Histórico completo permanece na Fase 3.

## Bibliotecas e ferramentas verificadas

| Item                         | Versão                                                | Decisão                                                                                            |
| ---------------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Expo / Router / React Native | 58.1.1 / 58.0.34 / 0.88.1                             | Manter a base aceita; APIs conferidas nas fontes da SDK 58                                         |
| expo-sqlite                  | 58.0.18, já instalado                                 | Único driver SQLite do app, incluído no Expo Go; FTS habilitado por padrão na configuração oficial |
| drizzle-orm                  | 0.45.4                                                | Versão estável, adaptador JavaScript expo-sqlite sem módulo nativo próprio                         |
| drizzle-kit                  | 0.31.11                                               | Ferramenta de desenvolvimento para SQL/snapshots; não entra no bundle mobile                       |
| Node / node:sqlite           | 24.20.0 / SQLite 3.53.4                               | Gerar e testar o banco no computador com DatabaseSync; sonda local confirmou ENABLE_FTS5=1         |
| Lista e demais recursos      | FlatList da RN 0.88.1; Zod 4.6.7 e módulos existentes | Reutilizar componentes, fontes, bottom sheet, Reanimated e gestos da Fase 1                        |

Os metadados publicados confirmaram as versões estáveis de Drizzle. A página principal de integração já contém exemplos RC; a implementação seguirá o código/documentação das tags estáveis. Tudo é gratuito. Uma eventual atualização de compatibilidade do Expo será limitada aos patches necessários e validada novamente.

## Implementação e arquivos

Caminhos relativos à raiz do monorepo.

1. **Fonte e geração:** `packages/bible-data/src/` recebe schemas do conteúdo, normalização compartilhada e definição de registros; `scripts/build-bible.ts` gera `apps/mobile/assets/bible.db`, manifesto com hash/versão/contagens e uma exportação normalizada para o futuro seed do servidor. Os 66 JSONs originais permanecem a fonte única, com texto e slugs preservados. IDs e ordem são determinísticos por livro/capítulo/versículo. `pnpm bible:build` executa o gerador; o postinstall e o CI o executam para que clone limpo funcione. Banco/exportações são derivados ignorados pelo Git, SQL e scripts são versionados. Falhas de integridade interrompem o build antes de publicar um resultado válido.
2. **Schema bíblico:** tabelas books, verses e meta, unicidade por livro/capítulo/número, índice de capítulo e tabela FTS5 com `unicode61 remove_diacritics 2`. Testes com SQLite real comparam livros, capítulos, versículos, texto e slugs com os JSONs, além de integridade e busca “graca”/“graça”. Metadados usam hash da fonte e versão do schema; não dependem da hora do build.
3. **Asset e proteção:** `apps/mobile/metro.config.ts` estende expo/metro-config e adiciona db a assetExts; Metro 0.88.1 instalado suporta config TS com Node 24. `src/db/bible-provider.tsx` usa SQLiteProvider/assetSource/onInit. A cópia local mantém o nome bible.db em diretório identificado pela versão/hash, evitando reutilizar silenciosamente um asset antigo. Ativar e verificar `PRAGMA query_only=ON` na conexão e expor só operações de leitura. Essa proteção impede DML/DDL pela conexão; não equivale a arquivo imutável no sistema operacional. Não há opção readOnly na API desta SDK.
4. **Repositório:** `src/repositories/bible-repository.ts` define getBooks, getChapter, getVerse, getChapterCount e search com resultados tipados e validação de entradas. SQL e parâmetros ficam no adaptador, nunca nas telas. Queries parametrizadas, páginas limitadas e tratamento de erro traduzido. O repositório permite substituir o driver por um adaptador de SQLite Node nos testes, executando as consultas reais sem depender de mocks de respostas.
5. **Banco do usuário:** `src/db/userdata/` recebe schema Drizzle, conexão e bootstrap, com migração inicial de metadados internos do banco e journal. Preservar a tabela KV já existente e suas preferências. A primeira tabela de domínio de histórico entra na Fase 3 com UUID v7 gerado no cliente, updatedAt e deletedAt; a Fase 2 não cria histórico fictício. Migrações são aditivas e falha oferece recuperação sem apagar dados.
6. **Migrações em TypeScript:** `apps/mobile/drizzle.config.ts` gera SQL/JSON no modo SQLite sem bundle JS automático. `tools/bundle-mobile-migrations.ts` transforma SQL + journal em módulo TS com strings, no formato aceito pelo migrator estável do Drizzle. Essa adaptação evita migrations.js, Babel plugin adicional e fontes JS/JSX, preservando o executor oficial. SQL/journal são versionados e o módulo derivado é regenerado na instalação/CI. Configs e ferramentas entram no typecheck estrito.
7. **Leitor:** `src/features/bible/` recebe catálogo, leitor virtualizado por versículo/cabeçalho, seletor de livro/capítulo e estados de carregamento/erro. Substituir o conteúdo placeholder de `src/app/(tabs)/bible.tsx`, adicionando rotas tipadas de leitura e busca. Carregar capítulos vizinhos sob demanda, com janela de memória limitada e chaves estáveis. Preservar a âncora ao inserir capítulo anterior; validar salto para versículo e tamanho variável sem presumir altura fixa de linhas.
8. **Busca:** resolver nomes, códigos e abreviações a partir do catálogo, aproveitando parseReference/slugify. “João 3:16” e “jo 3” validam existência antes de navegar. Texto usa FTS5 com termos escapados, limites/paginação e resultado mais recente da digitação; entradas com aspas/operadores não podem quebrar SQL. Destaques são fragmentos Text, sem interpretar HTML. Resultado abre o versículo com destaque breve, respeitando redução de movimento.
9. **Ajustes e imersão:** ampliar preferências com margem de leitura limitada e migrar o envelope anterior sem perder tema/fonte. Reutilizar o painel de leitura. Ao rolar para baixo, ocultar cabeçalho/abas e barras pertinentes; rolar para cima, tocar no leitor ou voltar restaura a navegação. Leitor de tela mantém controles alcançáveis e desativa ocultação automática quando necessário. Modos de alto tamanho de fonte têm rolagem e alvos ≥44 pontos.
10. **Entrega:** atualizar README, PROGRESS, DESIGN quando necessário, `docs/adr/0003-bancos-locais-e-busca.md`, `docs/PERFORMANCE.md` e `docs/learning/fase-2.md`. O aprendizado contém conceitos/localização no código, três perguntas com respostas e dois exercícios. Abrir PR próprio e parar para validação.

## Comandos após aprovação

- `pnpm --filter @biblia/mobile add --save-exact drizzle-orm@0.45.4`
- `pnpm --filter @biblia/mobile add -D --save-exact drizzle-kit@0.31.11`
- `pnpm --filter @biblia/mobile db:generate` e `pnpm --filter @biblia/mobile db:bundle` (novos scripts a criar; revisar cada SQL antes de aplicar).
- `pnpm bible:build`, `pnpm install --frozen-lockfile`, `pnpm dev:api` e `pnpm dev:mobile`.
- `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm build`, `pnpm --filter @biblia/mobile export:android` e `pnpm peers check`.
- Em apps/mobile: `npx expo-doctor` e `npx expo install --check`.
- Testar abertura/busca em modo avião, troca de tema/fonte/margem, fluxo entre capítulos, salto por busca e recuperação de falhas. Registrar os resultados no PR e no progresso; dados de aparelho só serão afirmados quando medidos nele.

## Critérios de qualidade e desempenho

- Contagens e conteúdo iguais à fonte; slugs intactos; nenhuma busca/leitura depende da API ou de conta.
- Testes executam SQL/FTS real, tentativas de escrita recusadas e migrações aplicadas duas vezes sem perda da tabela KV. Incluir banco já existente da Fase 1 e falhas de inicialização/migração.
- Testes de componente cobrem seletor, referência inválida, resultados/destaques, estados vazios/erro e navegação ao alvo. Rolagem contínua, prepend, fontes grandes e modo imersivo exigem conferência no Expo Go.
- Instrumentar tempo da consulta e tempo até a primeira renderização do capítulo separadamente, com amostras, p50/p95, aparelho e modo de execução registrados. Meta: abertura do capítulo <100 ms; a medição no Node não comprova essa meta no celular. Se o dispositivo não estiver acessível, a validação real fica pendente de coleta pelo usuário, com instruções reproduzíveis. FlatList é a escolha inicial; só propor FlashList com evidência de gargalo e compatibilidade verificada.
- Não há exclusões de arquivos, branches, bancos ou volumes planejadas. Atualizações preservam as preferências atuais; versões antigas da cópia bíblica não serão removidas automaticamente nesta fase. A API e o banco do servidor não recebem mudanças de domínio.

## Fontes oficiais verificadas

- [SQLite SDK 58: assets, opções e FTS](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/) e [implementação do provider SDK 58](https://github.com/expo/expo/blob/sdk-58/packages/expo-sqlite/src/hooks.tsx).
- [Drizzle Expo SQLite](https://orm.drizzle.team/docs/sqlite/connect-expo-sqlite), [driver estável 0.45.4](https://github.com/drizzle-team/drizzle-orm/blob/0.45.4/drizzle-orm/src/expo-sqlite/driver.ts), [migrator estável](https://github.com/drizzle-team/drizzle-orm/blob/0.45.4/drizzle-orm/src/expo-sqlite/migrator.ts) e [geração Kit 0.31.11](https://github.com/drizzle-team/drizzle-orm/blob/drizzle-kit%400.31.11/drizzle-kit/src/cli/commands/migrate.ts).
- [node:sqlite Node 24.20.0](https://nodejs.org/download/release/v24.20.0/docs/api/sqlite.html), [SQLite FTS5](https://www.sqlite.org/fts5.html) e [query_only](https://www.sqlite.org/pragma.html#pragma_query_only).
- [Configuração Metro pelo Expo](https://docs.expo.dev/guides/customizing-metro/), complementada pela leitura do loader Metro 0.88.1 instalado, que aceita config TS com Node 24; [FlatList RN 0.88](https://reactnative.dev/docs/flatlist) e [Router SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/router/).
- Versões estáveis e peer expo-sqlite ≥14 confirmados nos metadados oficiais de drizzle-orm e drizzle-kit no registry.npmjs.org. Nenhum pacote da Fase 2 foi instalado.
