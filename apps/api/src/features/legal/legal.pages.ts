import { POLICY_VERSION } from "@happyfit/shared";
import { escapeHtml } from "../../lib/html";
import type { LegalDocument } from "./legal-content";

const STYLE = `body{margin:0;background:#0B1620;color:#EAF2F8;font-family:system-ui,sans-serif}main{max-width:680px;margin:0 auto;padding:40px 24px 64px}h1{font-size:30px;line-height:1.2;margin:0 0 8px}h2{font-size:20px;margin:36px 0 8px}p{font-size:17px;line-height:1.6;margin:0 0 12px;color:#C3D2DD}.version{font-size:15px;color:#8BA3B5}`;

const formatVersion = (isoDate: string) => isoDate.split("-").reverse().join("/");

const renderParagraph = (text: string) => `<p>${escapeHtml(text)}</p>`;

export function renderLegalPage({ title, intro, sections }: LegalDocument): string {
  const body = sections
    .map(
      (section) =>
        `<h2>${escapeHtml(section.title)}</h2>${section.paragraphs.map(renderParagraph).join("")}`,
    )
    .join("");
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)} · HappyFit</title><style>${STYLE}</style></head><body><main><h1>${escapeHtml(title)}</h1><p class="version">Versão de ${formatVersion(POLICY_VERSION)}</p>${renderParagraph(intro)}${body}</main></body></html>`;
}
