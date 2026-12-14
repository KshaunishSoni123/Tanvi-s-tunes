import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import PixelVinylDivider from "@/components/PixelVinylDivider";

type Props = {
  content: string;
  accentColor?: string;
};

function PixelStatsBlock({
  raw,
  accentColor,
}: {
  raw: string;
  accentColor: string;
}) {
  const rows = raw
    .trim()
    .split("\n")
    .map((line) => {
      const [label, val] = line.split(":");
      const score = Math.max(0, Math.min(5, Number(val?.trim()) || 0));
      return { label: label?.trim() ?? "", score };
    })
    .filter((r) => r.label.length > 0);

  return (
    <div className="my-6 border-2 border-ink bg-cream-dark p-4 shadow-[4px_4px_0_#1F1815]">
      <p className="mb-3 font-pixel text-xs font-bold uppercase tracking-widest text-olive-dark">
        Record Stats
      </p>
      <div className="space-y-2.5">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-4">
            <span className="font-pixel text-xs uppercase text-ink">
              {row.label}
            </span>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((block) => (
                <span
                  key={block}
                  className="h-3.5 w-5 border-2 border-ink"
                  style={{
                    backgroundColor:
                      block <= row.score ? accentColor : "#FFF8E7",
                  }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function RecordMarkdown({
  content,
  accentColor = "#F2912C",
}: Props) {
  return (
    <div className="font-mono-body text-sm leading-relaxed text-ink">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h2: ({ children }) => (
            <h2 className="mb-3 mt-8 flex items-center gap-2 border-b-2 border-ink pb-1.5 font-pixel text-base font-bold uppercase tracking-wider text-ink">
              <span
                className="inline-block h-3 w-3 shrink-0 border border-ink"
                style={{ backgroundColor: accentColor }}
              />
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mb-2 mt-6 font-pixel text-xs font-bold uppercase tracking-widest text-olive-dark">
              {children}
            </h3>
          ),
          p: ({ children }) => <p className="my-3 text-ink/90">{children}</p>,
          blockquote: ({ children }) => (
            <blockquote
              className="my-5 border-2 border-ink bg-cream-dark px-4 py-3 text-ink shadow-[4px_4px_0_#1F1815]"
              style={{ borderLeftWidth: "6px", borderLeftColor: accentColor }}
            >
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="my-5 overflow-x-auto border-2 border-ink bg-cream shadow-[4px_4px_0_#1F1815]">
              <table className="w-full border-collapse text-left text-xs">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="border-b-2 border-ink bg-olive font-pixel uppercase text-cream">
              {children}
            </thead>
          ),
          th: ({ children }) => <th className="px-3 py-2">{children}</th>,
          td: ({ children }) => (
            <td className="border-t border-ink/25 px-3 py-2 text-ink">
              {children}
            </td>
          ),
          ul: ({ children }) => (
            <ul className="my-3 space-y-1.5 pl-4">{children}</ul>
          ),
          li: ({ children }) => (
            <li className="relative pl-3 before:absolute before:left-0 before:top-2 before:h-2 before:w-2 before:border before:border-ink before:bg-vinyl-orange">
              {children}
            </li>
          ),
          hr: () => <PixelVinylDivider centerColor={accentColor} />,
          img: ({ src, alt }) => (
            <img
              src={src}
              alt={alt ?? ""}
              className="pixel-art my-4 border-2 border-ink shadow-[4px_4px_0_#1F1815]"
            />
          ),
          pre: ({ children }) => <>{children}</>,
          code: ({ className, children }) => {
            const match = /language-(\w+)/.exec(className || "");
            const raw = String(children);
            if (match?.[1] === "stats") {
              return <PixelStatsBlock raw={raw} accentColor={accentColor} />;
            }
            if (match || raw.includes("\n")) {
              return (
                <pre className="my-4 overflow-x-auto border-2 border-ink bg-cream-dark p-3 text-xs">
                  <code>{children}</code>
                </pre>
              );
            }
            return (
              <code className="border border-ink bg-cream-dark px-1.5 py-0.5 text-xs text-ink">
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}