import { LENA_FIN_CHARACTER_SHEET_JPEG_BASE64 } from "@/data/lena-fin-character-sheet-image";

export const dynamic = "force-static";

/**
 * Serves the Lena & Fin character sheet (1600x1140 JPEG) kept in the repo
 * as base64 text, so the portfolio piece is live without the admin
 * dashboard upload route or a connected Blob store.
 */
export async function GET() {
  const bytes = Buffer.from(LENA_FIN_CHARACTER_SHEET_JPEG_BASE64, "base64");
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Length": String(bytes.length),
      "Content-Disposition":
        'inline; filename="lena-fin-character-sheet.jpg"',
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
