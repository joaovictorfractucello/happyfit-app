# HappyFit: especificação do MVP

App Android para registrar comida, água e rotina, acompanhar peso e abdômen e evoluir um pinguim.
Só para o Brasil por enquanto. Aberto a outras pessoas, instalado por APK (sem Play Store), a custo zero.

> **Aprovado em 16/12/2026, revisado no mesmo dia.** A API da etapa 1 está programada e testada no PC (ver `docs/etapas/01-banco-contas-api.md`); o app ainda não. Pendências na seção 13. O artifact HappyFit segue em uso para testar ideias.

## 1. O que entra no MVP

- Cadastro e login com e-mail e senha ou com Google.
- Registro do prato por foto ou texto, com estimativa da IA.
- Calorias, macros, água, creatina e sono do dia.
- Níveis, títulos e o pinguim.
- Peso, abdômen e calorias com gráficos, e aviso de peso.
- Termos, política de privacidade, exportar dados e excluir conta.

**Depois:** ver a seção 12. **Fora do escopo:** iPhone e login com Apple. O app é só para Android.

## 2. Telas

**Antes de entrar**

| Tela | O que tem |
|---|---|
| Entrar | E-mail e senha, botão do Google, "criar conta", "esqueci a senha" |
| Criar conta | Só nome, e-mail e senha; caixinhas "tenho 18 anos ou mais" e aceite dos termos e da política |
| Confirmar e-mail | Aviso para abrir o link; reenviar |
| Primeiro acesso | Consentimento de dados de saúde (separado); quem entrou com Google marca aqui os 18 anos e os termos |
| Minhas metas (pode pular) | Nascimento, sexo, altura, peso, atividade e objetivo; mostra as metas calculadas para conferir. Uma pergunta por tela, com barra de progresso, o filhote acompanhando e as metas prontas no final. Depois fica no Perfil |

Sem confirmar o e-mail e sem o consentimento, o app não abre. As metas podem ser preenchidas depois.

**Abas**

| Aba | O que tem |
|---|---|
| **Início** | Anel de nível com pinguim, título e fase; calorias em número grande com barra; os três pilares; macros; refeições do dia; água, creatina e sono |
| **Registrar** | Câmera ao vivo, galeria ou escrever o prato; conferir e corrigir antes de salvar |
| **Evolução** | Gráfico de peso e de abdômen; gráfico das calorias dos últimos 7 dias; medir e salvar; histórico; aviso de peso |
| **Perfil** | Meus dados, trocar nome e senha, metas, recalcular, exportar dados, sair, excluir conta, termos e política |

Em Início dá para voltar e anotar até **7 dias atrás**. Dias mais antigos só podem ser vistos.

A aba Evolução será detalhada depois do restante.

## 3. Visual

Escuro, ícones preenchidos sem caixa, fonte Plus Jakarta Sans, sem card dentro de card. Card só onde se mexe para registrar.

**Marca:** pegada de pinguim e nome em Orbitron (do repositório antigo `HappyFit`, `docs/assets`).

| Azul gelo `#8FCBEA` (marca e navegação) | Cores dos dados |
|---|---|
| Ícone, abertura, nome, aba selecionada, botões principais, campo selecionado | Alimentação e calorias: laranja `#ff8a3d` |
| Nunca em anel, barra ou número | Água: azul `#45c4f0` · Sono: índigo `#7f83f2` (aprovado em 18/12) · Treino: rosa `#ff6fb5` |

## 4. Metas

Calculadas a partir de "Minhas metas" e sempre editáveis no Perfil.

Quem pular usa metas genéricas (2000 kcal, 100 g de proteína, 250 g de carboidrato, 65 g de gordura, 2 L de água), com um aviso no Início para personalizar.

- **Base (Mifflin-St Jeor):** 10×peso + 6,25×altura − 5×idade, depois +5 (homem) ou −161 (mulher).
- **Atividade:** pouca ×1,3 · 3 a 4 treinos por semana ×1,45 · 5 ou mais ×1,6.
- **Objetivo:** ganhar massa +200 kcal · manter 0 · perder gordura −300 kcal.
- **Proteína:** 2 g por kg. **Gordura:** 1,13 g por kg. **Carboidrato:** o que sobra.
- **Água:** 40 ml por kg.

É um ponto de partida e não substitui nutricionista; o app diz isso na tela.

**Aviso de peso** (depois de 3 semanas de medidas; só muda a meta se a pessoa confirmar)

| Objetivo | Sugere +150 kcal | Sugere −150 kcal |
|---|---|---|
| Ganhar massa | peso parado | mais de 1,2 kg por mês ou abdômen +3 cm |
| Perder gordura | caindo mais de 3 kg por mês | peso parado |
| Manter | caindo mais de 1 kg por mês | subindo mais de 1 kg por mês |

## 5. Níveis, títulos e pinguins

**Pilares:** Alimentação, Sono e Água (decidido em 18/12; o **Treino** entra como 4º pilar depois do MVP). Cada pilar tem seu nível e seu anel, usando a mesma curva da conta, e o nível da conta soma o XP de todos. Sono e Água são independentes: um não depende do outro. Cada meta vale 20 XP, para os níveis subirem rápido no começo (o primeiro dia perfeito já leva o pinguim ao nível 2) e desacelerarem sozinhos, porque cada nível custa mais que o anterior.

| Meta do dia | XP | Pilar |
|---|---|---|
| Proteína: 90% da meta ou mais | 20 | Alimentação |
| Calorias: até 10% acima ou abaixo da meta | 20 | Alimentação |
| Sono de 7 h ou mais | 20 | Sono |
| Água batida | 20 | Água |

- Água: botões +250 ml, +500 ml e −250 ml. Os 20 XP contam uma vez por dia; se a água ficar abaixo da meta, eles saem (e o nível pode descer, sem repetir a comemoração ao voltar).
- A creatina é só anotada, junto da Água: não vale XP por enquanto (a rever depois).
- Máximo de 80 XP por dia. Passar da meta não dá XP. Se a meta do dia for desfeita, o XP sai.
- Começa no nível 1. Subir do nível n para o n+1 custa 30 + 10×n XP. Total para chegar ao nível N: 30×(N−1) + 5×N×(N−1).
- Ao subir: comemoração (animação e vibração), uma vez só.

| Título | Cor | Fases V a I (nível) | Com todos os dias completos (80 XP por dia) |
|---|---|---|---|
| Filhote | `#B8D8F0` | 1, 3, 5, 7, 9 | começo |
| Nadador | `#2DD4BF` | 10, 13, 16, 19, 22 | 9 dias |
| Caçador | `#A78BFA` | 25, 27, 29, 31, 33 | 1,5 mês |
| Imperador | `#FFCB45` | 35, 38, 41, 44, 47 | 3 meses |
| Lenda | `#FF4D4D` | 50 (sem fases) | 5,6 meses |

Depois do 50 o número continua subindo e o título segue Lenda.

**Pinguins:** uma espécie por título, contorno grosso, cores chapadas, de frente, sem itens nem estrelas. Piscam e respiram.

| Título | Espécie | Marcas | Situação |
|---|---|---|---|
| Filhote | imperador filhote | penugem cinza, rosto branco | pronto; base nova de 18/12 em `docs/assets/pinguins/filhote` |
| Nadador | gentoo adulto | rosto escuro, faixa branca larga sobre os olhos, olhar debochado | pronto |
| Caçador | saltador-das-rochas | rosto escuro, olhos vermelhos, sobrancelha amarela | refazer de frente |
| Imperador | imperador adulto | | a fazer |
| Lenda | pinguim gigante pré-histórico | | a fazer |

O APK não espera os três que faltam: sem desenho, o anel mostra o número do nível. Eles entram antes de alguém chegar lá (Caçador leva 3 meses).

**Como gerar:** primeiro o desenho em qualquer ângulo; depois uma folha com três quartos e frente; corrigir só cores, um ponto por vez; por último os olhos fechados. Fundo magenta liso.

## 6. Conta e segurança

Base: o repositório `daily-coffee-store` (`auth.service.ts`, `session.service.ts`, `lib/password.ts`, `lib/tokens.ts`, `rate-limit.service.ts`, `lib/pwned-passwords.ts`, `lib/auth-schemas.ts`, `lib/email`).

- **Senha:** argon2id; recusa senha que já vazou. A resposta é igual exista ou não a conta.
- **E-mail:** confirmação e recuperação por link de uso único, enviados com Nodemailer e Gmail (limite de cerca de 500 por dia). Só o hash do token fica no banco; pedir um link novo invalida o anterior.
  - Confirmação vale 24 horas; recuperação, 30 minutos.
  - O link abre uma página da API com um botão: o token só é gasto quando a pessoa confirma (antivírus de e-mail abrem links sozinhos). Por isso confirmar e redefinir a senha não são rotas JSON do app.
  - Trocar a senha não faz login e **encerra todas as sessões** da conta.
- **Google:** login nativo do Android. A API verifica assinatura, emissor, público (`aud`), validade e `email_verified` do token.
  - Conta existente **com e-mail confirmado**: o Google é ligado a ela.
  - Conta existente **sem confirmação**: fica com quem entrou pelo Google e a senha cadastrada é apagada (senão quem cadastrou o e-mail de outra pessoa entraria na conta dela).
- **Uma conta por pessoa:** cada conta Google liga a uma só conta do app. No Gmail (`gmail.com` e `googlemail.com`), a API ignora pontos e `+...` antes de comparar, no cadastro, no login e no Google. Outros provedores não mudam.
- **IA só com e-mail confirmado** (o do Google já vem confirmado).
- **Sessão:** token aleatório de 256 bits, só o hash no banco, vale 30 dias e renova quando faltar menos de 15. Sair, trocar a senha e excluir a conta apagam a sessão no banco. No celular fica no `expo-secure-store`.
- **Dono do dado:** toda consulta filtra pelo usuário da sessão. Registro de outra pessoa responde 404. Há teste para isso.
- **Entrada:** validada com Zod na API; só os campos permitidos são gravados. Números em faixas possíveis (peso 25 a 350 kg, altura 100 a 250 cm, abdômen 40 a 250 cm, sono 0 a 24 h, água até 10 L, item até 5 kg e 5000 kcal). Nome até 80 caracteres.
- **Datas do diário** (refeições, água, creatina, sono): criar, editar e apagar só de 7 dias atrás até hoje. A API aceita 1 dia à frente, por causa do fuso. O "hoje" da API é o de `America/Sao_Paulo`. Consultas por período até 366 dias.
- **Trocar senha** (só quem tem senha): pede a atual e encerra as outras sessões. Trocar o e-mail fica para depois.
- **Papel:** `role` começa como `user` e só muda por um script do dono. Nenhuma rota aceita esse campo.
- **Segredos:** chave do Gemini, conexão do Neon e senha de app do Gmail só nas variáveis da Vercel (produção) e no `.env` local (desenvolvimento), com valores separados onde der. Nunca no APK, no código, no Git ou no OneDrive. A chave do Gemini é restrita à API do Gemini.
- **Contas de serviço** (Google, GitHub, Vercel, Neon, Expo): todas com verificação em duas etapas. Quem entra na Expo consegue mandar código para o celular de todos.
- **Chave de assinatura do APK:** cópia guardada num gerenciador de senhas, fora do OneDrive. Sem ela não dá para atualizar o app instalado.
- **HTTP:** só HTTPS; token no cabeçalho `Authorization`; sem CORS (o app não é um site); páginas da API com Content-Security-Policy restrita.
- **Log:** quem (id do usuário e IP), o quê, quando e resultado, inclusive falhas de login e acesso negado. Nunca senha, token, e-mail completo, foto, texto do prato ou dado de saúde.

**Limites** (os de conta iguais ao `daily-coffee-store`; contados no banco, por IP lido do cabeçalho da Vercel)

| Ação | Limite |
|---|---|
| Login | 5 por conta e 30 por IP a cada 15 min |
| Cadastro | 5 por IP por hora |
| E-mails (confirmação, recuperação) | 3 por endereço e 10 por IP por hora |
| Usar link do e-mail | 10 por IP a cada 15 min |
| Troca de senha | 5 por usuário a cada 15 min |
| Qualquer escrita de dados | 60 por usuário a cada 15 min |

## 7. Privacidade (LGPD)

| Dado | Para quê |
|---|---|
| Nome, e-mail, senha (só o hash) | criar e proteger a conta |
| Nascimento, sexo, altura, peso, atividade, objetivo | calcular as metas (saúde) |
| Peso e abdômen ao longo do tempo | mostrar a evolução (saúde) |
| Refeições, água, creatina, sono | diário e metas do dia (saúde) |
| Foto ou texto do prato | enviado ao Google Gemini para estimar; a foto não é guardada |
| IP e id do usuário nos registros de segurança | impedir ataque |

- Dado de saúde é sensível: consentimento próprio, com destaque. Sem ele a API não grava esses dados.
- Os termos avisam que, no nível gratuito, o Google **pode usar fotos e textos para melhorar os produtos dele, e pessoas podem lê-los**. Pedem para não fotografar rosto nem documentos.
- **Excluir conta:** pede confirmação e apaga na hora tudo daquele usuário no banco e o login no celular. Não dá para apagar o que já foi ao Gemini, e as cópias de segurança do banco expiram sozinhas.
- **Exportar:** baixa um arquivo JSON com todos os dados da pessoa.
- **Revogar o consentimento de saúde** (Perfil): explica que o app não funciona sem ele e leva à exclusão da conta.
- **Transferência internacional:** a política avisa que fotos e textos vão para servidores do Google fora do Brasil, e onde ficam o banco e a API.
- **Idade mínima:** 18 anos, declarada numa caixinha (exigência dos termos da API do Gemini). A API grava o aceite. Se a data de nascimento indicar menos de 18, a conta é **bloqueada**: a data não é guardada, o app não abre e resta excluir a conta ou exportar os dados. Voltar e mudar a data não desbloqueia.
- **Responsável pelos dados (controlador):** o dono do projeto, como pessoa física, identificado na política pelo nome.
- **Só Brasil:** os termos dizem isso. Os termos do Gemini não permitem o nível gratuito para quem está na União Europeia, Suíça ou Reino Unido. Sem bloqueio por país na API (decisão do dono).
- Termos e política são páginas públicas servidas pela API, com um e-mail de contato.
- A API também serve a página onde o link do e-mail confirma a conta ou troca a senha.

## 8. Tecnologia

```
apps/mobile      app Expo (React Native)
apps/api         Express + Prisma
packages/shared  validações Zod, tipos e contas (metas, níveis)
```

- **App:** Expo Router, NativeWind, TanStack Query, react-native-svg (anel e gráficos), Reanimated (pinguim), `expo-camera`, `expo-secure-store`, login do Google nativo (pede build próprio, não roda no Expo Go).
- **API:** Node na Vercel, com Helmet. Rota → middleware → controller → service → Prisma. O service não conhece HTTP; repository só quando uma consulta se repetir.
- **Banco:** Neon Postgres, pela conexão com pooler (cada chamada da Vercel abre conexão nova). O app nunca fala direto com o banco. Só dois ambientes: **desenvolvimento** e **produção**, cada um com seu banco. Sem staging (ver ADR 008). Os dois enviam e-mail de verdade; em desenvolvimento, só para os endereços listados em `EMAIL_DEV_ALLOWLIST` (os outros são descartados e registrados no log). Os testes automáticos usam uma branch descartável `test` no Neon, que não é um ambiente: nenhum app aponta para ela.
- **IA:** Gemini, modelo Flash gratuito.
- **APK:** EAS Build gratuito.
- **Custo zero:** o plano grátis da Vercel é para uso não comercial. Se virar produto pago, a API passa para um plano pago.
- **Qualidade:** TypeScript, Vitest nas regras (metas, XP) e no acesso entre usuários, ESLint e Prettier.
- **Código:** GitHub, sem segredo nem dado pessoal real. Pasta do projeto fora do OneDrive, que trava com `node_modules`.

**Atualizações** (o APK é baixado pelo GitHub Releases)

- **Mudança de tela ou de lógica:** o app baixa sozinho (EAS Update) e aplica na próxima abertura.
- **Mudança nativa** (permissão ou biblioteca nova): precisa de APK novo. Ao abrir, o app consulta `GET /version` e mostra "há uma versão nova", com o botão de baixar. Quem instala confirma na tela do Android.
- **Versão que deixou de funcionar com a API:** a tela obriga a atualizar.
- O APK novo usa a mesma assinatura e instala por cima.

O identificador do app não muda depois de publicado (ver seção 13).

Deploy automático e CI/CD no GitHub serão definidos depois.

## 9. Banco

| Tabela | Campos |
|---|---|
| `User` | id, name, email, emailNormalized (único), role, passwordHash (vazio para quem usa só Google), emailVerifiedAt, blockedAt, createdAt |
| `OAuthAccount` | userId, provider, providerId |
| `Session` | userId, tokenHash, expiresAt |
| `EmailToken` | userId, type, tokenHash, expiresAt, usedAt |
| `RateLimit` | key, count, windowStart |
| `Consent` | userId, type, policyVersion, acceptedAt |
| `Profile` | userId, birthDate, sex, heightCm, weightKg, activity, goal, kcal, proteinG, carbsG, fatG, waterMl |
| `Meal` | id, userId, date, source, createdAt |
| `MealItem` | mealId, name, grams, kcal, proteinG, carbsG, fatG |
| `DailyLog` | userId, date, waterMl, creatine, sleepHours, kcalGoal, proteinGoal, waterGoal |
| `BodyMeasure` | userId, date, weightKg, waistCm |
| `AiUsage` | userId, date, count |

- `date` é o dia no horário do celular (AAAA-MM-DD).
- O `DailyLog` é criado na primeira anotação do dia (refeição, água, sono ou creatina), já com as metas daquele momento.
- XP e nível são calculados a partir do histórico, não são gravados.
- A meta guardada no dia impede que mudar a meta altere pontos antigos.
- Excluir o `User` apaga em cascata o que é dele.

## 10. API

Tudo em JSON. As rotas de `/auth` são abertas (menos sair); as outras exigem sessão e só acessam dados do próprio usuário.

| Rota | Faz |
|---|---|
| `POST /auth/register` · `/auth/login` · `/auth/google` | cria conta ou entra |
| `POST /auth/resend-verification` | reenvia o e-mail de confirmação |
| `POST /auth/forgot-password` | pede o link para trocar a senha |
| `GET` e `POST /auth/verify-email` · `/auth/reset-password` | páginas HTML abertas pelo link do e-mail (o `GET` mostra o botão; o `POST` gasta o token) |
| `POST /auth/logout` | encerra a sessão |
| `POST /me/consents` | registra o consentimento |
| `GET /me` · `PATCH /me/profile` | lê e altera dados e metas |
| `POST /me/profile/suggest` | calcula metas sem gravar |
| `PATCH /me` · `POST /me/password` | troca nome ou senha |
| `GET /me/export` · `DELETE /me` | exporta e exclui |
| `GET /days/:date` · `PATCH /days/:date` | o dia; água, creatina e sono |
| `GET /days?from&to` | resumo por período (gráfico) |
| `POST /meals` · `PATCH` e `DELETE /meals/:id` | refeições |
| `POST /analysis` | foto ou texto → estimativa, sem salvar |
| `GET /body` · `PUT /body/:date` | peso e abdômen |
| `GET /version` | versão atual e mínima (sem login) |
| `GET /levels` | XP, níveis, título e fase |

**Erros:** 400 dado inválido, 401 sem login, 403 sem consentimento ou conta bloqueada, 404 não existe ou não é seu, 429 limite, 500 genérico (detalhe só no log).

**Análise por IA**

- O celular reduz a foto antes de enviar (lado maior 1280 px, JPEG). Isso também apaga a localização GPS gravada na foto.
- A API confere o tipo pelo conteúdo (JPEG, PNG ou WebP), aceita até 2 MB e texto até 500 caracteres.
- Ao Gemini vai só a foto ou o texto, sem nome, e-mail ou id da pessoa.
- A resposta do Gemini é validada com Zod e com as faixas acima; fora disso, vira erro e a pessoa digita.
- O texto da pessoa vai marcado como dado, nunca como instrução, no pedido ao Gemini.
- A cota é reservada antes da chamada, numa operação só no banco, para duas análises ao mesmo tempo não passarem do limite. Se o Gemini falhar, a análise é devolvida.

**Limites da IA**

| Papel (`role`) | Quem | Análises por dia |
|---|---|---|
| `admin` | o dono | 20, com cota reservada |
| `pro` | quem o dono liberar | 10 |
| `user` | todo cadastro novo | 3 |

- Há também um teto diário somando todos menos o `admin`, ajustado à cota gratuita do Gemini. Os números ficam em variáveis de ambiente.
- Acabou o limite: o registro digitado continua funcionando e o app diz quando a IA volta.
- Planos pagos ficam para se o app virar produto.

## 11. Pronto quando

- [ ] Crio conta, confirmo o e-mail e entro; também entro com Google.
- [ ] Recupero a senha pelo link.
- [ ] Depois de 5 senhas erradas, o app manda esperar.
- [ ] Um usuário não consegue ler nem mudar dado de outro.
- [ ] Trocar a senha me desconecta dos outros celulares.
- [ ] Quem cadastrou meu e-mail sem confirmar não entra na minha conta depois que eu entro com Google.
- [ ] Sem consentimento de saúde, nada de saúde é gravado.
- [ ] Crio a conta sem informar peso nem altura; preencho as metas na hora ou depois e confiro antes de salvar.
- [ ] Sem marcar os 18 anos, não entro. Com data de nascimento de menor, a conta é bloqueada.
- [ ] Consigo anotar um dia de até 7 dias atrás, e não mais antigo.
- [ ] Troco nome e senha no Perfil.
- [ ] Fotografo o prato, corrijo e salvo; calorias, área e anel atualizam.
- [ ] Se a IA falhar ou bater o limite, digito os valores. Sem câmera, uso galeria ou texto.
- [ ] Água, creatina e sono continuam lá ao reabrir.
- [ ] Salvo peso e abdômen e vejo o gráfico.
- [ ] Ao subir de nível, vejo a comemoração uma vez.
- [ ] Exporto meus dados e excluo a conta, e nada meu fica no banco.
- [ ] Sem internet aparece um aviso, não uma tela vazia.

**Ordem de construção:** 1. banco, contas e API · 2. telas com registro digitado · 3. câmera e IA · 4. gráficos · 5. privacidade, exportar e excluir · 6. APK.

**Meus dados do artifact:** importados uma vez por um script no PC, só na minha conta, validados antes de gravar.

**Você precisa criar e digitar nos painéis (eu guio):** chave no Google AI Studio; credenciais de login no Google Cloud (o modo Teste da tela de consentimento não restringiu o login com escopos básicos no `daily-coffee-store`, então não conte com ele para fechar o acesso); senha de app do Gmail; contas na Vercel, Neon, Expo e GitHub, todas com verificação em duas etapas.

## 12. Depois do MVP

- **Treino:** plano (exercícios, séries, repetições, carga), sessão do dia, modo treino com descanso de 90 s; só conta com 100% das séries. Volta como 4º pilar (20 XP, mais 5 por recorde, 1 por dia). Base: `HappyFit/backend/prisma/schema.prisma`, `docs/screens/MODO_TREINO.md` e os 25 exercícios do seed. **A decidir:** troca de exercício por dor ou aparelho quebrado.
- **Cardápio com IA:** sugestão do dia, trocar refeição, "comi isto"; respeita alimentos que a pessoa não come.
- **Notificações:** água, creatina e refeições.
- **Check-in diário** (decidido em 18/12): abrir o app em dias seguidos dá recompensa; faltar um dia zera a sequência. Os prêmios crescem com os dias seguidos e podem ser XP ou moedas do jogo futuro (e outras coisinhas, a definir). Regras já decididas para não fugir do resto do app:
  - O dia é o de `America/Sao_Paulo`, contado **pela API**, nunca pelo relógio do celular (senão basta mudar a hora para ganhar). Um check-in por pessoa por dia; repetir não dá nada.
  - Entra no que já existe: XP e nível saem do histórico, então o XP do check-in também sai dos registros de check-in, sem campo gravado. Moedas viram um **extrato** (cada ganho é uma linha), não um saldo solto, e só começam a existir quando o jogo existir; até lá o check-in só registra o prêmio.
  - Tabela nova `CheckIn` (usuário, dia único, dia da sequência, prêmio), apagada junto com a conta e incluída em "Exportar".
  - **O XP do check-in conta no nível do pinguim** (decidido em 18/12, como incentivo extra). Soma só no XP da conta, que define o nível e o pinguim; **não entra em nenhum pilar** (Alimentação, Sono, Água, Treino), para o nível de cada pilar continuar medindo só o que a pessoa fez ali. Fica fora do teto de 80 XP por dia das metas, mas com valores pequenos, para abrir o app não pesar mais que se cuidar.
  - **Perdão limitado** (decidido em 18/12): dá para **restaurar** um dia perdido e manter a sequência, mas só até uma **cota mensal** de restaurações, não infinitas. O dia perdido volta como um check-in marcado como restaurado em `CheckIn`; a cota usada no mês é contada desses registros (sem contador gravado), no mês de `America/Sao_Paulo`, e não acumula para o mês seguinte. A API recusa quando a cota acabou. Restaurar não dá o prêmio do dia, só mantém a sequência.
  - **Cota e alcance** (decidido em 18/12): **3 restaurações por mês**, e só **1 dia perdido** por vez (o de ontem). Faltar 2 dias seguidos zera a sequência, sem restauração.
  - **A decidir:** (1) se a restauração é automática ao abrir o app depois de faltar, ou a pessoa escolhe usar (proposta: escolhe, para não gastar sem querer); (2) o que é cada prêmio e a tabela de dias (7, 14, 30...), incluindo quanto XP vale cada check-in; (3) aviso de lembrança, que depende de Notificações.
- **Sequência semanal** (com "cubo de gelo") e **ciclos de 8 semanas** com resumo.
- **Portfólio:** repositório público, README com prints e conta de demonstração.
- **Animações no corpo dos pinguins:** o Filhote já tem as suas (4 sorteadas com ele parado: olhar em volta, coçar a cabeça, balançar e tremer de frio; mais a dança, guardada para eventos). Método, arquivos e situação em `docs/assets/pinguins/filhote/README.md`. Faltam os outros pinguins (nem todos precisam das mesmas) e outras animações do Filhote. Uso sem internet continua para depois.

## 13. Decisões em aberto

1. **Contato da política:** qual e-mail aparece na política (etapa 5). O remetente está resolvido: um Gmail próprio do app (decidido em 17/12).
2. **Região dos servidores:** o Neon foi criado em Virgínia (EUA, `us-east-1`); a API na Vercel fica na mesma região.
3. **Identificador do app** (nome neutro, a escolher): antes de configurar o login do Google.
4. **CI/CD:** o que o GitHub roda e como a API e o app são publicados.
