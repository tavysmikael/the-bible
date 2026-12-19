# Identidade de leitura — Fase 1

Um livro antigo, elegante e minimalista. O espaço em branco e a tipografia orientam a hierarquia, sem texturas raster que concorram com o texto. Temas e fontes são escolhas locais do usuário, disponíveis sem conta ou internet.

## Tokens

Implementação em [themes.ts](../apps/mobile/src/design-system/themes.ts) e [ThemeProvider](../apps/mobile/src/design-system/theme-provider.tsx).

| Tema       | Fundo   | Superfície | Texto   | Secundário | Destaque | Seleção |
| ---------- | ------- | ---------- | ------- | ---------- | -------- | ------- |
| Claro      | #faf8f3 | #f2eee4    | #2b2620 | #6d6257    | #425d49  | #e4e9df |
| Escuro     | #191b19 | #242923    | #f5f0e5 | #c5bfb2    | #c0d7b9  | #344332 |
| Pergaminho | #f2e4c8 | #e9d6b1    | #382a1b | #604c35    | #4c5535  | #d9cba7 |

Os cinco primitivos do Claro do briefing permanecem: bg #faf8f3, surface #f2eee4, text #2b2620, muted #7a7166 e border #e2dccd. Muted tem **4,52:1 no fundo**, mas **4,14:1 na superfície**, insuficiente para texto pequeno. Por isso o token semântico secondary é #6d6257, adequado aos fundos usados. Bordas decorativas usam border; bordas de controles interativos usam strongBorder com contraste ≥3:1 no fundo.

Espaçamento: 4, 8, 16, 24, 32 e 48. Raios: 8, 16 e 24. Conteúdo central limitado a 680 pontos, com scroll e sem alturas fixas para texto. Alvos de toque de pelo menos 48 pontos (acima do mínimo 44), incluindo abas, menu e avatar.

## Contraste medido

Cálculo WCAG de luminância relativa sRGB, razão (LmaisClara + 0,05)/(LmaisEscura + 0,05). Valores abaixo são arredondados; o [teste](../apps/mobile/src/design-system/themes.test.ts) compara números sem arredondamento e exige ≥4,5:1 de todos os textos semânticos em bg, surface e selection, inclusive warning. Não há uso de opacidade para reduzir contraste de texto desabilitado.

| Par                       | Claro | Escuro | Pergaminho |
| ------------------------- | ----- | ------ | ---------- |
| Texto / fundo             | 14,12 | 15,24  | 11,03      |
| Texto / superfície        | 12,94 | 13,05  | 9,71       |
| Secundário / fundo        | 5,60  | 9,46   | 6,47       |
| Secundário / superfície   | 5,13  | 8,10   | 5,70       |
| Secundário / seleção      | 4,81  | 5,75   | 5,05       |
| Destaque / fundo          | 6,84  | 11,27  | 6,29       |
| Destaque / superfície     | 6,26  | 9,65   | 5,54       |
| Destaque / seleção        | 5,88  | 6,85   | 4,91       |
| Texto do botão / destaque | 7,26  | 10,57  | 7,52       |
| Aviso / superfície        | 6,16  | 9,08   | 5,85       |

## Tipografia e persistência

EB Garamond (padrão), Lora e Crimson Pro, nos pesos 400 e 600, assets locais via expo-font. Tamanho base 20, ajustável de 16 a 30 pontos; entrelinha 1,6, ajustável de 1,3 a 2. Variantes: corpo 1×, título 1,85×, seção 1,25×, legenda 0,75× e rótulo 0,85×. A escala do sistema continua ativa em todas elas; preferências não limitam o tamanho escolhido no aparelho.

Tema/fonte/tamanho/entrelinha afetam o app inteiro, incluindo cabeçalhos, abas e painéis. Persistência local em userdata.db, envelope versionado e validado. Seguir sistema usa o esquema atual do aparelho e reage a mudanças, sem substituir a preferência por um tema fixo. Hidratação antecede a primeira tela. Falha de fontes permite retentar ou usar fonte do sistema; falha de leitura/escrita de preferências aparece em Configurações e nos painéis de leitura.

## Componentes e estados

[Componentes base](../apps/mobile/src/components/ui): Text, Button, Card, ListRow, Avatar, Skeleton, EmptyState e BottomSheet, mais Screen e ErrorScreen. Rótulos, estados de seleção/desabilitado e textos vêm do dicionário pt-BR. Skeleton é estático, sem animação contínua. Modal sem animação de entrada; o motor do painel mantém sua política padrão de redução de movimento. Botão fechar e voltar Android fecham o painel; abertura solicita foco no título e fechamento solicita foco no acionador.

Drawer raiz com abas Início, Bíblia, Cici e Estudo. Seções de histórico/conversas são placeholders explícitos, sem registros fictícios. Configurações já funciona; autenticação, leitura e estudo são destinos “Em breve”. Créditos BLIVRE aparecem no Início e na tela dedicada, com autores e links de licença/fonte. O app não solicita pagamentos.

Banner offline depende de NetInfo, separado da saúde da API. Falhas de rota usam ErrorBoundary traduzido com nova tentativa; detalhes internos não são exibidos. Rede e conta não são requisitos para trocar preferências.

## Roteiro manual de aceite

Executar no Expo Go SDK 58 atualizado; o bundle e os testes automatizados não substituem esta validação:

1. Abrir Início com API disponível e conferir “API conectada”. Abrir cada aba e destino do Drawer.
2. Escolher cada tema e fonte; alterar tamanho/entrelinha e fechar completamente o app. Reabrir e conferir persistência. Voltar a seguir sistema e mudar Claro/Escuro no aparelho.
3. Usar fonte do sistema ampliada, inclusive no máximo do Android/iOS. Conferir rolagem e ausência de corte em botões, abas, cabeçalho e painel; girar não é necessário, orientação é retrato nesta fase.
4. Ativar modo avião: banner aparece e os ajustes continuam funcionando. Reconectar: banner some e consulta à API é retomada.
5. TalkBack/VoiceOver: identificar abas e seleção, menu, perfil, controles de tamanho e entrelinha; abrir painel, percorrer somente seu conteúdo, fechar por botão e voltar Android, verificar foco restaurado. Reduzir movimento no aparelho e verificar gestos sem transições forçadas.
6. Conferir créditos/autores e testar links externos com/sem internet.

**Estado em 07/12/2026:** testes de componente/integração e cálculo de contraste executados; validação visual, SQLite real do Expo Go, gestos e leitores de tela no aparelho aguardam o usuário. O Expo Go não reproduz completamente a splash de release; a auditoria desse aspecto fica para a fase de release.

## Destaques da Fase 4

Paletas por tema para âmbar, rosa, verde e azul em `apps/mobile/src/features/study/highlights.ts`. O teste SQLite/Node verifica texto principal sobre cada uma das 12 combinações com contraste >= 4,5:1. Números dos versículos e indicação de favorito usam texto principal quando aparecem nesses fundos; cores secundárias não foram assumidas como seguras. Seleção das cores também expõe nome e accessibilityState.selected.
