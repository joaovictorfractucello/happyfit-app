const FIELD_MESSAGES: Record<string, string> = {
  name: "Digite seu nome (de 2 a 80 letras).",
  email: "Digite um e-mail válido.",
  password: "A senha precisa ter de 8 a 128 caracteres.",
  age18: "Marque para continuar.",
  terms: "Marque para continuar.",
};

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
