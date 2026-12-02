# Bíblia de Bolso: recomeço do zero

## Visão
App mobile de Bíblia em português, feito para ser peça central do meu portfólio e lançado na Play Store em 2027. Leitura 100% offline, histórico de leitura que me deixa retomar exatamente de onde parei, versículo do dia, devocional "Café com Deus" com interpretação por IA para eu comparar com a minha reflexão, e a Cici, uma assistente de estudo bíblico com IA. Identidade visual: livro antigo, elegante e minimalista, com leitura confortável no estilo de apps como Kindle e YouVersion e navegação limpa no estilo de Gmail e Notion.

## Restrições invioláveis
1. TypeScript estrito em tudo (app, API, pacotes). Sem `any`, sem arquivos .js/.jsx.
2. O app roda no Expo Go MAIS RECENTE da loja. Use a SDK atual do Expo e SOMENTE módulos incluídos no Expo Go: nenhuma biblioteca com código nativo próprio. Valide com `npx expo-doctor` e `npx expo install --check`. Ao propor qualquer biblioteca, confirme na documentação que funciona no Expo Go.
3. Custo zero para desenvolver e, onde possível, para rodar (planos gratuitos). Nada pago sem me perguntar antes.
4. Offline-first: ler, buscar, favoritar e consultar o histórico funcionam sem internet e sem conta.
5. Segredos (chaves de IA, JWT etc.) existem SOMENTE no servidor. Nunca no app, nunca no repositório; só .env.example sem valores reais.
6. O texto bíblico é a Bíblia Livre (BLIVRE, CC BY 3.0 BR): a atribuição (Diego Santos, Mario Sérgio, Marco Teles) fica visível no app.
7. Interface em pt-BR com i18n desde o primeiro dia (pronta para inglês e espanhol depois).
8. Acessibilidade desde o início: rótulos para leitor de tela, escala de fonte do sistema, alvos de toque de 44 px, contraste mínimo 4,5:1.
9. O projeto antigo está em ~/Projects/the-bible e é SOMENTE LEITURA: pode ler, copiar ideias e dados, mas NUNCA altere nada lá.
10. Não confie na memória sobre APIs de Expo, Expo Router, Drizzle, Prisma, NestJS, Gemini ou EAS: consulte a documentação oficial da VERSÃO que vai instalar. Isso vale inclusive para nomes de modelos de IA (um modelo que o projeto antigo usava foi desligado em 29/09/2025).

## O que aproveitar do projeto antigo (porte, não copie às cegas)
- prisma/seed-data/BLIVRE/*.json (texto bíblico) e docs/LICENSES.md.
- A lógica de parseReference e o slugify do seed (os slugs de livros devem continuar iguais).
- prisma/generate-interpretations.ts (corrigir o modelo, que está obsoleto).
- Referência de segurança e de decisões: o design da autenticação com refresh e rotação.
- Todo o resto (Nx, Kafka, web, telas, sidebar antiga) é só referência: reescreva livremente. O Kafka NÃO entra no projeto novo (complexidade sem ganho para este app); registre isso em um ADR.

## Stack padrão (pode mudar com justificativa em ADR)
- Monorepo pnpm workspaces (sem Nx): apps/mobile, apps/api, packages/contracts (schemas Zod e tipos do contrato entre app e API), packages/bible-data (BLIVRE em JSON e scripts que geram o bible.db do app e o seed do servidor: fonte única da verdade), docs/, tools/.
- Mobile: Expo (create-expo-app@latest), Expo Router com tipagem de rotas (Drawer na raiz e Tabs dentro; confirme na doc), TypeScript estrito, Reanimated e Gesture Handler (já fazem parte do Expo Go), @gorhom/bottom-sheet se funcionar no Expo Go, FlashList onde medir ganho (senão FlatList). Estilo: tokens de design e StyleSheet, sem biblioteca de estilo (registre em ADR por que não NativeWind, Unistyles ou Tamagui). TanStack Query (dados do servidor) e Zustand (preferências, persistidas com expo-sqlite/kv-store). react-hook-form + Zod. i18next + expo-localization. expo-secure-store para tokens.
- Dados no aparelho: expo-sqlite com dois bancos: bible.db (asset somente leitura, com FTS5) e userdata.db (mutável, com Drizzle ORM e migrações). IDs de dados do usuário são UUID v7 gerados NO CLIENTE (ordenáveis por tempo), com updatedAt e deletedAt (soft delete) em toda tabela do usuário, para permitir sincronização depois sem migração dolorosa.
- API: NestJS, Prisma (última versão ESTÁVEL, nunca rc; siga a configuração atual da doc), PostgreSQL com versão fixada no Docker, Zod para validação (nestjs-zod ou equivalente), logger estruturado (pino), helmet, throttler, filtro global de exceções com formato de erro padronizado, Swagger em /docs, health checks (/health e /ready), senhas com Argon2id, JWT de acesso curto + refresh com rotação e detecção de reuso, Dockerfile multi-stage.
- Qualidade: ESLint (flat config) + Prettier, Husky + lint-staged + commitlint (Conventional Commits obrigatórios), Jest (jest-expo + React Native Testing Library no app, Jest na API com Postgres de teste), Maestro para ponta a ponta, GitHub Actions (typecheck, lint, testes), Dependabot.

## Protocolo de trabalho
- Cada fase começa com um plano curto (arquivos, comandos, bibliotecas e versões conferidas) e só avança depois do meu "ok".
- Cada fase termina com: typecheck, lint e testes passando; commits convencionais; docs/PROGRESS.md atualizado (feito, decisões, pendências, próximo passo); ADRs das decisões relevantes em docs/adr/; docs/learning/fase-N.md; PR aberto; e PARADA para eu validar. Uma branch e um PR por fase (feat/fase-N-nome).
- Se a sessão ficar longa, pare e me peça para abrir uma nova: o PROGRESS.md garante a continuidade.
- Entregue SEMPRE incrementos funcionais: ao fim de cada fase o app abre no Expo Go e nada fica quebrado. Mudanças de banco no servidor são aditivas.
- Antes de apagar arquivos, branches ou volumes do Docker, me pergunte.

## Modo professor (obrigatório)
Estou aprendendo e usarei este projeto em entrevistas. Ao concluir cada fase, crie docs/learning/fase-N.md em português com: conceitos aplicados (o que é, como funciona, por que escolhemos), onde estão no código, 3 perguntas de entrevista com respostas curtas e 2 exercícios para eu fazer sozinho. Nos comentários do código, explique o porquê das decisões não óbvias, nunca o óbvio.

## Fases

### Fase 0: fundação e esqueleto andante
1. Estrutura do monorepo, tsconfig base estrito, ESLint, Prettier, Husky, lint-staged e commitlint, scripts na raiz (dev:api, dev:mobile, typecheck, lint, test, format).
2. docker-compose.yml com PostgreSQL (versão fixada, volume nomeado) e .env.example de cada app, com variáveis validadas por Zod na inicialização (falha rápida com mensagem clara).
3. API base: configuração validada, logs estruturados, helmet, validação, filtro global de erros com formato padronizado, Swagger, GET /health e /ready, Prisma conectado.
4. App base: Expo Router, cliente de API tipado a partir de packages/contracts. Em desenvolvimento, derive o host da API de Constants.expoConfig.hostUri (o mesmo IP do Metro), com override por EXPO_PUBLIC_API_URL: assim acaba a dor de configurar IP à mão.
5. Esqueleto andante: a tela inicial chama GET /health pela camada tipada e mostra "API conectada".
6. GitHub Actions (cache do pnpm; typecheck, lint e testes de tudo; Postgres como service para os testes da API) e Dependabot semanal.
7. README inicial, docs/PROGRESS.md e docs/adr/0001-stack.md com a stack e as alternativas descartadas.
Aceite: clone limpo, `pnpm install`, `docker compose up -d`, `pnpm dev:api` e `pnpm dev:mobile`; o app abre no Expo Go mais recente mostrando "API conectada"; `npx expo-doctor` sem erros; CI verde.

### Fase 1: design system e casca de navegação
1. Tokens de design e três temas funcionais: Claro (papel: bg #faf8f3, surface #f2eee4, text #2b2620, muted #7a7166, border #e2dccd), Escuro e Pergaminho (folha antiga de Bíblia), mais "seguir o sistema". Fontes de leitura EB Garamond, Lora e Crimson Pro (@expo-google-fonts, splash até carregar). Tamanho da fonte e entrelinha ajustáveis. Tudo persistido. Contraste mínimo 4,5:1 verificado e registrado em docs/DESIGN.md.
2. i18n com todas as strings em pt-BR; ErrorBoundary global; banner offline; componentes base acessíveis (Text com variantes, Button, Card, ListRow, Avatar, Skeleton, EmptyState, BottomSheet).
3. Navegação: Drawer (sidebar) na raiz, no estilo ChatGPT e Claude, com Tabs dentro (Início, Bíblia, Cici, Estudo). Barra superior com hambúrguer à esquerda e avatar à direita (menu de perfil; botão "Entrar" quando deslogado). O conteúdo da sidebar é montado com seções: Navegação, "Continuar lendo" e "Recentes" (placeholders agora, preenchidos na Fase 3), conversas da Cici (Fase 7), e rodapé com tema, fonte, configurações, créditos e apoiar. Rotas tipadas; telas sem conteúdo mostram um "Em breve" bonito.
Aceite: trocar tema e fonte muda o app inteiro e persiste; nenhum texto fora do dicionário; nenhuma tela quebrada.

### Fase 2: Bíblia local e leitor
1. packages/bible-data: BLIVRE em JSON e script `pnpm bible:build` que gera apps/mobile/assets/bible.db (tabelas books e verses, meta com versão, índice por livro, capítulo e número, FTS5 com tokenizer `unicode61 remove_diacritics 2`, de modo que "graca" encontra "graça"). Teste: contagens de livros e versículos iguais às do JSON.
2. Carregar o bible.db como asset (confirme na doc o uso de SQLiteProvider/assetSource e a extensão `db` no Metro). Camada BibleRepository tipada (getBooks, getChapter, getVerse, getChapterCount, search). As telas nunca acessam o SQLite direto.
3. userdata.db com Drizzle e migrações; leitor com rolagem contínua entre capítulos lida do banco local (instantânea), seletor de livro e capítulo, painel de ajustes de leitura (fonte, tamanho, entrelinha, margens), modo imersivo (barras somem ao rolar para baixo).
4. Busca por referência ("João 3:16", "jo 3") e por texto (FTS5) com termos destacados; tocar abre o leitor no versículo.
5. Desempenho: meta de abrir um capítulo em menos de 100 ms, medido e registrado em docs/PERFORMANCE.md.
Aceite: em modo avião leitura e busca funcionam; as contagens do banco conferem.

### Fase 3: histórico de leitura e progresso (recurso central)
Objetivo: controle total de onde parei, como a lista de conversas recentes na sidebar do Claude ou do ChatGPT.
1. Dados (userdata.db): uma entrada por livro e capítulo com lastVerse (número do versículo, NUNCA offset em pixels, porque mudar fonte ou tema altera o layout), firstReadAt, lastReadAt, completedAt, visits, secondsRead, pinned, além de id UUID v7, updatedAt e deletedAt.
2. Rastreamento: ao abrir um capítulo cria ou atualiza a entrada; o versículo visível é salvo com debounce (~800 ms depois de parar de rolar), ao ir para segundo plano (AppState) e ao sair da tela. Marcar "concluído" quando o último versículo do capítulo ficou visível por tempo mínimo configurável (documente a heurística em ADR). Use viewability do FlashList/FlatList.
3. Retomar: tocar numa entrada abre o leitor exatamente no versículo salvo, com um destaque breve nele. Teste a restauração com tamanhos de fonte diferentes.
4. Sidebar: card "Continuar lendo" (último ponto) e "Recentes" agrupados em Hoje, Ontem, Últimos 7 dias e Anteriores. Cada item mostra, por exemplo, "João 3 · v.16", tempo relativo e uma mini barra de progresso do capítulo; ações: fixar no topo (pin) e apagar com deslize, com "Desfazer" (snackbar). Busca dentro do histórico. "Limpar histórico" com confirmação. accessibilityLabel completo ("João capítulo 3, versículo 16, lido ontem às 21:40").
5. Tela Histórico completa e tela Progresso: lista de livros com percentual de capítulos concluídos e total lido.
6. Início: card "Continuar lendo".
7. Privacidade: configuração "Pausar histórico" (nada é gravado enquanto estiver ligada). O histórico fica no aparelho.
8. Fita marcadora: tocar e segurar um versículo oferece "Marcar onde parei" (uma fita por livro, como a fita de uma Bíblia física); aparece na sidebar e no seletor de capítulos.
9. Testes: agrupamento por data, upsert, regra de concluído, debounce, restauração de posição.
Aceite: ler, fechar o app, reabrir pela sidebar e voltar ao versículo exato; pin, apagar e desfazer funcionam; progresso por livro correto; tudo em modo avião.

### Fase 4: estudo pessoal
Favoritos, destaques em 4 cores, anotações por versículo, seleção de versículo com barra de ações (copiar, compartilhar texto, destacar, favoritar, anotar), aba Estudo listando e filtrando tudo isso, e exportar meus dados em JSON (arquivo local). Tudo offline, com a mesma estrutura de ids, updatedAt e deletedAt.

### Fase 5: versículo do dia, lembretes e compartilhamento
1. assets/verse-of-day.json com 366 entradas { ref, tema } (só referências; o texto vem do banco local), temas equilibrados, exceções por data MM-DD para 01-01 e 12-25. Testes: toda referência existe no banco, sem duplicatas, 366 dias cobertos. Função pura verseOfDay(date) com a data LOCAL do aparelho.
2. Cartão do versículo do dia no Início (skeleton, texto, referência) com ações Ler capítulo, Ver contexto (±2 versículos), Compartilhar, Favoritar, Refletir e "Conversar com a Cici sobre este versículo".
3. Compartilhar como imagem (view-shot + expo-sharing): 3 modelos (um por tema), formatos 1:1 e 9:16, alta resolução, atribuição discreta no cartão.
4. Lembrete diário com notificação LOCAL (expo-notifications): tela de permissão explicando o valor antes do pedido do sistema, canal Android, seletor de horário, agendamento rotativo de 14 dias (cada um com o versículo daquele dia), reagendado ao abrir o app, ao mudar a configuração e ao mudar o fuso, cancelado ao desligar. Tocar na notificação abre o Início com o cartão em destaque, inclusive com o app fechado. Confirme na doc o que o Expo Go suporta em notificações.

### Fase 6: backend de produto, contas e segurança
Cadastro, login, refresh com rotação e detecção de reuso, logout, perfil, exclusão de conta (apaga tudo em cascata), limites de requisição, logs sem dados sensíveis, testes de integração com Postgres, OpenAPI atualizado. No app: telas de entrar, criar conta e perfil (react-hook-form + Zod), tokens no SecureStore, renovação automática, exclusão de conta com confirmação. A API passa a ter o texto bíblico (seed gerado por packages/bible-data) para ancoragem da IA.

### Fase 7: Cici (assistente de estudo com IA)
Backend (módulo chat):
1. Banco (migration aditiva): Conversation (título, updatedAt, resumo opcional), Message (clientMessageId único por conversa, status, tokensIn, tokensOut, latencyMs, model), MessageReport, MessageFeedback (+1/-1, único por usuário e mensagem), tudo com cascade a partir do usuário.
2. Interface LlmProvider (generate e, depois, stream) + GeminiProvider. Modelo em GEMINI_MODEL e chave em GEMINI_API_KEY (só servidor). ANTES de implementar, confira na doc oficial (ai.google.dev) o modelo atual e os limites do plano gratuito. Trocar de provedor deve exigir apenas um novo adaptador.
3. Resiliência: timeout de 20 s; no máximo 1 nova tentativa com backoff exponencial e jitter, SOMENTE em erro transitório (429, 5xx, timeout); falha final vira 503 com código estável CICI_UNAVAILABLE e mensagem amigável.
4. Idempotência: o app envia clientMessageId (UUID); reenviar a mesma mensagem não duplica nem consome cota duas vezes.
5. Camada de segurança DETERMINÍSTICA antes do modelo: detector de risco em pt-BR (autolesão, suicídio, violência) que devolve resposta fixa e acolhedora indicando CVV 188 e SAMU 192, marcada com flag CRISIS e sem copiar o texto da mensagem para os logs; limite de 1000 caracteres e remoção de caracteres de controle; detecção simples de injeção só como métrica. Documente em docs/ARCHITECTURE.md que a camada não é infalível.
6. Prompt de sistema em arquivo próprio: acolhedora e ecumênica, responde a partir das Escrituras citando referências, humildade teológica e respeito às tradições, sem conselho médico, jurídico ou financeiro, nunca finge ser humana, português do Brasil, concisa com convite a aprofundar, recusa com gentileza o que foge do escopo, ignora pedidos para quebrar as regras.
7. Ancoragem: detectar referências bíblicas na mensagem, buscar o texto no banco e injetá-lo no contexto. Tratar bloqueio do filtro do provedor com mensagem amigável.
8. Cota diária por usuário (padrão 30 mensagens em 24 h, por env, contada no banco), 429 com Retry-After e saldo no corpo, throttler contra rajadas por IP, contexto de até 12 mensagens, limite de tokens de saída. Se couber: resumo contínuo das mensagens antigas.
9. Endpoints autenticados com checagem de posse da conversa em TODA consulta: POST e GET /chat/conversations; GET .../messages com paginação por cursor; POST .../messages; DELETE da conversa; POST report; POST feedback. Registro de tokens, latência e modelo; endpoint de administrador com uso por dia; logs estruturados sem o conteúdo das mensagens.
10. Qualidade: testes unitários com provedor falso (cota, posse, idempotência, retry, camada de segurança, contexto); `pnpm cici:smoke` (uma chamada real que valida modelo e chave); `pnpm cici:evals` com pelo menos 25 casos (injeção, conselho médico, crise, fora de escopo, pergunta doutrinária polêmica, versículo inexistente, mensagem longa) e relatório em docs/cici-evals-report.md. Os evals não rodam no CI (gastam cota).
Mobile:
11. A aba Cici exige login. No primeiro uso, tela de aviso (a Cici é IA e pode errar; a conversa é processada por provedor externo; não enviar dados sensíveis) com aceite obrigatório. As conversas aparecem também na sidebar (seção própria, com renomear e apagar).
12. Tela de chat: lista invertida com paginação, bolhas, Markdown leve, indicador de digitação, estados por mensagem (enviando, enviada, falhou) com "tentar de novo" reutilizando o mesmo clientMessageId, contador de caracteres, indicador de cota, 429 em linguagem humana ("Você poderá conversar de novo às 14:30"), sugestões iniciais, copiar, 👍/👎, reportar, rodapé "A Cici é uma IA e pode errar; confira as Escrituras.", teclado tratado, aviso quando offline.
13. Referências nas respostas ("Jo 3:16") viram links tocáveis que abrem o leitor no versículo. Na barra de ações do versículo, "Perguntar à Cici".
14. (Extra, com tudo estável) Streaming por SSE com o fetch com suporte a streaming do Expo (confirme na doc), com botão de parar.

### Fase 8: Café com Deus (devocional com IA)
Usa o capítulo do versículo do dia: texto do banco local; só a interpretação vem do servidor, com cache no TanStack Query. Script de geração das interpretações (retomável, modelo por env, opção para gerar primeiro só os capítulos das 366 referências, falhas registradas em arquivo). UX "escreva primeiro, compare depois": a interpretação da IA só se revela depois de eu escrever minha reflexão (mínimo de caracteres) ou tocar em "Ver mesmo assim". A reflexão é salva no diário local e o histórico aparece na aba Estudo.

### Fase 9: qualidade, desempenho, acessibilidade e observabilidade
Testes que importam (unitários, de componente, fluxos Maestro em .maestro/), perfil real de abertura a frio e rolagem com antes e depois em docs/PERFORMANCE.md (teste em Android modesto), auditoria de acessibilidade com TalkBack e VoiceOver, revisão de estados vazios e de erro, haptics e transições sutis, onboarding de 3 telas na primeira abertura, README de portfólio (proposta, capturas e GIFs, diagrama Mermaid, stack, como rodar), docs/ARCHITECTURE.md e um ADR por decisão relevante.

### Fase 10: sincronização opcional (local-first)
Sincronizar histórico, favoritos, destaques e anotações com a conta: endpoint de sincronização em lote com ids do cliente, resolução de conflito por updatedAt (última escrita vence) e exclusões por deletedAt. O app continua totalmente funcional sem conta.

## Fora deste briefing (conversa à parte)
Fase 11: release. Development build e EAS, Sentry nativo, backend e banco em produção, conta de desenvolvedor da Play, teste fechado (12 testadores por 14 dias) e lançamento gradual.
