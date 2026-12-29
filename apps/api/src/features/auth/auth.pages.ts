import { escapeHtml } from "../../lib/html";

const MESSAGES = {
  verifyConfirm: {
    title: "Confirmar e-mail",
    text: "Toque no botão para ativar sua conta do HappyFit.",
  },
  verified: {
    title: "E-mail confirmado",
    text: "Tudo certo! Volte ao app e entre com seu e-mail e senha.",
  },
  invalidLink: {
    title: "Link inválido ou expirado",
    text: "Peça um link novo pelo app.",
  },
  tooManyAttempts: {
    title: "Muitas tentativas",
    text: "Aguarde alguns minutos e tente de novo.",
  },
  resetForm: {
    title: "Criar nova senha",
    text: "Use pelo menos 8 caracteres, com uma letra maiúscula e um número.",
  },
  resetDone: {
    title: "Senha trocada",
    text: "Volte ao app e entre com a nova senha. Os outros aparelhos foram desconectados.",
  },
} as const;

export type PageKey = keyof typeof MESSAGES;

const STYLE = `body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0B1620;color:#E8F1F7;font-family:system-ui,sans-serif}main{max-width:380px;padding:32px}h1{font-size:22px;margin:0 0 12px}p{line-height:1.5;color:#B7C7D3}form{margin-top:20px}input{width:100%;box-sizing:border-box;padding:12px;margin-bottom:12px;border-radius:8px;border:1px solid #2B4252;background:#12212C;color:#E8F1F7;font-size:16px}button{width:100%;padding:12px;border:0;border-radius:8px;background:#8FCBEA;color:#0B1620;font-size:16px;font-weight:600}.error{color:#FF8A8A}`;

type PageOptions = {
  key: PageKey;
  form?: { action: string; token: string; button: string; passwordField?: boolean };
  error?: string;
};

export function renderPage({ key, form, error }: PageOptions): string {
  const { title, text } = MESSAGES[key];
  const formHtml = form
    ? `<form method="post" action="${escapeHtml(form.action)}"><input type="hidden" name="token" value="${escapeHtml(form.token)}">${
        form.passwordField
          ? `<input type="password" name="password" minlength="8" maxlength="128" autocomplete="new-password" required aria-label="Nova senha">`
          : ""
      }<button type="submit">${escapeHtml(form.button)}</button></form>`
    : "";
  const errorHtml = error ? `<p class="error">${escapeHtml(error)}</p>` : "";
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${escapeHtml(title)} · HappyFit</title><style>${STYLE}</style></head><body><main><h1>${escapeHtml(title)}</h1><p>${escapeHtml(text)}</p>${errorHtml}${formHtml}</main></body></html>`;
}
