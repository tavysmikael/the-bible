# Bíblia de Bolso

App mobile de Bíblia em português, com foco em leitura offline e continuidade de leitura. Projeto de portfólio com lançamento planejado para 2027.

**Fase 4:** Bíblia BLIVRE offline com busca, histórico, fitas, progresso, favoritos, quatro cores de destaque, anotações e exportação local em JSON. Três temas e fontes ajustáveis. Versículo do dia, contas e IA seguem nas próximas fases. Veja o [briefing integral](docs/BRIEFING.md), o [progresso](docs/PROGRESS.md) e a [decisão de arquitetura](docs/adr/0001-stack.md).

## Começar

Requisitos: Node **24.20.0**, pnpm **11.24.0**, Docker Desktop iniciado e Expo Go atual no celular (SDK **58**). Não é necessário instalar Android Studio ou Xcode para abrir no celular.

```sh
git clone https://github.com/tavysmikael/the-bible.git
cd the-bible
git switch feat/fase-4-estudo
pnpm install
docker compose up -d
pnpm dev:api
```

Em outro terminal, na mesma pasta:

```sh
pnpm dev:mobile
```

Abra o QR code pelo Expo Go. Celular e computador devem estar na mesma rede. A tela inicial mostra **API conectada** depois de receber e validar a resposta. Se falhar, verifique a rede, o firewall e se a API está iniciada. A API escuta em `0.0.0.0:3000`; o PostgreSQL é publicado somente em `127.0.0.1:54329`.

O primeiro `pnpm install` gera uma senha aleatória no arquivo local de ambiente da raiz e a URL correspondente no ambiente local da API. Esses arquivos são ignorados pelo Git e criados com permissão restrita. Reinstalações preservam credenciais existentes. Exemplos estão em [.env.example](.env.example), [API](apps/api/.env.example) e [mobile](apps/mobile/.env.example). Nunca copie uma chave de IA para o app.

O app deriva o host da API de `Constants.expoConfig.hostUri`. Para túnel, outra porta ou API remota, defina `EXPO_PUBLIC_API_URL` no ambiente local do mobile e reinicie Metro. Esse endereço é público; segredos pertencem somente à API. No bundle de produção, uma URL explícita é obrigatória.

Se você está usando a pasta de trabalho preparada pelo agente, execute os comandos em `.worktrees/fase-0-fundacao`. A pasta original permanece preservada na branch anterior.

## Aparência e navegação

Abra o menu lateral para escolher Claro, Escuro, Pergaminho ou seguir o sistema. Em Fonte e Configurações, escolha EB Garamond, Lora ou Crimson Pro e ajuste tamanho/entrelinha. As escolhas são gravadas no userdata.db deste aparelho, sem conta ou internet. Cabeçalhos, abas e painéis acompanham as preferências e a escala do sistema.

A aba Bíblia lista os livros e abre capítulos offline, com busca por referência (João 3:16) e por texto (graca), seletor de capítulos, margem ajustável e modo imersivo. `pnpm install` gera o banco a partir dos JSONs; `pnpm bible:build` o regenera. O Drawer e o Início retomam o versículo salvo. Histórico permite busca, pin, exclusão com desfazer e limpeza confirmada; Progresso mostra capítulos concluídos. Toque e segure um versículo para marcar uma fita por livro. Em Configurações, pause o histórico ou ajuste o tempo mínimo de conclusão. No painel do versículo, copie/compartilhe com atribuição, favorite, destaque e anote. A aba Estudo filtra seus registros e exporta JSON local. Cici e login seguem nas próximas fases. A atribuição BLIVRE aparece no Início e em Créditos e licença. Consulte o [ADR de design e persistência](docs/adr/0002-design-system-e-preferencias.md).

## Estrutura

| Pacote                                     | Responsabilidade                                               |
| ------------------------------------------ | -------------------------------------------------------------- |
| [apps/mobile](apps/mobile)                 | Expo Router, temas, preferências SQLite, i18n e cliente tipado |
| [apps/api](apps/api)                       | NestJS, configuração validada, logs, segurança e saúde         |
| [packages/contracts](packages/contracts)   | Schemas Zod e tipos compartilhados                             |
| [packages/bible-data](packages/bible-data) | BLIVRE preservada, parser e slugs                              |
| [tools](tools)                             | Preparação local, desenvolvimento e verificação de fontes      |
| [docs](docs)                               | Briefing, progresso, ADRs e aprendizado                        |

A pasta [prisma](prisma) na raiz é referência histórica, fora dos comandos do produto novo. O schema ativo está na [API](apps/api/prisma/schema.prisma). Nenhum comando da Fase 0 aplica as migrações antigas ou acessa o volume legado.

## API

| Caminho       | Comportamento                                                |
| ------------- | ------------------------------------------------------------ |
| `GET /health` | `200` se o processo responde                                 |
| `GET /ready`  | `200` após consulta real ao banco; `503` quando indisponível |
| `/docs`       | Swagger                                                      |
| `/docs-json`  | OpenAPI                                                      |

Erros públicos seguem o [contrato compartilhado](packages/contracts/src/index.ts). Logs são JSON, com requestId, sem corpo de requisição, cabeçalhos ou credenciais. O Dockerfile multi-stage roda como usuário não privilegiado:

```sh
docker build -f apps/api/Dockerfile -t biblia-api:fase-0 .
```

A imagem requer `DATABASE_URL` fornecida no ambiente do servidor. Ela não contém o ambiente local. O Compose desta fase sobe somente PostgreSQL, para manter o fluxo de desenvolvimento solicitado.

## Qualidade

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm format:check
pnpm build
pnpm --filter @biblia/mobile export:android
```

Os testes da API **precisam do PostgreSQL iniciado**. Eles sobem servidores em portas temporárias e verificam prontidão real, indisponibilidade do banco, validação, limites e OpenAPI. Os testes mobile cobrem cliente, host, tela inicial, preferências, contraste, carregamento de fontes, offline, navegação, painéis e recuperação de erro. A tipagem gera as rotas pelo CLI oficial antes do tsc. Os JSONs BLIVRE são comparados byte a byte com a fonte preservada.

No diretório do mobile:

```sh
npx expo-doctor
npx expo install --check
```

Hooks executam lint-staged e validam Conventional Commits. GitHub Actions repete tipos, lint, testes e build com PostgreSQL de teste. Dependabot verifica atualizações semanalmente; atualizações de módulos nativos devem respeitar a matriz do SDK Expo.

## Aprender e contribuir

Leia o [material da Fase 0](docs/learning/fase-0.md), o [material da Fase 1](docs/learning/fase-1.md) e o [design e roteiro de validação](docs/DESIGN.md). Cada fase tem branch e PR próprios e só começa após aprovação do plano. O PR é revisado antes de avançar ou mesclar. Não apague bancos, volumes ou branches sem autorização.

## Conteúdo bíblico

**Bíblia Livre (BLIVRE), variante TR. Autores: Diego Santos, Mario Sérgio e Marco Teles. Licença CC BY 3.0 BR.** A atribuição já está visível na tela inicial. Consulte [licenças e fontes](docs/LICENSES.md).
