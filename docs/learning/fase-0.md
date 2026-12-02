# Fase 0 — Fundação e esqueleto andante

## O que construímos

Um esqueleto andante é um caminho pequeno, mas completo: a tela faz uma requisição de verdade, a API responde por um contrato conhecido e o banco pode ser consultado. Isso testa cedo as conexões entre camadas antes de investir em muitas telas.

## Conceitos aplicados

### Monorepo e workspaces

Um repositório guarda vários pacotes com responsabilidades separadas. pnpm workspaces conecta dependências locais por workspace:*, sem publicar no npm. O app e a API importam contratos sem duplicar schemas. Veja [workspaces](../../pnpm-workspace.yaml), [scripts](../../package.json) e [contratos](../../packages/contracts/src/index.ts).

Escolhemos workspaces sem Nx porque o projeto ainda não precisa de orquestração adicional. O lockfile registra as versões transitivas e permite instalação reproduzível.

### Tipos estáticos e validação em tempo de execução

TypeScript verifica o código antes de executá-lo. Ele não garante que uma resposta HTTP tem a forma prometida. Zod valida valores desconhecidos e deriva tipos do mesmo schema. Veja [contratos](../../packages/contracts/src/index.ts), [cliente](../../apps/mobile/src/api/client.ts) e [ambiente da API](../../apps/api/src/config.ts).

Usamos strict, noUncheckedIndexedAccess e exactOptionalPropertyTypes para tornar casos ausentes explícitos. O parser antigo foi portado com verificações de índices e números positivos em [bible-data](../../packages/bible-data/src/index.ts).

### Liveness e readiness

Liveness responde se o processo está ativo; readiness responde se pode atender requisições que dependem do banco. Se PostgreSQL parar, health continua saudável e ready retorna 503. Isso permite uma infraestrutura retirar a instância do tráfego sem reiniciá-la desnecessariamente. Veja [controller](../../apps/api/src/health.controller.ts) e [teste HTTP](../../apps/api/test/health.integration.spec.ts).

### Inversão de dependência e ciclo de vida

Nest injeta configuração e serviço de banco no controller. O controller não constrói conexões. A mesma instância administra o pool, e o desligamento fecha conexões. Veja [PrismaService](../../apps/api/src/prisma.service.ts) e [AppModule](../../apps/api/src/app.module.ts).

Prisma 7 gera o cliente a partir do schema e exige adapter do driver. Fixamos uma versão estável em vez de aceitar latest cegamente. Tabelas de usuários entram só na fase de contas.

### Configuração segura e observabilidade

Configuração inválida falha cedo e informa os campos problemáticos, sem expor senhas. Credenciais locais são geradas fora do Git e preservadas nas reinstalações. Erros HTTP têm código estável e requestId, útil para correlacionar com logs estruturados. Veja [setup](../../tools/setup-env.ts), [filtro](../../apps/api/src/error.filter.ts) e [logs](../../apps/api/src/logger.ts).

Pino produz JSON, adequado para filtros e agregação. Não gravamos corpo, cabeçalhos de autenticação ou mensagens originais de erro do banco.

### Estado remoto, idioma e acessibilidade

TanStack Query diferencia carregamento, erro e sucesso. O estado “API conectada” só aparece depois de resposta válida. A tela oferece nova tentativa e mantém strings no dicionário i18n. Textos acompanham a escala do sistema, controles têm pelo menos 44 px e o status anuncia mudanças ao leitor de tela. Veja [tela](../../apps/mobile/src/features/home/home-screen.tsx) e [dicionário](../../apps/mobile/src/i18n/index.ts).

O IP do Metro é também o host provável da API na rede local; isso poupa configuração manual. O override continua necessário em produção e com túneis. Veja [resolvedor](../../apps/mobile/src/config/api-url.ts).

### Testes e integração contínua

Testes unitários cobrem regras pequenas e falhas de configuração. Testes de componente observam o que a pessoa vê e permitem clicar em tentar novamente. A integração sobe a API compilada, usa HTTP real e consulta PostgreSQL. Não simulamos o banco no cenário feliz. Veja [CI](../../.github/workflows/ci.yml).

Hooks locais dão feedback cedo, mas podem ser ignorados; por isso CI repete as verificações. Conventional Commits ajudam a entender a intenção do histórico.

## Três perguntas de entrevista

1. **Por que compartilhar schemas, não apenas interfaces?** Interfaces desaparecem ao compilar; schemas verificam dados externos em tempo de execução e também derivam os tipos.
2. **Por que health não deve depender do banco?** Uma indisponibilidade do banco não significa que reiniciar a API vai resolver o problema. Readiness cobre essa dependência separadamente.
3. **Por que não colocar uma chave de IA em EXPO_PUBLIC_API_KEY?** Variáveis públicas entram no bundle e podem ser recuperadas. O servidor deve custodiar a chave e aplicar autenticação, limites e regras de uso.

## Dois exercícios

1. Sem mudar o contrato de saúde, acrescente um teste para uma URL de API IPv6 com caminho base. Explique quais partes são host, porta e pathname e por que produção não deve adivinhar uma URL.
2. Faça uma alteração local no contrato, execute os testes e observe quais camadas precisam mudar. Depois reverta seu exercício. Explique a diferença entre erro de compilação e rejeição do payload por Zod.

## Limites deste incremento

Leitura offline, navegação completa, preferências, contas e IA ainda não estão implementadas. Não há necessidade de login para a tela inicial. Validação em Expo Go físico, leitores de tela e CI remoto precisa de evidência própria; testes de componente e bundle Android não substituem essas verificações.
