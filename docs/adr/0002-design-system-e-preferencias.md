# ADR 0002 — identidade de leitura, preferências e navegação

- Estado: aceito após aprovação do plano da Fase 1 em 07/12/2026.
- Contexto: app Expo Go SDK 58, sem módulos nativos próprios, leitura confortável e acessibilidade desde o início.

## Decisão

Usar tokens semânticos e StyleSheet, mantendo a decisão do [ADR 0001](0001-stack.md). Primitivos representam a paleta do briefing; tokens semânticos representam a função de uma cor em cada tema. O muted original do Claro não tem contraste AA sobre a superfície de cartão, portanto textos secundários usam um tom mais escuro. A documentação e o teste de contraste cobrem também os fundos de seleção.

O [ThemeProvider](../../apps/mobile/src/design-system/theme-provider.tsx) resolve o modo “sistema” via useColorScheme e distribui paleta e tipografia. A mesma preferência chega ao tema de navegação, cabeçalho, abas, painéis e barras do sistema. Textos preservam a escala do aparelho e controles não têm altura máxima fixa.

Carregar seis arquivos TTF locais (regular/semibold de EB Garamond, Lora e Crimson Pro) com expo-font antes da interface. Imports por peso evitam empacotar as famílias inteiras. Sem plugin de embedding, pois exigiria build próprio. O bootstrap mantém a splash até estar pronto e tem prazo de 12 segundos; erro oferece nova tentativa ou fonte do sistema. A aparência de splash de release só poderá ser auditada na fase de release, porque o Expo Go não reproduz todas as propriedades.

Persistir preferências com uma store Zustand vanilla e adaptador assíncrono SQLiteStorage('userdata.db'). O envelope contém versão e estado validado por Zod. Escolhemos persistência explícita em vez do middleware persist para controlar a fila de escritas, falhas e recuperação sem rejeições não tratadas. A mudança é interna à mesma stack aprovada. Estado inválido não é aplicado; a cópia no disco não é apagada automaticamente. Uma ação explícita de salvar ajustes pode substituí-la. Envelope v0 parcial é migrado com defaults; futuras versões desconhecidas são recusadas.

A tabela interna KV do Expo é infraestrutura de preferências. Não usamos user_version ou migrações Drizzle nesta fase; as futuras tabelas de histórico/estudo terão UUID v7, updatedAt e deletedAt conforme briefing, no mesmo userdata.db. Nenhum banco do servidor é alterado.

Usar Drawer raiz e Tabs internas fornecidos pelo Expo Router 58; imports de navegação vêm do Router. A TabBar própria permite aplicar tipografia, contraste, escala e alvos de toque de forma uniforme. Ela preserva os eventos tabPress/tabLongPress e navega pelo routeKey, conforme a API desta versão.

O bottom sheet v5.2.14 utiliza os módulos Reanimated 4.7.1 e Gesture Handler 3.3.0 incluídos no Go. Envolvê-lo em Modal nativo para escopo modal e botão voltar no Android. Oferecer fechamento explícito, foco inicial no título e tentativa de restaurar foco ao acionador. O painel usa scroll e respeita o movimento reduzido padrão da biblioteca; não há animação de entrada forçada. A validação de gestos/foco em aparelho continua necessária para o aceite.

NetInfo determina offline somente quando há evidência negativa; estado desconhecido não vira aviso. O mesmo sinal alimenta o onlineManager do TanStack Query. A disponibilidade da API é um estado separado, e suas requisições pausadas têm mensagem própria.

## Alternativas descartadas

- NativeWind, Unistyles e Tamagui: dispensáveis para a identidade e os componentes atuais; aumentam integração e superfície de dependências. A decisão permanece a do ADR 0001.
- AsyncStorage nativo externo ou SecureStore para preferências: o primeiro adicionaria outro mecanismo de persistência; o segundo destina-se a segredos e não é necessário para tema/fonte.
- Banco separado para preferências: criaria um terceiro arquivo de banco sem benefício. Usar a tabela KV no userdata.db preserva a organização prevista.
- FlashList e slider: nenhuma lista longa ou medição de ganho nesta fase. Controles +/− acessíveis bastam para os ajustes.
- Fontes remotas: afetariam o funcionamento sem internet. Os assets acompanham o bundle.
- @expo/vector-icons: a documentação atual do Expo não o recomenda para projetos novos; Lucide usa apenas SVG já incluído no Go.

## Testes e limites

Testes usam navegadores reais, store em memória e mocks oficiais de hosts nativos/animações. O resolver oficial do Reanimated identifica Worklets por substring no caminho; com peers pnpm isso também identifica outros pacotes. O [resolver local](../../apps/mobile/src/testing/resolver.ts) mantém a lista oficial de módulos web, mas reconhece os segmentos reais de pacote. É restrito ao Jest e não altera Metro ou produção. O mock CommonJS do bottom sheet recebe __esModule para preservar o default export em Babel.

Contraste, hidratação, reinício lógico, versão anterior, corrupção, fila de escrita, erro de disco, limites, mudança de tipografia, navegação, painéis, offline e recuperação de bootstrap são automatizados. Testes não comprovam o runtime SQLite do Go, gestos, TalkBack/VoiceOver ou aparência física; esses pontos constam do roteiro manual.

## Referências

- [Plano aprovado e versões](../PLANO-FASE-1.md).
- [Drawer](https://docs.expo.dev/router/advanced/drawer/), [fontes](https://docs.expo.dev/develop/user-interface/fonts/), [SQLite SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/).
- [Testes Router SDK 58](https://docs.expo.dev/router/reference/testing/), [testes Reanimated 4](https://docs.swmansion.com/react-native-reanimated/docs/guides/testing/).
