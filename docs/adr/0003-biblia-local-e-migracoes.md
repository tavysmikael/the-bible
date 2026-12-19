# ADR 0003 — Bíblia local e migrações independentes

- Estado: aceito em 18/12/2026.
- Contexto: leitura e busca precisam funcionar sem rede e sem conta; preferências existentes não podem ser perdidas.

## Decisão

A fonte única são os 66 JSONs BLIVRE preservados em `packages/bible-data/data`. `pnpm bible:build` valida a fonte com Zod e gera o asset SQLite e o seed JSON do servidor, sem alterar o legado. Node 24.20 fornece SQLite e FTS5 sem dependência nativa adicional. Cada texto e slug é comparado à fonte nos testes. O hash SHA-256 identifica a versão dos dados; não é usado como mecanismo de autenticação.

`bible.db` contém livros, versículos, metadados e FTS5 com `unicode61 remove_diacritics 2`. A busca cita termos na linguagem MATCH e usa parâmetros SQL; marcadores de destaque viram spans Text, nunca HTML. O repository é compartilhado e valida resultados. As telas não executam SQL. Abreviações exatas precedem a remoção de acentos: Jo e Jó representam livros diferentes.

SQLiteProvider importa o asset em diretório versionado pelo hash e a conexão habilita `query_only`. Isso impede escritas nesta conexão, sem alegar proteção do sistema de arquivos. A troca da versão usa outro diretório e não apaga dados anteriores. Metro inclui a extensão db; o require estático é uma exceção local documentada de lint para assets.

`userdata.db` mantém a tabela de preferências do SQLite KV e recebe migrações aditivas do Drizzle ORM 0.45.4 estável / Kit 0.31.11. A primeira tabela é somente metadado interno; tabelas de domínio com UUID v7, updatedAt e deletedAt entram nas fases seguintes. SQL, journal e snapshot são versionados. Um script TypeScript empacota SQL em módulo TS; evita o gerador JS do Kit e plugins Babel. O migrador oficial é testado contra SQLite real por uma ponte da API síncrona Expo, incluindo rollback e repetição. Esse teste não substitui o runtime nativo do Go.

FlatList atende a lista de versículos sem nova dependência; FlashList só será adotada com ganho medido. A janela mantém até cinco capítulos; consultas são paginadas por capítulo. A busca aguarda 250 ms e ignora respostas antigas. A navegação posiciona pelo versículo e tenta novamente quando a linha ainda não foi medida. Modo imersivo segue a direção da rolagem, permite recuperar controles e é desativado com leitor de tela.

## Compatibilidade e consequências

SDK 58 atualizado para Expo 58.1.4 / Router 58.1.1, SQLite 58.0.19 e demais patches da matriz oficial; Expo Doctor e install --check verificam compatibilidade. Drizzle é JavaScript/TypeScript sobre expo-sqlite, sem módulo nativo próprio. `pnpm install` gera os derivados ignorados; o checkout limpo não depende de banco binário comitado. Incremento do schema dos assets exigirá atualizar a versão e o diretório. Preferências v1 recebem margem padrão de 24 sem descartar valores existentes.

O benchmark Node mede consultas e validação; abertura/renderização no Android modesto e rolagem com mudanças de fonte precisam de medição física. Não inferimos aceite no Go a partir do bundle.

## Fontes oficiais

- [SQLite SDK 58 e inclusão no Expo Go](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/)
- [Expo Go atual](https://expo.dev/go)
- [Drizzle com Expo SQLite](https://orm.drizzle.team/docs/connect-expo-sqlite)
- [Migrador estável 0.45.4](https://github.com/drizzle-team/drizzle-orm/blob/0.45.4/drizzle-orm/src/expo-sqlite/migrator.ts)
- [FTS5](https://www.sqlite.org/fts5.html)
- [SQLite query_only](https://www.sqlite.org/pragma.html#pragma_query_only)
- [SQLite no Node 24](https://nodejs.org/docs/latest-v24.x/api/sqlite.html)
