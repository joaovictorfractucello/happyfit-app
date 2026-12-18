import { env } from "../../config/env";
import { escapeHtml } from "../html";
import type { EmailMessage } from "./email-service";

function layout(name: string, paragraphs: string[], action?: { label: string; url: string }) {
  const body = paragraphs.map((text) => `<p>${escapeHtml(text)}</p>`).join("");
  const button = action
    ? `<p><a href="${escapeHtml(action.url)}" style="display:inline-block;padding:12px 20px;background:#8FCBEA;color:#0B1620;border-radius:8px;text-decoration:none;font-weight:600">${escapeHtml(action.label)}</a></p>`
    : "";
  return `<div style="font-family:Arial,sans-serif;max-width:480px"><p>Oi, ${escapeHtml(name)}!</p>${body}${button}<p style="color:#667">HappyFit</p></div>`;
}

function plainText(name: string, paragraphs: string[], action?: { url: string }) {
  return [`Oi, ${name}!`, ...paragraphs, ...(action ? [action.url] : []), "HappyFit"].join("\n\n");
}

export function verificationEmail(to: string, name: string, token: string): EmailMessage {
  const action = {
    label: "Confirmar e-mail",
    url: `${env.publicBaseUrl}/auth/verify-email?token=${token}`,
  };
  const paragraphs = ["Confirme seu e-mail para ativar a conta. O link vale por 24 horas."];
  return {
    to,
    subject: "Confirme seu e-mail no HappyFit",
    text: plainText(name, paragraphs, action),
    html: layout(name, paragraphs, action),
  };
}

export function passwordResetEmail(to: string, name: string, token: string): EmailMessage {
  const action = {
    label: "Criar nova senha",
    url: `${env.publicBaseUrl}/auth/reset-password?token=${token}`,
  };
  const paragraphs = [
    "Recebemos um pedido para trocar sua senha. O link vale por 30 minutos.",
    "Se não foi você, ignore este e-mail: nada muda na sua conta.",
  ];
  return {
    to,
    subject: "Troque sua senha do HappyFit",
    text: plainText(name, paragraphs, action),
    html: layout(name, paragraphs, action),
  };
}

export function alreadyRegisteredEmail(to: string, name: string): EmailMessage {
  const paragraphs = [
    "Alguém tentou criar uma conta com este e-mail, mas você já tem cadastro.",
    'Se foi você, é só entrar ou usar "esqueci a senha" no app. Se não foi, ignore este e-mail.',
  ];
  return {
    to,
    subject: "Você já tem conta no HappyFit",
    text: plainText(name, paragraphs),
    html: layout(name, paragraphs),
  };
}

export function passwordChangedEmail(to: string, name: string): EmailMessage {
  const paragraphs = [
    "A senha da sua conta foi trocada e os outros aparelhos foram desconectados.",
    'Se não foi você, use "esqueci a senha" no app agora.',
  ];
  return {
    to,
    subject: "Sua senha do HappyFit foi trocada",
    text: plainText(name, paragraphs),
    html: layout(name, paragraphs),
  };
}
