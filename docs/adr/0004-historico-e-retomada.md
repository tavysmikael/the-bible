# ADR 0004 — Histórico local por versículo e conclusão heurística

Estado: aceito em 19/12/2026.

## Decisão

Uma linha de `reading_history` por livro/capítulo, protegida por índice único, registra posição, primeira/última leitura, visitas, segundos em primeiro plano, pin e conclusão. `ribbons` mantém uma fita por livro. IDs UUID v7 são gerados no aparelho com uuid 14.0.3 e aleatoriedade de expo-crypto 58.0.9, incluído no Go. Ambas as tabelas têm updatedAt e deletedAt. Migração 0001 é aditiva e preserva preferências e metadados existentes.

A posição é o número do versículo. O leitor carrega o capítulo e rola para seu índice, com nova tentativa se a linha ainda não foi medida. Um destaque breve confirma o destino. Enquanto esse destino não estiver visível, callbacks da rolagem inicial não substituem o ponto restaurado. Catálogo, busca e leitor têm identidades de lista distintas; a RN não permite alterar dinamicamente a nulidade do callback de viewability na mesma FlatList.

Viewability considera pelo menos 50% do item por 200 ms. O primeiro versículo visível define o ponto. O rastreador aguarda 800 ms de estabilidade antes de persistir, e descarrega ao desfocar ou entrar em inactive/background. Usa relógio monotônico para duração; datas de auditoria usam o relógio civil. Um capítulo é concluído quando seu último versículo fica continuamente visível durante 2 segundos. Configurações permitem 1, 2, 5 ou 10 segundos. Sair da região ou suspender cancela esse cronômetro. Conclusão anterior não é desfeita por reler um trecho.

**A conclusão é uma heurística de exposição, não prova de leitura ou compreensão.** Versículos muito altos com escala máxima podem exigir ajuste da rolagem para atingir o limiar; a auditoria física avaliará esse caso. Não inferimos conclusão pela porcentagem de pixels do capítulo nem por tocar em um resultado.

Visitas contam abertura explícita de capítulo ou entrada em outro capítulo pela rolagem; retornar de um painel ou do segundo plano retoma o relógio sem incrementar visitas.

Rastreamento fica suspenso com a aba desfocada, app em segundo plano, Drawer, busca ou painéis abertos. Pausar histórico também cancela eventos e descarta leituras pendentes da fila. Pin, exclusão e fitas continuam disponíveis como ações explícitas do usuário. Fitas são independentes do histórico e são preservadas ao limpar histórico.

O repository concentra Drizzle e transações; a tela não consulta SQLite. O store serializa operações síncronas, atualiza assinantes com useSyncExternalStore e retém operações que falharam para nova tentativa enquanto o processo permanece aberto. Falha é exibida; não prometemos salvar a fila em caso de encerramento forçado sem disco disponível. A recuperação não repete uma escrita já concluída só porque a leitura do snapshot falhou.

Exclusão é lógica; desfazer tem janela visual de 8 segundos e restaura somente linhas com o mesmo marcador de exclusão. Retomar ou excluir novamente invalida o desfazer antigo. Reabrir um capítulo apagado reutiliza a identidade e reinicia suas estatísticas. Agrupamento usa limites de dias locais e calendário, evitando assumir dias de 24 horas em mudanças de fuso/horário. Fixados aparecem antes dos grupos de data; continuar lendo usa a leitura mais recente, independentemente de pin.

## Verificação e limites

Testes usam o migrador e driver oficiais com SQLite real; relógio controlado verifica debounce, permanência, pausa e saída. Componentes cobrem pin/apagar/desfazer/busca/progresso e a referência/índice restaurados com duas fontes. A ponte SQLite de testes não substitui o driver nativo. Gestos, fechamento/reabertura real e TalkBack/VoiceOver permanecem no roteiro físico; não foram executados pelo agente.

## Fontes oficiais

- [UUID 14.0.3](https://github.com/uuidjs/uuid/tree/v14.0.3)
- [Expo Crypto SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/crypto/)
- [FlatList RN 0.88](https://reactnative.dev/docs/0.88/flatlist)
- [AppState RN 0.88](https://reactnative.dev/docs/0.88/appstate)
- [Swipeable RNGH 3](https://docs.swmansion.com/react-native-gesture-handler/docs/components/reanimated_swipeable/)
