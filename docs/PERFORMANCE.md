# Desempenho

## Fase 2 — linha de base de consultas

Em 18/12/2026, Node v24.20.0, macOS arm64, banco local com 66 livros / 31.102 versículos. Execução de todos os 1.189 capítulos em sequência, incluindo consulta e validação Zod:

| Métrica | Resultado |
| ------- | --------: |
| Mediana |  0,028 ms |
| p95     |  0,111 ms |
| Máximo  |  0,674 ms |

Reproduzir: `pnpm --filter @biblia/bible-data exec node scripts/benchmark.ts`, após `pnpm bible:build`. São tempos de SQLite Node com cache aquecido ao longo da execução, não abertura a frio nem renderização do Expo Go.

A meta de abrir capítulo em menos de 100 ms no aparelho permanece pendente de medição física. Registrar modelo Android, versão do Go, escala de fonte, armazenamento, 30 amostras, mediana e p95; separar primeiro acesso e acessos subsequentes. Medir desde seleção até primeiro versículo renderizado. Repetir em modo avião. Não extrapolar estes números para Android modesto.

## Roteiro de validação no Go

1. Abrir a Bíblia e pesquisar “graca” em modo avião; abrir resultado e confirmar versículo.
2. Abrir João 3:16 pela referência; alternar livros/capítulos e rolar nas duas direções entre capítulos.
3. Alterar fonte, tamanho, entrelinha e margem; confirmar que a referência continua correta.
4. Testar rolagem prolongada, modo imersivo, recuperação de controles, TalkBack e fonte máxima.
5. Reiniciar após alterar preferências; confirmar preservação e inicialização de userdata.db sem perda.

O agente não executou esse roteiro em aparelho físico. Auditoria detalhada de abertura a frio, memória e rolagem segue prevista na Fase 9.

## Fase 3 — roteiro de histórico

1. Ler até um versículo intermediário, aguardar 800 ms, sair do app e retomar pelo Drawer. Repetir alterando fonte e margens.
2. Rolar além do último versículo; confirmar que exposição inferior ao prazo não conclui o capítulo. Repetir para 1, 2, 5 e 10 segundos.
3. Abrir busca, painéis e Drawer: tempo e conclusão devem ficar suspensos. Trocar de aba e alternar segundo/primeiro plano sem voltar ao leitor.
4. Fixar, apagar com deslize, desfazer e limpar com confirmação; conferir progresso. Repetir em modo avião.
5. Pausar histórico antes e durante a leitura; conferir que nenhum rastreamento novo é persistido. Marcas manuais continuam disponíveis.

Automação verifica SQL, estados/tempo, ações e índice de restauração. Rolagem e restauração visual reais ainda precisam de aparelho; não há nova medição física nesta fase.
