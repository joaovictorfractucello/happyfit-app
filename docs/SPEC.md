# HappyFit: especificação do MVP

App Android para registrar comida, água e rotina, acompanhar peso e abdômen e evoluir um pinguim.
Só para o Brasil por enquanto. Aberto a outras pessoas, instalado por APK (sem Play Store), a custo zero.

> **Aprovado em 16/12/2026, revisado no mesmo dia.** **No ar desde 28/12/2026:** API em produção e APK 1.0.0 nos Releases do GitHub (ver `docs/etapas/`). Pendências na seção 13. O artifact HappyFit segue em uso para testar ideias.

## 1. O que entra no MVP

- Cadastro e login com e-mail e senha.
- Registro do prato por foto ou texto, com estimativa da IA.
- Calorias, macros, água e sono do dia.
- Níveis e um pinguim que evolui.
- Peso, abdômen e calorias com gráficos.
- Termos, política de privacidade, exportar dados e excluir conta.

**Saíram do MVP em 28/12, para lançar antes:** login com Google e GitHub (os botões ficam na tela, com aviso de "em breve"), aviso de peso e creatina (seção 12).

**Depois:** ver a seção 12. **Fora do escopo:** iPhone e login com Apple. O app é só para Android.

## 2. Telas

**Antes de entrar**

| Tela | O que tem |
|---|---|
| Boas-vindas | Ilustração do mar antártico; logo; "Continuar com e-mail"; política e termos |
| Entrar | E-mail e senha, "lembrar de mim", "criar conta", "esqueci a senha" |
| Criar conta | Só nome, e-mail e senha; caixinhas "tenho 18 anos ou mais" e aceite dos termos e da política |
| Confirmar e-mail | Aviso para abrir o link; reenviar |
| Primeiro acesso | Consentimento de dados de saúde (separado); quem não aceita pode sair ou excluir a conta |
| Minhas metas (pode pular) | Nascimento, sexo, altura, peso, atividade e objetivo; mostra as metas calculadas para conferir. Uma pergunta por tela, com barra de progresso, um imperador adulto guiando com balões de fala (decidido em 26/12; era o filhote, que agora só aparece ao chocar o ovo), uma pausa de incentivo no meio e, no final, uma tela só de comemoração seguida das metas prontas em cartões. Depois fica no Perfil |

Sem confirmar o e-mail e sem o consentimento, o app não abre. As metas podem ser preenchidas depois.

**Telas principais** (decidido em 26/12: cinco abas, do mais usado para o menos usado, com a câmera no meio)

A barra de baixo (29/12) é um bloco de gelo com neve, com ícones coloridos e o nome de cada aba. Os cinco botões têm o mesmo tamanho: a aba aberta fica afundada e azul-clara, as outras em relevo.

| Tela | O que tem |
|---|---|
| **Início** | Cabeçalho com avatar, sequência, moedas, data e saudação; anel de nível com pinguim e estágio; calorias em número grande com barra; os três pilares; macros; refeições do dia; só mostra, sem anotar água, creatina ou sono |
| **Treino** | "Em breve" (seção 12) |
| **Registrar** (botão do meio) | Uma pílula no topo, "Prato \| Água \| Sono", com ícones e o destaque deslizando. Em Prato, câmera ao vivo em tela cheia, com só três botões: Galeria, foto e Escrever; as análises restantes aparecem quando faltam 3 ou menos. **Escrever** abre uma gaveta com um campo, "O que você comeu?", "Calcular calorias" e o link "**Repetir** um prato", que abre a lista. A pessoa não digita calorias nem macros: a IA estima. A exceção é o link "Tenho o rótulo", para quem tem a embalagem, não aceita a IA ou ficou sem análises (decidido em 27/12). Prévia da foto com um campo opcional; espera com uma varredura de luz sobre a foto; conferir antes de salvar, com as calorias sobre a foto e uma lista resumida em que se ajustam só os gramas, com − e +. "Adicionar item" abre a mesma gaveta e gasta uma análise. Em Água, só uma gota gigante com o número dentro, que enche conforme a pessoa bebe; bolhas sobem dentro dela; ao bater a meta, a gota estoura, o mar sobe sob a aurora, o pinguim salta e cai na boia, e aparecem "Meta batida!", os +20 XP e o nível da Água; botões +250 ml, +500 ml e −250 ml. Em Sono (decidido em 27/12), um relógio de 24 h com um botão para a hora de deitar e outro para a de acordar, de 5 em 5 min (decidido em 01/01/2027), o total no meio, dois cartões com − e + de 15 em 15 min e "Registrar noite"; tocar no horário de um cartão deixa digitar qualquer minuto ali mesmo; abre com os horários da última noite anotada. Não dá para registrar um horário de acordar que ainda não chegou. Com a meta de sono batida, o céu fica roxo e o pinguim desce dormindo na meia-lua e solta um Zzz de vez em quando, com "Noite completa!", os +20 XP, o nível do Sono e o botão "Ajustar horários" |
| **Evolução** (aba) | Decidido em 28/12. "Sua semana": setas para trocar de semana, quantos dias ficaram na meta com o pinguim adulto e 7 barras de calorias com a linha da meta (barra viva = dentro de 10%; apagada = fora); tocar em uma barra abre aquele dia. Embaixo, Peso e Abdômen com uma linha pequena e "Medir hoje". Tocar em Peso ou Abdômen abre a tela com o número gigante, quanto mudou, o período (Mês, 3 meses, Tudo) e a linha |
| **Coleção** (aba, com cadeado) | "Em breve": ovos, baús e espécies (seção 12) |
| **Perfil** (avatar no Início) | Decidido em 28/12. Paisagem do Início no topo, avatar redondo, nome e "Nível N" (sem o estágio, que é do pinguim, não da pessoa); quatro linhas que abrem subpáginas: Minhas metas (lista limpa, um valor por linha; tocar edita só aquela meta em uma gaveta; embaixo, recalcular pelo corpo), Lembretes (uma chave por tipo; decidido em 29/12), Conta (nome e senha) e Privacidade (baixar dados, desligar a IA, política, termos e excluir conta, que também retira a permissão de saúde); Sair e versão no rodapé. Conta bloqueada só baixa os dados, exclui a conta ou sai |

**Repetir um prato** (decidido em 26/12): mostra os pratos mais comidos nos últimos 30 dias; no empate, o mais recente primeiro. É o mesmo prato quando os nomes dos alimentos são os mesmos, sem contar maiúsculas nem ordem, e valem os gramas da última vez. O toque abre a tela de conferir já preenchida: não gasta análise da IA e nada é salvo sem confirmar.

Início e Registrar são sempre de hoje. Dias passados ficam na Evolução: dá para anotar e corrigir até **7 dias atrás**; os mais antigos só podem ser vistos (decidido em 26/12).

**Lembretes** (decidido em 29/12; app 1.1.0): avisos na voz do pinguim, agendados no próprio celular, sem passar pela API.

| Lembrete | Quando | Só aparece se |
|---|---|---|
| Sono | 9h30 | a noite não foi anotada |
| Prato | 13h30 | nenhum prato foi salvo desde 10h30 |
| Água | 16h | bebeu menos da metade da meta |
| Quase lá | 20h30 | bebeu 80% ou mais da água, sem bater a meta |
| Prato | 20h30 | nenhum prato foi salvo desde 17h30 e o "quase lá" não vale |
| Saudade | 19h, no 2º e no 5º dia sem abrir | a pessoa não voltou |

- No máximo 3 por dia; se passar, sai o da Água. Horários fixos, no relógio do celular. Um dia sem abrir ainda traz os do dia; depois, só Saudade e silêncio.
- O texto nunca cobra comida nem mostra peso, calorias ou quantidades da pessoa, porque aparece na tela bloqueada.
- A permissão é pedida uma vez, depois do primeiro registro, em uma gaveta do app; a janela do Android só abre com "Sim". Cada tipo tem uma chave no Perfil, guardada só no celular. Sair da conta cancela tudo.
- O toque abre o Registrar na aba certa; Saudade abre o Início.

## 3. Visual

Escuro, ícones preenchidos sem caixa, fonte Plus Jakarta Sans, sem card dentro de card. Card só onde se mexe para registrar.

**Desempenho** (decidido em 18/12): o app tem de rodar bem em Android simples, e isso não significa interface pobre. A identidade vem de cor, tipografia, ícones preenchidos, anéis e pinguim com contorno grosso, que não custam desempenho.
- **Rico por padrão, medido no celular fraco.** Qualquer animação ou efeito entra; se travar, se reduz só aquele efeito, não o estilo inteiro. Para saber, testar num Android simples antes de lançar (o celular do dono provavelmente é forte demais para revelar o problema).
- O pinguim nunca fica parado: respira, pisca, olha em volta e reage ao que a pessoa faz. Celebrações (subir de nível, dia perfeito) podem ser grandes, porque são raras.
- Preferir movimento só com `transform` e `opacity`. O que realmente pesa, e exige teste: desfoque em tempo real sobre áreas grandes, muitas partículas ao mesmo tempo, vídeo de fundo e 3D em tempo real.
- **A considerar:** um "modo economia" que desliga o movimento ambiente em aparelhos que sofrerem.

**Marca:** pinguim abstrato em diagonal (decidido em 23/12; `docs/assets/marca/logo-simbolo.svg`), no lugar da pegada, que fica guardada em `apps/mobile/assets/brand/paw.png`. Nome HappyFit em Orbitron, **só no logo**; todo o resto do app usa uma fonte só, a Plus Jakarta Sans, inclusive os números grandes (decidido em 21/12).

**Abertura** (decidido em 25/12): sobre o fundo `#0B1620`, uma linha azul gelo desenha o pinguim e depois o nome, letra por letra, e os dois se preenchem de branco. Em seguida a logo dá um zoom até a tela ficar branca, e o branco some revelando a autenticação (ou o Início, para quem já está logado). Toca em toda abertura do zero (cerca de 3 s), um toque pula, e com "remover animações" vira um fade.

| Azul gelo `#8FCBEA` (marca e navegação) | Cores dos dados |
|---|---|
| Ícone, abertura, nome, aba selecionada, botões principais, campo selecionado | Alimentação e calorias: laranja `#ff8a3d` |
| Nunca em anel, barra ou número | Água: azul `#45c4f0` · Sono: roxo `#a98bfa` (decidido em 27/12; era índigo) · Treino: rosa `#ff6fb5` |

## 4. Metas

Calculadas a partir de "Minhas metas" e sempre editáveis no Perfil.

**Sono** (decidido em 01/01/2027): começa em 7 h e a pessoa escolhe de 6 a 9 h. Não é calculado pelo corpo, e recalcular as metas não o muda.

Quem pular usa metas genéricas (2000 kcal, 100 g de proteína, 250 g de carboidrato, 65 g de gordura, 2 L de água), com um aviso no Início para personalizar.

- **Base (Mifflin-St Jeor):** 10×peso + 6,25×altura − 5×idade, depois +5 (homem) ou −161 (mulher).
- **Atividade:** pouca ×1,3 · 3 a 4 treinos por semana ×1,45 · 5 ou mais ×1,6.
- **Objetivo:** ganhar massa +200 kcal · manter 0 · perder gordura −300 kcal.
- **Proteína:** 2 g por kg. **Gordura:** 1,13 g por kg. **Carboidrato:** o que sobra.
- **Água:** 40 ml por kg.

É um ponto de partida e não substitui nutricionista; o app diz isso na tela.

## 5. Níveis e pinguim

**Pilares:** Alimentação, Sono e Água (decidido em 18/12; o **Treino** entra como 4º pilar depois do MVP). Cada pilar tem seu nível e seu anel, usando a mesma curva da conta, e o nível da conta soma o XP de todos. Sono e Água são independentes: um não depende do outro. Cada meta vale 20 XP, para os níveis subirem rápido no começo (o primeiro dia perfeito já leva o pinguim ao nível 2) e desacelerarem sozinhos, porque cada nível custa mais que o anterior.

| Meta do dia | XP | Pilar |
|---|---|---|
| Proteína: 90% da meta ou mais | 20 | Alimentação |
| Calorias: até 10% acima ou abaixo da meta | 20 | Alimentação |
| Sono na meta ou mais | 20 | Sono |
| Água batida | 20 | Água |

- Água: botões +250 ml, +500 ml e −250 ml. Toques seguidos viram uma gravação só. Os 20 XP contam uma vez por dia; se a água ficar abaixo da meta, eles saem (e o nível pode descer, sem repetir a comemoração ao voltar).
- A creatina saiu do app em 28/12 (seção 12). O campo continua no banco e na API, sem perder o que já foi anotado.
- Máximo de 80 XP por dia. Passar da meta não dá XP. Se a meta do dia for desfeita, o XP sai.
- Passar de 10% acima da meta de calorias tira os 20 XP das calorias, de propósito (confirmado em 28/12): quem quer perder peso e come mais do que o previsto está se prejudicando. Os 20 XP da proteína ficam.
- **Regra para toda tela cheia de comemoração** (28/12, vale também para subir de nível): sempre tem vibração (toques leves que crescem até uma pancada forte no auge) e emoção (algo que acontece na cena, não só um quadro parado).
- **Vitórias em tela cheia** (28/12): Alimentação, Água e Sono comemoram do mesmo jeito. Quando a meta de hoje é batida, a cena toma a tela inteira, sem barra de baixo nem seletor, com os 20 ou 40 XP e o botão "Continuar" (o voltar do Android faz o mesmo). Aparece uma vez por dia em cada pilar; a marca fica no celular. Se a meta foi batida fora da aba Registrar, aparece ao abrir a aba do pilar. Depois de fechar, a aba volta ao normal: câmera, gota cheia ou relógio. Alimentação: pôr do sol na neve, fogueira e o imperador assando um peixe. Água: a gota estoura e vira o mar com o pinguim boiando. Sono: noite com aurora e o pinguim dormindo na lua.
- Começa no nível 1. Subir do nível n para o n+1 custa 30 + 10×n XP. Total para chegar ao nível N: 30×(N−1) + 5×N×(N−1).
- **Subir de nível** (28/12), uma vez só por nível. São três festas:
  - **Nível da conta:** tela cheia, "Subiu de nível!", com o imperador adulto genérico, porque a conquista é da pessoa. Ele sobe em um foguete com o número do nível na janela, do gelo de dia até o espaço. Segue o ritmo das vitórias: o estouro vem em meio segundo. Vem na hora; se houver uma vitória aberta, logo depois do "Continuar" dela. Vários níveis de uma vez viram uma festa só.
  - **Evolução do pinguim** (níveis 5 e 12): vem depois da tela de nível, com o pinguim ativo. Um toque nele começa a cena: vira luz, alterna entre a forma antiga e a nova cada vez mais rápido, e a nova se revela num clarão.
  - **Pinguim que sobe sem evoluir:** festinha no Início, sem tela cheia: o anel completa a volta, o número troca e ele pula com brilho azul gelo.
  - O maior nível já comemorado fica no celular. Ele só é gravado ao terminar a festa, então fechar o app no meio não faz perder a evolução. Em outro aparelho, ou ao reinstalar, a contagem começa do nível atual, sem festa.

**Pinguim** (decidido em 18/12). No MVP há **uma espécie só, o pinguim-imperador**, que **evolui em 3 estágios**, como um Pokémon: é o mesmo bicho crescendo, sem acessórios e sem trocar de espécie. O nível do **pinguim** é o XP ganho enquanto ele é o ativo (metas e check-in); o nível da **conta** soma o XP de todos os pinguins. No MVP os dois são iguais.

| Estágio | Nível | Visual | Com dias perfeitos (80 XP por dia) |
|---|---|---|---|
| Filhote | 1 a 4 | penugem cinza, rosto branco | começo |
| Jovem | 5 a 11 | em muda, meio cinza e meio preto | cerca de 3 dias |
| Adulto | 12 em diante | imperador adulto | cerca de 12 dias |

Os três estágios usam o mesmo azul gelo (`#B8D8F0`) no anel e no nível (decidido em 26/12).

- Não há nível máximo. Depois do 12 o número continua subindo e o pinguim segue Adulto.
- Níveis de corte, cores e **sem "fases"** dentro do estágio: decididos em 21/12. O anel mostra só o progresso até o próximo nível.
- O catálogo de outras espécies fica para depois do MVP (seção 12).
- **Tamanho entre estágios, em todas as espécies** (28/12): a cabeça nunca encolhe quando o pinguim cresce. Quando dois estágios aparecem na mesma cena, o filhote tem 60% da altura do jovem, e o adulto, 125% (`GROWTH`, em `penguin-stages.ts`).
- No código, os estágios ficam em `PENGUIN_STAGES` e `stageForLevel` (`packages/shared`), e `GET /levels` devolve o estágio (trocado em 21/12; os 5 títulos antigos saíram).

**Estilo:** contorno grosso, cores chapadas, de frente, sem itens nem estrelas. Piscam e respiram.

**Animação** (decidido em 18/12): o pinguim é **2D no MVP**, sem 3D (seção 12). No app da etapa 2, por **camadas**, como no artifact (decidido em 21/12): respira, pisca e olha em volta com Reanimated, e as animações em webp do Filhote entram de vez em quando. O **Rive** fica para testar depois (seção 13).

| Estágio | Situação |
|---|---|
| Filhote | pronto; base nova de 18/12 em `docs/assets/pinguins/filhote` |
| Jovem | pronto; base de 19/12 em `docs/assets/pinguins/jovem` |
| Adulto | pronto; base de 19/12 em `docs/assets/pinguins/adulto` |

**O Jovem e o Adulto precisam estar prontos antes do APK sair:** o nível 5 chega em cerca de 3 dias, e o 12 em cerca de 12. Sem desenho, o anel mostra o número do nível.

Já existem o gentoo adulto e o saltador-das-rochas (ainda a refazer de frente), guardados para o catálogo. Cada espécie nova precisa dos 3 estágios.

**Como gerar:** primeiro o desenho em qualquer ângulo; depois uma folha com três quartos e frente; corrigir só cores, um ponto por vez; por último os olhos fechados. Fundo magenta liso.

## 6. Conta e segurança

Base: o repositório `daily-coffee-store` (`auth.service.ts`, `session.service.ts`, `lib/password.ts`, `lib/tokens.ts`, `rate-limit.service.ts`, `lib/pwned-passwords.ts`, `lib/auth-schemas.ts`, `lib/email`).

- **Senha:** argon2id. A nova senha pede 8 caracteres, uma letra maiúscula e um número; caractere especial é aceito, não exigido. Também recusa as muito comuns: 10 mil aparições ou mais no Pwned Passwords (decidido em 29/12; antes bastava uma). No app, as três exigências se marcam enquanto a pessoa digita, e a mensagem não fala em vazamento. Vale no cadastro, na troca e na recuperação; quem já tinha conta continua entrando com a senha antiga. A resposta é igual exista ou não a conta. **Risco aceito:** uma senha que vazou menos vezes passa.
- **E-mail:** confirmação e recuperação por link de uso único, enviados com Nodemailer e Gmail (limite de cerca de 500 por dia). Só o hash do token fica no banco; pedir um link novo invalida o anterior.
  - Confirmação vale 24 horas; recuperação, 30 minutos.
  - O link abre uma página da API com um botão: o token só é gasto quando a pessoa confirma (antivírus de e-mail abrem links sozinhos). Por isso confirmar e redefinir a senha não são rotas JSON do app.
  - Trocar a senha não faz login e **encerra todas as sessões** da conta.
- **Google:** login nativo do Android. A API verifica assinatura, emissor, público (`aud`), validade e `email_verified` do token.
  - Conta existente **com e-mail confirmado**: o Google é ligado a ela.
  - Conta existente **sem confirmação**: fica com quem entrou pelo Google e a senha cadastrada é apagada (senão quem cadastrou o e-mail de outra pessoa entraria na conta dela).
- **Login com Google e GitHub adiado** (28/12): os botões continuam na tela de entrada e, ao toque, avisam que ainda está sendo feito. A rota do Google fica na API, recusando tudo enquanto `GOOGLE_CLIENT_IDS` estiver vazio; a do GitHub não foi feita. As regras abaixo e acima valem para quando voltarem.
- **GitHub** (decidido em 21/12; ADR 010): OAuth com `state` e PKCE; o app recebe o código e a API faz a troca com o segredo, que nunca vai no APK. Só vale o e-mail principal e confirmado do GitHub. Ligação de contas igual à do Google.
- **Uma conta por pessoa:** cada conta Google ou GitHub liga a uma só conta do app. No Gmail (`gmail.com` e `googlemail.com`), a API ignora pontos e `+...` antes de comparar, no cadastro, no login e no Google. Outros provedores não mudam.
- **IA só com e-mail confirmado** (o do Google já vem confirmado).
- **Sessão:** token aleatório de 256 bits, só o hash no banco, vale 30 dias e renova quando faltar menos de 15. Sair, trocar a senha e excluir a conta apagam a sessão no banco. No celular fica no `expo-secure-store`.
- **Lembrar de mim** (decidido em 25/12): vem marcado; guarda no `expo-secure-store` (criptografado) a sessão, o e-mail e a senha, que voltam preenchidos depois de sair. A senha preenchida pode ser revelada pelo botão do olho, como qualquer senha digitada. Trocar a senha no app atualiza a guardada, e excluir a conta apaga o que foi guardado. Desmarcado, nada é guardado e fechar o app encerra o acesso. **Risco aceito:** quem pegar o celular desbloqueado consegue entrar mesmo depois de "Sair" e ler a senha.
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
| Senha testada no cadastro | 20 por IP a cada 15 min; senha recusada não gasta os limites de cadastro nem de e-mail |
| E-mails (confirmação, recuperação) | 3 por endereço e 10 por IP por hora |
| Usar link do e-mail | 10 por IP a cada 15 min |
| Troca de senha e exclusão da conta (somadas) | 5 por usuário a cada 15 min |
| Baixar meus dados | 5 por usuário a cada 15 min |
| Análise por IA | 10 por usuário a cada 15 min, além da cota do dia |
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
- **IA com aceite próprio** (decidido em 25/12): pedido na primeira análise e gravado pela API, que recusa a análise sem ele. Quem não aceita usa o app inteiro digitando. Dá para retirar no Perfil, em Privacidade; a API volta a recusar a análise até novo aceite.
- O aviso da IA e os termos dizem que, no nível gratuito, o Google **pode usar fotos e textos para melhorar os produtos dele, e pessoas podem lê-los**. Pedem para não fotografar rosto nem documentos.
- **Excluir conta:** pede a senha e apaga na hora tudo daquele usuário no banco e o login no celular. Não dá para apagar o que já foi ao Gemini, e as cópias de segurança do banco expiram sozinhas.
- **Exportar:** baixa um arquivo JSON com todos os dados da pessoa, na pasta que ela escolher. Não leva senha, sessão nem campos internos.
- **Revogar o consentimento de saúde** (Perfil): é o mesmo que excluir a conta, porque o app não funciona sem ele. Há uma linha só no Perfil, "Excluir conta", que diz isso (28/12).
- **Transferência internacional:** a política avisa que fotos e textos vão para servidores do Google fora do Brasil, e onde ficam o banco e a API.
- **Idade mínima:** 18 anos, declarada numa caixinha (exigência dos termos da API do Gemini). A API grava o aceite. Se a data de nascimento indicar menos de 18, a conta é **bloqueada**: a data não é guardada, o app não abre e resta excluir a conta ou exportar os dados. Voltar e mudar a data não desbloqueia.
- **Responsável pelos dados (controlador):** o dono do projeto, como pessoa física, identificado na política pelo nome.
- **Só Brasil:** os termos dizem isso. Os termos do Gemini não permitem o nível gratuito para quem está na União Europeia, Suíça ou Reino Unido. Sem bloqueio por país na API (decisão do dono).
- Termos e política são páginas públicas servidas pela API (`GET /terms` e `GET /privacy`), então o texto muda sem APK novo. O nome e o e-mail de contato vêm de variáveis de ambiente, não do código, porque o repositório é público; a produção não sobe sem eles.
- A API também serve a página onde o link do e-mail confirma a conta ou troca a senha.

## 8. Tecnologia

```
apps/mobile      app Expo (React Native)
apps/api         Express + Prisma
packages/shared  validações Zod, tipos e contas (metas, níveis)
```

- **App:** Expo Router, `StyleSheet` com tema (ADR 011), TanStack Query, react-native-svg (anel e gráficos), Reanimated (pinguim), `expo-camera`, `expo-image-picker` (galeria), `expo-image-manipulator` (reduzir a foto), `expo-secure-store`, login do Google nativo (pede build próprio, não roda no Expo Go).
- **API:** Node na Vercel, com Helmet. Rota → middleware → controller → service → Prisma. O service não conhece HTTP; repository só quando uma consulta se repetir.
- **Banco:** Neon Postgres, pela conexão com pooler (cada chamada da Vercel abre conexão nova). O app nunca fala direto com o banco. Só dois ambientes: **desenvolvimento** e **produção**, cada um com seu banco. Sem staging (ver ADR 008). Os dois enviam e-mail de verdade; em desenvolvimento, só para os endereços listados em `EMAIL_DEV_ALLOWLIST` (os outros são descartados e registrados no log). Os testes automáticos usam uma branch descartável `test` no Neon, que não é um ambiente: nenhum app aponta para ela.
- **IA:** Gemini, modelo `gemini-3.5-flash-lite` gratuito, chamado sem SDK (ADR 012).
- **APK:** EAS Build gratuito.
- **Custo zero:** o plano grátis da Vercel é para uso não comercial. Se virar produto pago, a API passa para um plano pago.
- **Qualidade:** TypeScript, Vitest nas regras (metas, XP) e no acesso entre usuários, ESLint e Prettier.
- **Código:** GitHub, sem segredo nem dado pessoal real. Pasta do projeto fora do OneDrive, que trava com `node_modules`.

**Atualizações** (o APK é baixado pelo GitHub Releases)

- **Mudança de tela ou de lógica:** o app baixa sozinho (EAS Update) e aplica na próxima abertura. A atualização só chega a APKs da mesma versão do app.
- **Mudança nativa** (permissão ou biblioteca nova): precisa de APK novo, com a versão do app aumentada. Ao abrir, o app consulta `GET /version` e mostra "há uma versão nova", com o botão de baixar. Quem instala confirma na tela do Android.
- **Versão que deixou de funcionar com a API:** a tela obriga a atualizar.
- O APK novo usa a mesma assinatura e instala por cima.

O identificador do app é `app.happyfit.mobile` e não muda depois de publicado (ADR 013). O endereço do botão de baixar é definido em cada build, para uma versão de loja não apontar para o GitHub.

Deploy automático e CI/CD no GitHub serão definidos depois.

**API de desenvolvimento na Vercel** (decidido em 21/12, para testar o app fora de casa): projeto `happyfit-api-dev`, ligado ao banco de dev. A Vercel força `NODE_ENV=production`, por isso a lista de e-mails permitidos depende de `APP_ENV` (`development` por padrão; só a produção define `production`). A produção será outro projeto, na etapa 6.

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
| `DailyLog` | userId, date, waterMl, creatine, sleepHours, bedMinutes, wakeMinutes, kcalGoal, proteinGoal, waterGoal |
| `BodyMeasure` | userId, date, weightKg, waistCm |
| `AiUsage` | userId, date, count |

- `date` é o dia no horário do celular (AAAA-MM-DD).
- O `DailyLog` é criado na primeira anotação do dia (refeição, água, sono ou creatina), já com as metas daquele momento.
- XP e nível são calculados a partir do histórico, não são gravados.
- `bedMinutes` e `wakeMinutes` são minutos desde a meia-noite. Quando os dois chegam, a API calcula `sleepHours`; a noite conta para o dia em que a pessoa acordou.
- A meta guardada no dia impede que mudar a meta altere pontos antigos.
- Excluir o `User` apaga em cascata o que é dele.

## 10. API

Tudo em JSON. As rotas de `/auth` são abertas (menos sair); as outras exigem sessão e só acessam dados do próprio usuário.

| Rota | Faz |
|---|---|
| `POST /auth/register` · `/auth/login` · `/auth/google` · `/auth/github` | cria conta ou entra |
| `POST /auth/resend-verification` | reenvia o e-mail de confirmação |
| `POST /auth/forgot-password` | pede o link para trocar a senha |
| `GET` e `POST /auth/verify-email` · `/auth/reset-password` | páginas HTML abertas pelo link do e-mail (o `GET` mostra o botão; o `POST` gasta o token) |
| `POST /auth/logout` | encerra a sessão |
| `POST /me/consents` · `DELETE /me/consents/ai` | registra os consentimentos; retira o da IA |
| `GET /me` · `PATCH /me/profile` | lê e altera dados e metas |
| `POST /me/profile/suggest` | calcula metas sem gravar |
| `PATCH /me` · `POST /me/password` | troca nome ou senha |
| `GET /me/export` · `DELETE /me` | exporta e exclui (com a senha); abertas também para conta bloqueada |
| `GET /terms` · `GET /privacy` | páginas HTML públicas |
| `GET /days/:date` · `PATCH /days/:date` | o dia; água, creatina e sono (hora de deitar e de acordar) |
| `GET /days?from&to` | resumo dos dias anotados no período (histórico e gráfico) |
| `POST /meals` · `PATCH` e `DELETE /meals/:id` | refeições |
| `GET /meals/frequent` | até 10 pratos para repetir |
| `GET /analysis` | limite do dia e quantas análises restam |
| `POST /analysis` | foto, texto ou os dois → estimativa, sem salvar |
| `GET /body` · `PUT /body/:date` | peso e abdômen |
| `GET /version` | versão atual e mínima (sem login) |
| `GET /levels` | XP, níveis e estágio do pinguim |

**Erros:** 400 dado inválido, 401 sem login, 403 sem consentimento ou conta bloqueada, 404 não existe ou não é seu, 429 limite, 500 genérico (detalhe só no log), 503 IA indisponível.

**Análise por IA**

- O celular reduz a foto antes de enviar (lado maior 1280 px, JPEG). Isso também apaga a localização GPS gravada na foto.
- A API confere o tipo pelo conteúdo (JPEG, PNG ou WebP), aceita até 2 MB e texto até 500 caracteres.
- Ao Gemini vai só a foto ou o texto, sem nome, e-mail ou id da pessoa.
- A resposta do Gemini é validada com Zod e com as faixas acima; fora disso, vira erro e a pessoa digita.
- O texto da pessoa vai marcado como dado, nunca como instrução, no pedido ao Gemini.
- A cota é reservada antes da chamada, numa operação só no banco, para duas análises ao mesmo tempo não passarem do limite. Se o Gemini falhar, a análise é devolvida; se a foto for bloqueada ou não tiver comida, não.

**Limites da IA**

| Papel (`role`) | Quem | Análises por dia |
|---|---|---|
| `admin` | o dono | 20, com cota reservada |
| `pro` | quem o dono liberar | 10 |
| `user` | todo cadastro novo | 5 |

- Há também um teto diário de 400 somando todos menos o `admin`, ajustado à cota gratuita do Gemini. Os números ficam em variáveis de ambiente.
- Acabou o limite: o registro digitado continua funcionando e o app diz quando a IA volta. A câmera e a galeria ficam com cadeado, e "Escrever" mostra os pratos para repetir e o link do rótulo; sem pratos para repetir, abre direto no rótulo (decidido em 27/12).
- Planos pagos ficam para se o app virar produto.

## 11. Pronto quando

- [ ] Crio conta, confirmo o e-mail e entro.
- [ ] Recupero a senha pelo link.
- [ ] Depois de 5 senhas erradas, o app manda esperar.
- [ ] Um usuário não consegue ler nem mudar dado de outro.
- [ ] Trocar a senha me desconecta dos outros celulares.
- [ ] Sem consentimento de saúde, nada de saúde é gravado.
- [ ] Crio a conta sem informar peso nem altura; preencho as metas na hora ou depois e confiro antes de salvar.
- [ ] Sem marcar os 18 anos, não entro. Com data de nascimento de menor, a conta é bloqueada.
- [ ] Consigo anotar um dia de até 7 dias atrás, e não mais antigo.
- [ ] Troco nome e senha no Perfil.
- [ ] Fotografo o prato, corrijo e salvo; calorias, área e anel atualizam.
- [ ] Se a IA falhar ou bater o limite, digito os valores. Sem câmera, uso galeria ou texto.
- [ ] Água e sono continuam lá ao reabrir.
- [ ] Salvo peso e abdômen e vejo o gráfico.
- [ ] Ao subir de nível, vejo a comemoração uma vez.
- [ ] Desligo a IA no Perfil e a análise é recusada até eu aceitar de novo.
- [ ] Exporto meus dados e excluo a conta, e nada meu fica no banco.
- [ ] Sem internet aparece um aviso, não uma tela vazia.

**Ordem de construção:** 1. banco, contas e API · 2. telas com registro digitado · 3. câmera e IA · 4. conta, privacidade e Perfil · 5. Evolução · 6. comemorações · 7. produção e APK. (Ordem mudada em 28/12: privacidade antes dos gráficos.)

**Meus dados do artifact:** importados uma vez por um script no PC, só na minha conta, validados antes de gravar.

**Você precisa criar e digitar nos painéis (eu guio):** chave no Google AI Studio; credenciais de login no Google Cloud (o modo Teste da tela de consentimento não restringiu o login com escopos básicos no `daily-coffee-store`, então não conte com ele para fechar o acesso); senha de app do Gmail; contas na Vercel, Neon, Expo e GitHub, todas com verificação em duas etapas.

## 12. Depois do MVP

- **Play Store** (decidido em 28/12: o lançamento é só por APK): exige conta paga, teste fechado, formulários de dados de saúde e uma página web para pedir a exclusão da conta.
- **Login com Google e GitHub** (adiado em 28/12): regras na seção 6 e nas ADRs 009 e 010.
- **Creatina** (saiu em 28/12): onde anotar e se vale XP, a decidir.
- **Títulos do jogador** (ideia de 28/12): um título próprio da pessoa no Perfil, separado do estágio do pinguim. Mudar de título terá uma tela cheia própria, "O imperador": uma coroa cai na cabeça do pinguim em uma caverna de cristais. Subir de nível, no MVP, usa sempre o foguete.
- **Aviso de peso** (adiado em 28/12; depois de 3 semanas de medidas; só muda a meta se a pessoa confirmar). Até lá, as metas só mudam se a pessoa recalcular ou editar.

  | Objetivo | Sugere +150 kcal | Sugere −150 kcal |
  |---|---|---|
  | Ganhar massa | peso parado | mais de 1,2 kg por mês ou abdômen +3 cm |
  | Perder gordura | caindo mais de 3 kg por mês | peso parado |
  | Manter | caindo mais de 1 kg por mês | subindo mais de 1 kg por mês |

- **Treino:** plano (exercícios, séries, repetições, carga), sessão do dia, modo treino com descanso de 90 s; só conta com 100% das séries. Volta como 4º pilar (20 XP, mais 5 por recorde, 1 por dia). Base: `HappyFit/backend/prisma/schema.prisma`, `docs/screens/MODO_TREINO.md` e os 25 exercícios do seed. **A decidir:** troca de exercício por dor ou aparelho quebrado.
- **Cardápio com IA:** sugestão do dia, trocar refeição, "comi isto"; respeita alimentos que a pessoa não come.
- **Check-in diário** (decidido em 18/12): abrir o app em dias seguidos dá recompensa; faltar um dia zera a sequência. Os prêmios crescem com os dias seguidos e podem ser XP, moedas do jogo futuro, **ovos** ou **baús** (veja "Ovos de pinguim" e "Baús" abaixo), e outras coisinhas, a definir. Regras já decididas para não fugir do resto do app:
  - O dia é o de `America/Sao_Paulo`, contado **pela API**, nunca pelo relógio do celular (senão basta mudar a hora para ganhar). Um check-in por pessoa por dia; repetir não dá nada.
  - Entra no que já existe: XP e nível saem do histórico, então o XP do check-in também sai dos registros de check-in, sem campo gravado. Moedas viram um **extrato** (cada ganho é uma linha), não um saldo solto, e só começam a existir quando o jogo existir; até lá o check-in só registra o prêmio.
  - Tabela nova `CheckIn` (usuário, dia único, dia da sequência, prêmio), apagada junto com a conta e incluída em "Exportar".
  - **O XP do check-in conta no nível do pinguim** (decidido em 18/12, como incentivo extra). Soma só no XP da conta, que define o nível e o pinguim; **não entra em nenhum pilar** (Alimentação, Sono, Água, Treino), para o nível de cada pilar continuar medindo só o que a pessoa fez ali. Fica fora do teto de 80 XP por dia das metas, mas com valores pequenos, para abrir o app não pesar mais que se cuidar.
  - **Perdão limitado** (decidido em 18/12): dá para **restaurar** um dia perdido e manter a sequência, mas só até uma **cota mensal** de restaurações, não infinitas. O dia perdido volta como um check-in marcado como restaurado em `CheckIn`; a cota usada no mês é contada desses registros (sem contador gravado), no mês de `America/Sao_Paulo`, e não acumula para o mês seguinte. A API recusa quando a cota acabou. Restaurar não dá o prêmio do dia, só mantém a sequência.
  - **Cota e alcance** (decidido em 18/12): **3 restaurações por mês**, e só **1 dia perdido** por vez (o de ontem). Faltar 2 dias seguidos zera a sequência, sem restauração.
  - **A decidir:** (1) se a restauração é automática ao abrir o app depois de faltar, ou a pessoa escolhe usar (proposta: escolhe, para não gastar sem querer); (2) o que é cada prêmio e a tabela de dias (7, 14, 30...), incluindo quanto XP vale cada check-in; (3) aviso de lembrança, que pode entrar como mais um tipo de Lembrete (seção 2).
- **Catálogo de espécies** (decidido em 18/12; fora do MVP): outras espécies de pinguim, cada uma com 3 estágios e o próprio nível. A pessoa escolhe o pinguim ativo e o XP vai para ele, como num Pokémon, mas sem batalhas: o objetivo é dar o que conquistar enquanto registra dieta e treino.
  - **Base já no MVP:** o `DailyLog` grava a espécie do pinguim ativo do dia (no MVP, sempre imperador), como já grava as metas daquele momento. O XP de cada pinguim continua saindo do histórico (ADR 005), sem contador gravado. Coluna `DailyLog.species` (padrão `emperor`) criada em 21/12.
  - **A decidir:** como desbloquear as outras espécies (decidido em 25/12: **sempre por ovos**, descritos abaixo); se a troca de pinguim ativo tem limite; o que fazer com o XP de um pinguim que já está no máximo.
- **Avatares** (decidido em 26/12; fora do MVP): um pacote de retratos para a pessoa escolher o do perfil. Até lá, todos usam o mesmo, o imperador (`docs/assets/avatares`). A API só vai aceitar um avatar da lista, nunca imagem enviada pela pessoa.
- **Apelido do pinguim** (decidido em 21/12; fora do MVP): a pessoa dá um nome próprio ao pinguim (ex.: "Pingo", "Floco"), com um nome sugerido e um botão para sortear outro, sem travar quem não quiser escolher. No MVP o app mostra só a espécie (pinguim-imperador). Proposta para quando entrar: tabela `UserPenguin` (usuário, espécie, apelido, data em que chocou), que também leva para a API a marca de "ovo chocado" (hoje guardada só no celular) e serve de base à tabela de desbloqueios dos ovos. Apelido validado na API (1 a 20 caracteres, sem caracteres de controle), só o dono vê, fora dos logs.
- **Ovos e baús são duas recompensas separadas** (decidido em 25/12; substitui os "baús com ovos" de 20/12): **pinguim sempre vem de ovo**, nunca de baú. O **baú** fica para itens, moedas e outras recompensas.
- **Baús** (fora do MVP): o que vem dentro, os tipos e como ganhar ficam para decidir depois.
- **Ovos de pinguim** (ideia de 20/12; fora do MVP; é a única forma de ganhar espécies do catálogo acima): a pessoa choca um **ovo** e ele sorteia um pinguim para desbloquear. Cada espécie ganha uma **raridade**: comum, incomum, raro, épico, lendário, etc. (faixas e espécies decididas em 24/12, abaixo). Pinguins mais raros saem com menos chance.
  - **Depende de:** catálogo de espécies (cada espécie com 3 estágios e o próprio nível) e moedas (o jogo precisa existir). Sem eles não há o que sortear nem como ganhar ovos.
  - **Regra para não fugir do resto do app:** o sorteio é feito **pela API**, nunca no celular (senão dá para forçar o resultado), e cada abertura vira uma linha num extrato, como as moedas. O pinguim ganho entra numa tabela de desbloqueios do usuário, apagada junto com a conta e incluída em "Exportar".
  - **Como ganhar ovos** (decidido em 20/12): (a) **no check-in diário**, como um dos prêmios (junto com XP e moedas); (b) **comprando com as moedas do jogo**. Outras formas de conseguir ovos ficam em aberto, para pensar depois (ideias soltas: subir de nível, marcos de sequência, semana perfeita; nada decidido).
  - **Tipos de ovo** (decidido em 20/12, ajustado em 25/12): no começo existe **só o ovo padrão**. Mais para frente entram **outros tipos**, que aumentam a chance de sair um pinguim lendário, épico etc. Os tipos novos ficam para depois, sem data nem regra ainda.
  - **Quais espécies entram** (decidido em 24/12; substitui as cerca de 18 de 20/12): a primeira leva tem **12 espécies** que se distinguem pelo visual; as muito parecidas com uma delas ficam de fora. Depois delas vêm **espécies exclusivas do HappyFit**, que não existem na natureza e só este app terá, para o catálogo continuar crescendo. Nada disso entra antes de o MVP, as moedas e o catálogo existirem. Cada espécie nova precisa dos 3 estágios (seção 5) e de uma raridade.
  - **Raridades** (decidido em 24/12): baseadas no risco e na população na vida real, com ajustes de jogo. O imperador é Comum por ser o inicial, mesmo ameaçado na natureza. **Chances no ovo padrão** (decididas em 25/12): Comum 60%, Incomum 25%, Raro 10%, Épico 4%, Lendário 0,9%, Mítico 0,1%. Cores (decidido em 25/12): Comum cinza, Incomum verde, Raro azul, Épico roxo, Lendário dourado, Mítico vermelho.

    | Raridade | Espécies |
    |---|---|
    | Comum | imperador, adélia, barbicha |
    | Incomum | magalhães, gentoo, rei |
    | Raro | real, azul |
    | Épico | saltador-das-rochas, macaroni |
    | Lendário | africano, olho-amarelo |
    | Mítico | inkayacu, puffin |

  - **Míticos** (decidido em 25/12): só pinguins pré-históricos extintos, de anatomia visivelmente diferente; é a raridade mais alta e a cor dela no app é o **vermelho**. Começa com o **Inkayacu** (Peru, cerca de 36 milhões de anos; bico muito longo, penas cinza e marrom-avermelhadas), que soma uma 13ª espécie às 12 da primeira leva. Filhote e Jovem são interpretação artística: o app não os apresenta como fato.
  - **Puffin** (decidido em 28/12): o papagaio-do-mar (*Fratercula arctica*) entra como **Mítico por escolha do dono**, como exceção à regra acima: não é pinguim, não é pré-histórico e não está extinto. É a 14ª espécie, o app não o chama de pinguim e os 0,1% do Mítico passam a ser divididos entre ele e o Inkayacu.

  - **Animação do ovo por raridade** (decidido em 25/12): no ninho, três toques só racham o ovo, **sem cor**, na altura do polegar; o quarto leva o ovo para o centro, com brilho cinza. No centro, **cada toque sobe uma cor, em ordem e sem pular**, até a raridade sorteada, e há **um toque a mais, em que a cor não sobe**, para a pessoa nunca saber se ainda vai subir. No Mítico não há esse toque: o quinto vira vermelho. São 1 toque no Comum, 2 no Incomum, 3 no Raro, 4 no Épico e 5 no Lendário e no Mítico. Depois o ovo faz o efeito da raridade e abre sozinho (Épico levita com faíscas; Lendário tem feixe de luz e chuva dourada; Mítico tem batidas de coração, tremor e brasas). As rachaduras continuam pretas. A animação já existe no app; no Perfil em desenvolvimento dá para testar cada raridade.
  - **Pinguim repetido** (decidido em 25/12): **o sorteio pode repetir**. Sem repetir, a pessoa teria todas as espécies em poucos ovos e a raridade não valeria nada. **O repetido vira moedas**, e quanto mais raro, mais moedas; **nunca XP nem nível**, porque o nível mede o cuidado da pessoa, não a sorte. O retorno médio por ovo precisa ficar bem abaixo do preço de um ovo, para os repetidos não pagarem os ovos sem parar. **A decidir:** o valor de cada raridade.
  - **Garantia contra azar** (*pity*; ideia em estudo, 25/12, **não decidida**): um contador sobe a cada ovo sem Lendário nem Mítico; ao chegar no limite, o próximo ovo é um dos dois, na proporção entre as chances deles, e o contador volta a zero quando um deles sai, por sorte ou pela garantia. Serve para ninguém abrir muitos ovos sem ver um raro: com as chances do ovo padrão, cerca de 6 em cada 10 pessoas abririam 50 ovos sem nenhum dos dois. **O preço:** os raros saem mais que o da tabela (em média, um a cada 100 ovos sem garantia, a cada 63 com limite de 100 e a cada 40 com limite de 50). O contador ficaria na API. **A decidir:** se entra; o limite, que depende de quantos ovos a pessoa ganha e de quais tipos (ovos melhores já têm mais chance); e se o contador é um só ou um por tipo de ovo.
  - **A decidir:** (1) quais dias do check-in dão ovo e o preço de um ovo em moedas (depende da tabela de prêmios e da economia das moedas, itens acima); (2) novas formas de ganhar ovos; (3) como dividir a chance entre espécies da mesma raridade; (4) quantas moedas cada raridade repetida dá; a garantia contra azar (acima); (5) o que cada tipo novo de ovo muda nas chances; (6) **ovo e baú nunca comprados com dinheiro real**: sorteio pago tem regras próprias (e risco de aprovação nas lojas), então a proposta é só moedas ganhas no uso, o que mantém o app fora de pagamentos.
- **Moedas por nível** (decidido em 18/12): cada nível do pinguim dá moedas de recompensa, junto com as do check-in. **Uma moeda só** (a padrão do jogo, usada para comprar tudo) e **sem nome por enquanto**: no app e na especificação chama-se só "moeda". A arte está pronta (20/12): moeda dourada em 3/4 com a patinha do logo em relevo no centro liso, em `docs/assets/moeda/final`. A patinha só se lê a partir de uns 32 px; abaixo disso usar `moeda-lisa.png`. Quanto dá e o que se compra ficam para quando o jogo existir; não há moeda no MVP.
- **Sequência semanal** (com "cubo de gelo") e **ciclos de 8 semanas** com resumo.
- **Portfólio:** repositório público, README com prints e conta de demonstração.
- **Pinguim em 3D** (ideia de 18/12, fora do MVP): um protótipo em Three.js mostrou o visual possível (estágios, gorro, cachecol, óculos, acenar e dançar). Vantagens: girar o pinguim e vestir sem redesenhar. Riscos: bateria, aquecimento e tamanho do APK, que ferem a regra de desempenho (seção 3). Só considerar depois do MVP e testando em Android simples. Roupas por camadas no 2D também funcionam, já que o pinguim aparece de frente.
- **Cenários** (ideia de 18/12, fora do MVP): imagens de fundo geradas com IA para deixar o app mais bonito, de preferência em estilo vetorial, combinando com o pinguim. O que entra fica para decidir depois. Pontos a cuidar: o texto e os anéis precisam continuar legíveis sobre a imagem (contraste e véu escuro por cima); o mesmo método de geração para o estilo não variar entre cenários; e o tamanho do APK (WebP e poucas imagens, ou baixar sob demanda). Imagem parada é barata para o desempenho (seção 3).
- **Animações no corpo dos pinguins:** o Filhote já tem as suas (4 sorteadas com ele parado: olhar em volta, coçar a cabeça, balançar e tremer de frio; mais a dança, guardada para eventos). Método, arquivos e situação em `docs/assets/pinguins/filhote/README.md`. Faltam as do Jovem e do Adulto do imperador (nem todos os estágios precisam das mesmas), depois as das outras espécies e outras animações do Filhote. Uso sem internet continua para depois.

## 13. Decisões em aberto

1. **Contato da política:** qual nome e e-mail aparecem na política e nos termos. O remetente está resolvido: um Gmail próprio do app (decidido em 17/12).
2. **Região dos servidores:** o Neon foi criado em Virgínia (EUA, `us-east-1`); a API na Vercel fica na mesma região.
3. ~~**Identificador do app**~~: decidido em 28/12: `app.happyfit.mobile` (ADR 013).
4. **CI/CD:** o que o GitHub roda e como a API e o app são publicados.
5. ~~**Estágios do pinguim**~~: decidido em 21/12: 1, 5 e 12, sem fases (seção 5).
6. **Como animar o pinguim:** no MVP, por camadas (decidido em 21/12). Fica em aberto se o Rive substitui depois. Teste de uma hora: separar o Filhote em 5 ou 6 peças com fundo transparente, montar respirar e piscar no Rive e comparar com o vídeo atual. A confirmar: o que o plano grátis do Rive permite exportar.
