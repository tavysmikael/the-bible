# ADR 0001 — Fundação do Bíblia de Bolso

- Status: aceito pelo usuário para implementação da Fase 0.
- Data: 2026-12-02.

## Contexto

O aplicativo precisa funcionar no Expo Go atual, manter leitura e estudo independentes de conta nas fases seguintes, ter custo de desenvolvimento zero e servir como projeto de portfólio explicável. O usuário autorizou recomeçar no repositório existente e aprovou as remoções propostas em [PROGRESS.md](../PROGRESS.md). O texto original de [BRIEFING.md](../BRIEFING.md) permanece intacto.

## Decisão

Usamos pnpm 11.24.0 com workspaces e Node 24.20.0. Os pacotes ativos são mobile, API, contratos e dados bíblicos. Cada pacote tem configuração TypeScript estrita; o app usa resolução de módulos do Metro, e a API ESM usa NodeNext. TypeScript 6.0.3 atende aos peers do Swagger e typescript-eslint; TS 7 ainda não é compatível com esse conjunto.

Expo SDK 58.1.0, React 19.3.0 e React Native 0.88.1 seguem o template oficial e a matriz de módulos nativos do SDK, não os dist-tags individuais. A navegação completa Drawer + Tabs fica na Fase 1. A tela inicial já usa Expo Router, i18n, escala de fonte do sistema e atribuição BLIVRE.

A API é NestJS 12.6.3, com configuração Zod, validação Standard Schema nativa do Nest, Helmet, Throttler, Pino e filtro global de erros. O formato público de erro contém statusCode, code, message e requestId; detalhes de exceções não são enviados ao cliente nem serializados nos logs. Logs HTTP omitem cabeçalhos, corpos e query strings. Não confiamos em IDs de requisição fornecidos pelo cliente.

Prisma, cliente e adapter PostgreSQL ficam fixados em 7.10.1: o dist-tag latest do Prisma aponta para um RC da versão 8 e não atende ao briefing. Usamos o generator prisma-client com saída TypeScript e adapter-pg, com limites explícitos de conexão e consulta. O schema inicial não cria tabelas de domínio. PostgreSQL 18.7 tem banco, projeto Compose e volume novos; nada migra ou apaga o banco legado.

Os [contratos Zod](../../packages/contracts/src/index.ts) são compartilhados. O cliente HTTP valida a resposta recebida; TypeScript sozinho não valida dados de rede. TanStack Query gerencia carregamento, erro, nova tentativa e cache. O endereço prioriza EXPO_PUBLIC_API_URL; em desenvolvimento LAN usa Constants.expoConfig.hostUri com porta 3000. Túnel do Metro exige URL explícita da API.

Credenciais locais aleatórias são geradas apenas se os arquivos de ambiente não existem. Reinstalar dependências não troca a senha de um volume existente. Exemplos não contêm segredos reais, e CI usa somente credenciais descartáveis do seu service de teste. A imagem final Docker não contém arquivos de ambiente.

## Alternativas descartadas

| Alternativa                                       | Motivo                                                                                                                                                     |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nx                                                | Workspaces e scripts resolvem o tamanho atual do projeto com menos configuração e conhecimento obrigatório.                                                |
| Kafka                                             | Não há fluxo que justifique broker, operação e consistência distribuída neste produto.                                                                     |
| App web antigo                                    | O incremento desta fase é mobile + API; preservar a implementação web aumentaria escopo e verificações sem atender ao aceite.                              |
| NativeWind                                        | O visual pede poucos tokens e componentes; adicionar compilação e convenções de classes não traz ganho agora.                                              |
| Unistyles                                         | Evitamos dependência de runtime nativo extra incompatível com a exigência do Expo Go.                                                                      |
| Tamagui                                           | Configuração, compilador e abstrações de UI são desnecessários para a casca atual.                                                                         |
| Prisma 8 RC                                       | Briefing permite somente releases estáveis.                                                                                                                |
| Atualizar cada módulo nativo ao latest            | O binário Expo Go precisa das versões nativas da matriz do SDK.                                                                                            |
| Adaptador extra Zod/Nest                          | Nest 12 já suporta Standard Schema; menos um adaptador para manter.                                                                                        |
| Preset eslint-config-expo                         | Seus peers transitivos de React/import ainda restringem ESLint a 9; o produto usa ESLint 10 suportado e typescript-eslint diretamente.                     |
| Executar Nest 12 inteiro dentro da VM ESM do Jest | O ciclo require(ESM) com Throttler não representa o runtime Node normal; os testes sobem a API compilada como processo real e exercitam HTTP + PostgreSQL. |

## Consequências

O produto fica simples de instalar e testar. Há uma compilação pequena de contratos antes de rodar API/testes; Metro consome seu source TypeScript. Arquivos JavaScript gerados existem somente em dist ignorado pelo Git. O Prisma legado permanece como referência, fora dos scripts e da checagem do produto novo; não é executado.

O teste de prontidão precisa de PostgreSQL e falha quando ele está indisponível. A saúde do processo continua independente do banco. Testes mobile não iniciam requisições reais nem deixam timers de cache vivos.

Aceite em aparelho físico e CI remoto devem ser registrados com evidências; gerar bundle não equivale a abrir Expo Go. Nenhum PR deve ser mesclado antes da validação do usuário ao final da fase.

## Fontes conferidas

- [Matriz oficial SDK 58](https://raw.githubusercontent.com/expo/expo/sdk-58/packages/expo/bundledNativeModules.json).
- [Monorepos Expo](https://docs.expo.dev/guides/monorepos/), [Drawer](https://docs.expo.dev/router/advanced/drawer/), [testes mobile](https://docs.expo.dev/develop/unit-testing/).
- [Nest 12](https://docs.nestjs.com/migration-guide), [Standard Schema](https://docs.nestjs.com/techniques/validation).
- [Prisma release status](https://www.prisma.io/docs/orm/release-status), [Prisma 7](https://www.prisma.io/docs/guides/upgrade-prisma-orm/v7).
- [PostgreSQL suportado](https://www.postgresql.org/support/versioning/).
