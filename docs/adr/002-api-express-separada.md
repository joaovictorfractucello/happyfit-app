# ADR 002 — API própria em Express na Vercel

- **Status:** Aceita (ainda não implementada)
- **Data:** 2026-12-16
- **Origem:** SPEC §8 e §10

## Contexto

O app precisa de um servidor para guardar dados, autenticar e esconder a chave do Gemini.

## Decisão

API separada em Node com Express, na Vercel, com Prisma e Neon. Camadas: rota, controller, service.

## Alternativas consideradas

- **Next.js com Route Handlers (como no Daily Coffee):** já conhecido, mas traz um framework de site para um projeto sem site.
- **App falando direto com um serviço de banco (Supabase, Firebase):** menos código, mas as regras ficam fora do nosso servidor.

## Consequências

- **Ganha:** regras e segredos num lugar só, fáceis de testar sem o app.
- **Perde:** o que o Next entregava pronto precisa ser montado; o plano grátis da Vercel é só para uso não comercial.
