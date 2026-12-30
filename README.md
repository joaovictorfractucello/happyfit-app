# HappyFit

App Android para registrar comida, água e sono e evoluir um pinguim. Cada meta batida rende XP, e o pinguim evolui em três estágios (filhote, jovem e adulto) conforme o nível.

Projeto de portfólio, tratado como produto real. Só para o Brasil por enquanto.

## Por que eu criei

Por causa dos treinos, eu precisava controlar a alimentação, a água e o sono. Comecei com um artifact simples feito com o Claude, só para mim, e a partir dele desenvolvi este aplicativo.

Resolveu o meu problema: passei a me alimentar melhor, a dormir melhor e a treinar melhor.

## Baixar

**[Baixar o APK da versão mais recente](https://github.com/joaovictorfractucello/happyfit-app/releases/latest/download/happyfit.apk)** (Android 7 ou mais novo, cerca de 65 MB). Novidades de cada versão em [Releases](https://github.com/joaovictorfractucello/happyfit-app/releases).

O app ainda não está na Play Store: o Android pede para permitir a instalação dessa fonte, e o Play Protect pode mostrar um aviso.

## O que o app faz

- Cadastro e login com e-mail e senha. O login com Google e GitHub aparece na tela, mas chega depois.
- Registro do prato por foto ou texto, com estimativa de calorias e macros por IA.
- Calorias, proteína, água e sono do dia, com metas calculadas a partir do corpo de cada pessoa.
- Níveis por pilar (Alimentação, Sono e Água) e um pinguim-imperador que cresce com o XP. Outras espécies chegam depois.
- Peso, abdômen e calorias com gráficos.
- Lembretes do pinguim para prato, água e sono, agendados no próprio celular.
- Aviso quando há versão nova.
- Exportar os dados e excluir a conta.

## Como foi construído

Monorepo com npm workspaces, tudo em TypeScript.

```
apps/api         Express, Prisma e Postgres (Neon)
packages/shared  validações, tipos e contas: metas, XP e níveis
apps/mobile      Expo (React Native)
```

Testes com Vitest, mais ESLint e Prettier. A API roda na Vercel, o banco no Neon e o APK é gerado pelo EAS Build. Desenvolvimento e produção são separados.

Alguns pontos de projeto:

- **Contas próprias:** senha com Argon2id, sessão guardada no banco só como hash do token e e-mail de confirmação por link de uso único.
- **Privacidade no app:** baixar os dados, desligar a IA e excluir a conta, com termos e política servidos pela API.
- **Cada pessoa só vê os próprios dados:** toda consulta filtra pelo dono, e o recurso de outra pessoa responde 404.
- **IA com cota no servidor:** a análise é reservada numa transação antes da chamada, a resposta é validada e a foto não é guardada.
- **XP calculado do histórico,** e não guardado, para nunca ficar fora de sincronia com o que foi registrado.

## Como rodar a API

Precisa de Node.js e de um projeto no [Neon](https://neon.com) com duas branches: uma de desenvolvimento e uma só para testes.

```
npm install
cp apps/api/.env.example apps/api/.env
```

Preencha o `.env` com as suas URLs de banco. Os testes de integração **apagam por inteiro** a branch de `TEST_DATABASE_URL`, que por isso nunca pode ser a mesma de `DATABASE_URL`. A API recusa rodar assim.

```
npm run dev
npm test
npm run lint
npm run typecheck
```

## Documentação

- [`docs/SPEC.md`](docs/SPEC.md): especificação do MVP (telas, metas, níveis, segurança, privacidade e API).
- [`docs/adr/`](docs/adr/README.md): decisões de arquitetura e os motivos de cada uma.
- [`docs/etapas/01-banco-contas-api.md`](docs/etapas/01-banco-contas-api.md): plano e decisões da etapa 1.

## Licença

Ainda não definida. Enquanto isso, o código é público para leitura, sem permissão de reuso.
