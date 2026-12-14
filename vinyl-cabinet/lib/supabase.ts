import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL! as string;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY! as string;

export const supabasePublic = createClient(supabaseUrl, publishableKey);

export function getSupabaseAdmin() {
  const secretKey = process.env.SUPABASE_SECRET_KEY! as string;
  if (!secretKey) {
    throw new Error("SUPABASE_SECRET_KEY is not defined in the environment variables.");
  }
  return createClient(supabaseUrl, secretKey, {
    auth: {persistSession: false},
  });
}

export type VinylRecord = {
    id: string;
    title: string;
    artist: string;
    release_year: number | null;
    cover_url: string | null;
    accent_color: string;
    content_md: string;
  };

  export type VinylComment = {
    id: string;
    record_id: string;
    guest_name: string;
    rating: number | null;
    body: string | null;
    created_at: string;
  }