# ADR 013 — Identificador `app.happyfit.mobile`, APK primeiro

- **Status:** Aceita
- **Data:** 2026-12-28
- **Origem:** SPEC §8 e §13

## Contexto

O identificador é o nome único do app no Android e não muda depois de publicado. O projeto é pessoal, sem ligação com empresa, e o dono pode levar o app para a Play Store mais tarde.

## Decisão

- Identificador `app.happyfit.mobile`.
- O lançamento é por APK (ADR 007). A Play Store fica para depois.
- A chave de assinatura do APK é guardada num gerenciador de senhas e é a mesma que irá para a loja.

## Alternativas consideradas

- **Domínio próprio ao contrário:** é o costume, mas não há domínio pessoal, e o de empresa foi recusado.
- **`io.github.<usuário>.happyfit`:** é do dono sem custo, mas leva o nome dele e é comprido.
- **Play Store já no lançamento:** atualiza sozinha, mas exige taxa, documento e teste fechado antes de abrir ao público.

## Consequências

- **Ganha:** nome curto e neutro, que serve também para a loja.
- **Perde:** o identificador só passa a ser do dono quando for registrado no Google, e o domínio `happyfit.app` não é dele.
- **Obriga:** quem instalou o APK só atualiza pela loja se ela receber a mesma chave.
