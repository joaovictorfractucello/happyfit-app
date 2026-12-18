# ADR 006 — IA com cota por papel e sem guardar fotos

- **Status:** Aceita (ainda não implementada)
- **Data:** 2026-12-16
- **Origem:** SPEC §7 e §10

## Contexto

O Gemini gratuito tem cota limitada e compartilhada, e o app é aberto.

## Decisão

Cota diária por papel (`admin` 20, `pro` 10, `user` 3) e teto geral. A foto é reduzida no celular, enviada ao Gemini sem identificar a pessoa e não é guardada. A resposta é validada antes de aparecer.

## Alternativas consideradas

- **Sem limite:** uma pessoa esgota a cota de todos.
- **Conta de demonstração ou temporária:** descartada; a demonstração sem IA real não interessa e a temporária é fácil de abusar.
- **Plano pago:** fica para se o app virar produto.

## Consequências

- **Ganha:** custo zero e cota do dono garantida.
- **Perde:** o usuário novo tem só 3 análises; no nível gratuito o Google pode usar o conteúdo enviado.
