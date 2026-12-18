# ADR 004 — Limite de tentativas guardado no Postgres

- **Status:** Aceita (ainda não implementada)
- **Data:** 2026-12-16
- **Origem:** SPEC, tabela de limites

## Contexto

Cadastro aberto atrai abuso. Na Vercel cada chamada pode cair numa instância diferente, então contar na memória não funciona.

## Decisão

Contadores na tabela `RateLimit`, por conta, e-mail, usuário e IP, com os valores do `daily-coffee-store`.

## Alternativas consideradas

- **Contador em memória:** não vale entre instâncias.
- **Redis (Upstash):** mais rápido, mas é mais um serviço para configurar e proteger.

## Consequências

- **Ganha:** nenhum serviço novo e o mesmo comportamento já testado em outro projeto.
- **Perde:** uma escrita no banco a cada tentativa; limite por IP pode ser contornado.
