import { meetsPasswordRules } from "@happyfit/shared";

const FIELD_MESSAGES: Record<string, string> = {
  name: "Digite seu nome (de 2 a 80 letras).",
  email: "Digite um e-mail válido.",
  password: "Digite sua senha.",
  age18: "Marque para continuar.",
  terms: "Marque para continuar.",
};

export function newPasswordError(password: string): string | undefined {
  if (!password) return "Crie uma senha para continuar.";
  if (!meetsPasswordRules(password)) return "Falta completar os itens em vermelho.";
}

export type FieldErrors = Partial<Record<string, string>>;

type ValidationFailure = { issues: { path: PropertyKey[] }[] };

export function collectFieldErrors(error: ValidationFailure): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "");
    errors[field] ??= FIELD_MESSAGES[field] ?? "Valor inválido.";
  }
  return errors;
}
