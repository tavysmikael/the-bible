# ADR 0005 — Estudo por versículo e exportação local

Estado: aceito em 19/12/2026.

## Modelo e persistência

`verse_study` mantém uma linha por livro/capítulo/versículo com UUID v7 do cliente, favorito, cor opcional, anotação, updatedAt e deletedAt. A migração 0002 é aditiva. Favoritos, cores e notas coexistem: editar um campo lê e preserva os demais dentro de transação. Remover a última informação faz soft delete; voltar a estudar o versículo reutiliza a identidade sem ressuscitar texto removido.

Escolhemos uma tabela de agregado por versículo, em vez de três tabelas, para evitar joins e conflitos artificiais entre ações da mesma tela. O texto e o nome do livro são um snapshot de apresentação da fonte local, nunca uma alteração do banco bíblico somente leitura. Uma nova edição da fonte deverá reconciliar esses snapshots. A sincronização futura também deverá tratar a unicidade lógica quando dois aparelhos criarem IDs diferentes para a mesma referência.

Notas aceitam até 10.000 caracteres, com salvamento explícito. Cancelar não persiste o rascunho; favoritos e cores são imediatos. Falhas mantêm operações em fila durante o processo e mostram recuperação. A fila não substitui um log durável em caso de disco indisponível e encerramento forçado.

## Interface e acessibilidade

Toque longo e ação de acessibilidade abrem o painel de copiar, compartilhar texto, favoritar, destacar, anotar e marcar fita. O teclado do painel usa BottomSheetTextInput do componente já existente; o scroll permite acionar botões com o teclado aberto. A aba Estudo filtra por favoritos, destaques e notas, pesquisa sem acentos e retorna ao versículo.

Quatro cores (âmbar, rosa, verde e azul) têm paletas para os três temas. O texto sobre destaque usa cor principal, inclusive números dos versículos e indicação de favorito, pois a cor secundária nem sempre atende 4,5:1 nesses fundos. Testes calculam contraste das 12 combinações; seleção também tem rótulo/estado, sem depender apenas da cor.

## Exportação e compartilhamento

expo-clipboard 58.0.4, expo-file-system 58.0.18 e expo-sharing 58.0.24 são módulos incluídos no Expo Go SDK 58. Usamos somente compartilhamento de saída; sem plugin/extensão nativa de recebimento. Copiar/compartilhar versículos inclui BLIVRE, autores e licença.

Exportação cria JSON com formato `biblia-de-bolso`, versão 1, data ISO e dados de estudo, histórico, fitas e preferências, incluindo tombstones. Não inclui credenciais e não chama a API. Dados com gravações pendentes bloqueiam exportação para não gerar um backup silenciosamente incompleto. A versão prepara futuras migrações/importação; importação não entra nesta fase.

O arquivo fica em Paths.document, com nome próprio, e a escrita assíncrona é aguardada antes de abrir o compartilhamento. A API atual File.write retorna Promise; File.create prepara o arquivo. Falha na escrita impede compartilhar conteúdo incompleto. O usuário escolhe o destino no sistema. Se compartilhar não estiver disponível, o arquivo local permanece; cancelamento do seletor não é anunciado como compartilhamento bem-sucedido. Não há exclusão automática de arquivos exportados.

## Fontes oficiais

- [Clipboard SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/clipboard/)
- [FileSystem SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/filesystem/)
- [Sharing SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/sharing/)
- [BottomSheetTextInput v5](https://gorhom.dev/react-native-bottom-sheet/components/bottomsheettextinput)
