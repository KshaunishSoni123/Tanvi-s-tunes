import fs from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { parse as parseYaml } from "yaml";

const RECORDS_DIR = path.join(process.cwd(), "content", "records");
const COVERS_DIR = path.join(process.cwd(), "content", "covers");
const COVERS_BUCKET = "covers";
const FRONTMATTER_REGEX = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

type RecordFrontmatter = {
  nfc_id?: string | number;
  slug?: string;
  title?: string;
  artist?: string;
  release_year?: number;
  cover_file?: string;
  cover_url?: string;
  tag_label?: string;
  theme?: {
    accent?: string;
  };
};

const MIME_BY_EXT: Record<string, string> = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
};

function getRequiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing ${name}. Make sure .env.local exists and run via "npm run sync".`
    );
  }
  return value;
}

const supabase = createClient(
  getRequiredEnv("NEXT_PUBLIC_SUPABASE_URL"),
  getRequiredEnv("SUPABASE_SECRET_KEY"),
  { auth: { persistSession: false } }
);

async function uploadCover(
  slug: string,
  coverFile: string
): Promise<string> {
  const localPath = path.join(COVERS_DIR, coverFile);
  const ext = path.extname(coverFile).toLowerCase();
  const contentType = MIME_BY_EXT[ext];

  if (!contentType) {
    throw new Error(
      `Unsupported cover file extension "${ext}" for ${coverFile}. Use .webp, .png, .jpg, or .gif.`
    );
  }

  const fileBuffer = await fs.readFile(localPath);
  const storagePath = `${slug}${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(COVERS_BUCKET)
    .upload(storagePath, fileBuffer, {
      contentType,
      upsert: true,
    });

  if (uploadError) {
    throw new Error(`Cover upload failed (${coverFile}): ${uploadError.message}`);
  }

  const { data } = supabase.storage
    .from(COVERS_BUCKET)
    .getPublicUrl(storagePath);

  return data.publicUrl;
}

async function syncFile(filePath: string): Promise<void> {
  const fileName = path.basename(filePath);
  const raw = await fs.readFile(filePath, "utf8");
  const match = raw.trimStart().match(FRONTMATTER_REGEX);

  if (!match) {
    throw new Error(`${fileName} is missing YAML frontmatter (--- ... ---).`);
  }

  const fm = (parseYaml(match[1]) ?? {}) as RecordFrontmatter;

  const slug = fm.slug?.trim();
  const title = fm.title?.trim();
  const artist = fm.artist?.trim();
  const nfcId =
    fm.nfc_id !== undefined && fm.nfc_id !== null
      ? String(fm.nfc_id).trim()
      : "";

  if (!slug || !title || !artist || !nfcId) {
    throw new Error(
      `${fileName} requires slug, title, artist, and nfc_id in frontmatter.`
    );
  }

  if (typeof fm.nfc_id === "number") {
    console.warn(
      `  ⚠ ${fileName}: nfc_id was parsed as a number (${fm.nfc_id}). Quote it in YAML like nfc_id: "002" to preserve leading zeros.`
    );
  }

  // Resolve cover art: local cover_file takes priority over direct cover_url
  let coverUrl: string | null = fm.cover_url?.trim() || null;
  if (fm.cover_file?.trim()) {
    coverUrl = await uploadCover(slug, fm.cover_file.trim());
  }

  const accentColor = fm.theme?.accent?.trim() || "#F2912C";

  // 1. Upsert vinyl record by slug
  const { data: record, error: recordError } = await supabase
    .from("records")
    .upsert(
      {
        slug,
        title,
        artist,
        release_year: fm.release_year ?? null,
        cover_url: coverUrl,
        accent_color: accentColor,
        content_md: raw,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "slug" }
    )
    .select("id")
    .single();

  if (recordError || !record) {
    throw new Error(
      `Failed to upsert record "${slug}": ${recordError?.message ?? "unknown error"}`
    );
  }

  // 2. Upsert NFC tag mapping by nfc_id
  const { error: tagError } = await supabase
    .from("nfc_tags")
    .upsert(
      {
        nfc_id: nfcId,
        record_id: record.id,
        label: fm.tag_label?.trim() || `${title} — ${artist}`,
        assigned_at: new Date().toISOString(),
      },
      { onConflict: "nfc_id" }
    );

  if (tagError) {
    throw new Error(
      `Failed to map nfc_id "${nfcId}" -> "${slug}": ${tagError.message}`
    );
  }

  console.log(
    `✓ #${nfcId}  ${title} — ${artist}${coverUrl ? " (cover synced)" : ""}`
  );
}

async function main() {
  const args = process.argv.slice(2);
  let targetFiles: string[] = [];

  if (args.length > 0) {
    // Allow syncing specific files: npm run sync -- rumours.md
    targetFiles = args.map((arg) => {
      if (arg.includes(path.sep)) return path.resolve(arg);
      const withExt = arg.endsWith(".md") ? arg : `${arg}.md`;
      return path.join(RECORDS_DIR, withExt);
    });
  } else {
    const entries = await fs.readdir(RECORDS_DIR);
    targetFiles = entries
      .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
      .sort()
      .map((f) => path.join(RECORDS_DIR, f));
  }

  if (targetFiles.length === 0) {
    console.log("No .md files found in content/records/.");
    return;
  }

  console.log(`Syncing ${targetFiles.length} vinyl record(s) to Supabase...\n`);

  let failed = 0;
  for (const filePath of targetFiles) {
    try {
      await syncFile(filePath);
    } catch (err) {
      failed += 1;
      console.error(
        `✗ ${path.basename(filePath)}: ${err instanceof Error ? err.message : err}`
      );
    }
  }

  console.log(
    `\nDone: ${targetFiles.length - failed} synced, ${failed} failed.`
  );
  if (failed > 0) process.exit(1);
}

main();