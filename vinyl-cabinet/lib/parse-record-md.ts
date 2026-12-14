import type { CSSProperties } from "react";
import { parse as parseYaml } from "yaml";

export type BgPattern =
  | "room"
  | "none"
  | "grid"
  | "dots"
  | "scanlines"
  | "grain"
  | "cover-blur";

export type FontPreset = "pixel" | "editorial" | "modern";
export type CardStyle = "pixel" | "sleeve" | "clean";
export type HeaderStyle = "split" | "centered";

export type RecordTheme = {
  bg: string;
  bgPattern: BgPattern;
  bgImage: string | null;
  cardBg: string;
  surfaceBg: string;
  text: string;
  accent: string;
  border: string;
  fontPreset: FontPreset;
  cardStyle: CardStyle;
  headerStyle: HeaderStyle;
};

export const DEFAULT_RECORD_THEME: RecordTheme = {
  bg: "#6A7135",
  bgPattern: "room",
  bgImage: null,
  cardBg: "#FFF8E7",
  surfaceBg: "#F3E6C8",
  text: "#1F1815",
  accent: "#F2912C",
  border: "#1F1815",
  fontPreset: "pixel",
  cardStyle: "pixel",
  headerStyle: "split",
};

const FRONTMATTER_REGEX = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

export function parseRecordMarkdown(
  raw: string,
  fallbackAccent?: string
): {
  theme: RecordTheme;
  body: string;
  parseError: string | null;
} {
  const baseTheme: RecordTheme = {
    ...DEFAULT_RECORD_THEME,
    ...(fallbackAccent ? { accent: fallbackAccent } : {}),
  };

  const match = raw.trimStart().match(FRONTMATTER_REGEX);
  if (!match) {
    return { theme: baseTheme, body: raw, parseError: null };
  }

  const [, yamlBlock, body] = match;

  try {
    const parsed = parseYaml(yamlBlock) as {
      theme?: Partial<RecordTheme>;
    } | null;

    const overrides = parsed?.theme ?? {};

    return {
      theme: {
        ...baseTheme,
        ...overrides,
        bgImage: overrides.bgImage?.trim() || null,
      },
      body,
      parseError: null,
    };
  } catch (err) {
    return {
      theme: baseTheme,
      body,
      parseError: err instanceof Error ? err.message : "Invalid YAML frontmatter",
    };
  }
}

export function getThemeCssVars(theme: RecordTheme): CSSProperties {
  return {
    "--rec-bg": theme.bg,
    "--rec-card": theme.cardBg,
    "--rec-surface": theme.surfaceBg,
    "--rec-text": theme.text,
    "--rec-accent": theme.accent,
    "--rec-border": theme.border,
  } as CSSProperties;
}

export function getPatternStyle(theme: RecordTheme): CSSProperties {
  if (theme.bgImage) {
    return {
      backgroundImage: `url(${theme.bgImage})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
    };
  }

  switch (theme.bgPattern) {
    case "room":
      return {
        background:
          "linear-gradient(156deg, #6A7135 0% 53%, #FFFFFF 53% 56.5%, #F2912C 56.5% 100%)",
      };
    case "grid":
      return {
        backgroundColor: theme.bg,
        backgroundImage: `linear-gradient(${theme.accent}26 1px, transparent 1px), linear-gradient(90deg, ${theme.accent}26 1px, transparent 1px)`,
        backgroundSize: "32px 32px",
      };
    case "dots":
      return {
        backgroundColor: theme.bg,
        backgroundImage: `radial-gradient(${theme.accent}55 1.5px, transparent 1.5px)`,
        backgroundSize: "18px 18px",
      };
    case "scanlines":
      return {
        backgroundColor: theme.bg,
        backgroundImage:
          "repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 2px, transparent 2px, transparent 5px)",
      };
    case "grain":
      return {
        backgroundColor: theme.bg,
        backgroundImage:
          "radial-gradient(rgba(255,255,255,0.08) 1px, transparent 0)",
        backgroundSize: "6px 6px",
      };
    default:
      return { backgroundColor: theme.bg };
  }
}

export function getCardClasses(cardStyle: CardStyle): string {
  switch (cardStyle) {
    case "pixel":
      return "border-[3px] border-[var(--rec-border)] bg-[var(--rec-card)] shadow-[6px_6px_0_var(--rec-border)]";
    case "sleeve":
      return "rounded-sm border border-[var(--rec-border)]/40 bg-[var(--rec-card)] shadow-2xl";
    case "clean":
      return "rounded-2xl border border-[var(--rec-border)]/25 bg-[var(--rec-card)] shadow-lg";
  }
}