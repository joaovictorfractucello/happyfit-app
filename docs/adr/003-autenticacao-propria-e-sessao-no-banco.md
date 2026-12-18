# ADR 003 — Login próprio com sessão no banco, e Google

- **Status:** Aceita (ainda não implementada)
- **Data:** 2026-12-16
- **Origem:** SPEC §6

## Contexto

O cadastro é aberto. Uma sessão precisa poder ser encerrada na hora (sair, trocar senha, excluir conta).

## Decisão

E-mail e senha (argon2id) e Google, seguindo o `daily-coffee-store`. Sessão é um token aleatório; o banco guarda só o hash. No celular ele fica no `expo-secure-store` e vai no cabeçalho `Authorization`.
O token do Google vem do celular, então a API confere assinatura, emissor, público e validade.

## Alternativas consideradas

- **JWT sem estado:** não dá para revogar sem uma lista de bloqueio, que traz o banco de volta.
- **Serviço pronto (Clerk, Firebase Auth):** menos código, mas esconde o que o portfólio quer mostrar.
- **Só Google:** dispensaria senha e e-mail, mas exclui quem não quer usar a conta Google.

## Consequências

- **Ganha:** revogação imediata; vazamento do banco não entrega sessões usáveis; código já conhecido.
- **Perde:** uma consulta por requisição; senhas e e-mails passam a ser responsabilidade nossa.
