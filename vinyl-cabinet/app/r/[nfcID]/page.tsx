import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import CommentSection from "@/components/CommentSection";
import RecordShell from "@/components/RecordShell";
import RecordMarkdown from "@/components/RecordMarkdown";
import { parseRecordMarkdown } from "@/lib/parse-record-md";
import { supabasePublic, type VinylComment, type VinylRecord } from "@/lib/supabase";

export const dynamic = "force-dynamic";

type TagLookup = {
  nfc_id: string;
  records: VinylRecord | VinylRecord[] | null;
};

export default async function RecordLandingPage(props: {
  params: Promise<{ nfcID: string }>;
}) {
  const { nfcID } = await props.params;

  const { data: tag } = await supabasePublic
    .from("nfc_tags")
    .select("nfc_id, records(id, title, artist, release_year, cover_url, accent_color, content_md)")
    .eq("nfc_id", nfcID)
    .maybeSingle();


  const typedTag = tag as TagLookup | null;
  const record = typedTag
    ? Array.isArray(typedTag.records)
      ? typedTag.records[0]
      : typedTag.records
    : null;

  if (!record) {
    notFound();
  }

  const { data: comments } = await supabasePublic
    .from("comments")
    .select("id, record_id, guest_name, rating, body, created_at")
    .eq("record_id", record.id)
    .eq("is_hidden", false)
    .order("created_at", { ascending: false });

  const visibleComments = (comments ?? []) as VinylComment[];
  const ratings = visibleComments
    .map((c) => c.rating)
    .filter((r): r is number => r !== null);
  const avgRating =
    ratings.length > 0
      ? (ratings.reduce((sum, r) => sum + r, 0) / ratings.length).toFixed(1)
      : null;

      // Extract frontmatter theme + Markdown body from content_md
  const { theme, body } = parseRecordMarkdown(
    record.content_md,
    record.accent_color
  );

  const isCentered = theme.headerStyle === "centered";
  const isPixel = theme.cardStyle === "pixel";

  const titleClasses =
    theme.fontPreset === "editorial"
      ? "font-serif text-3xl font-bold tracking-tight sm:text-4xl"
      : theme.fontPreset === "modern"
        ? "font-sans text-3xl font-extrabold tracking-tight sm:text-4xl"
        : "font-pixel text-2xl font-bold uppercase tracking-wide sm:text-3xl";

  const labelFont =
    theme.fontPreset === "pixel" ? "font-pixel" : "font-mono-body";

  const coverFrameClasses = isPixel
    ? "border-[3px] border-[var(--rec-border)] shadow-[4px_4px_0_var(--rec-border)]"
    : theme.cardStyle === "sleeve"
      ? "rounded-sm border border-[var(--rec-border)]/40 shadow-md"
      : "rounded-xl border border-[var(--rec-border)]/25 shadow-md";

  return (
    <RecordShell theme={theme} coverUrl={record.cover_url}>
      {/* Top Bar: Back Link & Tag Badge */}
      <div className="mb-6 flex items-center justify-between gap-3">
        <Link
          href="/"
          className={`inline-flex items-center px-3 py-1.5 text-xs font-bold uppercase transition hover:-translate-y-0.5 ${labelFont} ${
            isPixel
              ? "border-2 border-[var(--rec-border)] bg-[var(--rec-surface)] text-[var(--rec-text)] shadow-[3px_3px_0_var(--rec-border)]"
              : "rounded-md border border-[var(--rec-border)]/35 bg-[var(--rec-surface)] text-[var(--rec-text)]"
          }`}
        >
          ← Cabinet
        </Link>

        <span
          className={`px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ${labelFont} ${
            isPixel
              ? "border-2 border-[var(--rec-border)]"
              : "rounded-full border border-[var(--rec-border)]/30"
          }`}
          style={{
            backgroundColor: "var(--rec-accent)",
            color: "var(--rec-card)",
          }}
        >
          NFC #{nfcID}
        </span>
      </div>

      {/* Album Header */}
      <header
        className={
          isCentered
            ? "flex flex-col items-center gap-5 text-center"
            : "flex flex-col gap-5 sm:flex-row sm:items-end"
        }
      >
        <div
          className={`h-44 w-44 shrink-0 overflow-hidden ${coverFrameClasses}`}
          style={{ backgroundColor: "var(--rec-accent)" }}
        >
          {record.cover_url ? (
            <img
              src={record.cover_url}
              alt={`${record.title} by ${record.artist}`}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col justify-between p-3.5 text-left text-white/90">
              <span className={`text-[11px] uppercase opacity-80 ${labelFont}`}>
                #{nfcID}
              </span>
              <div>
                <p className="text-sm font-bold leading-tight">
                  {record.title}
                </p>
                <p className="mt-0.5 text-xs opacity-80">{record.artist}</p>
              </div>
            </div>
          )}
        </div>

        <div className={isCentered ? "max-w-lg" : "flex-1"}>
          <h1 className={`${titleClasses} text-[var(--rec-text)]`}>
            {record.title}
          </h1>

          <p className="mt-1.5 text-base opacity-80">
            {record.artist}
            {record.release_year ? ` · ${record.release_year}` : ""}
          </p>

          <p
            className={`mt-2.5 text-xs font-bold ${labelFont}`}
            style={{ color: "var(--rec-accent)" }}
          >
            {avgRating
              ? `★ ${avgRating} (${ratings.length} ${ratings.length === 1 ? "rating" : "ratings"})`
              : "No ratings yet"}
          </p>
        </div>
      </header>

      {/* Markdown Liner Notes */}
      <article className="mt-8 border-t-2 border-dashed border-[var(--rec-border)]/30 pt-6">
        <RecordMarkdown content={body} accentColor={theme.accent} />
      </article>

      {/* Guest Comments & Ratings */}
      <CommentSection nfcID={nfcID} initialComments={visibleComments} />
    </RecordShell>
  );
}

