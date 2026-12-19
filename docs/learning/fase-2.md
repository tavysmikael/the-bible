# Fase 2 — Bíblia local e leitor

## Conceitos aplicados

**Offline-first** significa que a operação principal usa dados no aparelho. O bundle inclui `bible.db`; ler e pesquisar não fazem chamadas à API. O servidor não é requisito para usar a Bíblia.

**Fonte única e derivados**: os JSONs são a origem editorial, e o script em `packages/bible-data/scripts/build-bible.ts` transforma-os em SQLite e seed do servidor. Validação Zod, transação e comparação de todos os versículos evitam divergência silenciosa. O hash identifica versões do asset.

**FTS5** é um índice invertido especializado em texto. O tokenizer normaliza acentos; “graca” encontra “graça”. Parâmetros SQL não bastam para controlar a linguagem MATCH: o repository também cita cada termo. Marcadores de destaque viram texto nativo seguro.

**Repository** em `packages/bible-data/src/repository.ts` concentra consultas e contratos. O provider em `apps/mobile/src/db/bible-provider.tsx` adapta Expo SQLite; o teste usa SQLite Node. A mesma lógica é exercitada sem exigir um emulador para cada teste.

**Dois bancos** isolam conteúdo publicado e dados pessoais. A conexão da Bíblia é query_only; `userdata.db` recebe migrações Drizzle sem substituir a tabela de preferências. Migrações são histórico aditivo, não instruções para recriar o banco em cada abertura.

**Virtualização e identidade**: FlatList monta uma janela das linhas. A referência usa livro/capítulo/versículo, que continua válida depois de alterar fonte e margem. Pixels são uma consequência do layout e não identificam o trecho bíblico. Leitor e busca estão em `apps/mobile/src/features/bible/`.

**Testes em camadas**: comparamos o banco inteiro à fonte, testamos a busca real e o migrador oficial; componentes testam interações com mocks das fronteiras nativas. Bundle não prova que um gesto funciona no aparelho.

## Perguntas de entrevista

1. Por que dois bancos? Conteúdo é publicado e substituível; dados pessoais são mutáveis e precisam sobreviver a atualizações e migrações.
2. Por que usar FTS5 em vez de LIKE? FTS indexa termos e normaliza acentos; evita varrer todos os versículos para cada busca e oferece ranking/destaque.
3. Por que um teste Node não comprova desempenho Android? CPU, bridge nativa, armazenamento e renderização são diferentes; a medição isolada serve como linha de base.

## Exercícios

1. Acrescente testes de referências com livros numerados e explique por que Jó 3 e Jo 3 não devem resolver para o mesmo livro.
2. Meça no aparelho o intervalo entre selecionar um capítulo e ver seu primeiro versículo. Repita com fonte máxima, em modo avião, e registre mediana e p95 sem confundir consulta com renderização.
