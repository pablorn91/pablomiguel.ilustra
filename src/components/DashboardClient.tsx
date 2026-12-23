"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Database,
  Eye,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  RefreshCw,
  Trash2,
  TrendingUp,
  Users,
} from "lucide-react";
import { Currency, formatMoney } from "@/data/pricing";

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
  };
  dailyViews: { date: string; views: number; visitors: number }[];
  topArtworks: { artworkId: string; views: number }[];
  referrers: { source: string; count: number }[];
  devices: { device: string; count: number }[];
  languages: { lang: string; count: number }[];
  quotes: QuoteRecord[];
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
  const usedMb = ((stats?.storage.usedBytes || 0) / (1024 * 1024)).toFixed(2);
  const filteredQuotes =
    stats?.quotes.filter((q) => statusFilter === "all" || q.status === statusFilter) || [];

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

        {/* KPI Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-line bg-white p-5">
            <div className="flex items-center justify-between text-xs font-medium text-muted">
              <span>Vistas totales</span>
              <Eye className="h-4 w-4 text-accent" />
            </div>
            <p className="mt-2 font-display text-3xl font-bold text-ink">
              {stats?.overview.totalViews ?? 0}
            </p>
            <p className="mt-1 text-xs text-muted">
              Últimos 7 días: {stats?.overview.views7d ?? 0}
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-white p-5">
            <div className="flex items-center justify-between text-xs font-medium text-muted">
              <span>Visitantes únicos (30d)</span>
              <Users className="h-4 w-4 text-accent" />
            </div>
            <p className="mt-2 font-display text-3xl font-bold text-ink">
              {stats?.overview.uniqueVisitors30d ?? 0}
            </p>
            <p className="mt-1 text-xs text-muted">
              Vistas 30d: {stats?.overview.views30d ?? 0}
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-white p-5">
            <div className="flex items-center justify-between text-xs font-medium text-muted">
              <span>Consultas de libros</span>
              <MessageSquare className="h-4 w-4 text-accent" />
            </div>
            <p className="mt-2 font-display text-3xl font-bold text-ink">
              {stats?.overview.quotesTotal ?? 0}
            </p>
            <p className="mt-1 text-xs text-muted">
              Nuevas sin leer: {stats?.overview.newQuotesCount ?? 0} · Conversión:{" "}
              {stats?.overview.conversionRate ?? 0}%
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-white p-5">
            <div className="flex items-center justify-between text-xs font-medium text-muted">
              <span>MongoDB Atlas (512 MB)</span>
              <Database className="h-4 w-4 text-accent" />
            </div>
            <p className="mt-2 font-display text-3xl font-bold text-ink">{usedMb} MB</p>
            <p className="mt-1 text-xs text-muted">
              De 512 MB gratuitos ({((Number(usedMb) / 512) * 100).toFixed(2)}%)
            </p>
          </div>
        </div>

        {/* Chart + Breakdowns */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-line bg-white p-6 lg:col-span-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-semibold text-ink">
                  Vistas de los últimos 14 días
                </h2>
                <p className="text-xs text-muted">
                  Tráfico diario y visitantes únicos del portafolio
                </p>
              </div>
              <TrendingUp className="h-4 w-4 text-accent" />
            </div>

            <div className="mt-6 flex h-44 items-end gap-2">
              {(stats?.dailyViews || []).map((day) => {
                const heightPct = Math.max(4, Math.round((day.views / maxDailyViews) * 100));
                return (
                  <div
                    key={day.date}
                    className="group flex flex-1 flex-col items-center gap-1.5"
                    title={`${day.date}: ${day.views} vistas (${day.visitors} únicos)`}
                  >
                    <span className="text-[10px] font-medium text-muted opacity-0 transition group-hover:opacity-100">
                      {day.views}
                    </span>
                    <div className="flex h-32 w-full items-end rounded-md bg-paper p-0.5">
                      <div
                        className="w-full rounded bg-accent transition-all"
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-muted">{day.date.slice(5)}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-line bg-white p-6 lg:col-span-4">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                Obras más vistas
              </h3>
              <ul className="mt-2.5 space-y-2 text-sm">
                {stats?.topArtworks.length ? (
                  stats.topArtworks.map((a) => (
                    <li key={a.artworkId} className="flex justify-between gap-2">
                      <span className="truncate text-ink">{a.artworkId}</span>
                      <span className="font-semibold text-accent-dark">{a.views}</span>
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
                    <li key={r.source} className="flex justify-between">
                      <span className="capitalize text-ink">{r.source}</span>
                      <span className="font-medium text-muted">{r.count}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-xs text-muted">Sin datos aún.</li>
                )}
              </ul>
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
                    {d.device}: <strong>{d.count}</strong>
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
        <div className="rounded-2xl border border-line bg-white p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-base font-semibold text-ink">
                Consultas de proyectos ({filteredQuotes.length})
              </h2>
              <p className="text-xs text-muted">
                Solicitudes enviadas desde el cotizador de libros infantiles
              </p>
            </div>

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
          </div>

          <div className="mt-5 space-y-4">
            {filteredQuotes.length === 0 ? (
              <p className="rounded-xl border border-dashed border-line py-10 text-center text-sm text-muted">
                Aún no hay consultas registradas con este filtro.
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
      </main>
    </div>
  );
}
