# Etapa 3b: navegação e cabeçalho

- **Status:** parte 1 (navegação e histórico) programada em 26/12, e parte 2 (cabeçalho) também; falta testar as duas no celular.
- **Data:** 2026-12-26
- **Base:** SPEC §2 e §12.

## Decisões do dono

| Tema | Decisão |
|---|---|
| Barra | do mais usado para o menos usado, com a câmera azul no meio: Início, Treino, Registrar, Evolução e Coleção |
| Cabeçalho | só no Início: avatar à esquerda; à direita, sequência e moedas em pills com espaço para o valor; data e saudação embaixo |
| Perfil | abre pelo avatar; o nível fica só no anel |
| Avatar | retrato do imperador para todos, por enquanto; o pacote para escolher fica para depois do MVP |
| Início | só métricas; água, sono e creatina são anotados no Registrar, na chave "Prato \| Água \| Sono" |
| "Em breve" | Evolução, Coleção e Treino com cadeado; sequência e moedas mostram 0 e abrem a gaveta "Em breve" |
| Arrastar entre abas | arrastar para o lado troca de aba, com elástico nas pontas (27/12); travado quando a barra está escondida. O gesto é do nosso código (`ui/SwipePager.tsx`, ligado em `metro.config.js`) porque o paginador nativo trocava de aba em gesto vertical; voltar ao nativo quando o Expo trouxer o `react-native-pager-view` 10 |
| Setas de dia | saem do Início e do Registrar |
| Histórico | programado, mas fora do alcance: a aba Evolução fica com cadeado até o dono reorganizar a tela |

## Onde entra o que vem depois do MVP

| Recurso | Lugar |
|---|---|
| Sequência e recompensa diária | chama no cabeçalho |
| Moedas e loja | moeda no cabeçalho |
| Ovos, baús, espécies e apelido | Coleção |
| Treino | aba própria e 4º pilar no Início; a câmera pergunta "comida ou treino" |
| Cardápio com IA | cartão no Início |
| Notificações | Perfil |

## Ordem

1. Navegação e histórico, na mesma mudança: sem a lista da semana, tirar as setas impediria anotar um dia esquecido.
2. Cabeçalho com os avisos "em breve".

Peso, abdômen e gráficos continuam na etapa 4.

## Como ficou a parte 1

- A Evolução lista os 7 dias antes de hoje e volta de semana em semana. Hoje fica só no Início.
- A tela do dia permite mexer até 7 dias atrás; antes disso, só mostra.
- `GET /days?from&to` devolve só os dias com algo anotado, do usuário da sessão, em até 366 dias.
- O app percebe a virada do dia sozinho, mesmo aberto. Antes a data ficava presa até a pessoa usar as setas.

## Como ficou a parte 2

- As pills mostram 0 até a sequência e as moedas existirem; o valor só muda quando o dono pedir.
- Nada é gravado nem calculado: sequência e moedas ainda não existem na API.
- A chama da sequência é azul gelo, para não parecer a chama laranja das calorias.
- A moeda é a da patinha (`moeda.png`) também no cabeçalho, com 32 px, e a chama com 26 px (com 38 o dono achou grande, 26/12).

## Fundo do Início (em teste desde 26/12)

- Cenário próprio do Início (`assets/home/floe.jpg`, original em `docs/assets/cenarios`): placa de gelo ancorada nos pés do pinguim, rolando com o conteúdo, com um véu escuro da placa para baixo. Sem os flocos de neve.

## Topo do Início

- Avatar, "Olá, nome" com a data, chama e moeda na mesma linha. Ao rolar, só o avatar, a chama e a moeda ficam; a saudação some e o resto, imagem incluída, rola.

## Pendente

- **Evolução com cadeado:** enquanto isso, não dá para anotar um dia esquecido (critério do SPEC §11). O código está em `features/history` (`HistoryWeek`, a ligar na aba) e `app/(app)/day`; ao religar, valem os testes de dia passado abaixo.
- **Antes de publicar:** esconder o que ainda estiver com cadeado e vazio.

## Testar no celular

- [ ] Cabeçalho com nome comprido, e as duas gavetas: abrir, fechar e botão voltar do Android.
- [ ] A barra com cinco itens, o avatar abrindo o Perfil e o botão da câmera, inclusive com a gaveta de escrever aberta.
- [ ] Anotar água, sono e um prato em um dia passado, e ver a lista atualizar.
- [ ] Botão voltar do Android na tela do dia e durante a conferência do prato.
- [ ] Um dia com mais de 7 dias: nada pode ser alterado.
