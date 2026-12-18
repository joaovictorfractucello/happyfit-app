# ADR 009 — Login com Google por `idToken`, com `google-auth-library`

- **Status:** Aceita
- **Data:** 2026-12-17
- **Origem:** SPEC §6, etapa 1
- **Complementa:** [ADR 003](003-autenticacao-propria-e-sessao-no-banco.md)

## Contexto

No `daily-coffee-store` o login com Google é um redirecionamento no navegador (OAuth com a biblioteca Arctic). No HappyFit o login é **nativo no Android**: o app obtém o token do Google e o entrega à API. Não há redirecionamento nem página de retorno.

## Decisão

`POST /auth/google { idToken }`. A API confere o token com `OAuth2Client.verifyIdToken` do pacote `google-auth-library`: assinatura, emissor, público (`aud`, entre os `GOOGLE_CLIENT_IDS`) e validade. Depois o serviço exige `email_verified` verdadeiro.

Quatro casos, os mesmos do `daily-coffee-store`:

1. **Google já ligado** a uma conta: entra nela.
2. **Conta existente com e-mail confirmado:** liga o Google a ela.
3. **Conta existente sem confirmação:** fica com quem entrou pelo Google. A senha, as sessões, os tokens de e-mail e os consentimentos antigos são apagados, e o nome vem do Google. Sem isso, quem cadastrou o e-mail de outra pessoa entraria na conta dela depois.
4. **Nenhuma conta:** cria uma nova, já com e-mail confirmado.

A verificação entra por `Deps` (`googleIdentity`), então os testes usam uma versão falsa e cobrem os quatro casos.

## Alternativas consideradas

- **Arctic (fluxo com redirecionamento):** serve a sites. Aqui exigiria abrir o navegador, uma URL de retorno e guardar *state* e verificador de código.
- **Decodificar o JWT na mão:** poucas linhas, mas conferir assinatura e chaves públicas que giram é onde se erra. A biblioteca oficial resolve isso.
- **Serviço pronto (Firebase Auth, Clerk):** descartado no ADR 003.

## Consequências

- **Ganha:** fluxo simples para o app (um token, uma chamada); validação feita pela biblioteca do próprio Google; sessão igual à do login por senha.
- **Perde:** uma dependência a mais (`google-auth-library`); o login real só se testa com o app instalado (etapa 2), pois no PC o verificador é falso.
- **Ponto de atenção:** a verificação depende de `GOOGLE_CLIENT_IDS` correto. Vazio, nenhum token passa (falha fechada).
