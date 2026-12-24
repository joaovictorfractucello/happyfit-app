# Briefing: pinguim-imperador do HappyFit

## O projeto

HappyFit é um app Android em que a pessoa registra comida, água e sono e vê um pinguim crescer. O pinguim tem 3 estágios, como num jogo de coleção de criaturas: é o mesmo bicho ficando mais velho.

## O que preciso

Redesenhar o **jovem** e o **adulto** a partir do **filhote**, que já está aprovado e não muda.

O filhote é a referência de traço. Os três precisam parecer do mesmo desenhista e do mesmo personagem.

## Anexos

| Arquivo | Para que serve |
|---|---|
| `docs/assets/pinguins/filhote/final/base.png` | **referência principal**, traço aprovado |
| `docs/assets/pinguins/jovem/final/base.png` | versão atual, a substituir |
| `docs/assets/pinguins/adulto/final/base.png` | versão atual, a substituir |
| `apps/mobile/assets/hatch/egg-0.png` e `antarctica.jpg` | telas já aprovadas, com que o pinguim precisa combinar |

## Estilo

- Cartoon 2D, entre o chibi e o cartoon comum.
- Contorno azul-marinho grosso, formas simples, cores chapadas com uma sombra suave.
- Olhar com vida e expressão calma e simpática.
- De frente, em pé, corpo inteiro, sem acessórios.

## Os estágios

| | Jovem | Adulto |
|---|---|---|
| Ideia | crescendo, ainda com ar de criança | maior, seguro, sem ficar sério |
| Cabeça e costas | cinza-azulado | azul bem escuro, quase preto |
| Rosto | bochechas e queixo brancos | escuro, com manchas amarelo-douradas dos lados |
| Peito e barriga | brancos, amarelo bem fraco no alto | brancos, amarelo forte no alto |
| Bico | escuro | escuro em cima, faixa laranja **embaixo** |

A evolução precisa ser percebida pela cor, pelo tamanho e pela silhueta.

## O que já testamos e não funcionou

- **Chibi demais:** o jovem e o adulto viram bebês grandes.
- **Realista:** penugem pintada fio a fio, cabeça pequena, cara de foto ou de livro.
- **Cara de bravo:** pálpebra reta e inclinada.
- **Olho sem vida:** bolinha preta redonda, arregalada, solta num anel branco. O rosto escuro do adulto é o ponto mais difícil.
- **Exageros:** topete no adulto, tufos, cílios, manchas na barriga.

## Entrega

- PNG de 1254 × 1254 px por estágio, fundo transparente, os três na mesma escala de traço e apoiados na mesma linha de base.
- Camadas separadas, para o pinguim piscar e olhar em volta:
  1. corpo sem as pupilas;
  2. pupilas (esquerda e direita);
  3. pálpebras fechadas (esquerda e direita).
- Arquivo-fonte editável, com as camadas.
- Uma prévia dos três lado a lado.

## Etapas

1. Rascunho do jovem e do adulto ao lado do filhote, para aprovação.
2. Ajustes (informar quantas rodadas estão incluídas).
3. Arte final e camadas.

## Na proposta, informar

- Valor e prazo.
- Rodadas de ajuste incluídas.
- Cessão de direitos para uso comercial no app e nas suas divulgações.
- Se a arte pode ficar em um repositório público no GitHub (o projeto é de portfólio).
- Se usa geração por IA em alguma etapa.
- Valor por espécie nova (3 estágios), caso o catálogo cresça.

O filhote de referência foi criado com geração por IA.
