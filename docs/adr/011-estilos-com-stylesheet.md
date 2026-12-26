# ADR 011 — Estilos com `StyleSheet` e tema, sem NativeWind

- **Status:** Aceita
- **Data:** 2026-12-25
- **Origem:** SPEC §5, etapa 2

## Contexto

O spec previa o NativeWind (classes do Tailwind no React Native). O app nasceu no Expo SDK 58, com Reanimated 4. O NativeWind estável (4.2) não foi feito para essa combinação, e o 5 ainda é candidato a lançamento. A incompatibilidade foi avaliada pelas versões publicadas, sem instalar para testar.

## Decisão

Os estilos usam o `StyleSheet` do React Native, com cores, fontes e espaçamentos em `apps/mobile/src/ui/theme.ts`.

## Alternativas consideradas

- **NativeWind 4.2:** estável, mas fora das versões do projeto.
- **NativeWind 5:** acompanha as versões novas, mas não é final.

## Consequências

- **Ganha:** nenhuma dependência nem configuração a mais; o tema fica num lugar só.
- **Perde:** não há estilo por classes, no jeito Tailwind.
- **Revisitar:** quando o NativeWind 5 for lançado, se as classes fizerem falta. Adotar significa reescrever os estilos das telas.
