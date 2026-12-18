# ADR 005 — XP e nível calculados do histórico

- **Status:** Aceita (ainda não implementada)
- **Data:** 2026-12-16
- **Origem:** SPEC §5 e §9

## Contexto

A pessoa pode corrigir um engano (tirar água, apagar refeição) e o XP precisa acompanhar.

## Decisão

Nada de XP gravado: a API calcula a partir dos dias. A meta vigente é guardada em cada dia. Só dá para mudar o diário até 7 dias atrás.

## Alternativas consideradas

- **Guardar o total de XP:** leitura mais rápida, mas cada correção precisaria ajustar o número, e ele poderia ficar errado.

## Consequências

- **Ganha:** o número nunca diverge do histórico; mudar uma regra de XP não exige corrigir dados.
- **Perde:** a conta relê o histórico inteiro e fica mais cara com os anos; se pesar, guardar um resumo por dia. Mudar a regra muda o passado.
