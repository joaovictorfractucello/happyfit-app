# ADRs — Architecture Decision Records

Um ADR registra **uma decisão de arquitetura**: o problema, o que foi escolhido, o que ficou de fora e o preço da escolha.

Vira ADR a decisão difícil de reverter ou que alguém questionaria. Um ADR não é reescrito quando a decisão muda: cria-se um novo que o substitui.

| ADR | Decisão |
|---|---|
| [001](001-expo-somente-android.md) | Expo (React Native), só Android |
| [002](002-api-express-separada.md) | API própria em Express na Vercel |
| [003](003-autenticacao-propria-e-sessao-no-banco.md) | Login próprio com sessão no banco, e Google |
| [004](004-limite-de-tentativas-no-postgres.md) | Limite de tentativas no Postgres |
| [005](005-xp-calculado-do-historico.md) | XP calculado do histórico |
| [006](006-cota-de-ia-por-papel.md) | IA com cota por papel, sem guardar fotos |
| [007](007-distribuicao-pelo-github.md) | APK pelo GitHub e atualização automática |
| [008](008-dois-ambientes.md) | Só desenvolvimento e produção |
| [009](009-login-google-por-id-token.md) | Login com Google por `idToken`, com `google-auth-library` |
| [010](010-login-github-com-troca-na-api.md) | Login com GitHub, com a troca do código feita na API |
| [011](011-estilos-com-stylesheet.md) | Estilos com `StyleSheet` e tema, sem NativeWind |
| [012](012-gemini-flash-lite-com-aceite-proprio.md) | Gemini Flash-Lite, 5 análises por dia e aceite próprio (atualiza a 006) |
| [013](013-identificador-do-app.md) | Identificador `app.happyfit.mobile`, APK primeiro e Play Store depois |
