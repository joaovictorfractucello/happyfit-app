# ADR 001 — Expo (React Native), só Android

- **Status:** Aceita (ainda não implementada)
- **Data:** 2026-12-16
- **Origem:** SPEC §1 e §8

## Contexto

O app usa câmera e vai ser instalado no celular por outras pessoas. Não há plano de iPhone.

## Decisão

App em Expo (React Native), gerado como APK pelo EAS Build. Só Android.

## Alternativas consideradas

- **PWA ou site:** menos trabalho, mas a ideia é um app instalado, com câmera e login nativos.
- **Kotlin nativo:** linguagem nova, sem aproveitar o TypeScript da API.

## Consequências

- **Ganha:** uma linguagem só no projeto inteiro e build sem montar o ambiente Android na mão.
- **Perde:** dependência dos serviços da Expo; iPhone e loja Apple ficam fora.
