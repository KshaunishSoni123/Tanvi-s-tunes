"use client";

import { useEffect, useState } from "react";
import type { VinylComment } from "@/lib/supabase";
import { useRouter } from "next/navigation";

type Props = {
  nfcID: string;
  initialComments: VinylComment[];
};

export default function CommentSection({ nfcID, initialComments }: Props) {
  const router = useRouter();
  const [comments, setComments] = useState<VinylComment[]>(initialComments);
  const [guestName, setGuestName] = useState("");
  const [rating, setRating] = useState<number | null>(null);
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [website, setWebsite] = useState("");

  // Keep client list synced whenever router.refresh() brings fresh server data
  useEffect(() => {
    setComments(initialComments);
  }, [initialComments]);

  useEffect(() => {
    const savedName = window.localStorage.getItem("vinyl_guest_name");
    if (savedName) {
      setGuestName(savedName);
    }
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch(
        `/api/records/${encodeURIComponent(nfcID)}/comments`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            guest_name: guestName,
            rating,
            body,
            website,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }

      // Update local storage with the guest name
      window.localStorage.setItem("vinyl_guest_name", guestName.trim());
      if (data.comment) {
        setComments((prev) => [data.comment, ...prev]);
      }
      setRating(null);
      setBody("");

      // Re-fetch Server Component data (updates header avg rating + keeps DB as source of truth)
      router.refresh();
    } catch {
      setError("Failed to submit comment. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="mt-12 border-t border-zinc-800 pt-10">
      <h2 className="text-xl font-semibold tracking-tight text-zinc-100">
        Sign the Sleeve ({comments.length})
      </h2>
      <p className="mt-1 text-sm text-zinc-400">
        Drop a rating, favorite track, or note for the next person who pulls
        this record.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5"
      >
        {/* Hidden honeypot for spam bots */}
        <input
          type="text"
          name="website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          className="hidden"
          aria-hidden="true"
        />

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1">
            <label
              htmlFor="guestName"
              className="block text-xs font-medium text-zinc-400"
            >
              Your Name
            </label>
            <input
              id="guestName"
              type="text"
              required
              maxLength={60}
              placeholder="e.g., Jordan"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-zinc-400">
              Rating (optional)
            </span>
            <div className="mt-1 flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = rating !== null && star <= rating;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(rating === star ? null : star)}
                    aria-label={`Rate ${star} out of 5`}
                    className={`rounded-md px-2 py-1 text-xl transition ${
                      active
                        ? "text-amber-400"
                        : "text-zinc-600 hover:text-zinc-400"
                    }`}
                  >
                    ★
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="commentBody"
            className="block text-xs font-medium text-zinc-400"
          >
            Note (optional if rating)
          </label>
          <textarea
            id="commentBody"
            rows={3}
            maxLength={500}
            placeholder="What did you think of this pressing?"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none"
          />
        </div>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-zinc-100 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-white disabled:opacity-50"
        >
          {isSubmitting ? "Posting..." : "Leave Note"}
        </button>
      </form>

      <div className="mt-8 space-y-4">
        {comments.length === 0 ? (
          <p className="text-sm text-zinc-500">
            No notes yet. Be the first to sign this sleeve.
          </p>
        ) : (
          comments.map((c) => (
            <article
              key={c.id}
              className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-zinc-100">
                    {c.guest_name}
                  </span>
                  {c.rating !== null && (
                    <span
                      className="text-sm text-amber-400"
                      aria-label={`${c.rating} out of 5 stars`}
                    >
                      {"★".repeat(c.rating)}
                      <span className="text-zinc-700">
                        {"★".repeat(5 - c.rating)}
                      </span>
                    </span>
                  )}
                </div>
                <time className="text-xs text-zinc-500">
                  {new Date(c.created_at).toLocaleDateString()}
                </time>
              </div>
              {c.body && (
                <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                  {c.body}
                </p>
              )}
            </article>
          ))
        )}
      </div>
    </section>
  );
}