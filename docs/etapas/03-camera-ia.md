# Etapa 3: câmera e IA

- **Status:** código pronto e publicado na API de dev; falta o teste no celular.
- **Data:** 2026-12-25
- **Base:** SPEC §2, §6 a §10; [ADR 012](../adr/012-gemini-flash-lite-com-aceite-proprio.md).

## Decisões do dono (25/12)

| Tema | Decisão |
|---|---|
| IA | `gemini-3.5-flash-lite`, grátis |
| Tela | câmera ao vivo ocupa a aba Registrar, com Galeria e Escrever |
| Depois da foto | prévia com um campo opcional ("frito no azeite") |
| Aceite | aviso próprio na primeira análise |
| Limite por dia | usuário 5, pro 10, admin 20 |
| Espera | só a varredura de luz na foto (o pinguim saiu no teste de 26/12) |
| Limite do dia | cadeado no disparo e na galeria; "Escrever" vira "Digitar" (26/12) |
| Fora | "analisar com um modelo melhor" |

## Como funciona

1. **Captura:** câmera, galeria ou texto. Sem permissão de câmera, os outros dois continuam.
2. **Prévia:** a foto e o campo opcional.
3. **Análise:** `POST /analysis`, sem salvar nada.
4. **Conferir:** os itens preenchidos; mudar os gramas recalcula o resto. Só aqui a refeição é gravada.

"Digitar os valores" pula direto para o passo 4, com ou sem IA.

## Onde está

- `apps/api/src/lib/meal-estimator.ts`: a chamada ao Gemini. Trocar de IA mexe só aqui.
- `apps/api/src/features/analysis`: rota, regra e cota.
- `apps/mobile/src/features/meals/useMealCapture.ts`: os quatro momentos da tela.
- `apps/mobile/src/ui/BottomSheet.tsx`: a gaveta, extraída do login.

## Falta para fechar

- [x] Dono: criar a chave em aistudio.google.com e pôr no `apps/api/.env`.
- [x] Cota do Flash-Lite no painel do dono: 500 por dia e 15 por minuto. O nosso teto de 400 cabe.
- [x] Chave restrita à API do Gemini, conferida no Google Cloud. Sem trava por IP, porque o da Vercel muda.
- [x] Dono: pôr `GEMINI_API_KEY` no projeto `happyfit-api-dev` da Vercel.
- [x] Primeira chamada real (26/12): cerca de 1,6 s por texto. O Gemini recusa campo desconhecido, então `store` e `system_instruction` estão certos. Texto e foto sem comida voltam vazios.
- [x] Deploy de dev (26/12). A migration `20261226014739_ai_usage` já estava nos bancos de dev e de teste.
- [x] Testado no celular (26/12): galeria, foto sem comida, aviso da IA e limite de 5 por dia.
- [ ] No celular: foto, galeria e texto até salvar; câmera negada; modo avião durante a análise; limite atingido; trocar de aba com a câmera ligada; gaveta do login.
- [ ] Conferir com uma foto real que a localização não vai junto.
- [ ] Medir 5 a 10 pratos de peso conhecido.

## Fica para depois

- [ ] Retirar o aceite da IA pelo Perfil (etapa 5, privacidade).
- [ ] Levar a explicação da IA para os termos de uso quando forem escritos (etapa 5), com destaque próprio. Até lá o aviso atual continua. A mudança pede um ADR novo no lugar da 012.
