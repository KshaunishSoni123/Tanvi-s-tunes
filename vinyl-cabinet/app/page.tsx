import Link from "next/link";
import { supabasePublic, type VinylRecord } from "@/lib/supabase";

export const dynamic = "force-dynamic";

type NestedComment = {
  id: string;
  rating: number | null;
  is_hidden: boolean;
};

type RecordWithComments = VinylRecord & {
  comments: NestedComment[] | null;
};

type TagRow = {
  nfc_id: string;
  records: RecordWithComments | RecordWithComments[] | null;
};

export default async function CabinetOverviewPage() {
  const { data: tags, error } = await supabasePublic
    .from("nfc_tags")
    .select(
      "nfc_id, records(id, title, artist, release_year, cover_url, accent_color, content_md, comments(id, rating, is_hidden))"
    )
    .not("record_id", "is", null)
    .order("nfc_id", { ascending: true });

  if (error) {
    console.error("Failed to load cabinet overview:", error);
  }

  const items = ((tags ?? []) as TagRow[])
    .map((tag) => {
      const record = Array.isArray(tag.records) ? tag.records[0] : tag.records;
      return record ? { nfcId: tag.nfc_id, record } : null;
    })
    .filter(
      (item): item is { nfcId: string; record: RecordWithComments } =>
        item !== null
    );

    return (
      <main className="flex min-h-[calc(100vh-64px)] flex-col">
        {/* TOP HALF: Olive Green Wall + Title + Turntable Scene */}
        <section className="bg-olive px-5 pb-4 pt-8">
          <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
            <h1 className="pixel-title text-2xl sm:text-4xl">
              Tanvi's Tunes
            </h1>
  
            <p className="mt-4 max-w-md border-2 border-ink bg-cream px-4 py-2.5 text-xs leading-relaxed text-ink shadow-[4px_4px_0_#1F1815]">
              Tap any record sleeve with your phone—or pick a vinyl below to read
              liner notes and sign the sleeve.
            </p>
  
            <div className="mt-6 w-full max-w-md">
              <img
                src="/images/turntable-scene.png"
                alt="Turntable and speakers with vinyl records"
                className="pixel-art mx-auto h-auto w-full border-[3px] border-ink shadow-[6px_6px_0_#1F1815]"
              />
            </div>
          </div>
        </section>
  
        {/* DIAGONAL WHITE BASEBOARD SPLIT */}
        <div className="-my-px w-full overflow-hidden leading-none" aria-hidden="true">
          <svg
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            className="block h-16 w-full sm:h-24"
          >
            {/* Upper-left olive wall */}
            <polygon points="0,0 1440,0 1440,12 0,92" fill="#6A7135" />
            {/* Crisp white baseboard stripe */}
            <polygon points="0,92 1440,12 1440,36 0,116" fill="#FFFFFF" />
            {/* Lower-right warm orange floor */}
            <polygon points="0,116 1440,36 1440,120 0,120" fill="#F2912C" />
          </svg>
        </div>
  
        {/* BOTTOM HALF: Warm Orange Section + Vinyl List */}
        <section className="flex-1 bg-vinyl-orange px-5 pb-16 pt-6 text-zinc-100">
          <div className="mx-auto max-w-4xl">
            {items.length === 0 ? (
              <p className="rounded-xl border-2 border-ink bg-zinc-900 p-6 text-sm text-zinc-300 shadow-[4px_4px_0_#1F1815]">
                No vinyl records mapped yet. Add a row to <code>records</code> and
                link it in <code>nfc_tags</code>.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
                {items.map(({ nfcId, record }) => {
                  const visibleComments = (record.comments ?? []).filter(
                    (c) => !c.is_hidden
                  );
                  const ratings = visibleComments
                    .map((c) => c.rating)
                    .filter((r): r is number => r !== null);
                  const avgRating =
                    ratings.length > 0
                      ? (
                          ratings.reduce((sum, r) => sum + r, 0) / ratings.length
                        ).toFixed(1)
                      : null;
                  const noteCount = visibleComments.length;
  
                  return (
                    <Link
                      key={nfcId}
                      href={`/r/${nfcId}`}
                      className="group overflow-hidden rounded-2xl border-2 border-ink bg-zinc-900 shadow-[5px_5px_0_#1F1815] transition hover:-translate-y-1"
                    >
                      <div
                        className="relative aspect-square w-full overflow-hidden"
                        style={{ backgroundColor: record.accent_color }}
                      >
                        {record.cover_url ? (
                          <img
                            src={record.cover_url}
                            alt={`${record.title} by ${record.artist}`}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col justify-between p-5 text-white/90">
                            <span className="font-mono text-xs uppercase tracking-widest opacity-75">
                              NFC #{nfcId}
                            </span>
                            <div>
                              <p className="text-xl font-bold leading-tight">
                                {record.title}
                              </p>
                              <p className="mt-1 text-sm opacity-85">
                                {record.artist}
                              </p>
                            </div>
                          </div>
                        )}
                        <span className="absolute right-3 top-3 rounded-full bg-black/65 px-2.5 py-0.5 font-mono text-xs text-zinc-200 backdrop-blur">
                          #{nfcId}
                        </span>
                      </div>
  
                      <div className="p-4">
                        <h2 className="truncate font-semibold text-zinc-100">
                          {record.title}
                        </h2>
                        <p className="truncate text-sm text-zinc-400">
                          {record.artist}
                          {record.release_year ? ` · ${record.release_year}` : ""}
                        </p>
                        <div className="mt-3 flex items-center justify-between text-xs text-zinc-400">
                          <span>
                            {avgRating ? `★ ${avgRating}` : "No ratings yet"}
                          </span>
                          <span>
                            {noteCount} {noteCount === 1 ? "note" : "notes"}
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>
    );
  }