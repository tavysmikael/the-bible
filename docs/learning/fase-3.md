# Fase 3 — Histórico, progresso e fitas

## Conceitos aplicados

**Identidade semântica:** livro, capítulo e versículo identificam um trecho; pixels identificam um layout que muda com fonte e escala do sistema. `readingHref` em `apps/mobile/src/features/history/grouping.ts` transforma o ponto persistido em rota tipada. O leitor espera o alvo ficar visível antes de aceitar novos callbacks.

**Upsert e unicidade:** o índice por livro/capítulo impede duplicação; o repository em `apps/mobile/src/features/history/repository.ts` mantém identidade, primeira leitura e estatísticas dentro de transação. UUID v7 é criado no cliente e permite sincronização futura sem trocar a chave. Atualizações e exclusões têm marcas temporais.

**Máquina de estados:** `tracker.ts` separa aberto, visível, suspenso e pausado da interface. Debounce reduz gravações durante rolagem. O temporizador de conclusão é independente: só conclui depois de exposição contínua do último versículo. O hook conecta esse comportamento ao foco, Drawer e AppState.

**Heurística explícita:** ficar visível não significa compreender. Registramos a regra e seus limites no ADR 0004 e permitimos ajustar a permanência. Usamos relógio monotônico para medir duração e calendário local para agrupar Hoje/Ontem, sem assumir que todo dia dura 24 horas.

**Soft delete e desfazer:** apagar grava deletedAt, sem destruir a identidade. O token de exclusão impede que um desfazer antigo sobrescreva uma leitura ou exclusão posterior. Limpar histórico preserva fitas, que representam uma escolha manual independente.

**Estado externo e recuperação:** `store.ts` notifica os componentes com useSyncExternalStore após operações locais. A fila conserva a ordem em falhas e permite tentar novamente; a opção de privacidade descarta leituras pendentes. Persistência local ainda pode falhar: a interface comunica o erro e não promete recuperar dados que nunca chegaram ao disco.

**Testes por responsabilidade:** scripts testam SQL e migrações reais; testes do rastreador controlam o relógio; componentes verificam ações e destinos. Os testes de fonte verificam o índice do versículo pedido, sem alegar validar pixels em um aparelho.

## Onde encontrar

- `apps/mobile/src/db/userdata/schema.ts` e `drizzle/0001_reading_history.sql`: dados e migração.
- `apps/mobile/src/features/history/`: repository, store, rastreador, agrupamento, configurações e interface.
- `apps/mobile/src/features/bible/bible-screen.tsx`: viewability, posicionamento e fita por toque longo.
- `apps/mobile/scripts/history.test.ts`: testes com SQLite real.
- `apps/mobile/src/components/navigation/drawer-content.tsx`: recentes, continuar e fitas.

## Perguntas de entrevista

1. Por que debounce não deve ser a única estratégia de salvamento? O app pode sair antes de vencer o prazo; foco e AppState também precisam descarregar a posição atual.
2. Como evitar que desfazer restaure uma versão antiga? Condicionar a restauração ao mesmo marcador de exclusão, além da identidade da linha.
3. Por que separar tempo civil e monotônico? Datas servem para apresentação/sincronização; duração não deve saltar quando o usuário muda o relógio.

## Exercícios

1. Adicione um teste que atravessa a meia-noite local e outro que verifica a ordenação de um item fixado muito antigo.
2. Em um Android, retome João 3:16 com fontes mínima e máxima, abra o Drawer e pause o histórico. Confirme no banco que posição/tempo não avançaram durante a pausa e documente as diferenças observadas com TalkBack.
