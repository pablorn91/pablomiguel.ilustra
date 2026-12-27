import { ArtworkCategory, IllustrationItem } from "@/data/illustrations";
import { getPortfolioGallery } from "@/lib/gallery";
import { getDb } from "@/lib/mongodb";

export type ContentSection = "hero" | "portfolio" | "process";

export interface ContentItem extends IllustrationItem {
  section: ContentSection;
  order: number;
  visible: boolean;
  heroOrder: number | null;
  processOrder: number | null;
}

export const CONTENT_COLLECTION = "content_items";

const CATEGORIES: ArtworkCategory[] = ["picture_book", "characters", "editorial"];
const SECTIONS: ContentSection[] = ["hero", "portfolio", "process"];

export function isBlobConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

/**
 * Code-defined portfolio addition (2026-12-27, redeploy check): the Lena & Fin character
 * sheet. Its image is the public file /illustrations/lena-fin-character-sheet.svg
 * (optimized 1600px JPEG kept in the repo as text, because the dashboard
 * upload route needs Pablo's admin session and Blob is not connected).
 * It is merged into the public portfolio right after "Good Morning at the
 * Farm" even when MongoDB already holds editable items, and it is inserted
 * into MongoDB the next time the admin dashboard loads, so from then on it
 * is a normal editable item. If an editable item with this id already
 * exists, the editable version always wins and nothing is merged.
 */
export const LENA_FIN_CHARACTER_SHEET: ContentItem = {
  id: "lena-fin-character-sheet",
  src: "/illustrations/lena-fin-character-sheet.svg",
  titleEs: "Lena y Fin — Hoja de personajes",
  titleEn: "Lena & Fin — Character Sheet",
  category: "characters",
  techniqueEs:
    "Acuarela digital — consistencia de personajes, emociones y paleta",
  techniqueEn:
    "Digital watercolor — character consistency, emotions & colour palette",
  descriptionEs:
    "Hoja de personajes de Lena y Fin: consistencia, emociones y paleta de color para un álbum completo.",
  descriptionEn:
    "Lena & Fin character sheet: character consistency, emotions and colour palette for a complete picture book.",
  aspect: "landscape",
  isSample: false,
  section: "portfolio",
  order: 0,
  visible: true,
  heroOrder: null,
  processOrder: null,
};

const CODE_PORTFOLIO_ADDITIONS: ContentItem[] = [LENA_FIN_CHARACTER_SHEET];

/**
 * Approved process sequence (2026-12-27): character sheet → narrative scene
 * → colour & atmosphere → double-page spread. Matched by id/title so the
 * order holds whatever processOrder values MongoDB was seeded with;
 * "Lena Among Bunnies & Blooms" stays in the portfolio but leaves the
 * process section.
 */
const PROCESS_SEQUENCE: Array<(item: ContentItem) => boolean> = [
  (item) => item.id === "lena-fin-character-sheet",
  (item) => item.titleEn === "Good Morning at the Farm",
  (item) => item.titleEn.startsWith("Night Celebration"),
  (item) => item.titleEn.startsWith("Puppies Chasing Light"),
];

function processOrderFor(item: ContentItem): number | null {
  const index = PROCESS_SEQUENCE.findIndex((match) => match(item));
  return index >= 0 ? index : null;
}

/**
 * Insert code-defined additions that are not yet in the editable source,
 * each immediately after "Good Morning at the Farm" (falling back to the
 * second position). The inserted order sits between the anchor and the
 * next portfolio item so plain order sorting keeps that position.
 */
export function mergeCodePortfolioAdditions(
  source: ContentItem[]
): ContentItem[] {
  // Force each code addition visible in the portfolio, second position
  // (right after the current first piece), whatever state the editable
  // source holds for it. Portfolio orders are reassigned sequentially so
  // equal/legacy order values in MongoDB cannot bury the piece.
  let merged = [...source];
  for (const addition of CODE_PORTFOLIO_ADDITIONS) {
    const existing = merged.find((item) => item.id === addition.id);
    const piece: ContentItem = {
      ...addition,
      ...(existing || {}),
      section: "portfolio",
      visible: true,
    };
    merged = merged.filter((item) => item.id !== addition.id);
    const portfolio = merged
      .filter((item) => item.section === "portfolio")
      .sort((a, b) => a.order - b.order);
    const anchorIndex = portfolio.findIndex(
      (item) =>
        item.titleEn === "Good Morning at the Farm" || item.id === "2.jpg"
    );
    const insertAt = anchorIndex >= 0 ? anchorIndex + 1 : Math.min(1, portfolio.length);
    portfolio.splice(insertAt, 0, piece);
    const orderById = new Map(portfolio.map((item, index) => [item.id, index]));
    merged = merged.map((item) =>
      orderById.has(item.id) ? { ...item, order: orderById.get(item.id)! } : item
    );
    merged.push({ ...piece, order: insertAt });
  }
  // Pin the approved process sequence (and clear any other processOrder,
  // e.g. the old seeded "Lena Among Bunnies & Blooms" pick).
  return merged.map((item) => ({ ...item, processOrder: processOrderFor(item) }));
}

/** Current static site content, expressed as editable items (seed + fallback). */
export function staticContentItems(): ContentItem[] {
  const { items } = getPortfolioGallery();
  const hero =
    items.find(
      (item) => item.category === "picture_book" && item.aspect === "landscape"
    ) || items[0];
  const processPicks = [
    items.find((item) => item.category === "characters"),
    items.find((item) => item.category === "picture_book"),
    items.find((item) => item.category === "editorial"),
    items.find(
      (item) => item.category === "picture_book" && item.aspect === "landscape"
    ),
  ].filter((item): item is IllustrationItem => Boolean(item));
  const processIds = Array.from(
    new Map(processPicks.map((item) => [item.id, item])).values()
  )
    .slice(0, 4)
    .map((item) => item.id);

  return mergeCodePortfolioAdditions(
    items.map((item, index) => ({
      ...item,
      section: "portfolio" as ContentSection,
      order: index,
      visible: true,
      heroOrder: hero && item.id === hero.id ? 0 : null,
      processOrder: processIds.includes(item.id)
        ? processIds.indexOf(item.id)
        : null,
    }))
  );
}

function normalizeItem(raw: Record<string, unknown>): ContentItem | null {
  const id = typeof raw.id === "string" ? raw.id.trim() : "";
  const src = typeof raw.src === "string" ? raw.src.trim() : "";
  if (!id || !src) return null;
  const category = CATEGORIES.includes(raw.category as ArtworkCategory)
    ? (raw.category as ArtworkCategory)
    : "picture_book";
  const section = SECTIONS.includes(raw.section as ContentSection)
    ? (raw.section as ContentSection)
    : "portfolio";
  const aspect =
    raw.aspect === "landscape" || raw.aspect === "portrait" || raw.aspect === "square"
      ? raw.aspect
      : "square";
  const num = (value: unknown, fallback: number | null) =>
    typeof value === "number" && Number.isFinite(value) ? value : fallback;
  return {
    id,
    src,
    titleEs: String(raw.titleEs || raw.titleEn || id).slice(0, 160),
    titleEn: String(raw.titleEn || raw.titleEs || id).slice(0, 160),
    category,
    techniqueEs: String(raw.techniqueEs || "Acuarela digital").slice(0, 160),
    techniqueEn: String(raw.techniqueEn || "Digital watercolor").slice(0, 160),
    descriptionEs: String(raw.descriptionEs || "").slice(0, 600),
    descriptionEn: String(raw.descriptionEn || "").slice(0, 600),
    aspect,
    isSample: Boolean(raw.isSample),
    section,
    order: num(raw.order, 0) ?? 0,
    visible: raw.visible !== false,
    heroOrder: num(raw.heroOrder, null),
    processOrder: num(raw.processOrder, null),
  };
}

/** Editable items from MongoDB; null when empty/unavailable so callers fall back. */
export async function getEditableContent(): Promise<ContentItem[] | null> {
  try {
    const db = await getDb();
    if (!db) return null;
    const docs = await db
      .collection(CONTENT_COLLECTION)
      .find({})
      .sort({ order: 1 })
      .limit(200)
      .toArray();
    if (!docs.length) return null;
    const items = docs
      .map((doc) => normalizeItem(doc as Record<string, unknown>))
      .filter((item): item is ContentItem => Boolean(item));
    return items.length ? items : null;
  } catch {
    return null;
  }
}

/** Seed the collection from the current static content, only when empty. */
export async function ensureContentSeeded(): Promise<{
  items: ContentItem[];
  seeded: boolean;
  mongoAvailable: boolean;
}> {
  const existing = await getEditableContent();
  if (existing) {
    const merged = mergeCodePortfolioAdditions(existing);
    const missing = merged.filter(
      (item) => !existing.some((known) => known.id === item.id)
    );
    if (missing.length) {
      try {
        const db = await getDb();
        if (db) {
          await db.collection(CONTENT_COLLECTION).insertMany(
            missing.map((item) => ({
              ...item,
              createdAt: new Date(),
              updatedAt: new Date(),
            }))
          );
        }
      } catch {
        // The public merge still shows the piece; insertion retries on the
        // next dashboard load.
      }
    }
    return { items: merged, seeded: false, mongoAvailable: true };
  }
  const seed = staticContentItems();
  try {
    const db = await getDb();
    if (!db) return { items: seed, seeded: false, mongoAvailable: false };
    const count = await db.collection(CONTENT_COLLECTION).countDocuments();
    if (count === 0 && seed.length) {
      await db.collection(CONTENT_COLLECTION).insertMany(
        seed.map((item) => ({
          ...item,
          createdAt: new Date(),
          updatedAt: new Date(),
        }))
      );
      return { items: seed, seeded: true, mongoAvailable: true };
    }
    const again = await getEditableContent();
    return { items: again || seed, seeded: false, mongoAvailable: true };
  } catch {
    return { items: seed, seeded: false, mongoAvailable: false };
  }
}

export interface PublicContent {
  items: IllustrationItem[];
  heroItem: IllustrationItem | null;
  processVisuals: IllustrationItem[];
  usingSamples: boolean;
  editable: boolean;
}

/** What the public page renders: editable content, static fallback otherwise. */
export async function getPublicContent(): Promise<PublicContent> {
  const editable = await getEditableContent();
  const source = mergeCodePortfolioAdditions(editable || staticContentItems());
  const visible = source.filter((item) => item.visible && item.src);
  const portfolio = visible
    .filter((item) => item.section === "portfolio")
    .sort((a, b) => a.order - b.order);
  const heroPool = visible
    .filter((item) => item.heroOrder !== null || item.section === "hero")
    .sort(
      (a, b) =>
        (a.heroOrder ?? a.order) - (b.heroOrder ?? b.order)
    );
  const processPool = visible
    .filter((item) => item.processOrder !== null || item.section === "process")
    .sort(
      (a, b) =>
        (a.processOrder ?? a.order) - (b.processOrder ?? b.order)
    )
    .slice(0, 4);
  const items = portfolio.length ? portfolio : visible;
  return {
    items,
    heroItem: heroPool[0] || items[0] || null,
    processVisuals: processPool,
    usingSamples: items.some((item) => item.isSample),
    editable: Boolean(editable),
  };
}

export function sanitizeContentInput(
  raw: Record<string, unknown>,
  existing?: ContentItem
): ContentItem | null {
  const merged: Record<string, unknown> = { ...(existing || {}), ...raw };
  const item = normalizeItem(merged);
  if (!item) return null;
  // Only accept repo paths, https URLs or a validated data URL fallback.
  const srcOk =
    item.src.startsWith("/illustrations/") ||
    item.src.startsWith("/api/portfolio/") ||
    item.src.startsWith("https://") ||
    /^data:image\/(jpeg|png|webp);base64,/.test(item.src);
  if (!srcOk) return null;
  if (item.src.startsWith("data:") && item.src.length > 1_200_000) return null;
  return item;
}
