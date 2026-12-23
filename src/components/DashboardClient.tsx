"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BellRing,
  BookOpen,
  Calculator,
  CheckCircle2,
  Database,
  Eye,
  Globe,
  Lock,
  LogOut,
  Mail,
  MailPlus,
  MessageSquare,
  MousePointerClick,
  RefreshCw,
  Send,
  Trash2,
  TrendingUp,
  Users,
} from "lucide-react";
import { Currency, formatMoney } from "@/data/pricing";
import ContentEditor from "@/components/ContentEditor";

interface QuoteRecord {
  _id: string;
  name: string;
  email: string;
  clientType: string;
  ageGroup: string;
  bookTitle: string;
  message: string;
  lang: "es" | "en";
  currency: Currency;
  config: {
    projectType: string;
    illustrationsCount: number;
    complexity: string;
    extras: string[];
    timeline: string;
  };
  estimateMin: number;
  estimateMax: number;
  estimatedWeeks: string;
  status: "new" | "contacted" | "quoted" | "archived";
  createdAt: string;
}

interface SubscriberRecord {
  _id: string;
  email: string;
  lang: "es" | "en";
  source: string;
  createdAt: string;
}

interface StatsResponse {
  ok: boolean;
  mongoConfigured: boolean;
  overview: {
    totalViews: number;
    views7d: number;
    views30d: number;
    uniqueVisitors30d: number;
    quotesTotal: number;
    newQuotesCount: number;
    conversionRate: number;
    subscribersTotal: number;
  };
  funnel: {
    visits30d: number;
    uniqueVisitors30d: number;
    authorsClicks30d: number;
    publishersClicks30d: number;
    portfolioOpens30d: number;
    calculatorStarts30d: number;
    quoteSubmits30d: number;
    subscribers30d: number;
  };
  dailyViews: { date: string; views: number; visitors: number }[];
  topArtworks: {
    artworkId: string;
    views: number;
    titleEs: string;
    titleEn: string;
    thumbnail: string | null;
  }[];
  referrers: { source: string; count: number }[];
  countries: { country: string; count: number }[];
  devices: { device: string; count: number }[];
  languages: { lang: string; count: number }[];
  quotes: QuoteRecord[];
  subscribers: SubscriberRecord[];
  storage: { usedBytes: number; limitBytes: number };
}

interface DashboardClientProps {
  initialAuthenticated: boolean;
  adminConfigured: boolean;
}

const STATUS_LABELS: Record<QuoteRecord["status"], { label: string; cls: string }> = {
  new: { label: "Nueva", cls: "bg-amber-100 text-amber-900" },
  contacted: { label: "Respondida", cls: "bg-blue-100 text-blue-900" },
  quoted: { label: "Cotizada", cls: "bg-emerald-100 text-emerald-900" },
  archived: { label: "Archivada", cls: "bg-stone-100 text-stone-700" },
};

const REFERRER_LABELS: Record<string, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  tiktok: "TikTok",
  google: "Google",
  search: "Otros buscadores",
  direct: "Directo",
  other: "Otros",
};

function countryName(code: string): string {
  try {
    return (
      new Intl.DisplayNames(["es"], { type: "region" }).of(code.toUpperCase()) ||
      code.toUpperCase()
    );
  } catch {
    return code.toUpperCase();
  }
}

function percentOf(part: number, total: number): string {
  if (!total) return "0%";
  const value = (part / total) * 100;
  return `${value >= 10 || value === 0 ? value.toFixed(0) : value.toFixed(1)}%`;
}

export default function DashboardClient({
  initialAuthenticated,
  adminConfigured,
}: DashboardClientProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"all" | QuoteRecord["status"]>("all");
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/stats", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as StatsResponse;
        setStats(data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated) {
      void fetch("/api/admin/analytics-optout", { method: "POST" }).catch(() => {});
      void fetchStats();
    }
  }, [authenticated, fetchStats]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        setAuthenticated(true);
        setPassword("");
      } else {
        const data = await res.json().catch(() => ({}));
        setLoginError(
          data.error === "admin_not_configured"
            ? "Falta configurar ADMIN_PASSWORD en el archivo .env.local."
            : "Contraseña incorrecta."
        );
      }
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthenticated(false);
    setStats(null);
  }

  async function handleStatusChange(id: string, status: QuoteRecord["status"]) {
    await fetch(`/api/quotes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    void fetchStats();
  }

  async function handleDeleteQuote(id: string) {
    await fetch(`/api/quotes/${id}`, { method: "DELETE" });
    void fetchStats();
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper px-4">
        <div className="w-full max-w-md rounded-2xl border border-line bg-white p-7 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent-dark">
              <Lock className="h-5 w-5" />
            </span>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Volver al portafolio
            </Link>
          </div>

          <h1 className="mt-5 font-display text-2xl font-semibold text-ink">
            Panel de estadísticas y consultas
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Acceso privado para Pablo Miguel Ilustración.
          </p>

          {!adminConfigured && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              Aún no se ha definido <code>ADMIN_PASSWORD</code> en <code>.env.local</code>.
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-ink">Contraseña</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm outline-none focus:border-accent"
              />
            </div>

            {loginError && <p className="text-xs font-medium text-red-600">{loginError}</p>}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:opacity-60"
            >
              {loggingIn ? "Verificando..." : "Entrar al panel"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const maxDailyViews = Math.max(
    1,
    ...(stats?.dailyViews.map((d) => d.views) || [1])
  );
  const peakDay = stats?.dailyViews.reduce(
    (best, day) => (day.views > (best?.views ?? -1) ? day : best),
    stats.dailyViews[0]
  );
  const activeDay =
    stats?.dailyViews.find((d) => d.date === selectedDay) || peakDay;
  const usedMb = ((stats?.storage.usedBytes || 0) / (1024 * 1024)).toFixed(2);
  const filteredQuotes =
    stats?.quotes.filter((q) => statusFilter === "all" || q.status === statusFilter) || [];
  const newQuotesCount = stats?.overview.newQuotesCount ?? 0;
  const funnel = stats?.funnel;
  const visits30d = funnel?.visits30d ?? 0;
  const referrerTotal =
    stats?.referrers.reduce((sum, r) => sum + r.count, 0) || 0;

  const funnelSteps = [
    {
      label: "Visitas",
      value: visits30d,
      icon: Eye,
      sub: `7 días: ${stats?.overview.views7d ?? 0} · total: ${stats?.overview.totalViews ?? 0}`,
      showPercent: false,
    },
    {
      label: "Visitantes únicos",
      value: funnel?.uniqueVisitors30d ?? 0,
      icon: Users,
      sub: "personas distintas (30d)",
      showPercent: false,
    },
    {
      label: "Clics For authors",
      value: funnel?.authorsClicks30d ?? 0,
      icon: MousePointerClick,
      sub: "ruta de autores",
      showPercent: true,
    },
    {
      label: "Clics For publishers",
      value: funnel?.publishersClicks30d ?? 0,
      icon: MousePointerClick,
      sub: "ruta de editoriales",
      showPercent: true,
    },
    {
      label: "Portafolio abierto",
      value: funnel?.portfolioOpens30d ?? 0,
      icon: BookOpen,
      sub: "se registra desde el 23 dic",
      showPercent: true,
    },
    {
      label: "Cotizador iniciado",
      value: funnel?.calculatorStarts30d ?? 0,
      icon: Calculator,
      sub: "empezó a configurar",
      showPercent: true,
    },
    {
      label: "Solicitudes enviadas",
      value: funnel?.quoteSubmits30d ?? 0,
      icon: Send,
      sub: `total: ${stats?.overview.quotesTotal ?? 0} · nuevas: ${newQuotesCount}`,
      showPercent: true,
    },
    {
      label: "Suscriptores disponibilidad",
      value: funnel?.subscribers30d ?? 0,
      icon: MailPlus,
      sub: `total en la lista: ${stats?.overview.subscribersTotal ?? 0}`,
      showPercent: true,
    },
  ];

  return (
    <div className="min-h-screen bg-paper/60 text-ink">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-medium text-muted transition hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Portafolio
            </Link>
            <h1 className="font-display text-lg font-semibold text-ink">
              Dashboard · @pablomiguel.ilustra
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void fetchStats()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-ink transition hover:bg-paper"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Actualizar
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-muted transition hover:text-ink"
            >
              <LogOut className="h-3.5 w-3.5" />
              Salir
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-5 py-8 sm:px-8">
        <ContentEditor />
        {stats && !stats.mongoConfigured && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
            <p className="font-semibold">Conecta tu cluster de MongoDB Atlas (512 MB gratis)</p>
            <p className="mt-1 text-xs leading-relaxed text-amber-900">
              Para empezar a registrar vistas reales, estadísticas diarias y consultas de clientes,
              agrega tu cadena <code>MONGODB_URI</code> en el archivo <code>.env.local</code> y
              reinicia el servidor.
            </p>
          </div>
        )}

        {/* New project inquiries alert */}
        {!stats ? (
          <div className="rounded-2xl border border-line bg-white px-5 py-4 text-sm text-muted">
            Cargando estadísticas…
          </div>
        ) : newQuotesCount > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-200 text-amber-900">
                <BellRing className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-base font-semibold text-amber-950">
                  {newQuotesCount}{" "}
                  {newQuotesCount === 1
                    ? "consulta nueva sin leer"
                    : "consultas nuevas sin leer"}
                </p>
                <p className="text-xs text-amber-900">
                  Revisa las solicitudes de proyecto y responde cuando puedas.
                </p>
              </div>
            </div>
            <a
              href="#consultas"
              className="rounded-xl bg-ink px-4 py-2 text-xs font-semibold text-white transition hover:bg-stone-800"
            >
              Ver consultas
            </a>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-white px-5 py-3.5">
            <p className="inline-flex items-center gap-2 text-sm font-medium text-ink">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Sin consultas nuevas sin leer
            </p>
            <p className="text-xs text-muted">
              Consultas totales: {stats.overview.quotesTotal} · Suscriptores de
              disponibilidad: {stats.overview.subscribersTotal}
            </p>
          </div>
        )}

        {/* Conversion funnel (last 30 days) */}
        <section className="rounded-2xl border border-line bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-ink">
                Embudo de conversión · últimos 30 días
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                De la visita a la solicitud. Los clics de rutas y el cotizador se
                miden desde el 21 dic; portafolio abierto, desde el 23 dic.
              </p>
            </div>
            <span className="rounded-full bg-paper px-3 py-1 text-xs font-medium text-muted">
              Conversión a solicitud:{" "}
              <strong className="text-ink">{stats?.overview.conversionRate ?? 0}%</strong>
            </span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {funnelSteps.map((step) => (
              <div
                key={step.label}
                className="rounded-xl border border-line bg-paper/40 p-4"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-medium uppercase tracking-wide text-muted">
                  <span>{step.label}</span>
                  <step.icon className="h-4 w-4 shrink-0 text-accent" />
                </div>
                <p className="mt-1.5 font-display text-2xl font-bold text-ink">
                  {step.value}
                  {step.showPercent && (
                    <span className="ml-2 align-middle text-xs font-medium text-muted">
                      {percentOf(step.value, visits30d)} de visitas
                    </span>
                  )}
                </p>
                <p className="mt-0.5 text-[11px] text-muted">{step.sub}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Chart + Breakdowns */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-line bg-white p-6 lg:col-span-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-semibold text-ink">
                  Vistas de los últimos 14 días
                </h2>
                <p className="text-xs text-muted">
                  Toca o pasa sobre un día para ver su detalle. El pico va marcado.
                </p>
              </div>
              <TrendingUp className="h-4 w-4 text-accent" />
            </div>

            <div className="mt-6 flex h-48 items-end gap-1 sm:gap-2">
              {(stats?.dailyViews || []).map((day) => {
                const heightPct = Math.max(4, Math.round((day.views / maxDailyViews) * 100));
                const isPeak = peakDay?.date === day.date && day.views > 0;
                const isActive = activeDay?.date === day.date;
                return (
                  <button
                    key={day.date}
                    type="button"
                    onClick={() => setSelectedDay(day.date)}
                    onMouseEnter={() => setSelectedDay(day.date)}
                    className="group flex flex-1 flex-col items-center gap-1.5"
                    title={`${day.date}: ${day.views} vistas (${day.visitors} únicos)`}
                    aria-label={`${day.date}: ${day.views} vistas, ${day.visitors} visitantes únicos`}
                  >
                    <span
                      className={`text-[10px] leading-none ${
                        isPeak
                          ? "font-bold text-accent-dark"
                          : isActive
                            ? "font-semibold text-ink"
                            : "font-medium text-muted"
                      }`}
                    >
                      {day.views}
                    </span>
                    <span
                      className={`flex h-32 w-full items-end rounded-md p-0.5 ${
                        isActive ? "bg-accent-soft" : "bg-paper"
                      }`}
                    >
                      <span
                        className={`w-full rounded transition-all ${
                          isPeak ? "bg-accent-dark" : "bg-accent"
                        } ${isActive ? "" : "opacity-80 group-hover:opacity-100"}`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </span>
                    <span
                      className={`text-[10px] leading-none ${
                        isPeak ? "font-bold text-accent-dark" : "text-muted"
                      }`}
                    >
                      {day.date.slice(8)}/{day.date.slice(5, 7)}
                    </span>
                  </button>
                );
              })}
            </div>

            {activeDay && (
              <p className="mt-4 rounded-xl bg-paper px-4 py-2.5 text-center text-xs text-muted">
                <strong className="text-ink">
                  {new Date(`${activeDay.date}T12:00:00Z`).toLocaleDateString("es-ES", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  })}
                </strong>
                {" · "}
                {activeDay.views} vistas · {activeDay.visitors} visitantes únicos
                {peakDay?.date === activeDay.date && activeDay.views > 0
                  ? " · pico de los 14 días"
                  : ""}
              </p>
            )}
          </div>

          <div className="space-y-4 rounded-2xl border border-line bg-white p-6 lg:col-span-4">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                Obras más vistas
              </h3>
              <ul className="mt-2.5 space-y-2.5 text-sm">
                {stats?.topArtworks.length ? (
                  stats.topArtworks.map((a) => (
                    <li key={a.artworkId} className="flex items-center gap-3">
                      {a.thumbnail ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={a.thumbnail}
                          alt={a.titleEs}
                          className="h-11 w-11 shrink-0 rounded-lg border border-line object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-line bg-paper text-muted">
                          <BookOpen className="h-4 w-4" />
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium text-ink">
                          {a.titleEs}
                        </span>
                        {a.titleEn && a.titleEn !== a.titleEs && (
                          <span className="block truncate text-[11px] text-muted">
                            {a.titleEn}
                          </span>
                        )}
                      </span>
                      <span className="shrink-0 rounded-full bg-paper px-2 py-0.5 text-xs font-semibold text-accent-dark">
                        {a.views}
                      </span>
                    </li>
                  ))
                ) : (
                  <li className="text-xs text-muted">Sin clics registrados aún.</li>
                )}
              </ul>
            </div>

            <div className="border-t border-line pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                Origen del tráfico
              </h3>
              <ul className="mt-2 space-y-1.5 text-sm">
                {stats?.referrers.length ? (
                  stats.referrers.map((r) => (
                    <li key={r.source} className="flex justify-between gap-2">
                      <span className="text-ink">
                        {REFERRER_LABELS[r.source] || r.source}
                      </span>
                      <span className="font-medium text-muted">
                        {r.count}{" "}
                        <span className="text-[11px]">
                          ({percentOf(r.count, referrerTotal)})
                        </span>
                      </span>
                    </li>
                  ))
                ) : (
                  <li className="text-xs text-muted">Sin datos aún.</li>
                )}
              </ul>
              <p className="mt-2 text-[11px] leading-relaxed text-muted">
                Facebook y los enlaces con utm_source se distinguen desde el 23 dic;
                el histórico puede seguir dentro de Directo u Otros.
              </p>
            </div>

            <div className="border-t border-line pt-4">
              <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
                <Globe className="h-3.5 w-3.5" />
                Países
              </h3>
              {stats?.countries.length ? (
                <ul className="mt-2 space-y-1.5 text-sm">
                  {stats.countries.map((c) => (
                    <li key={c.country} className="flex justify-between gap-2">
                      <span className="text-ink">{countryName(c.country)}</span>
                      <span className="font-medium text-muted">{c.count}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[11px] leading-relaxed text-muted">
                  El país se registra desde el 23 dic 2026, sin histórico anterior;
                  aparecerá aquí con las próximas visitas.
                </p>
              )}
            </div>

            <div className="border-t border-line pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                Dispositivos e idioma
              </h3>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                {stats?.devices.map((d) => (
                  <span
                    key={d.device}
                    className="rounded-full bg-paper px-2.5 py-1 text-ink"
                  >
                    {d.device === "mobile"
                      ? "Móvil"
                      : d.device === "desktop"
                        ? "Escritorio"
                        : d.device}
                    : <strong>{d.count}</strong>
                  </span>
                ))}
                {stats?.languages.map((l) => (
                  <span
                    key={l.lang}
                    className="rounded-full bg-paper px-2.5 py-1 uppercase text-ink"
                  >
                    {l.lang}: <strong>{l.count}</strong>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Quotes Inbox */}
        <div
          id="consultas"
          className="scroll-mt-6 rounded-2xl border border-line bg-white p-6"
        >
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="inline-flex items-center gap-2 font-display text-base font-semibold text-ink">
                <MessageSquare className="h-4 w-4 text-accent" />
                Consultas de proyectos ({filteredQuotes.length})
                {newQuotesCount > 0 && (
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                    {newQuotesCount} sin leer
                  </span>
                )}
              </h2>
              <p className="text-xs text-muted">
                Solicitudes enviadas desde el cotizador de libros infantiles
              </p>
            </div>

            {(stats?.overview.quotesTotal ?? 0) > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {(["all", "new", "contacted", "quoted", "archived"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatusFilter(s)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                      statusFilter === s
                        ? "bg-ink text-white"
                        : "border border-line text-muted hover:text-ink"
                    }`}
                  >
                    {s === "all" ? "Todas" : STATUS_LABELS[s].label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 space-y-4">
            {filteredQuotes.length === 0 ? (
              <p className="rounded-xl border border-dashed border-line px-4 py-4 text-center text-sm text-muted">
                {(stats?.overview.quotesTotal ?? 0) === 0
                  ? "Aún no hay consultas. Cuando llegue la primera, aparecerá aquí y arriba como aviso."
                  : "Aún no hay consultas registradas con este filtro."}
              </p>
            ) : (
              filteredQuotes.map((q) => (
                <div
                  key={q._id}
                  className="rounded-xl border border-line bg-paper/40 p-4 sm:p-5"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-base font-semibold text-ink">
                          {q.name}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            STATUS_LABELS[q.status].cls
                          }`}
                        >
                          {STATUS_LABELS[q.status].label}
                        </span>
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-muted">
                          {q.clientType} · edad {q.ageGroup}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted">
                        {q.email} · {new Date(q.createdAt).toLocaleString("es-ES")}
                      </p>
                      {q.bookTitle && (
                        <p className="mt-2 text-sm font-medium text-ink">
                          Libro: {q.bookTitle}
                        </p>
                      )}
                      <p className="mt-1.5 text-sm leading-relaxed text-ink/90">
                        {q.message}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted">
                        <span className="rounded-lg bg-white px-2.5 py-1">
                          Estimado:{" "}
                          <strong className="text-ink">
                            {formatMoney(q.estimateMin, q.currency)} –{" "}
                            {formatMoney(q.estimateMax, q.currency)} {q.currency}
                          </strong>
                        </span>
                        <span className="rounded-lg bg-white px-2.5 py-1">
                          {q.config.projectType} · {q.config.illustrationsCount} ilus. (
                          {q.config.complexity}) · {q.estimatedWeeks} sem.
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <a
                        href={`mailto:${q.email}?subject=${encodeURIComponent(
                          `Presupuesto libro infantil — Pablo Miguel Ilustración`
                        )}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3 py-1.5 text-xs font-semibold text-white hover:bg-stone-800"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        Responder
                      </a>

                      <select
                        value={q.status}
                        onChange={(e) =>
                          void handleStatusChange(
                            q._id,
                            e.target.value as QuoteRecord["status"]
                          )
                        }
                        className="rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs font-medium text-ink"
                      >
                        <option value="new">Nueva</option>
                        <option value="contacted">Respondida</option>
                        <option value="quoted">Cotizada</option>
                        <option value="archived">Archivada</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => void handleDeleteQuote(q._id)}
                        title="Eliminar consulta"
                        className="rounded-lg border border-line bg-white p-1.5 text-muted transition hover:border-red-200 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Availability subscribers + storage (compact, at the bottom) */}
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="rounded-2xl border border-line bg-white p-6 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-2 font-display text-base font-semibold text-ink">
                <MailPlus className="h-4 w-4 text-accent" />
                Suscriptores · Picture-book availability (
                {stats?.overview.subscribersTotal ?? 0})
              </h2>
              <span className="text-xs text-muted">
                Nuevos en 30 días: {funnel?.subscribers30d ?? 0}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-muted">
              Personas que pidieron un aviso cuando se abra un hueco para un álbum.
            </p>

            {stats?.subscribers.length ? (
              <ul className="mt-4 max-h-64 space-y-2 overflow-y-auto pr-1 text-sm">
                {stats.subscribers.map((s) => (
                  <li
                    key={s._id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-paper/60 px-3.5 py-2.5"
                  >
                    <a
                      href={`mailto:${s.email}`}
                      className="font-medium text-ink hover:underline"
                    >
                      {s.email}
                    </a>
                    <span className="text-xs text-muted">
                      {s.lang.toUpperCase()} ·{" "}
                      {new Date(s.createdAt).toLocaleDateString("es-ES")}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-line px-4 py-4 text-center text-sm text-muted">
                Aún no hay suscriptores en la lista de disponibilidad.
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-line bg-white p-6 lg:col-span-4">
            <h2 className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
              <Database className="h-4 w-4 text-accent" />
              MongoDB Atlas
            </h2>
            <p className="mt-3 font-display text-2xl font-bold text-ink">
              {usedMb} MB{" "}
              <span className="text-sm font-medium text-muted">de 512 MB</span>
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-paper">
              <div
                className="h-full rounded-full bg-accent"
                style={{
                  width: `${Math.min(100, Math.max(1, (Number(usedMb) / 512) * 100))}%`,
                }}
              />
            </div>
            <p className="mt-2 text-[11px] text-muted">
              {((Number(usedMb) / 512) * 100).toFixed(2)}% del plan gratuito usado.
              Tus visitas como administrador no cuentan en las estadísticas.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
