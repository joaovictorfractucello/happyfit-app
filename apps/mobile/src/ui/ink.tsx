import { createContext, useContext, type ReactNode } from "react";
import { colors } from "./theme";

type Ink = {
  text: string;
  textMuted: string;
  field: string;
  line: string;
  control: string;
  accent: string;
  action: string;
  onAction: string;
  danger: string;
  onDanger: string;
  success: string;
};

type Tone = "dark" | "light";

const inks: Record<Tone, Ink> = {
  dark: {
    text: colors.text,
    textMuted: colors.textMuted,
    field: colors.surface,
    line: colors.line,
    control: colors.textMuted,
    accent: colors.brand,
    action: colors.brand,
    onAction: colors.onBrand,
    danger: colors.danger,
    onDanger: colors.background,
    success: colors.success,
  },
  light: {
    text: colors.background,
    textMuted: "#5A6F80",
    field: "#F2F6F9",
    line: "#D9E3EA",
    control: "#7A8C9A",
    accent: "#1C6A92",
    action: colors.night,
    onAction: "#FFFFFF",
    danger: "#C93C3C",
    onDanger: "#FFFFFF",
    success: "#17734F",
  },
};

const ToneContext = createContext<Tone>("dark");

export function InkProvider({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <ToneContext.Provider value={tone}>{children}</ToneContext.Provider>;
}

export function useInk(): Ink {
  return inks[useContext(ToneContext)];
}
