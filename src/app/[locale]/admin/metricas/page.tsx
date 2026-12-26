import AdminShell from "@/components/admin/AdminShell";
import {
  getOverviewStats,
  getTopPages,
  getChannels,
  getChannelFunnel,
  getFunnelStats,
  getRevenueStats,
  getDailyPageviews,
  getDailyLeads,
  type DailyCount,
} from "@/lib/posthog-query";

const PAGE_NAMES: Record<string, string> = {
  "/": "Inicio",
  "/servicios": "Servicios",
  "/formulario": "Formulario",
  "/landing": "Landing",
  "/programa-de-90-dias": "Programa 90 días",
  "/media-kit": "Media Kit",
  "/login": "Login",
};

function pageLabel(path: string) {
  const clean = path.replace(/^\/en/, "") || "/";
  return PAGE_NAMES[clean] ?? path;
}

function trend(current: number, prev: number) {
  if (prev === 0) return current > 0 ? "nuevo" : "—";
  const pct = Math.round(((current - prev) / prev) * 100);
  return `${pct >= 0 ? "+" : ""}${pct}%`;
}

function trendTone(current: number, prev: number) {
  if (prev === 0) return current > 0 ? "text-[#3D6B4F]" : "text-warm-gray-300";
  return current >= prev ? "text-[#3D6B4F]" : "text-[#8C4A47]";
}

function StatCard({
  label,
  value,
  caption,
  captionClassName,
  accent,
}: {
  label: string;
  value: string;
  caption?: string;
  captionClassName?: string;
  accent: string;
}) {
  return (
    <div className="relative overflow-hidden bg-crema rounded-3xl p-5">
      <div
        className="absolute top-0 right-0 w-20 h-20 rounded-full -translate-y-6 translate-x-6"
        style={{ backgroundColor: accent, opacity: 0.18 }}
      />
      <p className="text-[10px] font-medium text-warm-gray-400 uppercase tracking-[0.12em]">{label}</p>
      <p className="text-2xl font-[family-name:var(--font-display)] italic text-warm-dark mt-1.5 leading-none">
        {value}
      </p>
      {caption && <p className={`text-[10px] mt-2 ${captionClassName ?? "text-warm-gray-300"}`}>{caption}</p>}
    </div>
  );
}

function FunnelRow({
  label,
  value,
  max,
  conversionFromPrev,
}: {
  label: string;
  value: number;
  max: number;
  conversionFromPrev: string | null;
}) {
  const width = max > 0 ? Math.max((value / max) * 100, value > 0 ? 4 : 0) : 0;
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <p className="text-sm text-warm-dark">{label}</p>
        <div className="flex items-center gap-2">
          {conversionFromPrev && (
            <span className="text-[10px] text-warm-gray-300">{conversionFromPrev}</span>
          )}
          <span className="text-sm font-medium text-warm-dark">{value}</span>
        </div>
      </div>
      <div className="h-2.5 rounded-full bg-white overflow-hidden">
        <div
          className="h-full rounded-full bg-rosa-300 transition-all"
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}

function ListCard({
  title,
  rows,
  emptyLabel,
}: {
  title: string;
  rows: { label: string; value: number }[];
  emptyLabel: string;
}) {
  const max = rows.reduce((m, r) => Math.max(m, r.value), 0);
  return (
    <div className="bg-crema rounded-3xl p-5">
      <p className="text-[10px] font-medium text-warm-gray-400 uppercase tracking-[0.12em] mb-4">{title}</p>
      {rows.length === 0 ? (
        <p className="text-sm text-warm-gray-300">{emptyLabel}</p>
      ) : (
        <div className="space-y-3">
          {rows.map((row) => (
            <div key={row.label}>
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm text-warm-dark truncate pr-2">{row.label}</p>
                <span className="text-sm font-medium text-warm-gray-400 shrink-0">{row.value}</span>
              </div>
              <div className="h-1.5 rounded-full bg-white overflow-hidden">
                <div
                  className="h-full rounded-full bg-warm-dark/70"
                  style={{ width: `${max > 0 ? (row.value / max) * 100 : 0}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function formatDay(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString("es-ES", { day: "numeric", month: "short" });
}

function DailyBarChart({
  title,
  data,
  color,
}: {
  title: string;
  data: DailyCount[];
  color: string;
}) {
  const max = Math.max(...data.map((d) => d.count), 1);
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const labelIndices = new Set([0, Math.floor((data.length - 1) / 2), data.length - 1]);

  return (
    <div className="bg-crema rounded-3xl p-5">
      <div className="flex items-baseline justify-between mb-4">
        <p className="text-[10px] font-medium text-warm-gray-400 uppercase tracking-[0.12em]">{title}</p>
        <p className="text-sm font-medium text-warm-dark">{total}</p>
      </div>
      {total === 0 ? (
        <p className="text-sm text-warm-gray-300">Sin datos todavía.</p>
      ) : (
        <>
          <div className="flex items-end gap-[2px] h-20">
            {data.map((d) => {
              const heightPct = Math.max((d.count / max) * 100, d.count > 0 ? 6 : 3);
              return (
                <div
                  key={d.date}
                  title={`${formatDay(d.date)}: ${d.count}`}
                  className="flex-1 min-w-0 max-w-[16px] rounded-t-[3px]"
                  style={{ height: `${heightPct}%`, backgroundColor: d.count > 0 ? color : "var(--color-warm-gray-200)" }}
                />
              );
            })}
          </div>
          <div className="flex gap-[2px] mt-1.5 relative h-3">
            {data.map((d, i) => (
              <span key={d.date} className="flex-1 min-w-0 max-w-[16px] relative">
                {labelIndices.has(i) && (
                  <span
                    className={`absolute top-0 whitespace-nowrap text-[9px] text-warm-gray-300 ${
                      i === 0 ? "left-0" : i === data.length - 1 ? "right-0" : "left-1/2 -translate-x-1/2"
                    }`}
                  >
                    {formatDay(d.date)}
                  </span>
                )}
              </span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default async function MetricasPage() {
  const DAYS = 30;

  let overview, topPages, channels, channelFunnel, funnel, revenue, dailyPageviews, dailyLeads, loadError: string | null = null;

  try {
    [overview, topPages, channels, channelFunnel, funnel, revenue, dailyPageviews, dailyLeads] = await Promise.all([
      getOverviewStats(DAYS),
      getTopPages(DAYS),
      getChannels(DAYS),
      getChannelFunnel(DAYS),
      getFunnelStats(DAYS),
      getRevenueStats(DAYS),
      getDailyPageviews(DAYS),
      getDailyLeads(DAYS),
    ]);
  } catch (error) {
    loadError = error instanceof Error ? error.message : "No se pudieron cargar las métricas.";
  }

  if (
    loadError ||
    !overview ||
    !funnel ||
    !revenue ||
    !topPages ||
    !channels ||
    !channelFunnel ||
    !dailyPageviews ||
    !dailyLeads
  ) {
    return (
      <AdminShell>
        <div className="max-w-xl">
          <h2 className="font-[family-name:var(--font-display)] italic text-2xl sm:text-3xl font-light text-warm-dark mb-4">
            Métricas
          </h2>
          <div className="bg-crema rounded-3xl p-6">
            <p className="text-sm text-warm-dark font-medium mb-1">No se pudieron cargar las métricas</p>
            <p className="text-[11px] text-warm-gray-400 break-words">{loadError}</p>
            <p className="text-[11px] text-warm-gray-300 mt-3">
              Revisá que POSTHOG_PROJECT_ID y POSTHOG_PERSONAL_API_KEY estén configurados.
            </p>
          </div>
        </div>
      </AdminShell>
    );
  }

  const funnelMax = Math.max(funnel.formStarted, funnel.leadFormCompleted, funnel.checkoutStarted, funnel.purchaseCompleted, 1);
  const convRate = (num: number, den: number) => (den > 0 ? `${Math.round((num / den) * 100)}%` : null);

  const channelFunnelByName = new Map(channelFunnel.map((c) => [c.channel, c]));
  const channelConversion = channels.map((c) => ({
    source: c.source,
    visits: c.visits,
    leads: channelFunnelByName.get(c.source)?.leads ?? 0,
    purchases: channelFunnelByName.get(c.source)?.purchases ?? 0,
  }));

  return (
    <AdminShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="font-[family-name:var(--font-display)] italic text-2xl sm:text-3xl font-light text-warm-dark">
            Métricas
          </h2>
          <p className="text-[11px] text-warm-gray-300 mt-1">Últimos {DAYS} días · datos de PostHog</p>
        </div>
      </div>

      {/* Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <StatCard
          label="Visitas"
          value={String(overview.pageviews)}
          caption={`${trend(overview.pageviews, overview.pageviewsPrev)} vs. período anterior`}
          captionClassName={trendTone(overview.pageviews, overview.pageviewsPrev)}
          accent="#A8D5BA"
        />
        <StatCard
          label="Visitantes únicos"
          value={String(overview.visitors)}
          caption={`${trend(overview.visitors, overview.visitorsPrev)} vs. período anterior`}
          captionClassName={trendTone(overview.visitors, overview.visitorsPrev)}
          accent="#C9A88E"
        />
        <StatCard
          label="Ingresos"
          value={`${revenue.revenue.toFixed(0)}€`}
          caption={`${revenue.purchases} compra${revenue.purchases !== 1 ? "s" : ""}`}
          accent="#F2B8B5"
        />
        <StatCard
          label="Clics en WhatsApp"
          value={String(funnel.whatsappClicks)}
          caption={`${funnel.contactFormSubmitted} mensaje${funnel.contactFormSubmitted !== 1 ? "s" : ""} de contacto`}
          accent="#B85C7A"
        />
      </div>

      {/* Daily trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-6">
        <DailyBarChart title="Visitas por día" data={dailyPageviews} color="#C07170" />
        <DailyBarChart title="Formularios completados por día" data={dailyLeads} color="#1565A0" />
      </div>

      {/* Funnel */}
      <div className="bg-crema rounded-3xl p-5 mb-6">
        <p className="text-[10px] font-medium text-warm-gray-400 uppercase tracking-[0.12em] mb-4">
          Embudo de conversión
        </p>
        <div className="space-y-4">
          <FunnelRow label="Empezaron el formulario" value={funnel.formStarted} max={funnelMax} conversionFromPrev={null} />
          <FunnelRow
            label="Completaron el formulario"
            value={funnel.leadFormCompleted}
            max={funnelMax}
            conversionFromPrev={convRate(funnel.leadFormCompleted, funnel.formStarted)}
          />
          <FunnelRow
            label="Iniciaron el pago"
            value={funnel.checkoutStarted}
            max={funnelMax}
            conversionFromPrev={convRate(funnel.checkoutStarted, funnel.leadFormCompleted)}
          />
          <FunnelRow
            label="Compra confirmada"
            value={funnel.purchaseCompleted}
            max={funnelMax}
            conversionFromPrev={convRate(funnel.purchaseCompleted, funnel.checkoutStarted)}
          />
        </div>
        {funnel.formStarted === 0 && (
          <p className="text-[11px] text-warm-gray-300 mt-4">
            Todavía no hay datos suficientes en este período.
          </p>
        )}
      </div>

      {/* Top pages & channels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <ListCard
          title="Páginas más vistas"
          emptyLabel="Sin datos todavía."
          rows={topPages.map((p) => ({ label: pageLabel(p.path), value: p.views }))}
        />
        <ListCard
          title="De dónde vienen"
          emptyLabel="Sin datos todavía."
          rows={channels.map((c) => ({ label: c.source, value: c.visits }))}
        />
      </div>

      {/* Conversion by channel */}
      <div className="bg-crema rounded-3xl p-5 mt-3">
        <p className="text-[10px] font-medium text-warm-gray-400 uppercase tracking-[0.12em] mb-4">
          Conversión por canal
        </p>
        {channelConversion.length === 0 ? (
          <p className="text-sm text-warm-gray-300">Sin datos todavía.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[10px] text-warm-gray-300 uppercase tracking-wider">
                  <th className="font-medium pb-2 pr-3">Canal</th>
                  <th className="font-medium pb-2 pr-3">Visitas</th>
                  <th className="font-medium pb-2 pr-3">Leads</th>
                  <th className="font-medium pb-2">Compras</th>
                </tr>
              </thead>
              <tbody>
                {channelConversion.map((row) => (
                  <tr key={row.source} className="border-t border-white">
                    <td className="py-2 pr-3 text-warm-dark">{row.source}</td>
                    <td className="py-2 pr-3 text-warm-gray-400">{row.visits}</td>
                    <td className="py-2 pr-3 text-warm-gray-400">{row.leads}</td>
                    <td className="py-2 text-warm-gray-400">{row.purchases}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="text-[10px] text-warm-gray-300 mt-3">
          Leads y compras se asocian al canal por el que entró esa misma visita.
        </p>
      </div>
    </AdminShell>
  );
}
