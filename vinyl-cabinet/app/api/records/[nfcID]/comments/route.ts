import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function POST(
    request: Request,
    context: { params: Promise<{ nfcID: string }> }
) {
    const { nfcID } = await context.params;

    let payload: {
        guest_name?: string;
        rating?: number | null;
        body?: string | null;
        website?: string;
    };

    try {
        payload = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
    }

    // silently acept bot submissions without writing to DB
    if (payload.website && payload.website?.trimEnd().length > 0) {
        return NextResponse.json({ ok: true }, { status: 201 });
    }

    const guestName = (payload.guest_name ?? "").trim();
    const body = (payload.body ?? "").trim() || null;
    const rating =
        payload.rating === null || payload.rating === undefined
        ? null
        : Number(payload.rating);

    if (guestName.length < 1 || guestName.length > 60) {
        return NextResponse.json(
        { error: "Name must be between 1 and 60 characters." },
        { status: 400 }
        );
    }

  if (rating !== null && (!Number.isInteger(rating) || rating < 1 || rating > 5)) {
    return NextResponse.json(
      { error: "Rating must be a whole number from 1 to 5." },
      { status: 400 }
    );
  }

  if (!rating && !body) {
    return NextResponse.json(
      { error: "Leave a star rating, a comment, or both." },
      { status: 400 }
    );
  }

  if (body && body.length > 500) {
    return NextResponse.json(
      { error: "Comment must be 500 characters or fewer." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdmin();

  
  // Resolve NFC tag -> record_id
  const { data: tag, error: tagError } = await supabase
    .from("nfc_tags")
    .select("record_id")
    .eq("nfc_id", nfcID)
    .maybeSingle();

    if (tagError || !tag?.record_id) {
        return NextResponse.json(
            { error: "Could not find a record for this NFC tag." },
            { status: 404 }
        );
    }

    const { data: inserted, error: insertError } = await supabase
        .from("comments")
        .insert({
            record_id: tag.record_id,
            guest_name: guestName,
            rating: rating,
            body: body,
        })
        .select("id, record_id, guest_name, rating, body, created_at")
        .single();

    if (insertError) {
        return NextResponse.json(
            { error: "Failed to insert comment into the database." },
            { status: 500 }
        );
    }




    revalidatePath("/");
    revalidatePath(`/r/${nfcID}`);
    return NextResponse.json(inserted, { status: 201 });
}   