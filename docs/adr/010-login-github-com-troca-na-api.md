# ADR 010 — Login com GitHub, com a troca do código feita na API

- **Status:** Aceita (implementação pendente)
- **Data:** 2026-12-21
- **Origem:** pedido do dono, para o portfólio
- **Complementa:** [ADR 003](003-autenticacao-propria-e-sessao-no-banco.md) e [ADR 009](009-login-google-por-id-token.md)

## Contexto

A tela de entrada passa a oferecer Google, GitHub e e-mail. O Google entra por `idToken` nativo (ADR 009). O GitHub não tem login nativo no Android nem `idToken`: o caminho é o OAuth com redirecionamento, que termina num **código** trocado por um token. Essa troca exige o **segredo do app OAuth**, e o segredo não pode ir no APK (tudo que vai no APK é público).

## Decisão

1. O app abre a página de autorização do GitHub no navegador do sistema, com `state` e PKCE (`code_challenge`), e pede só o escopo `read:user user:email`.
2. O GitHub devolve ao app, pelo esquema do app, o `code` e o `state`. O app confere o `state`.
3. O app chama `POST /auth/github { code, codeVerifier }`. A API troca o código usando `GITHUB_CLIENT_ID` e `GITHUB_CLIENT_SECRET` (variáveis de ambiente), lê `/user` e `/user/emails` e descarta o token do GitHub (não guarda).
4. A API aceita só o e-mail **principal e confirmado** (`primary` e `verified`). Sem ele, recusa o login com uma mensagem para entrar de outro jeito.
5. Ligação de contas: os mesmos quatro casos do ADR 009, trocando "Google" por "GitHub", na tabela `OAuthAccount` (`provider = "github"`, `providerId` = id numérico do GitHub, nunca o login, que pode mudar).

A chamada ao GitHub entra por `Deps` (`githubIdentity`), como no Google, para os testes usarem uma versão falsa e cobrirem os quatro casos e o e-mail não confirmado.

## Alternativas consideradas

- **Trocar o código no app:** exigiria o segredo no APK. Descartado.
- **Só PKCE, sem segredo:** o GitHub não garante a troca sem o segredo para apps OAuth comuns. Mesmo que aceite, a troca na API mantém o mesmo controle do Google: o servidor decide quem entra.
- **Ficar só com Google e e-mail:** mais simples, e a maioria do público não tem GitHub. O dono escolheu manter o GitHub pelo valor no portfólio.

## Consequências

- **Ganha:** um terceiro jeito de entrar, sem segredo no app, com as mesmas regras de ligação de contas.
- **Perde:** mais um provedor para manter (app OAuth no GitHub, segredo na Vercel, URL de retorno); o retorno ao app só se testa com um build próprio (não roda no Expo Go).
- **Ponto de atenção:** sem `GITHUB_CLIENT_SECRET`, a rota responde erro e ninguém entra pelo GitHub (falha fechada). O token do GitHub nunca vai para o log.
