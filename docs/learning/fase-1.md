# Fase 1 — um app que respeita a leitura

## Conceitos aplicados

### Design tokens e cores semânticas

Tokens são nomes centralizados para decisões visuais. Um primitivo descreve uma cor; um token semântico descreve sua função, como texto secundário ou fundo selecionado. Isso permite mudar o tema sem espalhar condicionais por tela. Não basta preservar uma paleta bonita: o mesmo tom pode ter contraste suficiente em um fundo e falhar em outro. O muted do briefing tem 4,52:1 no papel e 4,14:1 no cartão; usamos um secondary mais escuro onde há texto.

Onde: [paletas e tokens](../../apps/mobile/src/design-system/themes.ts), [provider](../../apps/mobile/src/design-system/theme-provider.tsx), [teste de contraste](../../apps/mobile/src/design-system/themes.test.ts) e [relatório](../DESIGN.md).

### Estado global, hidratação e persistência

Zustand guarda o estado em memória; SQLite guarda a cópia entre execuções. Hidratar significa ler a cópia persistida antes de mostrar a interface. TypeScript valida nosso código, mas não valida JSON já gravado, que pode vir de versão anterior ou estar corrompido. Zod valida esse limite externo. O envelope versionado permite migração explícita e rejeita versões desconhecidas.

As escritas ficam em fila: se o usuário muda 20 → 21 → 22 rapidamente, a gravação de 21 não pode terminar depois da de 22. Falhas geram estado visível e possibilidade de salvar novamente. Uma nova store criada a partir do mesmo storage demonstra a restauração lógica nos testes. O teste usa memória; a validação do arquivo SQLite real exige o aparelho.

Onde: [store e schema](../../apps/mobile/src/stores/preferences-store.ts), [adaptador SQLite](../../apps/mobile/src/storage/preferences-storage.ts), [testes](../../apps/mobile/src/stores/preferences-store.test.ts) e [contexto](../../apps/mobile/src/providers/preferences-context.tsx). O [ADR 0002](../adr/0002-design-system-e-preferencias.md) explica por que a persistência é explícita, em vez de usar o middleware persist.

### Inicialização e funcionamento sem rede

As fontes são assets empacotados; carregá-las não exige internet. O bootstrap espera fontes e preferências antes de mostrar a navegação e tem prazo para não prender o usuário na splash. Falha oferece nova tentativa ou fonte do sistema. Leitura de preferência lenta também recebe limite. Não confunda offline com API indisponível: NetInfo informa conectividade; /health informa o servidor. A API pode cair mesmo com Wi-Fi funcionando.

Onde: [AppProviders](../../apps/mobile/src/providers/app-providers.tsx), [prazo assíncrono](../../apps/mobile/src/providers/boot.ts), [conectividade](../../apps/mobile/src/providers/connectivity.tsx) e [tela inicial](../../apps/mobile/src/features/home/home-screen.tsx).

### Navegadores compostos e componentes acessíveis

Drawer é a navegação lateral; Tabs mantêm as quatro áreas principais. Expo Router gera rotas a partir dos arquivos. Os navegadores são compostos em layouts; o Drawer é pai das abas. O painel de leitura é transitório, não substitui uma rota. A mesma tela de ajustes pode aparecer dentro de Configurações e de um painel, sem duplicar regras.

Acessibilidade é comportamento: botões têm papel e rótulo; seleção/desabilitado são anunciados; texto respeita escala; alvos têm pelo menos 48 pontos. O painel usa Modal, fechamento por voltar/botão e controle de foco. Testes conferem propriedades e ações; somente TalkBack/VoiceOver reais comprovam a experiência completa.

Onde: [layout raiz](../../apps/mobile/src/app/_layout.tsx), [layout das abas](<../../apps/mobile/src/app/(tabs)/_layout.tsx>), [navegação](../../apps/mobile/src/components/navigation), [componentes](../../apps/mobile/src/components/ui), [ajustes reutilizados](../../apps/mobile/src/features/settings/reading-preferences.tsx) e [dicionário](../../apps/mobile/src/i18n/pt-BR.ts).

### Testar integrações sem fingir um aparelho

Os testes do Router usam os navegadores reais e interagem com abas, Drawer, painéis e perfil. Mocks oficiais isolam hosts nativos e motores de animação, ausentes no Node. Essa separação permite testar destinos e estado, mas não comprova gestos ou renderização nativa. O resolver do Reanimated foi adaptado para reconhecer o segmento real do pacote no pnpm, porque uma substring de peer no diretório fazia outros pacotes receberem a resolução web.

Onde: [teste de navegação](../../apps/mobile/src/components/navigation/navigation.test.tsx), [bootstrap testado](../../apps/mobile/src/providers/app-providers.test.tsx), [setup](../../apps/mobile/src/testing/setup.ts) e [resolver](../../apps/mobile/src/testing/resolver.ts).

## Três perguntas de entrevista

1. **Por que validar preferências com Zod se usamos TypeScript?** Porque tipos desaparecem em runtime; arquivos persistidos são entrada externa e podem estar inválidos ou vir de outra versão.
2. **Por que esperar a hidratação antes da primeira tela?** Para evitar mostrar um tema/fonte padrão e trocá-los logo depois, além de impedir que um ajuste novo seja sobrescrito por uma leitura inicial atrasada.
3. **O que um teste de navegação com mocks nativos garante?** Que os componentes se integram e as ações levam às rotas e estados esperados. Ele não garante gestos, foco de leitor de tela ou SQLite no dispositivo.

## Dois exercícios

1. Adicione uma opção de tamanho “Conforto” dentro dos limites existentes, usando o dicionário e o botão base. Verifique com um teste que ela atualiza a prévia e é restaurada por uma nova store. Não crie outro mecanismo de persistência.
2. Crie um candidato a quarto tema somente em uma branch de exercício. Rode o teste de contraste, encontre o par mais fraco e ajuste-o. Explique por que uma cor que passa no fundo pode falhar na seleção. Não altere os três temas entregues sem revisão.
