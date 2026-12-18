# ADR 008 — Só desenvolvimento e produção

- **Status:** Aceita (ainda não implementada)
- **Data:** 2026-12-16
- **Origem:** Decisão do dono em 2026-12-16

## Contexto

O Daily Coffee tem staging, o que deixa o ciclo de publicação mais rígido. Aqui há uma pessoa só desenvolvendo e a meta é lançar rápido.

## Decisão

Dois ambientes, cada um com seu banco: desenvolvimento e produção.

## Alternativas consideradas

- **Com staging:** testa a publicação antes dos usuários, ao custo de mais um banco, mais um passo e mais configuração.

## Consequências

- **Ganha:** publicação simples e menos coisa para manter.
- **Perde:** um erro de publicação ou de migration aparece direto para os usuários. Por isso toda ação em produção pede o OK do dono. Rever se o app tiver usuários de verdade.
