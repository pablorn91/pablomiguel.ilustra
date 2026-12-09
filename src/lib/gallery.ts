import fs from "fs";
import path from "path";
import {
  CURATED_ARTWORKS,
  IllustrationItem,
  SAMPLE_ARTWORKS,
} from "@/data/illustrations";

const IMAGE_PRIORITY: Record<string, number> = {
  ".webp": 1,
  ".avif": 2,
  ".jpg": 3,
  ".jpeg": 4,
  ".png": 5,
};

function formatTitleFromFilename(filename: string): string {
  const base = filename.replace(/\.[^.]+$/, "");
  return base
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function getPortfolioGallery(): {
  items: IllustrationItem[];
  usingSamples: boolean;
} {
  const dir = path.join(process.cwd(), "public", "illustrations");

  try {
    if (!fs.existsSync(dir)) {
      return { items: SAMPLE_ARTWORKS, usingSamples: true };
    }

    const entries = fs.readdirSync(dir, { withFileTypes: true });
    const byBasename = new Map<string, string>();

    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const ext = path.extname(entry.name).toLowerCase();
      if (!(ext in IMAGE_PRIORITY)) continue;

      const base = entry.name.slice(0, -ext.length).toLowerCase();
      const existing = byBasename.get(base);
      if (!existing) {
        byBasename.set(base, entry.name);
      } else {
        const existingExt = path.extname(existing).toLowerCase();
        if (IMAGE_PRIORITY[ext] < IMAGE_PRIORITY[existingExt]) {
          byBasename.set(base, entry.name);
        }
      }
    }

    const curatedOrder = Object.keys(CURATED_ARTWORKS);
    const files = Array.from(byBasename.values()).sort((a, b) => {
      const idxA = curatedOrder.indexOf(a);
      const idxB = curatedOrder.indexOf(b);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.localeCompare(b);
    });

    if (files.length === 0) {
      return { items: SAMPLE_ARTWORKS, usingSamples: true };
    }

    const items: IllustrationItem[] = files.map((filename) => {
      const curated = CURATED_ARTWORKS[filename];
      if (curated) {
        return {
          id: filename,
          src: `/illustrations/${encodeURIComponent(filename)}`,
          ...curated,
          isSample: false,
        };
      }

      const fallbackTitle = formatTitleFromFilename(filename);
      return {
        id: filename,
        src: `/illustrations/${encodeURIComponent(filename)}`,
        titleEs: fallbackTitle,
        titleEn: fallbackTitle,
        category: "picture_book",
        techniqueEs: "Acuarela digital",
        techniqueEn: "Digital watercolor",
        descriptionEs: "Ilustración infantil original en acuarela digital.",
        descriptionEn: "Original children's book illustration in digital watercolor.",
        aspect: "square",
        isSample: false,
      };
    });

    return { items, usingSamples: false };
  } catch {
    return { items: SAMPLE_ARTWORKS, usingSamples: true };
  }
}
