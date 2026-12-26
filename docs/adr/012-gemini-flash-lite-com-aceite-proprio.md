# ADR 012 — Gemini Flash-Lite grátis, 5 análises por dia e aceite próprio

- **Status:** Aceita
- **Data:** 2026-12-25
- **Origem:** SPEC §6 a §10, etapa 3
- **Substitui:** os números e o modelo da [ADR 006](006-cota-de-ia-por-papel.md). O resto dela continua valendo.

## Contexto

O Google não publica a cota do nível gratuito, só mostra no painel de cada conta. No painel do dono, em 26/12: 20 pedidos por dia no Flash 3.8, e 500 por dia e 15 por minuto no Flash-Lite 3.5. No gratuito, o Google pode usar e ler o que é enviado.

## Decisão

- Modelo `gemini-3.5-flash-lite`, chamado por `fetch`, sem SDK, num arquivo só (`apps/api/src/lib/meal-estimator.ts`).
- Por dia: `user` 5, `pro` 10, `admin` 20, e teto geral de 400 sem contar o `admin`. Tudo em variáveis de ambiente.
- Aceite próprio (`Consent` do tipo `AI`), pedido na primeira análise. Quem recusa usa o app inteiro digitando.
- Falha do Gemini devolve a análise. Foto bloqueada ou sem comida **não** devolve: senão daria para gastar a cota do Google sem limite.

## Alternativas consideradas

- **Gemini Flash:** estima melhor, mas 20 pedidos por dia não atendem nem quatro pessoas.
- **Modelo pago (Claude Haiku, Gemini pago):** não usa os dados para treino, mas quebra o custo zero.
- **Aceite junto com o de saúde:** menos telas, mas obrigaria a aceitar o envio ao Google para usar o app.

## Consequências

- **Ganha:** custo zero, limite maior para o usuário novo e uma escolha de verdade sobre os dados.
- **Perde:** o Flash-Lite erra mais que um modelo maior, por isso a pessoa sempre confere antes de salvar.
- **Risco aceito:** o Google pode cortar a cota sem avisar, e ela zera à meia-noite do Pacífico, não à de São Paulo. Quando faltar, o app avisa e a pessoa digita.
- **Revisitar:** se o erro medido com pratos pesados for alto ou a cota acabar com frequência.
