"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Clock, Mail, Send, Sparkles } from "lucide-react";
import { COPY, Lang } from "@/data/i18n";
import {
  calculateBookEstimate,
  ComplexityType,
  Currency,
  ExtraKey,
  formatMoney,
  ProjectType,
  QuoteCalculatorConfig,
  TimelineType,
} from "@/data/pricing";

interface CostCalculatorSectionProps {
  lang: Lang;
  currency: Currency;
  onCurrencyChange: (c: Currency) => void;
  preselectedNote?: string;
}

const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL || "pablomiguel.ilustra@gmail.com";

export default function CostCalculatorSection({
  lang,
  currency,
  onCurrencyChange,
  preselectedNote,
}: CostCalculatorSectionProps) {
  const t = COPY[lang];

  const [config, setConfig] = useState<QuoteCalculatorConfig>({
    projectType: "picture_book",
    illustrationsCount: 14,
    complexity: "spread",
    extras: ["character_design", "wrap_cover"],
    timeline: "standard",
  });

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [clientType, setClientType] = useState<"author" | "publisher" | "personal">("author");
  const [ageGroup, setAgeGroup] = useState("3-6");
  const [bookTitle, setBookTitle] = useState("");
  const [message, setMessage] = useState(preselectedNote || "");

  useEffect(() => {
    if (preselectedNote) {
      setMessage((prev) => (prev ? prev : preselectedNote));
    }
  }, [preselectedNote]);

  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<"idle" | "success" | "fallback">("idle");
  const [validationError, setValidationError] = useState("");

  const calculatorChangesRef = useRef(0);
  useEffect(() => {
    calculatorChangesRef.current += 1;
    if (calculatorChangesRef.current !== 2) return;
    void fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventType: "calculator_start", path: "/", lang, label: config.projectType }),
    }).catch(() => {});
  }, [config, lang]);

  const estimate = useMemo(
    () => calculateBookEstimate(config, currency),
    [config, currency]
  );

  const showInteriorControls =
    config.projectType === "picture_book" || config.projectType === "short_story";

  function toggleExtra(key: ExtraKey) {
    setConfig((prev) => {
      const exists = prev.extras.includes(key);
      return {
        ...prev,
        extras: exists ? prev.extras.filter((k) => k !== key) : [...prev.extras, key],
      };
    });
  }

  function buildMailtoUrl(): string {
    const subject = encodeURIComponent(
      `[Cotización Libro Infantil] ${bookTitle || name || "Nuevo proyecto"} (${formatMoney(estimate.min, currency)}–${formatMoney(estimate.max, currency)})`
    );
    const body = encodeURIComponent(
      `Nombre: ${name}\nCorreo: ${email}\nTipo de cliente: ${clientType}\nEdad lectora: ${ageGroup}\nProyecto: ${config.projectType}\nIlustraciones: ${showInteriorControls ? config.illustrationsCount : "N/A"} (${config.complexity})\nExtras: ${config.extras.join(", ") || "Ninguno"}\nPlazo: ${config.timeline}\nEstimación vista: ${formatMoney(estimate.min, currency)} - ${formatMoney(estimate.max, currency)} ${currency}\n\nMensaje:\n${message}`
    );
    return `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setValidationError("");

    if (!name.trim() || !email.includes("@") || !message.trim()) {
      setValidationError(
        lang === "es"
          ? "Por favor completa tu nombre, un correo válido y una breve descripción de tu libro."
          : "Please fill in your name, a valid email address, and a short description of your book."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          clientType,
          ageGroup,
          bookTitle,
          message,
          lang,
          currency,
          config,
        }),
      });

      if (res.ok) {
        void fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ eventType: "quote_submit", path: "/", lang, label: clientType }) }).catch(() => {});
        setSubmitState("success");
      } else {
        setSubmitState("fallback");
      }
    } catch {
      setSubmitState("fallback");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="calculator" className="border-t border-line bg-paper/60 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              {t.calculator.title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted">
              {t.calculator.subtitle}
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 self-start rounded-full border border-line bg-white p-1 shadow-sm">
            <span className="pl-3 pr-1 text-xs font-medium text-muted">
              {t.calculator.currencyLabel}:
            </span>
            {(["USD", "EUR"] as Currency[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => onCurrencyChange(c)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  currency === c
                    ? "bg-ink text-white"
                    : "text-muted hover:text-ink"
                }`}
              >
                {c === "USD" ? "USD $" : "EUR €"}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Left column: interactive options */}
          <div className="space-y-8 rounded-2xl border border-line bg-white p-6 sm:p-8 lg:col-span-7">
            {/* 1. Project Type */}
            <div>
              <h3 className="text-sm font-semibold text-ink">
                {t.calculator.projectTypeLabel}
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {(
                  [
                    "picture_book",
                    "short_story",
                    "cover_only",
                    "character_sheet",
                  ] as ProjectType[]
                ).map((type) => {
                  const active = config.projectType === type;
                  const info = t.calculator.projectTypes[type];
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({
                          ...prev,
                          projectType: type,
                          illustrationsCount:
                            type === "short_story" && prev.illustrationsCount > 12
                              ? 8
                              : type === "picture_book" && prev.illustrationsCount < 8
                              ? 14
                              : prev.illustrationsCount,
                        }))
                      }
                      className={`rounded-xl border p-4 text-left transition ${
                        active
                          ? "border-accent bg-accent-soft/60 ring-1 ring-accent/30"
                          : "border-line bg-white hover:border-stone-300"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-ink">{info.title}</span>
                        {active && <Check className="h-4 w-4 shrink-0 text-accent" />}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-muted">{info.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2 & 3. Interior count + Complexity */}
            {showInteriorControls && (
              <>
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-ink">
                      {t.calculator.countLabel}
                    </h3>
                    <span className="rounded-full bg-accent-soft px-3 py-0.5 text-sm font-semibold text-accent-dark">
                      {config.illustrationsCount}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={32}
                    value={config.illustrationsCount}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        illustrationsCount: Number(e.target.value),
                      }))
                    }
                    className="mt-3 w-full cursor-pointer"
                  />
                  <div className="mt-1 flex justify-between text-xs text-muted">
                    <span>1</span>
                    <span>12</span>
                    <span>24</span>
                    <span>32</span>
                  </div>
                  <p className="mt-1.5 text-xs text-muted">{t.calculator.countHint}</p>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-ink">
                    {t.calculator.complexityLabel}
                  </h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    {(["spot", "full_page", "spread"] as ComplexityType[]).map((c) => {
                      const active = config.complexity === c;
                      const info = t.calculator.complexities[c];
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setConfig((prev) => ({ ...prev, complexity: c }))}
                          className={`rounded-xl border p-3.5 text-left transition ${
                            active
                              ? "border-accent bg-accent-soft/60 ring-1 ring-accent/30"
                              : "border-line bg-white hover:border-stone-300"
                          }`}
                        >
                          <div className="text-sm font-semibold text-ink">{info.title}</div>
                          <p className="mt-1 text-xs text-muted">{info.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {/* 4. Extras */}
            <div>
              <h3 className="text-sm font-semibold text-ink">{t.calculator.extrasLabel}</h3>
              <div className="mt-3 grid gap-2.5">
                {(
                  [
                    "character_design",
                    "wrap_cover",
                    "book_layout",
                    "commercial_rights",
                  ] as ExtraKey[]
                ).map((key) => {
                  const checked = config.extras.includes(key);
                  return (
                    <label
                      key={key}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition ${
                        checked
                          ? "border-accent/60 bg-accent-soft/40 text-ink"
                          : "border-line bg-white text-muted hover:border-stone-300"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleExtra(key)}
                        className="h-4 w-4 rounded border-stone-300 text-accent focus:ring-accent"
                      />
                      <span>{t.calculator.extras[key]}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* 5. Timeline */}
            <div>
              <h3 className="text-sm font-semibold text-ink">{t.calculator.timelineLabel}</h3>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {(["standard", "rush"] as TimelineType[]).map((tl) => {
                  const active = config.timeline === tl;
                  return (
                    <button
                      key={tl}
                      type="button"
                      onClick={() => setConfig((prev) => ({ ...prev, timeline: tl }))}
                      className={`rounded-xl border px-4 py-3 text-sm font-medium transition ${
                        active
                          ? "border-accent bg-accent-soft/60 text-ink ring-1 ring-accent/30"
                          : "border-line bg-white text-muted hover:border-stone-300"
                      }`}
                    >
                      {t.calculator.timelines[tl]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right column: live estimate + quote request form */}
          <div className="space-y-6 lg:col-span-5">
            {/* Estimate summary card */}
            <div className="rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-7">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-dark">
                <Sparkles className="h-3.5 w-3.5" />
                {t.calculator.summary.badge}
              </div>

              <div className="mt-4 flex items-baseline gap-2">
                <span className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                  {formatMoney(estimate.min, currency)} – {formatMoney(estimate.max, currency)}
                </span>
                <span className="text-xs font-semibold uppercase text-muted">
                  {currency}
                </span>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-muted">
                {t.calculator.summary.rangeNote}
              </p>

              <div className="mt-5 space-y-2.5 border-t border-line pt-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted">{t.calculator.summary.baseLabel}</span>
                  <span className="font-medium text-ink">
                    {formatMoney(estimate.base.min, currency)} –{" "}
                    {formatMoney(estimate.base.max, currency)}
                  </span>
                </div>

                {showInteriorControls && (
                  <div className="flex justify-between">
                    <span className="text-muted">
                      {t.calculator.summary.illustrationsLabel} ({config.illustrationsCount})
                    </span>
                    <span className="font-medium text-ink">
                      {formatMoney(estimate.illustrations.min, currency)} –{" "}
                      {formatMoney(estimate.illustrations.max, currency)}
                    </span>
                  </div>
                )}

                {estimate.extras.max > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted">{t.calculator.summary.extrasLabel}</span>
                    <span className="font-medium text-ink">
                      {formatMoney(estimate.extras.min, currency)} –{" "}
                      {formatMoney(estimate.extras.max, currency)}
                    </span>
                  </div>
                )}

                {estimate.rushMultiplier > 1 && (
                  <div className="flex justify-between text-accent-dark">
                    <span>{t.calculator.summary.rushLabel}</span>
                    <span className="font-semibold">×1.25</span>
                  </div>
                )}

                <div className="flex items-center justify-between border-t border-line pt-3">
                  <span className="inline-flex items-center gap-1.5 text-muted">
                    <Clock className="h-4 w-4 text-accent" />
                    {t.calculator.summary.timelineLabel}
                  </span>
                  <span className="font-semibold text-ink">
                    {estimate.estimatedWeeks} {t.calculator.summary.weeksUnit}
                  </span>
                </div>
              </div>
            </div>

            {/* Quote Request Form */}
            <div id="contact" className="rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-7">
              <h3 className="font-display text-lg font-semibold text-ink">
                {t.form.title}
              </h3>
              <p className="mt-1 text-xs text-muted">{t.form.subtitle}</p>

              {submitState === "success" ? (
                <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-950">
                  <p className="font-semibold">{t.form.successTitle}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-emerald-800">
                    {t.form.successDesc}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitState("idle");
                      setMessage("");
                    }}
                    className="mt-4 text-xs font-semibold text-emerald-900 underline"
                  >
                    {t.form.sendAnother}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-ink">
                        {t.form.name} *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={t.form.namePlaceholder}
                        className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-ink">
                        {t.form.email} *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t.form.emailPlaceholder}
                        className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-accent"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-ink">
                        {t.form.clientType}
                      </label>
                      <select
                        value={clientType}
                        onChange={(e) =>
                          setClientType(e.target.value as "author" | "publisher" | "personal")
                        }
                        className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-accent"
                      >
                        <option value="author">{t.form.clientTypes.author}</option>
                        <option value="publisher">{t.form.clientTypes.publisher}</option>
                        <option value="personal">{t.form.clientTypes.personal}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-ink">
                        {t.form.ageGroup}
                      </label>
                      <select
                        value={ageGroup}
                        onChange={(e) => setAgeGroup(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-accent"
                      >
                        <option value="0-3">0–3</option>
                        <option value="3-6">3–6</option>
                        <option value="6-9">6–9</option>
                        <option value="9+">9+</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-ink">
                      {t.form.bookTitle}
                    </label>
                    <input
                      type="text"
                      value={bookTitle}
                      onChange={(e) => setBookTitle(e.target.value)}
                      placeholder={t.form.bookTitlePlaceholder}
                      className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-accent"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-ink">
                      {t.form.message} *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={t.form.messagePlaceholder}
                      className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-accent"
                    />
                  </div>

                  {validationError && (
                    <p className="text-xs font-medium text-red-600">{validationError}</p>
                  )}

                  {submitState === "fallback" && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                      <p>{t.form.errorMsg}</p>
                      <a
                        href={buildMailtoUrl()}
                        className="mt-2 inline-flex items-center gap-1.5 font-semibold underline"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        {t.form.mailtoFallback}
                      </a>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />
                    {submitting ? t.form.submitting : t.form.submit}
                  </button>

                  <p className="text-center text-xs text-muted">
                    {t.form.directMailNote}{" "}
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="font-medium text-ink underline hover:text-accent"
                    >
                      {CONTACT_EMAIL}
                    </a>
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
