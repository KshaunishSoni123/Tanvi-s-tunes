import type { ReactNode } from "react";
import {
  getCardClasses,
  getPatternStyle,
  getThemeCssVars,
  type RecordTheme,
} from "@/lib/parse-record-md";

type Props = {
  theme: RecordTheme;
  coverUrl?: string | null;
  children: ReactNode;
  embedded?: boolean; // true inside /studio preview frame
};

export default function RecordShell({
  theme,
  coverUrl,
  children,
  embedded = false,
}: Props) {
  const fontClass =
    theme.fontPreset === "editorial"
      ? "font-serif"
      : theme.fontPreset === "modern"
        ? "font-sans"
        : "font-mono-body";

  return (
    <div
      style={getThemeCssVars(theme)}
      className={`relative overflow-hidden text-[var(--rec-text)] ${fontClass} ${
        embedded ? "min-h-full p-4" : "min-h-[calc(100vh-56px)] px-4 py-8"
      }`}
    >
      {/* Full-bleed themed backdrop */}
      <div
        aria-hidden="true"
        className={`pointer-events-none inset-0 z-0 ${
          embedded ? "absolute" : "fixed"
        }`}
        style={getPatternStyle(theme)}
      >
        {theme.bgPattern === "cover-blur" && coverUrl && (
          <>
            <img
              src={coverUrl}
              alt=""
              className="h-full w-full scale-110 object-cover opacity-50 blur-3xl"
            />
            <div className="absolute inset-0 bg-black/35" />
          </>
        )}
      </div>

      {/* Foreground record card */}
      <div className="relative z-10 mx-auto max-w-2xl">
        <div className={`overflow-hidden ${getCardClasses(theme.cardStyle)}`}>
          <div
            className="h-3 w-full border-b-2 border-[var(--rec-border)]"
            style={{ backgroundColor: "var(--rec-accent)" }}
          />
          <div className="p-5 sm:p-8">{children}</div>
        </div>
      </div>
    </div>
  );
}