# Filhote: arte oficial e quadros de animação

Decidido em 18/12/2026: `base.png` é o desenho oficial do Filhote. Todos os quadros novos nascem dela, para ter o mesmo traço e a mesma cor.
O olhar foi corrigido no mesmo dia: a base gerada no ChatGPT tinha as pupilas 34 px à esquerda do centro (olhava de lado). As pupilas foram movidas para o centro, sem mudar mais nada.
A versão anterior (341 × 440 px) tinha a barriga um pouco mais escura (`#B8B9C9`, contra `#C3C5D5` da nova) e menos nitidez nas telas de alta densidade.

## Regras dos quadros

- PNG, 1254 × 1254 px, pinguim na mesma posição e no mesmo tamanho da `base.png`.
- Fundo magenta liso (`#FF00FF`), sem sombra, sem itens, sem texto.
- Só a mudança pedida; o resto idêntico. Um quadro por vez, conferido por cima da base.
- Antes de entrar no app: fundo transparente e redução de tamanho.

## Prompt (com a `base.png` anexada)

```
Use the attached image as the exact reference: same penguin, same style, same colors, same 1254x1254 canvas, same position and size. Change ONLY the following: [MUDANÇA]. No shadows, no items, no text. Plain solid magenta background (#FF00FF). PNG.
```

## Quadros

| Quadro | Arquivo | Situação | [MUDANÇA] |
|---|---|---|---|
| Olhos abertos | `base.png` | pronto (olhar corrigido) | |
| Olhos semiabertos | `olhos-semiabertos.png` | pronto (meio quadro da piscada; olhos do quadro gerado, colados na base corrigida) | |
| Olhos fechados | `olhos-fechados.png` | pronto (linhas curvas para baixo; lê como alívio se ficar parado, serve de piscada e de "descansado") | "both eyes closed, drawn as short thin lines curving gently downward like a sleeping face (not upward arches, not smiling)" |
| Asa levantada | `asa-levantada.png` | pronto (olhar corrigido) | "the wing on the viewer's right raised up and out to the side, like waving" |
| Olhos felizes | `olhos-felizes.png` | pronto | "both eyes closed as happy upward arches, same face otherwise" |
| Dança A | `danca-a.png` | pronto (olhar corrigido) | "right foot lifted off the ground, body leaning slightly left, both wings slightly out from the body, eyes open and happy" |
| Dança B | `danca-b.png` | pronto (gerada, não espelhada) | |
| Asa a meio caminho | | abandonado (o aceno saiu feio; ver Animações) | "the wing on the viewer's right raised halfway, about 45 degrees out from the body; use the wing-down and wing-raised images as references" |
| Asa mais alta | | abandonado | "the same wing raised higher, almost vertical, slightly bent at the tip, as if waving hello" |
| Dança neutra | `danca-neutra.png` | pronto (corpo 29 px acima da base = pulinho) | "both feet slightly lifted off the ground in a small jump, both wings out to the sides at a low angle, body upright and centered, eyes open and happy" |
| Dança braços para cima | `bracos-para-cima.png` | pronto | "both wings raised up and out like cheering, both feet on the ground, body upright, eyes open and happy" |

## Animações (decisão de 18/12/2026)

Os quadros acima não deram movimento fluido (aceno e dança ficaram travados). Mudou assim:
- **Movimento do corpo** = vídeo de 3 s gerado no Google Flow, com a `base.png` como primeiro e último quadro e fundo magenta. O Flow só serve se o pinguim sair igual à base; se sair outro, descartar.
- **Rosto** (piscar, olhos felizes, olhar de lado) = desenhado por código por cima do vídeo, porque o Flow não segura a expressão. Também vale para consertar piscadas que o Flow desenhou borradas.
- **Animações simples** (respirar, piscar, balançar) ficam em CSS/JS no app.
- Pipeline: extrair quadros, tirar o magenta (`animacoes/tirar-fundo-magenta.py`), ajustar a cor à base, recortar 720 x 720, reduzir para 480 x 480, salvar WebP animado (72 quadros, 40 ms). O desenho dos olhos não ficou em script: parâmetros no fim desta seção.

Por **gatilho**, não por estilo: *sorteadas* (tocam sozinhas com o pinguim parado) e *por evento* (comemoração).

| Animação | Tipo | Situação | Vídeo de origem | Arquivo do app (`animacoes/app/`) |
|---|---|---|---|---|
| Dança | evento | pronta (guardada, sem gatilho no app) | `danca-comemoracao-flow-v2.mp4` | `danca-leve.webp` |
| Coçar a cabeça | sorteada | pronta, no app | `cocar-flow.mp4` | `cocar-leve.webp` |
| Balançar de um pé para o outro | sorteada | pronta, no app | `balanco-flow.mp4` | `balanco-leve.webp` |
| Olhar em volta | sorteada | pronta, no app (por código, sem vídeo) | rejeitado: o Flow girou a cabeça como objeto 3D | `filhote-sem-pupilas.png` + `filhote-pupilas.png` |
| Tremer de frio | sorteada | pronta, no app (o Flow já desenhou o olhar preocupado e as riscas de tremor; nada por código) | `tremer-flow.mp4` | `tremer-leve.webp` |
| Espreguiçar / bocejar | sorteada | pendente | | |
| Cutucar o chão com o pé | sorteada | pendente | | |
| Pulinhos com asas para cima | evento | pendente | | |
| Palminhas | evento | pendente | | |

Imagens estáticas do app: `filhote-novo.png` e `filhote-novo-piscando.png` (recorte justo da base, 450 x 577).

Como posicionar cada WebP sobre o pinguim parado (em % da caixa do pinguim): dança `left -30.1, top -12.4, largura 159.3, altura 124.1`; coçar `-32.1, -8, 147.2, 114.6`; balançar `-35.7, -13.9, 160.7, 124.8`; tremer `-21.4, -4.9, 142.6, 110.8`.

Olhos desenhados por código (raio da pupila ≈ 25 px no vídeo de 1280 x 720): fechado = linha de 2,1 raios de largura, curvada para baixo (flecha 0,30 raio), espessura 4,6 px, cor `#1C2238`; semiaberto = parte de cima apagada com pálpebra; feliz ("^ ^") = arco para cima. Piscada = semi, fechado (2 quadros), semi (cerca de 170 ms). Inclinar o desenho pelo ângulo da reta entre as duas pupilas. Apagar só os traços escuros do olho antigo (nunca um disco branco: engole o nariz).

Perfil do vídeo bom: pinguim com a mesma proporção da base (0,78), contorno e olhos iguais, laço fecha (primeiro e último quadro com IoU acima de 0,99). Pedir ao Flow em *novo vídeo* com a base como quadro inicial e final, e descrever os traços do pinguim no prompt.
