# Etapa 4: conta, privacidade e Perfil

- **Status:** pronta e testada no celular em 28/12.
- **Data:** 2026-12-28
- **Base:** SPEC §2, §6, §7 e §10.

## Decisões do dono (28/12)

| Tema | Decisão |
|---|---|
| Ordem | privacidade e Perfil antes da Evolução; APK por último |
| Saiu do MVP | login com Google e GitHub (botões na tela, "em breve"), aviso de peso e creatina |
| Perfil | paisagem do Início no topo, avatar redondo, nome e "Nível N"; três linhas que abrem subpáginas |
| "Jovem" no Perfil | não aparece: é o estágio do pinguim, não da pessoa |

## API

- `GET /me/export`: tudo da pessoa em JSON, sem senha, sessão nem campos internos.
- `DELETE /me`: pede a senha e apaga em cascata. Divide com a troca de senha o limite de 5 tentativas a cada 15 min.
- `DELETE /me/consents/ai`: retira o aceite da IA; a análise volta a responder 403.
- As três aceitam conta bloqueada, que não perde o direito sobre os próprios dados.
- `GET /privacy` e `GET /terms`: páginas públicas. O texto fica em `features/legal/legal-content.ts`; ao mudar algo importante, atualizar também `POLICY_VERSION`.
- `PRIVACY_CONTACT_NAME` e `PRIVACY_CONTACT_EMAIL`: contato público das páginas. Fora do código porque o repositório é público. Em desenvolvimento, sem eles, aparece um contato de exemplo; em produção a API não sobe.

## App

- Entrada: só "Continuar com e-mail", com os links da política e dos termos, que também aparecem no cadastro.
- Excluir conta limpa do celular a sessão, o login lembrado e a marca do ovo.
- Minhas metas é uma lista limpa, escolhida pelo dono entre seis prévias. Tocar em uma linha edita só aquela meta em uma gaveta; a tela "Editar metas" saiu.
- "Excluir conta" também retira a permissão dos dados de saúde: sem ela o app não funciona. Eram duas linhas com a mesma ação e o dono pediu para juntar. Quem ainda não aceitou também pode excluir a conta pela tela do consentimento.
- Os testes de ovo e onboarding foram para Perfil, Testes, que só existe em desenvolvimento.
- `expo-file-system` (do próprio Expo) salva o arquivo dos dados na pasta escolhida.

## Riscos

- Os textos foram escritos a partir do que o app faz e **não passaram por advogado**.
- O Android não deixa escolher a raiz de Downloads: é preciso escolher ou criar uma pasta dentro dela.
