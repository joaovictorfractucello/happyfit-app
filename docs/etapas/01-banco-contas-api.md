# Etapa 1: banco, contas e API do diário

- **Status:** código pronto e testado no PC. Falta o teste manual com e-mail real (precisa do Gmail do app).
- **Data:** 2026-12-17
- **Base:** SPEC §6, §9 e §10, ADRs 002 a 005 e 008.

## O que esta etapa entrega

Uma API que roda no PC e que as telas da etapa 2 vão usar:

- **Contas:** cadastro, confirmação de e-mail, login, esqueci a senha, login com Google, sessão e limites de tentativa.
- **Perfil e metas:** cálculo das metas e bloqueio de menor de 18 anos.
- **Diário:** refeições, água, sono e creatina.
- **XP, nível e título**, calculados do histórico.
- **Versão** do app (`GET /version`).

Fora desta etapa: foto e IA (etapa 3), peso e gráficos (4), exportar e excluir conta e termos (5), deploy e CI/CD (depois).

## Escopo decidido pelo dono (17/12)

| Decisão | Escolha |
|---|---|
| Escopo | contas + API do diário |
| Remetente dos e-mails | Gmail próprio do app |
| Repositório | público desde já |
| Onde roda | só no PC; sem Vercel nem produção |
| App mobile | nasce na etapa 2 |

## Como o código está organizado

```
packages/shared   regras puras: validações Zod, metas, XP, níveis, datas (40 testes)
apps/api          Express 5 + Prisma 7 (Neon) + Nodemailer
```

Fluxo: rota → middleware → controller → service → Prisma. Os services falam direto com o Prisma (sem repository), como o CLAUDE.md permite enquanto nenhuma consulta se repete.
O que sai do processo (e-mail, verificação do Google, consulta de senha comum) entra por `Deps`, em `createApp(deps)`. Nos testes, entram versões falsas.

## Rotas

| Rota | Faz |
|---|---|
| `POST /auth/register` · `login` · `google` | cria conta ou entra |
| `POST /auth/resend-verification` · `forgot-password` · `logout` | reenvia, recupera, sai |
| `GET` e `POST /auth/verify-email` · `/auth/reset-password` | **páginas HTML** abertas pelo link do e-mail |
| `GET /me` · `PATCH /me` · `POST /me/password` | dados da conta, nome, senha |
| `POST /me/consents` | consentimentos (saúde, termos, 18 anos) |
| `POST /me/profile/suggest` · `PATCH /me/profile` | calcula metas sem gravar; grava perfil e metas |
| `GET` e `PATCH /days/:date` | o dia: água (valor absoluto), sono, creatina |
| `POST /meals` · `PATCH` e `DELETE /meals/:id` | refeições (1 a 20 itens) |
| `GET /levels` | XP, níveis, título e fase |
| `GET /version` | versão atual e mínima, sem login |

## Decisões desta etapa

- **Token de sessão:** 32 bytes aleatórios (43 caracteres). O banco guarda só o SHA-256 como `Session.id`. Vale 30 dias e renova quando faltam menos de 15.
- **Link do e-mail abre uma página da API.** O `GET` só mostra um botão (ou formulário); o `POST` gasta o token. Por isso as rotas JSON `verify-email` e `reset-password` não existem. Antivírus de e-mail abrem links sozinhos e gastariam um link de `GET`.
- **Redefinir a senha não faz login** e apaga todas as sessões.
- **Resposta igual exista ou não a conta** no cadastro, no login e no "esqueci a senha". No login, um hash falso mantém o tempo parecido.
- **Senha muito comum é recusada** (consulta por k-anonimato ao Pwned Passwords; o corte está no SPEC §6). Se o serviço estiver fora do ar, a senha passa (falha aberta, de propósito: não travar o cadastro).
- **Gmail canônico:** pontos, `+etiqueta` e `googlemail.com` são ignorados na comparação. Fica em `User.emailNormalized`, que é único.
- **Limites** contados no Postgres, com um `INSERT ... ON CONFLICT` atômico (ADR 004). Os números estão no SPEC §6.
- **`requireVerifiedEmail` não existe.** O plano previa esse middleware, mas só se cria sessão depois de confirmar o e-mail (ou entrando pelo Google, já confirmado). Seria redundante.
- **Consentimentos:** cadastro por e-mail grava `TERMS` e `AGE18`. `HEALTH` (e `TERMS`/`AGE18` de quem entrou pelo Google) vêm em `POST /me/consents`. Sem os três, escritas de saúde respondem 403.
- **Menor de 18:** nascimento de menor (em `suggest` ou em `PATCH /me/profile`) marca `blockedAt`, **não grava a data** e responde 403. Conta bloqueada é recusada em toda rota protegida.
- **Fuso:** o "hoje" é o de `America/Sao_Paulo`. A janela de edição vai de 7 dias atrás até 1 dia à frente; qualquer data pode ser lida.
- **`DailyLog`** nasce na primeira escrita do dia, com as metas daquele momento.
- **Nível da conta** é calculado com o XP total dos três pilares (Alimentação, Sono e Água), 20 XP por meta e até 80 por dia. Cada pilar tem o seu nível.
- **E-mail em desenvolvimento:** só sai para os endereços de `EMAIL_DEV_ALLOWLIST`. Os outros são registrados no log (sem o endereço completo) e descartados.
- **Resposta HTTP:** helmet (CSP restrita nas páginas), sem CORS, `Cache-Control: no-store`, JSON de até 100 KB. Erro interno vira 500 genérico; o log guarda só nome, código e pontos da pilha.
- **Log de segurança:** JSON no console, com IP e e-mail em *fingerprint* (hash). Fica mudo nos testes.

## Banco

Prisma 7 com `@prisma/adapter-neon`. Tabelas: `User`, `OAuthAccount`, `Session`, `EmailToken`, `RateLimit`, `Consent`, `Profile`, `DailyLog`, `Meal`, `MealItem`. Tudo apaga em cascata a partir de `User`. As datas são texto `AAAA-MM-DD`.
`BodyMeasure` e `AiUsage` entram nas etapas 4 e 3.

Branches no Neon (projeto `happyfit-api`): `production` (vazia, fica para depois), `dev` e `test`.
A `test` é descartável: os testes de integração apagam todas as tabelas dela a cada arquivo. A API recusa rodar testes se `TEST_DATABASE_URL` for igual a `DATABASE_URL`, e só apaga com `NODE_ENV=test`.

## Como rodar

Em `apps/api/.env` (modelo em `.env.example`): as quatro conexões do Neon, `GMAIL_USER`, `GMAIL_APP_PASSWORD` e `EMAIL_DEV_ALLOWLIST`.

```powershell
npm install
npm run prisma:migrate -w @happyfit/api -- --name nome   # nova migration na dev
npm run prisma:deploy:test -w @happyfit/api              # aplica as migrations na test
npm test                                                 # unidade + integração
npm run dev                                              # sobe a API em localhost:3000
```

## Verificação feita

- `typecheck`, `lint`, `format:check` limpos.
- 40 testes de unidade (`shared`) e 48 de integração (API, na branch `test`), todos passando.
- Os testes de integração cobrem: dono do dado (outro usuário recebe 404 ao ler, mudar e apagar refeição e dia), 401 sem token, login recusado sem e-mail confirmado, 403 sem consentimento, 6º login errado (429), redefinir e trocar senha apagam sessões, os 4 casos de vínculo com o Google (incluindo o pré-sequestro), menor bloqueado, datas fora da janela, e `role`/`blockedAt` no corpo ignorados.

## Falta

- [ ] **Teste manual com o dono:** subir a API, cadastrar o e-mail dele, receber o e-mail real, confirmar pela página, entrar com `curl`, anotar uma refeição, ver `/levels` e conferir no console do Neon que só há hashes. Precisa do Gmail do app.
- [ ] **Login real com o Google:** só na etapa 2, quando existir o app e o identificador dele.

## Riscos e atalhos conscientes

- **`npm audit`:** 3 vulnerabilidades altas, todas na ferramenta `prisma` (dependência `effect`, ReDoS). Só roda no PC, não na API em execução. A correção automática exigiria baixar para o Prisma 6. Mantido: Prisma 7.10.1.
- **IP do cliente** vem de `x-real-ip` e `x-forwarded-for`. Na Vercel são confiáveis; rodando local, quem quiser pode forjá-los, o que só afeta os próprios limites.
- **Senha comum com falha aberta** (acima).
- **A suíte de integração leva uns 3 minutos**, porque cada teste conversa com o Neon pela internet.
- **Sem `GET /days?from&to`:** o resumo por período entra com os gráficos (etapa 4).
