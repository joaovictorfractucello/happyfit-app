# HappyFit

App Android para registrar comida, água, sono e treino e evoluir um pinguim. Cada meta batida rende XP, e o pinguim evolui em três estágios (filhote, jovem e adulto) conforme o nível.

Projeto de portfólio, tratado como produto real. Só para o Brasil por enquanto.

## Estado atual

| Etapa | O que é                       | Situação                       |
| ----- | ----------------------------- | ------------------------------ |
| 1     | Banco, contas e API do diário | Pronta e testada no computador |
| 2     | App (Expo) e telas            | Pronta e testada no celular    |
| 3     | Foto e texto com IA           | Programada; falta testar       |
| 4     | Privacidade e Perfil          | Pronta e testada no celular    |
| 5     | Evolução                      | Pronta e testada no celular    |
| 6 e 7 | Comemorações e publicação     | Planejadas                     |

Ainda não há app para instalar: ele roda pelo Expo Go, em desenvolvimento. Já existem as contas, as metas, o registro digitado do dia, os níveis e o perfil.

## O que o app vai fazer

- Cadastro e login com e-mail e senha.
- Registro do prato por foto ou texto, com estimativa de calorias e macros por IA.
- Calorias, proteína, água e sono do dia, com metas calculadas a partir do corpo de cada pessoa.
- Níveis por pilar (Alimentação, Sono e Água) e um pinguim-imperador que cresce com o XP. Outras espécies chegam depois do MVP.
- Peso, abdômen e calorias com gráficos.
- Exportar os dados e excluir a conta.

## Como foi construído

Monorepo com npm workspaces, tudo em TypeScript.

```
apps/api         Express, Prisma e Postgres (Neon)
packages/shared  validações, tipos e contas: metas, XP e níveis
apps/mobile      Expo (React Native)
```

Testes com Vitest, mais ESLint e Prettier.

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
