# Progresso — Bíblia de Bolso

## Estado atual

- Etapa preliminar concluída: briefing original em [BRIEFING.md](BRIEFING.md) e instrução em [CLAUDE.md](../CLAUDE.md).
- Commit inicial: `3e1c1d8`, `docs: adiciona briefing do projeto`, enviado a `origin/main`.
- Branch atual: `feat/fase-5-versiculo-do-dia`, criada de origin/main após integrar a Fase 4. Branches anteriores preservadas. Mesmo worktree histórico para manter dependências e ambiente local.
- Fase 0 aceita pelo usuário em 07/12/2026: confirmou que o app está funcionando e autorizou avançar ao planejamento da Fase 1. [PR #17](https://github.com/tavysmikael/the-bible/pull/17) integrado à main em da05cc9, com CI verde no head e34ecb2 ([execução](https://github.com/tavysmikael/the-bible/actions/runs/47838230426)).

## Autorização de continuidade — 18/12/2026

O usuário autorizou executar todas as fases restantes, testes, commits e PRs sem novas pausas de aprovação. Permanecem as restrições de custo, segurança, compatibilidade e preservação do checkout legado. Cada fase mantém incremento funcional, branch, documentação e revisão por CI.

## Fase 5 — pronta para implementação na próxima sessão

- [Plano](PLANO-FASE-5.md) preparado e já autorizado. Documentação oficial SDK 58 conferida em 19/12/2026: expo-notifications 58.1.12 (somente notificações locais no Go), view-shot 6.1.1, datetimepicker 9.2.1 e Sharing 58.0.24 existente.
- Nenhuma implementação ou instalação da Fase 5 foi feita. Próxima ação: instalar módulos pela matriz Expo, conferir suas APIs instaladas e implementar catálogo de 366 referências com curadoria, card, imagens e lembretes locais; testes e critérios estão no plano.
- Sessão longa encerrou após duas fases funcionais, 3 e 4, integradas com CI verde. Prosseguir neste mesmo worktree e branch em nova sessão. Não pedir “ok” nem aprovação para testes/instalações gratuitas/commits/PRs: o usuário reiterou autorização geral em 19/12/2026.
- Ainda faltam Fases 5 a 10; não apresentar o projeto completo como concluído. Release/Fase 11 permanece fora do briefing. Persistem pendências de validação física documentadas; nenhum gesto em aparelho foi executado pelo agente.

## Fase 4 — integrada à main

- [Plano](PLANO-FASE-4.md), autorizado pela continuidade geral. Migração aditiva 0002, tabela verse_study única por referência, UUID v7, updatedAt e deletedAt. Favorito, quatro cores e nota coexistem; remover a última informação produz tombstone sem perder identidade.
- Painel no toque longo e na ação de acessibilidade: copiar/compartilhar com atribuição, favorito, cor, anotação e fita. Salvar é explícito; cancelar preserva a nota anterior. Campo integrado ao teclado do Bottom Sheet.
- Aba Estudo com filtros, busca sem acentos, edição e retorno ao versículo. Destaques aparecem no leitor e nos cards; as 12 combinações mantêm contraste >= 4,5:1 com texto principal.
- Exportação JSON versionada inclui estudo, histórico, fitas, preferências e tombstones; sem credenciais ou upload automático. Escreve em documento local e aguarda a Promise de File.write antes de abrir o seletor do sistema. Falhas impedem compartilhamento incompleto.
- Clipboard 58.0.4, FileSystem 58.0.18 e Sharing 58.0.24 conforme SDK 58, todos no Go; plugin de recebimento não utilizado. Doctor 20/20 e install --check passaram.
- Mobile: 46 testes Jest e 12 com SQLite real/migrações. Tipos, lint e bundle Android passaram: 2.387 módulos e HBC de 6 MB. Instalação congelada, suíte completa (74 testes), build API, formatação e peers passaram. [CI 50438390037](https://github.com/tavysmikael/the-bible/actions/runs/50438390037) aprovado no head d40f639d80ac7b6e99aac8392c10d43c11051646. [PR #29](https://github.com/tavysmikael/the-bible/pull/29) integrado em 82200a0304d48efe2ce077f4073924c21223496e, branch preservada.
- [ADR 0005](adr/0005-estudo-pessoal-e-exportacao.md), [aprendizado](learning/fase-4.md) e [design](DESIGN.md). Testes de módulo nativo usam mocks; copiar, teclado e seletor de arquivos ainda precisam de validação física. Não alegar teste em aparelho.

## Fase 3 — integrada à main

- Autorização reiterada pelo usuário para executar todas as fases restantes, testes e commits sem pedir aprovação. Não é necessário novo “ok”. [Plano](PLANO-FASE-3.md).
- Migração aditiva 0001: reading_history único por livro/capítulo e ribbons única por livro, UUID v7 no cliente e timestamps/soft delete. KV e metadados preservados.
- Repository Drizzle com transações; store com fila, recuperação de erro e snapshots. Pausa descarta rastreamento pendente; ações manuais permanecem disponíveis.
- Rastreador com debounce 800 ms, duração monotônica e conclusão contínua configurável (padrão 2 s). Suspende ao desfocar, em segundo plano, no Drawer, busca e painéis. Proteção contra sobrescrever a posição durante restauração inicial.
- Sidebar e Início reais: continuar, recentes por data local, pin, apagar com deslize ou botão e desfazer por 8 s; busca, tela completa de histórico e limpeza com confirmação. Progresso por livro e fita por toque longo com alternativa acessível.
- Dependências gratuitas: uuid 14.0.3 e expo-crypto 58.0.9 (Go). Tipos e lint passaram; Expo Doctor 20/20 e install --check passaram. Rodada completa: 64 testes aprovados (41 Jest mobile, 7 SQLite/migrações, 7 API, 7 dados e 2 contratos). Build API e Android/Hermes passaram: 2.351 módulos, HBC de 5,9 MB. [CI 50437216926](https://github.com/tavysmikael/the-bible/actions/runs/50437216926) aprovado no head 169a9f4cb8b0b3eaefa3032ba0a1ef2da517d223. [PR #28](https://github.com/tavysmikael/the-bible/pull/28) integrado em 6a4721231da5122251a8b2acbf78a858bbf72bec, branch preservada.
- Testes novos: SQL real de upsert/estatísticas, exclusão/desfazer, fitas, fila/pausa, datas; relógio controlado de debounce/conclusão; foco/segundo plano; componentes pin/apagar/desfazer/busca/progresso e retomada com fontes 16/30.
- [ADR 0004](adr/0004-historico-e-retomada.md), [aprendizado](learning/fase-3.md) e [roteiro físico](PERFORMANCE.md). O agente não executou fechamento/reabertura e gestos em aparelho; testes de fonte validam índice lógico, não pixels reais.

## Fase 2 — integrada à main

- [Plano](PLANO-FASE-2.md) autorizado; fonte BLIVRE preservada byte a byte. Gerador SQLite com FTS5, hash de fonte, integridade e seed de servidor: 66 livros, 1.189 capítulos e 31.102 versículos.
- Repository tipado compartilhado; consultas parametrizadas, busca sem acentos e destaque Text. Abreviações Jo/Jó diferenciadas. SQLiteProvider importa asset versionado e protege a conexão com query_only.
- Leitor com referência, busca paginada com debounce, capítulo/livro, rolagem entre capítulos, margens e modo imersivo; leitor de tela mantém controles. Preferências anteriores recebem margem padrão sem perda.
- Drizzle estável, SQL/journal/snapshot e gerador TypeScript de migrações. Tabela interna app_meta; migração preserva KV, é repetível e reverte em falha.
- Expo 58.1.4 / Router 58.1.1 / RN 0.88.2, demais patches conforme matriz SDK 58. Doctor 20/20 e install --check passaram em 18/12/2026.
- Tipos e lint passaram. Mobile: 31 testes de componentes/unidade e dois de migração SQLite real. Dados: sete testes; contratos: dois; API: sete com PostgreSQL isolado. Total: 49 testes aprovados na rodada completa. CI remoto aprovado no head cb821100e5d55f71dd8b153f7d81ea8698a4c26f: [execução 50434166922](https://github.com/tavysmikael/the-bible/actions/runs/50434166922).
- [ADR 0003](adr/0003-biblia-local-e-migracoes.md), [aprendizado](learning/fase-2.md) e [desempenho](PERFORMANCE.md). Consultas Node dos 1.189 capítulos: mediana 0,028 ms, p95 0,111 ms, máximo 0,674 ms. Não mede renderização no aparelho.
- Instalação congelada, tipos, lint, formatação, build da API, peers e Android/Hermes passaram. Bundle com 2.310 módulos, HBC de 5,8 MB e asset SQLite de 9,6 MB. [PR #26](https://github.com/tavysmikael/the-bible/pull/26) integrado em b7421f6273303e7009c2bbc5b830ca3401f6fa4b; branch preservada.
- Sem acesso a aparelho físico: modo avião, gestos e meta de abertura Android seguem no roteiro manual documentado. Não alegar aceite físico.

## Fase 1 — aceita e integrada

- Plano aprovado pelo usuário com “ok” em 07/12/2026; [plano e versões](PLANO-FASE-1.md).
- O usuário confirmou em 07/12/2026: “tudo certo, podemos continuar”. Aceite funcional registrado; a confirmação não representa auditoria formal TalkBack/VoiceOver.
- [PR #23](https://github.com/tavysmikael/the-bible/pull/23) integrado à main em 216fb8b, com head b67bb27 validado pelo [CI 47851479333](https://github.com/tavysmikael/the-bible/actions/runs/47851479333). Branch preservada.
- Três temas, seguir sistema, EB Garamond/Lora/Crimson Pro locais e controles de tamanho/entrelinha. Todos os componentes acompanham a preferência e a escala do sistema.
- Zustand com persistência explícita validada por Zod em SQLiteStorage('userdata.db'), envelope versionado, migração v0, fila de escritas e recuperação de falha. Não há migração ou tabela de domínio nova nesta fase.
- Drawer raiz, Tabs Início/Bíblia/Cici/Estudo, menu e avatar/perfil no cabeçalho, painéis de tema/fonte/perfil, configurações e créditos BLIVRE completos. Histórico, progresso, estudo, leitura e login têm destinos “Em breve” explícitos.
- Componentes acessíveis, dicionário pt-BR centralizado, banner offline separado da saúde da API, ErrorBoundary global traduzido e recuperação de falha de fontes com prazo para evitar splash bloqueada.
- [Design e roteiro manual](DESIGN.md), [ADR 0002](adr/0002-design-system-e-preferencias.md) e [aprendizado](learning/fase-1.md), com três perguntas de entrevista e dois exercícios.

### Evidências locais da Fase 1

- Typecheck de todo o monorepo, lint sem avisos, formatação e build API passaram. O script mobile gera rotas pelo comando oficial expo customize tsconfig.json antes do tsc.
- 39 testes passaram: 28 mobile, 7 API, 2 contratos e 2 dados. Cobrem persistência/restauração lógica, corrupção/versão anterior, falha de disco, ordem de escritas, contraste dos três temas, controles acessíveis, bootstrap de fontes, offline, navegação, painéis, perfil e erro global.
- Testes de navegação usam os navegadores reais do Router, com mocks dos hosts nativos/animações. O resolver de testes preserva a lista oficial do Reanimated e corrige identificação por segmento de pacote no pnpm. Ver ADR; não modifica o runtime do app.
- Expo Doctor 20/20, expo install --check e pnpm peers check passaram com SDK 58.1.1 / Router 58.0.34. Módulos nativos nas versões da matriz SDK 58.
- Bundle Android/Hermes passou: 2.182 módulos, seis TTF utilizados e HBC de aproximadamente 5,4 MB. Imports diretos de ícones/fontes reduziram o bundle intermediário de 4.382 módulos / 8 MB. Isso é medida de empacotamento, não benchmark de abertura/rolagem.
- API local responde /health e /ready com 200; PostgreSQL isolado está disponível. API e Metro foram iniciados para a revisão: porta 3000 e porta 8082. Expo Go nesta rede: exp://192.168.1.5:8082; o IP pode mudar.
- Nenhum arquivo do checkout antigo, banco legado, branch ou volume foi apagado. A única relocação foi a rota inicial para o grupo das Tabs.

- CI passou no commit c57877d em [47850643099](https://github.com/tavysmikael/the-bible/actions/runs/47850643099), incluindo instalação congelada, tipos, lint, formatação, testes, builds e verificações Expo. O resultado vigente de cada push fica no [PR #23](https://github.com/tavysmikael/the-bible/pull/23).
- Revisão final cobriu também o caso NetInfo com conexão desconhecida e alcance da internet confirmado: o banner e a pausa/retomada das consultas agora usam a mesma interpretação. Tipos, lint e os 28 testes mobile passaram após o ajuste.

### Limites de validação registrados

- O usuário aceitou a Fase 1 após testar o app. O agente não executou gestos ou foco com TalkBack/VoiceOver em aparelho; a auditoria formal segue prevista na Fase 9.
- Aparência da splash em release e auditoria completa de acessibilidade/desempenho seguem as fases previstas. O Go não reproduz toda a splash de release.

## Realizado na Fase 0

- Workspaces sem Nx, TypeScript estrito, ESLint flat config, Prettier, Husky, lint-staged e commitlint.
- API Nest 12, configuração Zod, validação Standard Schema, Pino, Helmet, Throttler, erros padronizados, Swagger e endpoints health/ready.
- Prisma 7.10.1 com adapter-pg; PostgreSQL 18.7 isolado. Nenhuma migration, tabela ou volume legado foi alterado.
- App Expo SDK 58, Router com rotas tipadas, cliente com validação de contrato, host automático, TanStack Query, i18n pt-BR, estados de carregamento/erro/nova tentativa e atribuição BLIVRE.
- 66 JSONs preservados byte a byte em bible-data; parser e algoritmo de slugs portados. O original do parser e do seed também foi preservado em arquivos de referência.
- API legada, web, suíte antiga, cliente antigo e Nx removidos somente neste worktree, conforme aprovação. Prisma da raiz permanece como referência.
- CI com cache pnpm, PostgreSQL de teste e Actions atuais fixadas por SHA; Dependabot semanal.
- [ADR](adr/0001-stack.md), [learning](learning/fase-0.md) e [README](../README.md).

## Evidências de validação local

- `pnpm typecheck`: passou em todos os pacotes e ferramentas.
- `pnpm lint`: passou sem avisos; fontes do produto sem JS/JSX e regras contra any explícito/operações inseguras.
- `pnpm test`: 18 testes passaram (2 dados, 2 contratos, 7 mobile, 7 API).
- A integração inicia a API compilada por HTTP real e consulta o PostgreSQL; também verifica prontidão 503 com banco inacessível, validação 400, erro 404, OpenAPI e 429 com Retry-After.
- `npx expo-doctor`: 20/20 checks; `npx expo install --check`: dependências compatíveis.
- `pnpm --filter @biblia/mobile export:android`: bundle Android/Hermes gerado com sucesso.
- `pnpm peers check`: sem incompatibilidades.
- Imagem Docker multi-stage final construída e executada: o próprio cliente tipado mobile validou health, ready respondeu 200, runtime não root e sem .env embutido.
- Clone limpo com instalação congelada validado, sem reutilizar node_modules; typecheck, lint, formatação e os 18 testes passaram nessa cópia.
- Comandos de desenvolvimento iniciados e conferidos: API responde health/ready na porta 3000; Metro usa Expo Go em `exp://192.168.1.5:8081`. O endereço é desta sessão e pode mudar em outra rede.
- Contraste calculado: texto principal sobre papel 14,12:1; texto secundário sobre papel 5,60:1 e sobre cartão 5,13:1. Alvo do botão 48 px, textos escaláveis e status com anúncio de acessibilidade. Auditoria real com leitor de tela fica registrada como pendente.

- Revalidação em 07/12/2026: Expo atualizado para 58.1.1 e Router para 58.0.34, patches exigidos pelo Expo Doctor atual. Typecheck, lint, 18 testes, bundle Android, dependências e Expo Doctor (20/20) passaram. O PostgreSQL local precisou ser iniciado; a falha inicial de /ready desapareceu com o banco disponível.

## Ajustes justificados durante implementação

- Mantido ESLint 10 suportado e retirado o preset eslint-config-expo não utilizado, cujos plugins restringiam os peers ao ESLint 9.
- Jest executa a API como processo Node compilado, evitando ciclo ESM entre a VM do Jest e Throttler/Nest 12. O runtime e banco são reais.
- Node e pnpm existentes foram mantidos. Docker Desktop foi iniciado e a CLI gh 2.106.0 foi instalada para abrir o PR.
- A credencial Git existente foi validada para a API GitHub em memória, sem salvar ou exibir token; não é necessário novo login.
- Scripts de build de ferramentas foram explicitamente permitidos no pnpm; telemetria opcional scarf bloqueada. A versão de Testing Library aprovada recebeu exceção exata ao prazo mínimo de publicação do pnpm.

## Aceite da Fase 0

- CI do último incremento passou em [46803659219](https://github.com/tavysmikael/the-bible/actions/runs/46803659219), commit d27b58d, incluindo bundle Android, Expo Doctor e dependências.
- O usuário confirmou em 07/12/2026: “esta funcionando, podemos continuar para a proxima fase”. Essa confirmação encerra a pendência de validação do app pelo usuário; não equivale a uma auditoria formal TalkBack/VoiceOver.
- Integração da Fase 0 autorizada após o aceite. Preparar a branch e o plano da Fase 1; implementação somente após novo “ok”.

## Autorizações posteriores ao briefing

O briefing foi preservado literalmente. Na conversa, o usuário aceitou `the-bible` como nome e autorizou usar o repositório existente como base do recomeço, preservando arquivos até aprovar exclusões. Também autorizou instalações e atualizações necessárias. Em 18/12/2026 o usuário autorizou executar todas as fases restantes, testes, commits e PRs sem novas aprovações. Essa autorização substitui as pausas por fase; manter incrementos separados, verificação e registro. Custos pagos, segredos e preservação do checkout antigo continuam conforme restrições invioláveis.

## Preservação do trabalho existente

- A pasta original continua na branch `fix/mobile-auth-books-and-layout`, com alteração preexistente em `docker-compose.yml`. Não modificar nem incluir essa alteração nos commits da fase.
- Como o Git recusou trocar essa pasta para `main`, foi criado um worktree em `.worktrees/fase-0-fundacao`, relativo à raiz original. Executar os comandos da nova fase nesse worktree.
- O Git e o pnpm funcionam fora do sandbox. O erro de `xcrun` observado dentro do sandbox não comprova falha de instalação das Command Line Tools.
- Há cópias não rastreadas do briefing e de CLAUDE.md na pasta original. Não apagá-las sem autorização.
- Não apagar branches, histórico Git ou volumes. Não executar migrações contra o banco legado. Usar banco e volume novos, com nomes próprios.

## Plano aprovado da Fase 0 (registro da preparação)

### Resultado funcional

App aberto no Expo Go atual, mostrando “API conectada” ao consumir `GET /health` com contrato validado. A API expõe `/health` (processo vivo), `/ready` (consulta real ao PostgreSQL; 503 se indisponível) e `/docs`. O app oferece estados de carregamento, falha e nova tentativa, strings em pt-BR via i18n, atribuição BLIVRE visível e controles acessíveis.

### Arquivos e responsabilidades

- Raiz: `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `tsconfig.base.json`, `eslint.config.ts`, configurações de Prettier, commitlint e lint-staged em TypeScript ou JSON; `.husky/pre-commit`, `.husky/commit-msg`, `.gitignore`, `docker-compose.yml`, `README.md`.
- `apps/api`: pacote NestJS novo, `src/main.ts`, módulo raiz, configuração Zod, logger Pino com redação de informações sensíveis, Helmet, limitação de requisições, validação Standard Schema/Zod nativa do Nest 12, filtro de exceções e módulos de saúde/Prisma; `prisma/schema.prisma`, `prisma.config.ts`, testes unitários/de integração, `.env.example`, `Dockerfile` multi-stage.
- `apps/mobile`: projeto Expo gerado com create-expo-app em pasta temporária e portado seletivamente, sem sobrescrever diretórios ocupados; `app.json`, `src/app/_layout.tsx`, tela inicial, cliente HTTP tipado, resolvedor do host da API, configuração Zod, i18n, testes e `.env.example`. Configurações de ferramentas em TS/JSON, sem arquivos-fonte JS/JSX.
- `packages/contracts`: schemas de saúde, prontidão e erro; tipos derivados; testes de validação. A API e o app importam o mesmo contrato, e o app valida a resposta em tempo de execução.
- `packages/bible-data`: estrutura inicial, licença e preservação dos 66 JSONs BLIVRE com conferência de contagem e conteúdo; geração SQLite permanece na Fase 2.
- `tools`: verificações auxiliares em TypeScript, incluindo proibição de fontes JS/JSX e de `any` explícito no código novo.
- `.github/workflows/ci.yml`: instalação com lockfile congelado, cache pnpm, typecheck, lint, testes e PostgreSQL de teste. `.github/dependabot.yml`: atualizações semanais.
- Documentação: atualizar este progresso, criar `adr/0001-stack.md`, `learning/fase-0.md` e atualizar README.

### Versões conferidas

Consulta à documentação oficial e aos metadados do registro npm em 01–02/12/2026. Fixar versões diretas e registrar as resoluções transitivas no lockfile. Para módulos Expo, a matriz do SDK prevalece sobre o `latest` do pacote individual.

| Grupo                        | Versões propostas                                                                                                                                    |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ambiente                     | Node.js 24.20.0 e pnpm 11.24.0, já instalados; sem atualização global necessária                                                                     |
| TypeScript                   | 6.0.3; Swagger aceita TS 5/6, typescript-eslint exige <6.1, portanto não usar TS 7.0.2 agora                                                         |
| Gerador e runtime mobile     | create-expo-app 5.0.0; Expo 58.1.0; React 19.3.0; React Native 0.88.1                                                                                |
| Router e módulos Expo        | expo-router 58.0.33; expo-constants 58.0.16; expo-linking 58.0.17; expo-localization 58.0.5; expo-status-bar 58.0.5                                  |
| Dependências nativas básicas | react-native-safe-area-context 5.11.1; react-native-screens 4.30.1; versões confirmadas na matriz oficial do SDK 58                                  |
| Dados do servidor no app     | @tanstack/react-query 5.108.4; sem dependência nativa adicional para a chamada de saúde                                                              |
| Idioma e contrato            | i18next 27.2.10; react-i18next 18.0.3; Zod 4.6.7                                                                                                     |
| API                          | NestJS core 12.6.3; @nestjs/config 12.1.1; @nestjs/swagger 12.1.3; @nestjs/throttler 6.8.0; alinhar common/platform-express/testing à versão do core |
| Logs e cabeçalhos            | pino 10.4.0; pino-http 11.0.0; helmet 8.3.0; integração ao LoggerService do Nest                                                                     |
| Persistência servidor        | prisma, @prisma/client e @prisma/adapter-pg 7.10.1; pg 8.23.1; PostgreSQL 18.7 com imagem fixada                                                     |
| Lint e formato               | ESLint 10.16.0; typescript-eslint 8.74.0; eslint-config-expo 58.0.4; Prettier 3.10.1                                                                 |
| Hooks                        | Husky 9.1.7; lint-staged 17.6.3; @commitlint/cli e @commitlint/config-conventional 21.3.0                                                            |
| Testes                       | Jest 30.5.2; jest-expo 58.0.16; @testing-library/react-native 14.1.1; ts-jest 29.4.15 para API, que declara suporte a Jest 30 e TS <7                |

O Prisma 8 está em RC, inclusive no dist-tag `latest`: usar explicitamente a versão 7.10.1 estável. Configuração, geração do cliente e adapter seguem a documentação v7. PostgreSQL 18.7 é uma linha suportada; não migrar o banco legado nem reutilizar seu volume.

Drawer e Tabs foram conferidos, mas a casca completa fica na Fase 1. A matriz SDK 58 fixa Reanimated 4.7.1, Worklets 0.13.0 e Gesture Handler ~3.3.0 para essa navegação; não instalar os `latest` nativos (4.8.0/0.14.1/3.5.1). Bottom sheet, Zustand, formulários, Drizzle e recursos futuros serão conferidos novamente na fase em que entrarem.

### Decisões propostas para ADR

- pnpm workspaces sem Nx; sem Kafka ou app web no produto novo.
- StyleSheet e tokens: evitar configuração e dependências extras de NativeWind, Unistyles e Tamagui para a identidade visual e a exigência do Expo Go.
- Contratos Zod compartilhados, validação em ambas as pontas e integração Standard Schema do Nest 12; evitar adaptador adicional de validação sem necessidade.
- Cliente usa `fetch`, com timeout e validação; TanStack Query gerencia estado da requisição. Em desenvolvimento, derivar origem de `Constants.expoConfig.hostUri`, substituindo a porta pela porta da API; `EXPO_PUBLIC_API_URL` tem prioridade. Sem host utilizável, apresentar erro de configuração. Túnel do Metro não publica a API: nesse caso exigir URL explícita.
- i18n e acessibilidade desde a tela inicial, mesmo antes do design system completo.
- strict, noUncheckedIndexedAccess e exactOptionalPropertyTypes; regras contra `any` explícito e operações inseguras. Configuração de módulos separada para Metro e Node.

### Remoções propostas — dependem de aprovação explícita

Para recomeçar no repositório existente e cumprir “sem JS/JSX”, propor remover da nova branch o app web (`apps/web/`), suíte antiga (`apps/api-e2e/`), cliente antigo (`libs/api-client/`), configuração Nx (`nx.json`) e substituir o conteúdo antigo de `apps/api/` pela API nova, incluindo a remoção de seu `webpack.config.js` e `project.json`. Antes de remover o cliente antigo, portar ou preservar o parser e seus testes em `packages/bible-data`. Preservar `prisma/`, seus JSONs, migrações e scripts como referência nesta fase; não executá-los como parte do produto novo. Sua substituição/remoção futura exige autorização própria. A versão anterior de todos os arquivos rastreados continua no histórico Git. A pasta original com a alteração local não será modificada por essas remoções no worktree.

O “ok” ao plano deve incluir aprovação dessas remoções; se não incluir, esclarecer antes de executá-las. Não há autorização para apagar volumes, bancos, branches ou reescrever histórico.

### Comandos planejados (somente após aprovação)

1. Gerar referência em pasta temporária: `pnpm dlx create-expo-app@5.0.0 <pasta-temporaria> --template default@sdk-58 --no-install`; portar apenas os arquivos necessários para `apps/mobile`.
2. Instalar dependências fixadas com pnpm; usar `pnpm --dir apps/mobile exec expo install ...` para os módulos Expo e conferir a matriz. Preparar Husky com `pnpm exec husky init`.
3. Gerar cliente Prisma da API e carregar ambiente validado, sem operações contra banco legado.
4. Subir o PostgreSQL isolado com `docker compose up -d`; iniciar `pnpm dev:api` e `pnpm dev:mobile` em terminais separados. Documentar configuração inicial de ambiente e como obter senhas locais sem commitá-las.
5. Executar `pnpm typecheck`, `pnpm lint`, `pnpm test` e `pnpm format --check`; no app executar `npx expo-doctor` e `npx expo install --check`.
6. Validar configuração inválida, contrato inesperado, indisponibilidade do banco (503 em `/ready`), host automático/override e estados da tela. Fazer bundle Android e validar em Expo Go físico; se não houver dispositivo acessível, registrar essa validação como pendente, sem alegar aceite completo.
7. Conferir instalação limpa e CI, atualizar documentação/learning/ADR, criar commits convencionais, enviar a branch e abrir PR para main. Parar ao fim para validação; não iniciar Fase 1 nem mesclar o PR antes dessa validação.

### Fontes oficiais consultadas

- [SDK 58 e Expo Go](https://expo.dev/sdk/58), [Expo Go atual](https://expo.dev/go), [matriz do SDK 58](https://raw.githubusercontent.com/expo/expo/sdk-58/packages/expo/bundledNativeModules.json).
- [Instalação do Router](https://docs.expo.dev/router/installation/), [Drawer](https://docs.expo.dev/router/advanced/drawer/), [monorepos](https://docs.expo.dev/guides/monorepos/), [Constants](https://docs.expo.dev/versions/v58.0.0/sdk/constants/), [Localization](https://docs.expo.dev/versions/v58.0.0/sdk/localization/), [testes Expo](https://docs.expo.dev/develop/unit-testing/).
- [Migração NestJS 12](https://docs.nestjs.com/migration-guide), [validação Standard Schema](https://docs.nestjs.com/techniques/validation), [Zod 4](https://zod.dev/).
- [Status de releases Prisma](https://www.prisma.io/docs/orm/release-status), [upgrade e configuração Prisma 7](https://www.prisma.io/docs/guides/upgrade-prisma-orm/v7), [drivers v7](https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/database-drivers), [versões PostgreSQL](https://www.postgresql.org/support/versioning/).
- [TypeScript 6](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-6-0.html), [ESLint flat config](https://eslint.org/docs/latest/use/configure/configuration-files), [pnpm](https://pnpm.io/installation), [TanStack Query no React Native](https://tanstack.com/query/latest/docs/framework/react/react-native).
- Versões exatas e peer dependencies conferidas diretamente nos metadados publicados pelos mantenedores em `registry.npmjs.org`; essa consulta não instalou pacotes.

## Próximo passo

Executar o plano da Fase 5 (versículo do dia, lembretes e imagem), depois Fases 6 a 10, sem novas pausas de aprovação. A Fase 11 continua fora deste briefing. Registrar verificações, documentação, aprendizado e PR próprio em cada incremento. Continuar neste mesmo worktree para preservar ambiente local e credenciais do banco; seu nome de pasta é histórico.
