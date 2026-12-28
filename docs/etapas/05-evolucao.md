# Etapa 5: Evolução

- **Status:** pronta e testada no celular em 28/12. Falta ver a linha com medidas reais de dois dias.
- **Data:** 2026-12-28
- **Base:** SPEC §2, §7 e §11.

## Decisões do dono (28/12)

| Tema | Decisão |
|---|---|
| Aba | "Sua semana": dias na meta, 7 barras de calorias e, embaixo, Peso e Abdômen |
| Peso e Abdômen | uma tela para os dois, com o número gigante, a mudança no período e a linha |
| Aviso de peso | fora do MVP; o app só mostra o gráfico |

## API

- Tabela `BodyMeasure`: no máximo uma medida por pessoa e dia. Entra no arquivo de `GET /me/export` e some junto com a conta.
- `GET /body`: todas as medidas da pessoa, da mais antiga para a mais nova.
- `PUT /body/:date`: grava a medida do dia inteira, com `weightKg` e `waistCm`. Um dos dois pode ser `null`, os dois não. Peso de 25 a 350 kg, abdômen de 40 a 250 cm, com uma casa decimal. Vale a mesma janela de 7 dias do diário.
- As duas olham só a pessoa da sessão. Gravar pede os consentimentos.

## App

- A semana vai de segunda a domingo. Tocar em uma barra abre o dia, mesmo vazio; a de hoje leva ao Início. Dias que ainda não chegaram não abrem.
- "Na meta" usa `isKcalOnTarget`, a mesma regra que dá o XP das calorias.
- A barra para de crescer em 130% da meta, para um dia muito acima não achatar os outros.
- "Medir hoje" vem preenchido com o que já foi medido no dia. O app só mede hoje; a API já aceita os 7 dias para trás.
- Com menos de duas medidas no período, a tela convida a medir em vez de mostrar uma linha.
- O dia passado voltou a abrir. O sono usa os cartões de hora de deitar e de acordar, no lugar do antigo mais e menos.
- Gráficos com `react-native-svg`, sem biblioteca nova.

## Falta testar no celular

- [ ] Medir duas vezes em dias diferentes e ver a linha.
