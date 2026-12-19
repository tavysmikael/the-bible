# Plano da Fase 4 — estudo pessoal offline

Autorizado pela instrução geral do usuário, reiterada em 19/12/2026. A branch parte do incremento validado da Fase 3; seu PR será integrado primeiro, preservando uma branch e um PR por fase.

## Incremento

- Migração aditiva em `apps/mobile/drizzle/` e schema userdata para estudo por versículo: UUID v7 do cliente, favorito, quatro cores de destaque, nota, updatedAt e deletedAt. Um registro por livro/capítulo/versículo; remover a última informação faz soft delete.
- `src/features/study/`: repository, store, provider e painel de ações: copiar, compartilhar texto com atribuição, favoritar, destacar, anotar e marcar fita. O leitor usa a cor salva. Notas têm limite e salvamento explícito; cancelar preserva o conteúdo anterior.
- Aba Estudo com filtros favoritos/destaques/anotações, busca e retorno ao leitor. Exportar dados pessoais em JSON versionado, arquivo local e seletor de compartilhamento do sistema, sem upload automático.
- Reutilizar Drizzle 0.45.4, uuid 14.0.3, Zod, componentes e SDK 58. Acrescentar somente módulos do Expo Go: expo-clipboard 58.0.4, expo-file-system 58.0.18 e expo-sharing 58.0.24, conforme documentação da SDK 58 consultada em 19/12/2026. Usar exportação de arquivos, sem extensão nativa de recebimento.

## Comandos e testes

`pnpm --filter @biblia/mobile exec expo install expo-clipboard expo-file-system expo-sharing --pnpm`; geração/bundle de migrações. Testar unicidade, tombstones, edição sem perder favoritos, filtros, cores/contraste e formato de exportação. Rodar tipos, lint, formatação, suíte completa com PostgreSQL, build, bundle Android, Expo Doctor e install --check; registrar ADR, aprendizado e progresso, abrir PR e verificar CI.

## Fontes oficiais

- [Clipboard SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/clipboard/)
- [FileSystem SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/filesystem/)
- [Sharing SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/sharing/)
