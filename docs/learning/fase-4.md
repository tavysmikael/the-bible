# Fase 4 — Estudo pessoal e exportação

## Conceitos aplicados

**Agregado por versículo:** favorito, destaque e anotação pertencem ao mesmo trecho. `verse_study` no schema de userdata reúne essas informações em uma linha com índice único. A transação em `features/study/repository.ts` altera somente a escolha solicitada e preserva as demais. Isso evita perder uma nota ao remover um favorito.

**Rascunho e dado salvo:** `verse-actions.tsx` mantém o texto digitado separado do registro persistido. Salvar valida o limite e escreve; cancelar conserva a nota original. Favoritos e cores, por serem escolhas simples, são imediatos. Erros são exibidos e operações podem ser tentadas novamente.

**Soft delete:** quando não sobra favorito, cor ou texto, deletedAt registra a remoção. O ID permanece para sincronização futura. Reativar uma referência não deve recuperar um texto que foi apagado. Os scripts de teste verificam esse ciclo com SQLite real.

**Filtro local:** `highlights.ts` combina categoria e busca normalizada por acentos. Nenhuma pesquisa de anotações vai para a rede. O leitor usa um Map por referência para consultar destaques sem percorrer todas as anotações em cada versículo renderizado.

**Acessibilidade e cores:** cores suaves no tema claro precisam de equivalentes no escuro. Um texto secundário que funciona sobre papel pode falhar sobre rosa. Usamos texto principal sobre os destaques e testamos as 12 combinações. Rótulos e estado selecionado também descrevem a escolha.

**Exportação versionada:** `export-model.ts` define um envelope com versão e data; `export-file.ts` cria um arquivo no aparelho e o compartilha pelo sistema. A exportação inclui tombstones para preservar o histórico de mudanças, sem tokens ou chaves. Um leitor/importador futuro poderá escolher a migração pelo número da versão.

**Ordenação assíncrona:** a API atual de File.write retorna Promise. Abrir o compartilhamento antes de aguardar a escrita permite que outro aplicativo leia um arquivo incompleto. Os testes controlam essa promessa para provar que o seletor só é aberto depois da gravação e que erros impedem compartilhamento.

## Onde encontrar

- `apps/mobile/drizzle/0002_personal_study.sql`: migração aditiva.
- `apps/mobile/src/features/study/`: persistência, estado, painel, filtros e exportação.
- `apps/mobile/src/features/bible/bible-screen.tsx`: destaques e abertura das ações.
- `apps/mobile/scripts/study.test.ts`: integridade, filtros, tombstones, exportação e contraste.

## Perguntas de entrevista

1. Por que não salvar todo o formulário a cada toque? Um snapshot antigo pode sobrescrever campos alterados por outra ação; a transação aplica a alteração ao registro atual.
2. Qual a diferença entre criar e compartilhar um arquivo? Criar grava localmente; compartilhar delega a transferência ao sistema e à escolha do usuário. Cancelar não significa erro de gravação.
3. Por que JSON precisa de versão? O formato pode evoluir; uma versão explícita permite detectar e migrar backups antigos com segurança.

## Exercícios

1. Acrescente um filtro que mostra anotações contendo uma palavra exata, preservando busca sem acentos, e teste entradas com pontuação.
2. Exporte dados em um aparelho, abra o JSON e identifique uma entrada ativa e uma exclusão lógica. Explique como um importador distinguiria as duas sem recriar itens apagados.
