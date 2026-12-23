"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  ImagePlus,
  Pencil,
  Plus,
  X,
} from "lucide-react";

type Section = "hero" | "portfolio" | "process";
type Category = "picture_book" | "characters" | "editorial";

interface ContentItem {
  id: string;
  src: string;
  titleEs: string;
  titleEn: string;
  category: Category;
  techniqueEs: string;
  techniqueEn: string;
  descriptionEs: string;
  descriptionEn: string;
  aspect?: "landscape" | "portrait" | "square";
  section: Section;
  order: number;
  visible: boolean;
  heroOrder: number | null;
  processOrder: number | null;
}

const SECTION_LABELS: Record<Section, string> = {
  hero: "Hero",
  portfolio: "Portafolio",
  process: "Proceso",
};

const CATEGORY_LABELS: Record<Category, string> = {
  picture_book: "Álbum ilustrado",
  characters: "Personajes",
  editorial: "Editorial",
};

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const maxSide = 1600;
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("canvas"));
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      let quality = 0.84;
      let dataUrl = canvas.toDataURL("image/jpeg", quality);
      while (dataUrl.length > 950_000 && quality > 0.45) {
        quality -= 0.08;
        dataUrl = canvas.toDataURL("image/jpeg", quality);
      }
      resolve(dataUrl);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image"));
    };
    img.src = url;
  });
}

const emptyDraft = (): ContentItem => ({
  id: "",
  src: "",
  titleEs: "",
  titleEn: "",
  category: "picture_book",
  techniqueEs: "Acuarela digital",
  techniqueEn: "Digital watercolor",
  descriptionEs: "",
  descriptionEn: "",
  aspect: "square",
  section: "portfolio",
  order: 0,
  visible: true,
  heroOrder: null,
  processOrder: null,
});

export default function ContentEditor() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [section, setSection] = useState<Section>("portfolio");
  const [blobConfigured, setBlobConfigured] = useState<boolean | null>(null);
  const [mongoAvailable, setMongoAvailable] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState<ContentItem | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/content", { cache: "no-store" });
      if (!res.ok) throw new Error("load");
      const data = await res.json();
      setItems(data.items || []);
      setBlobConfigured(Boolean(data.blobConfigured));
      setMongoAvailable(Boolean(data.mongoAvailable));
      setError("");
    } catch {
      setError("No se pudo cargar el contenido editable.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const sectionItems = useMemo(() => {
    const inSection = items.filter((item) =>
      section === "hero"
        ? item.heroOrder !== null || item.section === "hero"
        : section === "process"
          ? item.processOrder !== null || item.section === "process"
          : item.section === "portfolio"
    );
    const key = (item: ContentItem) =>
      section === "hero"
        ? item.heroOrder ?? item.order
        : section === "process"
          ? item.processOrder ?? item.order
          : item.order;
    return [...inSection].sort((a, b) => key(a) - key(b));
  }, [items, section]);

  async function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= sectionItems.length) return;
    const reordered = [...sectionItems];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);
    const field =
      section === "hero" ? "heroOrder" : section === "process" ? "processOrder" : "order";
    setItems((prev) =>
      prev.map((item) => {
        const pos = reordered.findIndex((entry) => entry.id === item.id);
        return pos === -1 ? item : { ...item, [field]: pos };
      })
    );
    await fetch("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        reorder: reordered.map((item, pos) => ({ id: item.id, field, value: pos })),
      }),
    }).catch(() => {});
  }

  async function toggleVisible(item: ContentItem) {
    const next = { ...item, visible: !item.visible };
    setItems((prev) => prev.map((entry) => (entry.id === item.id ? next : entry)));
    await fetch("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ item: next }),
    }).catch(() => {});
  }

  async function handleFile(file: File | undefined) {
    if (!file || !draft) return;
    setSaving(true);
    setError("");
    try {
      const dataUrl = await compressImage(file);
      const res = await fetch("/api/admin/content/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dataUrl, name: file.name }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) throw new Error("upload");
      setDraft({ ...draft, src: data.url });
      if (!data.storedExternally) {
        setError(
          "Imagen guardada comprimida con la pieza: aún falta conectar Blob en ilustra para guardarla fuera de la base de datos."
        );
      }
    } catch {
      setError("No se pudo subir esa imagen. Prueba con JPG, PNG o WebP.");
    } finally {
      setSaving(false);
    }
  }

  async function saveDraft() {
    if (!draft) return;
    if (!draft.titleEn.trim() && !draft.titleEs.trim()) {
      setError("Pon un título en inglés o español.");
      return;
    }
    if (!draft.src) {
      setError("Sube una imagen para la pieza.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const isNew = !draft.id;
      const res = await fetch("/api/admin/content", {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isNew ? draft : { item: draft }),
      });
      if (!res.ok) throw new Error("save");
      setDraft(null);
      await load();
    } catch {
      setError("No se pudo guardar. Revisa la conexión e inténtalo otra vez.");
    } finally {
      setSaving(false);
    }
  }

  const inputCls =
    "w-full rounded-xl border border-line bg-white px-3 py-2 text-sm outline-none focus:border-accent";
  const labelCls = "block text-xs font-medium text-ink";

  return (
    <section className="rounded-2xl border border-line bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-semibold text-ink">
            Contenido · portafolio e imágenes
          </h2>
          <p className="mt-0.5 text-xs text-muted">
            Edita títulos EN/ES, sección, orden y visibilidad sin tocar código.
            Ocultar una pieza no la borra.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDraft(emptyDraft())}
          className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-stone-800"
        >
          <Plus className="h-3.5 w-3.5" /> Añadir pieza
        </button>
      </div>

      {blobConfigured === false && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900">
          <strong>Almacenamiento externo aún no conectado en ilustra.</strong> En
          Vercel, proyecto de ilustra → Storage → Create Database → Blob, marca{" "}
          <strong>Public</strong> y <strong>Add a read-write token env var</strong>,
          crea el store y redespliega. Hasta entonces, las imágenes nuevas quedan
          comprimidas con la pieza en la base de datos.
        </div>
      )}
      {!mongoAvailable && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          MongoDB no responde ahora; la web pública sigue mostrando el contenido
          actual como respaldo.
        </div>
      )}
      {error && <p className="mt-3 text-xs font-medium text-red-600">{error}</p>}

      <div className="mt-4 flex gap-2">
        {(Object.keys(SECTION_LABELS) as Section[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setSection(key)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              section === key
                ? "bg-ink text-white"
                : "border border-line bg-white text-muted hover:text-ink"
            }`}
          >
            {SECTION_LABELS[key]}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="mt-5 text-sm text-muted">Cargando contenido…</p>
      ) : sectionItems.length === 0 ? (
        <p className="mt-5 text-sm text-muted">
          Sin piezas en {SECTION_LABELS[section]}. Edita una pieza y marca esta
          sección, o añade una nueva.
        </p>
      ) : (
        <ul className="mt-5 divide-y divide-line">
          {sectionItems.map((item, index) => (
            <li key={item.id} className="flex items-center gap-3 py-3">
              {item.src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.src}
                  alt=""
                  className="h-14 w-14 shrink-0 rounded-xl object-cover"
                />
              ) : (
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-paper text-muted">
                  <ImagePlus className="h-5 w-5" />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">
                  {item.titleEn}
                </p>
                <p className="truncate text-xs text-muted">
                  {item.titleEs} · {CATEGORY_LABELS[item.category]}
                  {item.heroOrder !== null ? " · Hero" : ""}
                  {item.processOrder !== null ? " · Proceso" : ""}
                  {!item.visible ? " · Oculta" : ""}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  aria-label="Subir"
                  onClick={() => void move(index, -1)}
                  className="rounded-lg border border-line p-1.5 text-muted hover:text-ink disabled:opacity-40"
                  disabled={index === 0}
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Bajar"
                  onClick={() => void move(index, 1)}
                  className="rounded-lg border border-line p-1.5 text-muted hover:text-ink disabled:opacity-40"
                  disabled={index === sectionItems.length - 1}
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label={item.visible ? "Ocultar" : "Mostrar"}
                  onClick={() => void toggleVisible(item)}
                  className="rounded-lg border border-line p-1.5 text-muted hover:text-ink"
                >
                  {item.visible ? (
                    <Eye className="h-3.5 w-3.5" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setDraft({ ...item })}
                  className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-paper"
                >
                  <Pencil className="h-3.5 w-3.5" /> Editar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {draft && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-6">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-white p-6 sm:rounded-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-ink">
                {draft.id ? "Editar pieza" : "Añadir pieza"}
              </h3>
              <button
                type="button"
                aria-label="Cerrar"
                onClick={() => setDraft(null)}
                className="rounded-lg border border-line p-1.5 text-muted hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                {draft.src ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={draft.src}
                    alt=""
                    className="max-h-56 w-full rounded-xl object-cover"
                  />
                ) : (
                  <div className="flex h-32 items-center justify-center rounded-xl bg-paper text-sm text-muted">
                    Sin imagen todavía
                  </div>
                )}
                <div className="mt-2 flex flex-wrap gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-xs font-semibold text-ink hover:bg-paper">
                    <ImagePlus className="h-3.5 w-3.5" />
                    {draft.src ? "Reemplazar imagen" : "Subir imagen"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => void handleFile(e.target.files?.[0])}
                    />
                  </label>
                  {draft.src && (
                    <button
                      type="button"
                      onClick={() => setDraft({ ...draft, src: "" })}
                      className="rounded-xl border border-line px-3 py-2 text-xs font-medium text-muted hover:text-ink"
                    >
                      Quitar imagen
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className={labelCls}>Título EN</label>
                <input
                  className={inputCls}
                  value={draft.titleEn}
                  onChange={(e) => setDraft({ ...draft, titleEn: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>Título ES</label>
                <input
                  className={inputCls}
                  value={draft.titleEs}
                  onChange={(e) => setDraft({ ...draft, titleEs: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>Categoría</label>
                <select
                  className={inputCls}
                  value={draft.category}
                  onChange={(e) =>
                    setDraft({ ...draft, category: e.target.value as Category })
                  }
                >
                  {(Object.keys(CATEGORY_LABELS) as Category[]).map((key) => (
                    <option key={key} value={key}>
                      {CATEGORY_LABELS[key]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>Sección principal</label>
                <select
                  className={inputCls}
                  value={draft.section}
                  onChange={(e) =>
                    setDraft({ ...draft, section: e.target.value as Section })
                  }
                >
                  {(Object.keys(SECTION_LABELS) as Section[]).map((key) => (
                    <option key={key} value={key}>
                      {SECTION_LABELS[key]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>Formato</label>
                <select
                  className={inputCls}
                  value={draft.aspect || "square"}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      aspect: e.target.value as ContentItem["aspect"],
                    })
                  }
                >
                  <option value="landscape">Horizontal</option>
                  <option value="square">Cuadrado</option>
                  <option value="portrait">Vertical</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Orden en portafolio</label>
                <input
                  type="number"
                  className={inputCls}
                  value={draft.order}
                  onChange={(e) =>
                    setDraft({ ...draft, order: Number(e.target.value) || 0 })
                  }
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={draft.heroOrder !== null}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      heroOrder: e.target.checked ? (draft.heroOrder ?? 0) : null,
                    })
                  }
                />
                Mostrar en hero
              </label>
              <label className="flex items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={draft.processOrder !== null}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      processOrder: e.target.checked
                        ? (draft.processOrder ?? 99)
                        : null,
                    })
                  }
                />
                Mostrar en proceso
              </label>
              <label className="flex items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={draft.visible}
                  onChange={(e) =>
                    setDraft({ ...draft, visible: e.target.checked })
                  }
                />
                Visible en la web
              </label>
              <div>
                <label className={labelCls}>Técnica EN</label>
                <input
                  className={inputCls}
                  value={draft.techniqueEn}
                  onChange={(e) =>
                    setDraft({ ...draft, techniqueEn: e.target.value })
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Técnica ES</label>
                <input
                  className={inputCls}
                  value={draft.techniqueEs}
                  onChange={(e) =>
                    setDraft({ ...draft, techniqueEs: e.target.value })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Descripción EN</label>
                <textarea
                  className={inputCls}
                  rows={2}
                  value={draft.descriptionEn}
                  onChange={(e) =>
                    setDraft({ ...draft, descriptionEn: e.target.value })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Descripción ES</label>
                <textarea
                  className={inputCls}
                  rows={2}
                  value={draft.descriptionEs}
                  onChange={(e) =>
                    setDraft({ ...draft, descriptionEs: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDraft(null)}
                className="rounded-xl border border-line px-4 py-2 text-sm font-medium text-muted hover:text-ink"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void saveDraft()}
                className="rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:opacity-60"
              >
                {saving ? "Guardando…" : "Guardar pieza"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
