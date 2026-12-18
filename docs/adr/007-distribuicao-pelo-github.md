# ADR 007 — APK pelo GitHub e atualização automática

- **Status:** Aceita (ainda não implementada)
- **Data:** 2026-12-16
- **Origem:** SPEC §8 "Atualizações"

## Contexto

O app é aberto a outras pessoas, sem Play Store, e precisa chegar atualizado a elas.

## Decisão

APK no GitHub Releases. Mudanças de tela e de lógica chegam por EAS Update. Mudança nativa pede APK novo, avisado por `GET /version`.

## Alternativas consideradas

- **Play Store:** atualiza sozinha, mas tem taxa e revisão.
- **Só APK:** quem não baixar de novo fica na versão antiga sem saber.

## Consequências

- **Ganha:** custo zero e correções sem a pessoa fazer nada.
- **Perde:** o usuário precisa permitir instalar fora da loja; a chave de assinatura e a conta Expo precisam ser muito bem protegidas; a API precisa continuar aceitando versões antigas.
