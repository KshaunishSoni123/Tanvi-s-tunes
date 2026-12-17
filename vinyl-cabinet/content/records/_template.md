---
nfc_id: "002"                       # URL path (/r/002) & tag mapping; keep in quotes to preserve leading zeros
slug: album-slug-here               # Unique DB upsert key & Supabase cover filename (lowercase-with-hyphens)
title: Album Title                  # Displayed on cabinet overview grid & record page header
artist: Artist Name                 # Displayed under album title
release_year: 1977                  # Optional; shown next to artist (e.g. "Artist · 1977")
cover_file: ""                      # Filename inside content/covers/ (e.g. rumours.webp); uploaded on npm run sync
tag_label: "Outer sleeve top-right" # Internal placement note saved to public.nfc_tags
theme:
  # --- PAGE BACKGROUND (full-screen backdrop behind the card) ---
  bg: "#6A7135"                     # Base backdrop color (ignored if bgPattern is "room" or bgImage is set)
  bgPattern: room                   # Texture/effect layered over bg:
                                    #   room       = default olive wall / white baseboard / orange floor (ignores bg)
                                    #   none       = flat bg color only
                                    #   grid       = graph-paper lines tinted with accent
                                    #   dots       = halftone dot pattern tinted with accent
                                    #   scanlines  = retro CRT horizontal lines
                                    #   grain      = subtle analog film speckle
                                    #   cover-blur = full-bleed blurred album cover (requires cover_file)
  bgImage: ""                       # Full HTTPS URL (or /images/... in public/) for custom wallpaper; overrides bg & bgPattern

  # --- FOREGROUND CARD & COLORS ---
  cardBg: "#FFF8E7"                 # Main record card background (also used as text color inside the NFC # badge)
  surfaceBg: "#F3E6C8"              # Secondary panels: "← Cabinet" button, Vibe Check callout, stats box, & comment form
  text: "#1F1815"                   # Primary text color: album title, artist/year, liner notes, & labels
  accent: "#F2912C"                 # Highlight color: card top strip, NFC # badge fill, star ratings, stat bar fills,
                                    #   H2 square bullets, blockquote left bar, vinyl divider center, & home card fallback
  border: "#1F1815"                 # Outlines, dashed dividers, & hard pixel drop shadows

  # --- TYPOGRAPHY & LAYOUT ---
  fontPreset: pixel                 # Font pairing across the record page:
                                    #   pixel     = Silkscreen pixel headings + Space Mono body
                                    #   editorial = Serif headings & body (classic print / rock / jazz feel)
                                    #   modern    = Clean sans-serif headings & body
  cardStyle: pixel                  # Shape, border weight, & shadow of main card, cover frame, & back button:
                                    #   pixel  = sharp corners, thick 3px border, hard offset pixel shadow
                                    #   sleeve = barely rounded corners, thin muted border, deep vinyl-jacket shadow
                                    #   clean  = rounded corners, soft modern card shadow
  headerStyle: split                # Layout of the album cover + title block at the top of the card:
                                    #   split    = cover on left, title/artist/rating on right (stacks on mobile)
                                    #   centered = cover stacked centered above title/artist/rating
---

> **VIBE CHECK:** One sentence on when to spin this and what to pair it with.

## The Story
Write a quick paragraph about where you got this pressing or why it's in the cabinet.

```stats
Warmth: 4
Energy: 3
Groove: 5
Late Night: 4
```

---

## Standout Tunes
| Side | Track | Why It Hits |
| :--- | :--- | :--- |
| A | *Track 1* | Short note |
| B | *Track 2* | Short note |

## Pressing Specs
- **Label:** Record Label
- **Speed:** 33 RPM