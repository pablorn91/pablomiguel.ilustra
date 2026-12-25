"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Globe,
  Instagram,
  Mail,
  Sparkles,
  X,
} from "lucide-react";
import CostCalculatorSection from "@/components/CostCalculatorSection";
import { COPY, Lang } from "@/data/i18n";
import { ArtworkCategory, IllustrationItem } from "@/data/illustrations";
import { Currency } from "@/data/pricing";

interface PortfolioExperienceProps {
  items: IllustrationItem[];
  usingSamples: boolean;
  heroItem?: IllustrationItem | null;
  processVisuals?: IllustrationItem[];
}

const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL || "pablomiguel.ilustra@gmail.com";

export default function PortfolioExperience({
  items,
  usingSamples,
  heroItem: heroProp,
  processVisuals: processProp,
}: PortfolioExperienceProps) {
  const [lang, setLang] = useState<Lang>("en");
  const [currency, setCurrency] = useState<Currency>("USD");
  const [category, setCategory] = useState<"all" | ArtworkCategory>("all");
  const [selectedArtwork, setSelectedArtwork] = useState<IllustrationItem | null>(null);
  const [preselectedNote, setPreselectedNote] = useState<string>("");
  const trackedPageRef = useRef(false);
  const [subscribeEmail, setSubscribeEmail] = useState("");
  const [subscribeState, setSubscribeState] = useState<"idle" | "success" | "error">("idle");

  function utmSource(): string {
    try {
      return new URLSearchParams(window.location.search).get("utm_source") || "";
    } catch {
      return "";
    }
  }

  function track(eventType: string, label?: string) {
    void fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventType,
        path: "/",
        lang,
        label,
        referrer: document.referrer || "",
        utmSource: utmSource(),
      }),
    }).catch(() => {});
  }

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: subscribeEmail, source: "picture-book-availability", lang }),
      });
      if (!res.ok) throw new Error("subscribe failed");
      track("subscribe", "picture-book-availability");
      setSubscribeEmail("");
      setSubscribeState("success");
    } catch {
      setSubscribeState("error");
    }
  }

  const t = COPY[lang];

  useEffect(() => {
    const savedLang = window.localStorage.getItem("pm_lang");
    if (savedLang === "en" || savedLang === "es") setLang(savedLang);
    const savedCurrency = window.localStorage.getItem("pm_currency");
    if (savedCurrency === "EUR" || savedCurrency === "USD") setCurrency(savedCurrency);
  }, []);

  useEffect(() => {
    if (trackedPageRef.current) return;
    trackedPageRef.current = true;
    void fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventType: "page_view",
        path: "/",
        lang,
        referrer: document.referrer || "",
        utmSource:
          new URLSearchParams(window.location.search).get("utm_source") || "",
      }),
    }).catch(() => {});
  }, [lang]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setSelectedArtwork(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function handleLangChange(next: Lang) {
    setLang(next);
    window.localStorage.setItem("pm_lang", next);
  }

  function handleCurrencyChange(next: Currency) {
    setCurrency(next);
    window.localStorage.setItem("pm_currency", next);
  }

  function openArtwork(item: IllustrationItem) {
    setSelectedArtwork(item);
    void fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventType: "artwork_view",
        path: "/",
        lang,
        artworkId: item.id,
      }),
    }).catch(() => {});
  }

  const heroItem = useMemo(
    () =>
      heroProp ||
      items.find(
        (item) => item.category === "picture_book" && item.aspect === "landscape"
      ) ||
      items[0],
    [items, heroProp]
  );

  const processVisuals = useMemo(() => {
    if (processProp && processProp.length) return processProp.slice(0, 4);
    const picks = [
      items.find((item) => item.category === "characters"),
      items.find((item) => item.category === "picture_book"),
      items.find((item) => item.category === "editorial"),
      items.find(
        (item) => item.category === "picture_book" && item.aspect === "landscape"
      ),
    ].filter((item): item is IllustrationItem => Boolean(item));
    return Array.from(new Map(picks.map((item) => [item.id, item])).values()).slice(0, 4);
  }, [items, processProp]);

  const filteredItems = useMemo(() => {
    if (category === "all") return items;
    return items.filter((item) => item.category === category);
  }, [category, items]);

  return (
    <div className="min-h-screen bg-white text-ink">
      {/* Navbar */}
      <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <a href="#" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent-dark">
              <BookOpen className="h-4 w-4" />
            </span>
            <span className="font-display text-sm font-bold tracking-tight text-ink sm:text-base">
              Pablo Miguel <span className="font-normal text-muted">Ilustración</span>
            </span>
          </a>

          <nav className="hidden items-center gap-6 text-sm font-medium text-muted md:flex">
            <a href="#portfolio" onClick={() => track("portfolio_open", "nav")} className="transition hover:text-ink">
              {t.nav.portfolio}
            </a>
            <a href="#process" className="transition hover:text-ink">
              {t.nav.process}
            </a>
            <a href="#calculator" className="transition hover:text-ink">
              {t.nav.calculator}
            </a>
            <a href="#contact" className="transition hover:text-ink">
              {t.nav.contact}
            </a>
          </nav>

          <div className="flex items-center gap-2">
            {/* Language toggle */}
            <div className="inline-flex items-center rounded-full border border-line bg-paper p-0.5 text-xs">
              <Globe className="ml-2 mr-1 h-3.5 w-3.5 text-muted" />
              {(["en", "es"] as Lang[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => handleLangChange(l)}
                  className={`rounded-full px-2.5 py-1 font-semibold uppercase transition ${
                    lang === l ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>

            {/* Currency quick toggle */}
            <div className="hidden items-center rounded-full border border-line bg-paper p-0.5 text-xs sm:inline-flex">
              {(["USD", "EUR"] as Currency[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => handleCurrencyChange(c)}
                  className={`rounded-full px-2.5 py-1 font-semibold transition ${
                    currency === c ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"
                  }`}
                >
                  {c === "USD" ? "$" : "€"}
                </button>
              ))}
            </div>

          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-5 pb-14 pt-10 sm:px-8 sm:pb-20 sm:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-3.5 py-1.5 text-xs font-medium text-muted">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>{t.hero.availability}</span>
          </div>

          <p className="mt-5 text-sm font-semibold uppercase tracking-wider text-accent">
            {t.hero.eyebrow}
          </p>

          <h1 className="mt-3 font-display text-[2.35rem] font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[3.4rem]">
            {t.hero.title}
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            {t.hero.subtitle}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <a
              href="#calculator"
              className="inline-flex items-center gap-2 rounded-xl bg-ink px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-stone-800"
            >
              <Sparkles className="h-4 w-4 text-amber-300" />
              {t.hero.ctaPrimary}
            </a>

            <a
              href="#portfolio"
              onClick={() => track("portfolio_open", "hero")}
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-6 py-3.5 text-sm font-semibold text-ink transition hover:border-stone-300 hover:bg-paper"
            >
              {t.hero.ctaSecondary}
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          </div>

          {heroItem && (
            <figure className="overflow-hidden rounded-[2rem] border border-line bg-paper/60 shadow-sm">
              <img
                src={heroItem.src}
                alt={`${lang === "es" ? heroItem.titleEs : heroItem.titleEn} — ${lang === "es" ? heroItem.techniqueEs : heroItem.techniqueEn}`}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="aspect-[4/3] w-full object-cover"
              />
              <figcaption className="flex items-center justify-between gap-4 px-5 py-4 text-sm">
                <span className="font-display font-semibold text-ink">
                  {lang === "es" ? heroItem.titleEs : heroItem.titleEn}
                </span>
                <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-muted">
                  {t.portfolio.filters[heroItem.category]}
                </span>
              </figcaption>
            </figure>
          )}
        </div>
      </section>

      {/* Client routes */}
      <section className="border-t border-line bg-paper/50 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-accent">{t.routes.eyebrow}</p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{t.routes.title}</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <article className="rounded-[2rem] border border-line bg-white p-7 shadow-sm sm:p-8">
              <h3 className="font-display text-2xl font-semibold text-ink">{t.routes.authors.title}</h3>
              <p className="mt-3 leading-relaxed text-muted">{t.routes.authors.desc}</p>
              <ul className="mt-6 space-y-3 text-sm text-ink">
                {t.routes.authors.points.map((point) => (
                  <li key={point} className="flex gap-3"><span aria-hidden="true" className="text-accent">✓</span><span>{point}</span></li>
                ))}
              </ul>
              <a href="#calculator" onClick={() => track("route_click", "authors")} className="mt-8 inline-flex items-center gap-2 rounded-xl bg-ink px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-stone-800">
                {t.routes.authors.cta}<ArrowRight className="h-4 w-4" />
              </a>
            </article>
            <article className="rounded-[2rem] border border-line bg-white p-7 shadow-sm sm:p-8">
              <h3 className="font-display text-2xl font-semibold text-ink">{t.routes.publishers.title}</h3>
              <p className="mt-3 leading-relaxed text-muted">{t.routes.publishers.desc}</p>
              <ul className="mt-6 space-y-3 text-sm text-ink">
                {t.routes.publishers.points.map((point) => (
                  <li key={point} className="flex gap-3"><span aria-hidden="true" className="text-accent">✓</span><span>{point}</span></li>
                ))}
              </ul>
              <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Picture book illustration inquiry")}`} onClick={() => track("route_click", "publishers")} className="mt-8 inline-flex items-center gap-2 rounded-xl border border-line bg-white px-6 py-3.5 text-sm font-semibold text-ink transition hover:border-stone-300 hover:bg-paper">
                <Mail className="h-4 w-4 text-accent" />{t.routes.publishers.cta}
              </a>
            </article>
          </div>
        </div>
      </section>

      {/* Portfolio Grid */}
      <section id="portfolio" className="border-t border-line py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                {t.portfolio.title}
              </h2>
              <p className="mt-3 text-base text-muted">{t.portfolio.subtitle}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {(["all", "picture_book", "characters", "editorial"] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    category === cat
                      ? "bg-ink text-white"
                      : "border border-line bg-white text-muted hover:border-stone-300 hover:text-ink"
                  }`}
                >
                  {t.portfolio.filters[cat]}
                </button>
              ))}
            </div>
          </div>

          {usingSamples && (
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900">
              {t.portfolio.sampleNotice}
            </div>
          )}

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => {
              const title = lang === "es" ? item.titleEs : item.titleEn;
              const technique = lang === "es" ? item.techniqueEs : item.techniqueEn;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openArtwork(item)}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white text-left transition hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-md"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-paper/70">
                    <img
                      src={item.src}
                      alt={`${title} — ${technique}`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-base font-semibold text-ink">
                        {title}
                      </h3>
                      <span className="rounded-full bg-paper px-2.5 py-0.5 text-[11px] font-medium text-muted">
                        {t.portfolio.filters[item.category]}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted">{technique}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Process */}
      <section id="process" className="border-t border-line bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              {t.process.title}
            </h2>
            <p className="mt-3 text-base text-muted">{t.process.subtitle}</p>
          </div>

          {processVisuals.length > 0 && (
            <div className="mt-10">
              <h3 className="font-display text-xl font-semibold tracking-tight text-ink">
                {t.process.visualTitle}
              </h3>
              <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
                {processVisuals.map((item, index) => (
                  <figure key={item.id} className="overflow-hidden rounded-2xl border border-line bg-paper/50">
                    <img
                      src={item.src}
                      alt={`${lang === "es" ? item.titleEs : item.titleEn} — ${lang === "es" ? item.techniqueEs : item.techniqueEn}`}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[4/3] w-full object-cover"
                    />
                    <figcaption className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted">
                      {t.process.visualLabels[index] ?? (lang === "es" ? item.titleEs : item.titleEn)}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {t.process.steps.map((step) => (
              <div
                key={step.num}
                className="rounded-2xl border border-line bg-paper/50 p-5"
              >
                <span className="font-display text-sm font-bold text-accent">
                  {step.num}
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-line bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            {t.faq.title}
          </h2>
          <div className="mt-10 divide-y divide-line border-y border-line">
            {t.faq.items.map((item) => (
              <details key={item.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-semibold text-ink marker:hidden [&::-webkit-details-marker]:hidden">
                  <span>{item.q}</span>
                  <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line text-lg leading-none text-muted transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Calculator & Quote Form */}
      <CostCalculatorSection
        lang={lang}
        currency={currency}
        onCurrencyChange={handleCurrencyChange}
        preselectedNote={preselectedNote}
      />

      {/* Closing CTA */}
      <section className="border-t border-line bg-paper/60 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            {t.closing.title}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted">
            {t.closing.subtitle}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-xl bg-ink px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-stone-800"
            >
              <Sparkles className="h-4 w-4 text-amber-300" />
              {t.closing.cta}
            </a>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-6 py-3.5 text-sm font-semibold text-ink transition hover:border-stone-300 hover:bg-paper"
            >
              <Mail className="h-4 w-4 text-accent" />
              {CONTACT_EMAIL}
            </a>
          </div>
        </div>
      </section>

      {/* Availability list */}
      <section className="border-t border-line bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-ink">{t.subscribe.title}</h2>
          <p className="mx-auto mt-3 max-w-2xl leading-relaxed text-muted">{t.subscribe.desc}</p>
          <form onSubmit={handleSubscribe} className="mx-auto mt-8 flex max-w-xl flex-col gap-3 sm:flex-row">
            <label className="sr-only" htmlFor="availability-email">{t.subscribe.placeholder}</label>
            <input id="availability-email" type="email" required value={subscribeEmail} onChange={(e) => setSubscribeEmail(e.target.value)} placeholder={t.subscribe.placeholder} className="min-h-12 flex-1 rounded-xl border border-line px-4 text-ink outline-none focus:border-accent" />
            <button type="submit" className="min-h-12 rounded-xl bg-ink px-6 text-sm font-semibold text-white transition hover:bg-stone-800">{t.subscribe.cta}</button>
          </form>
          {subscribeState !== "idle" && <p role="status" className="mt-4 text-sm text-muted">{subscribeState === "success" ? t.subscribe.success : t.subscribe.error}</p>}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-line bg-white py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-5 text-sm text-muted sm:flex-row sm:items-center sm:px-8">
          <p>© {new Date().getFullYear()} {t.footer.rights}</p>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="transition hover:text-ink"
            >
              {CONTACT_EMAIL}
            </a>
            <a
              href="https://www.instagram.com/pablomiguel.ilustra/"
              target="_blank"
              rel="noreferrer"
              className="transition hover:text-ink"
            >
              {t.footer.instagram}
            </a>
            <a
              href="https://www.tiktok.com/@pablomiguel.ilustra"
              target="_blank"
              rel="noreferrer"
              className="transition hover:text-ink"
            >
              {t.footer.tiktok}
            </a>
          </div>
        </div>
      </footer>

      {/* Lightbox Modal */}
      {selectedArtwork && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          onClick={() => setSelectedArtwork(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedArtwork(null)}
              aria-label={t.portfolio.closeModal}
              className="absolute right-4 top-4 rounded-full border border-line bg-white p-2 text-muted transition hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="overflow-hidden rounded-xl bg-paper">
              <img
                src={selectedArtwork.src}
                alt={lang === "es" ? selectedArtwork.titleEs : selectedArtwork.titleEn}
                className="max-h-[60vh] w-full object-contain"
              />
            </div>

            <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h3 className="font-display text-xl font-semibold text-ink">
                  {lang === "es" ? selectedArtwork.titleEs : selectedArtwork.titleEn}
                </h3>
                <p className="mt-1 text-sm text-muted">
                  {lang === "es"
                    ? selectedArtwork.descriptionEs
                    : selectedArtwork.descriptionEn}
                </p>
                <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted">
                  <span>
                    <strong className="text-ink">{t.portfolio.technique}:</strong>{" "}
                    {lang === "es"
                      ? selectedArtwork.techniqueEs
                      : selectedArtwork.techniqueEn}
                  </span>
                  <span>
                    <strong className="text-ink">{t.portfolio.category}:</strong>{" "}
                    {t.portfolio.filters[selectedArtwork.category]}
                  </span>
                </div>
              </div>

              <a
                href="#calculator"
                onClick={() => {
                  const title =
                    lang === "es" ? selectedArtwork.titleEs : selectedArtwork.titleEn;
                  setPreselectedNote(
                    lang === "es"
                      ? `Me interesa un estilo similar a "${title}".`
                      : `I'm interested in a style similar to "${title}".`
                  );
                  setSelectedArtwork(null);
                }}
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-stone-800"
              >
                {t.portfolio.inquireArtwork}
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
