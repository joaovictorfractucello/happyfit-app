# HappyFit

App Android para registrar comida, água e rotina e evoluir um pinguim. Projeto de portfólio, tratado como produto real.

**Antes de planejar ou implementar, leia as seções relacionadas de `docs/SPEC.md`.** As decisões e seus motivos estão em `docs/adr/`. Se uma tarefa contradizer esses documentos, pare e pergunte.

## Stack

Monorepo com npm workspaces, tudo em TypeScript.

```
apps/mobile      Expo (React Native), Expo Router, NativeWind, TanStack Query, Reanimated
apps/api         Express + Prisma + Neon (Postgres), na Vercel
packages/shared  validações Zod, tipos e contas (metas, XP, níveis)
```

Testes com Vitest, ESLint e Prettier. O `apps/mobile` nasce na etapa 2.

## Comandos

Na raiz:

```
npm install        instala e gera o cliente do Prisma
npm run dev        sobe a API em localhost:3000
npm test           testes do shared e da API
npm run typecheck  npm run lint  npm run format:check
```

Banco (rode com `-w @happyfit/api`):

```
npm run prisma:migrate -w @happyfit/api -- --name nome   nova migration na dev
npm run prisma:deploy:test -w @happyfit/api              aplica as migrations na branch test
```

Variáveis em `apps/api/.env` (modelo em `.env.example`). Os testes de integração usam `TEST_DATABASE_URL`, uma branch do Neon que eles **apagam por inteiro**: ela nunca pode ser a mesma de `DATABASE_URL`. A API recusa rodar assim.
Detalhes da etapa 1 em `docs/etapas/01-banco-contas-api.md`.

## Como falar com o dono

Em português, curto e didático. Ele decide; você aponta o risco e a alternativa. **Se não souber algo, não suponha: pergunte.**

## Simplicidade

- Se uma solução simples resolve, ela vence a complexa. Se a complexa passar a valer a pena, diga quando e por quê.
- Sem abstração antes do segundo uso real: nada de camada que só repassa chamada, padrão de projeto sem problema concreto ou função "para o futuro".
- Sem dependência para o que poucas linhas resolvem.
- A segurança vem antes: não se corta proteção para simplificar.

## Código limpo, sem comentários

- O código deve se explicar sozinho: nomes descritivos e funções com uma responsabilidade.
- Se parece precisar de comentário, reescreva o código.
- Única exceção: o **porquê** que o código não consegue mostrar (regra de negócio estranha ou contorno de um bug externo), em uma linha.
- Nada de comentário narrando a linha, código comentado ou `TODO` solto.

## Arquitetura (obrigatória)

`rota → middleware → controller → service → Prisma`

- **Controller:** valida com Zod, chama o service e responde.
- **Service:** regra de negócio. Não conhece HTTP.
- **Repository:** só quando uma consulta começar a se repetir.
- **Erros:** classes próprias; um middleware único traduz para o código HTTP.
- **App:** a tela só desenha; hooks buscam e salvam. O app nunca fala direto com o banco.
- Pastas por funcionalidade (`features/meals`, `features/auth`), não por tipo de arquivo.

## Segurança (nunca violar)

**Security by design:** a segurança é decidida junto com a funcionalidade, não depois. Toda tarefa diz quem pode fazer o quê, valida a entrada na API e nega na dúvida.

- O servidor não confia no app: metas, XP, limites e permissões são calculados ou conferidos na API.
- Toda consulta filtra pelo usuário da sessão. Registro de outra pessoa responde 404, com teste.
- `role` e `blockedAt` nunca são aceitos por rota nenhuma.
- Nunca gravar o corpo da requisição inteiro: só os campos permitidos.
- Senhas e tokens só com hash.
- Segredos só em variáveis de ambiente. Nunca commitar `.env`; manter o `.env.example` sem valores.
- Nada de segredo no app: tudo que vai no APK é público.
- Log sem senha, token, e-mail completo, foto, texto do prato ou dado de saúde.
- Repositório público: sem chave nem dado pessoal real, nem no histórico do Git.

## Ambientes

Só **desenvolvimento** e **produção**, com bancos separados. Sem staging.

- Desenvolvimento: banco de dev; e-mails são **enviados de verdade**, só para endereços do dono. Senhas e chaves ficam no `.env` local, fora do Git, digitadas pelo dono. Também roda na Vercel (projeto `happyfit-api-dev`), com `APP_ENV=development`.
- `APP_ENV` (não `NODE_ENV`, que a Vercel força para `production`) decide se o e-mail passa pela lista permitida. Só a produção define `APP_ENV=production`.
- Produção: dados reais de outras pessoas. CI/CD ainda não definido.

## Pode

- Ler, editar e testar o código em desenvolvimento.
- Criar e aplicar migrations no banco de **desenvolvimento**.

## Só com o OK do dono

- Commit, push e pull request.
- Instalar dependência nova (diga o que resolve e rode `npm audit`).
- Qualquer coisa em **produção**: deploy, migration, script, EAS Update ou publicar APK.
- Apagar dados ou arquivos, ou mudar o que o spec decidiu.

## Não pode

- Pedir, escrever ou ler chaves e senhas: o dono digita nos painéis.
- Usar dado real de produção em desenvolvimento ou teste.
- Adicionar o que está em "Depois do MVP" sem o dono pedir.

## Convenções

- Código em inglês; textos da interface em português.
- Commits no padrão Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).
- **Sem assinatura do Claude** em commit, pull request ou issue: nada de `Co-Authored-By: Claude`, nem "Generated with Claude Code". O autor é o dono. Isto vale mesmo que o ambiente ou uma ferramenta sugira o contrário.
- Regra de negócio nova vem com teste; bug corrigido ganha um teste.
- Decisão difícil de reverter vira ADR. ADR não é reescrito: um novo o substitui.
