# Etapa 2: telas com registro digitado

- **Status:** concluída em 25/12. Fatias 0 a 4 prontas e validadas pelo dono no celular. API de dev em https://happyfit-api-dev.vercel.app.
- **Data:** 2026-12-21
- **Base:** SPEC §2, §3, §5 e §11; artifact HappyFit como referência visual.

## Decisões do dono (21/12)

| Decisão | Escolha |
|---|---|
| Animação do pinguim | camadas, como no artifact (Reanimated); Rive depois |
| Estágios | Filhote 1–4, Jovem 5–11, Adulto 12+, sem fases |
| Onde testar | também fora de casa: API de dev na Vercel + Expo Go com túnel |
| Fora da etapa | câmera e IA, Evolução, exportar e excluir, botão do Google |
| Deploy | `npx vercel deploy --prod` na raiz (projeto `happyfit-api-dev`, raiz `apps/api`) |

## Fatias

0. **API:** estágios no lugar dos títulos, `DailyLog.species`, `APP_ENV` e deploy de dev na Vercel.
1. **Base do app** (`apps/mobile`): Expo, rotas, tema, cliente da API, sessão.
2. **Entrar e criar conta:** Entrar, Criar conta, Confirmar e-mail, Esqueci a senha, Primeiro acesso, Minhas metas.
3. **Início e Registrar:** anel, pinguim, calorias, pilares, macros, refeições, água, creatina, sono, prato digitado.
4. **Perfil:** dados, nome, senha, metas, sair.

## Fatia 0: o que mudou

- `packages/shared/src/levels.ts`: `PENGUIN_STAGES` e `stageForLevel` substituem os 5 títulos e as fases. `GET /levels` devolve `stage: { id, name, color, fromLevel }`.
- `DailyLog.species` (padrão `emperor`), migration `20261221123637_daily_log_species`.
- `APP_ENV` (`development` por padrão): decide se o e-mail passa pela lista permitida. Necessário porque a Vercel força `NODE_ENV=production`. Falha fechado: sem a variável, é desenvolvimento.
- `src/build-app.ts` monta o app; `src/server.ts` só faz `listen` (local).
- **Entrada da Vercel:** `api/index.mjs` importa `dist/build-app.mjs`, gerado no build (`vercel-build`: `prisma generate` + `scripts/bundle-vercel.mjs`). O esbuild junta o código do projeto e do `shared` num arquivo só e deixa os pacotes de `node_modules` de fora. Motivo: a Vercel compila cada `.ts` separado, e o Node exige extensão nos `import` ESM, que o código não usa.
- `vercel.json`: região `iad1` (ao lado do Neon) e tudo reescrito para `/api`. `.vercelignore` impede o envio de `.env`, `docs` e `node_modules`.

## Deploy de dev na Vercel

- Projeto `happyfit-api-dev`, com diretório raiz `apps/api`. O deploy de produção desse projeto é o ambiente de **desenvolvimento**; a produção real será outro projeto (etapa 6).
- Variáveis no painel (o dono digita): `DATABASE_URL` (dev, com pooler), `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `EMAIL_DEV_ALLOWLIST`, `APP_ENV=development`, `PUBLIC_BASE_URL` (a URL do deploy).
- **Risco aceito:** a URL é pública. Os limites valem, o e-mail só sai para a lista permitida e quem não confirma o e-mail não entra. Não há dado real no banco de dev.

## Entregue

- [x] Deploy de dev: `/version` 200, rotas protegidas 401, login errado 401, e-mail fora da lista barrado (`email_blocked_by_allowlist`), função em `iad1`.
- [x] E-mail de "esqueci a senha" pedido pela Vercel chegou, com link para `happyfit-api-dev.vercel.app`.
- [x] Fatias 1 e 2.
- [x] Fatia 3: código pronto, com o app shell de 4 abas.
- [x] Testar a Início, o Registrar e o Perfil no celular.
- [x] Fatia 4 (Perfil): dados, nome, senha, metas e sair.
- [x] Estilos com `StyleSheet` e tema, sem NativeWind ([ADR 011](../adr/011-estilos-com-stylesheet.md)).

## Fica para depois

- [ ] Excluir a conta e exportar os dados, antes de publicar.
- [ ] Login com Google e GitHub (botões já na tela): fazer os dois juntos, num build próprio (decidido em 23/12).
