import AdminShell from "@/components/admin/AdminShell";
import MonthlyDailyCharts from "@/components/admin/MonthlyDailyCharts";
import {
  getOverviewStats,
  getTopPages,
  getChannels,
  getChannelFunnel,
  getFunnelStats,
  getRevenueStats,
  getFormLinkClicks,
  getFormCtaClicks,
  getLandingConversion,
  getDailyPageviewsRange,
  getDailyLeadsRange,
  getMetricsMonthRange,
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

function yearTrend(current: number, prev: number) {
  if (prev === 0 && current === 0) {
    return { direction: null, label: "—", tone: "text-warm-gray-300" };
  }
  if (prev === 0) {
    return { direction: "up" as const, label: "+100% vs. año pasado", tone: "text-[#3D6B4F]" };
  }
  const pct = Math.round(((current - prev) / prev) * 100);
  if (pct > 0) return { direction: "up" as const, label: `+${pct}% vs. año pasado`, tone: "text-[#3D6B4F]" };
  if (pct < 0) return { direction: "down" as const, label: `${pct}% vs. año pasado`, tone: "text-[#8C4A47]" };
  return { direction: null, label: "0% vs. año pasado", tone: "text-warm-gray-300" };
}

function TrendArrow({ direction }: { direction: "up" | "down" }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className="w-3.5 h-3.5 shrink-0"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {direction === "up" ? (
        <path d="M8 13V3M8 3L4 7M8 3l4 4" />
      ) : (
        <path d="M8 3v10M8 13l-4-4M8 13l4-4" />
      )}
    </svg>
  );
}

function formSendRate(people: number, sent: number) {
  if (people <= 0) return "0% enviaron";
  return `${Math.round((sent / people) * 100)}% enviaron`;
}

function formDeviceLabel(mobile: number, desktop: number) {
  const mobileText = mobile === 1 ? "1 móvil" : `${mobile} móvil`;
  const desktopText = desktop === 1 ? "1 escritorio" : `${desktop} escritorio`;
  return `${mobileText} · ${desktopText}`;
}

function formOutcomeLabel(people: number, started: number, sent: number, mobile: number, desktop: number) {
  const openedOnly = Math.max(people - started, 0);
  const startedNotSent = Math.max(started - sent, 0);
  const openedText = openedOnly === 1 ? "1 sin escribir" : `${openedOnly} sin escribir`;
  const startedText = startedNotSent === 1 ? "1 empezó sin enviar" : `${startedNotSent} empezaron sin enviar`;
  const sentText = sent === 1 ? "1 envió" : `${sent} enviaron`;
  return `${formSendRate(people, sent)}\n${openedText}\n${startedText}\n${sentText}\n${formDeviceLabel(mobile, desktop)}`;
}

function mergeTopPages(pages: { path: string; views: number }[]) {
  const totals = new Map<string, number>();
  for (const page of pages) {
    const label = pageLabel(page.path);
    totals.set(label, (totals.get(label) ?? 0) + page.views);
  }
  return [...totals.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
}

function StatCard({
  label,
  value,
  caption,
  detail,
  trend,
  accent,
}: {
  label: string;
  value: string;
  caption?: string;
  detail?: string;
  trend?: { current: number; prev: number };
  accent: string;
}) {
  const comparison = trend ? yearTrend(trend.current, trend.prev) : null;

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
      {comparison && (
        <p className={`text-[11px] mt-2 flex items-center gap-1 whitespace-nowrap ${comparison.tone}`}>
          {comparison.direction && <TrendArrow direction={comparison.direction} />}
          <span>{comparison.label}</span>
        </p>
      )}
      {caption && <p className="text-[10px] mt-1 text-warm-gray-300">{caption}</p>}
      {detail && <p className="text-[10px] mt-1 text-warm-gray-400 whitespace-pre-line">{detail}</p>}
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
          {rows.map((row, index) => (
            <div key={`${row.label}-${index}`}>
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

export default async function MetricasPage() {
  const DAYS = 30;

  const monthRange = getMetricsMonthRange();
  let overview, topPages, channels, channelFunnel, funnel, revenue, formLinkClicks, formCtaClicks, landingConversion, dailyPageviews, dailyLeads, loadError: string | null = null;

  try {
    [overview, topPages, channels, channelFunnel, funnel, revenue, formLinkClicks, formCtaClicks, landingConversion, dailyPageviews, dailyLeads] = await Promise.all([
      getOverviewStats(DAYS),
      getTopPages(DAYS),
      getChannels(DAYS),
      getChannelFunnel(DAYS),
      getFunnelStats(DAYS),
      getRevenueStats(DAYS),
      getFormLinkClicks(DAYS),
      getFormCtaClicks(DAYS),
      getLandingConversion(DAYS),
      getDailyPageviewsRange(monthRange.start, monthRange.end),
      getDailyLeadsRange(monthRange.start, monthRange.end),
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
    !formLinkClicks ||
    !formCtaClicks ||
    !landingConversion ||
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
          <p className="text-[11px] text-warm-gray-300 mt-1">Últimos {DAYS} días · sin visitas locales</p>
        </div>
      </div>

      {/* Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <StatCard
          label="Visitas"
          value={String(overview.pageviews)}
          trend={{ current: overview.pageviews, prev: overview.pageviewsPrevYear }}
          accent="#A8D5BA"
        />
        <StatCard
          label="Visitantes únicos"
          value={String(overview.visitors)}
          trend={{ current: overview.visitors, prev: overview.visitorsPrevYear }}
          accent="#C9A88E"
        />
        <StatCard
          label="Ingresos"
          value={`${revenue.revenue.toFixed(0)}€`}
          trend={{ current: revenue.revenue, prev: revenue.revenuePrevYear }}
          caption={`${revenue.purchases} compra${revenue.purchases !== 1 ? "s" : ""}`}
          accent="#F2B8B5"
        />
        <StatCard
          label="Botón de WhatsApp"
          value={String(funnel.whatsappClicks)}
          trend={{ current: funnel.whatsappClicks, prev: funnel.whatsappClicksPrevYear }}
          caption={`${funnel.contactFormSubmitted} mensaje${funnel.contactFormSubmitted !== 1 ? "s" : ""} de contacto`}
          accent="#B85C7A"
        />
        <StatCard
          label="Clics en Instagram"
          value={String(funnel.instagramClicks)}
          trend={{ current: funnel.instagramClicks, prev: funnel.instagramClicksPrevYear }}
          caption="clics al perfil de IG"
          accent="#D4908F"
        />
        <StatCard
          label="Clics en form de IG"
          value={String(formLinkClicks.instagram)}
          trend={{ current: formLinkClicks.instagram, prev: formLinkClicks.instagramPrevYear }}
          caption="link con utm_source=instagram"
          detail={formOutcomeLabel(formLinkClicks.instagramPeople, formLinkClicks.instagramStarted, formLinkClicks.instagramSent, formLinkClicks.instagramMobile, formLinkClicks.instagramDesktop)}
          accent="#A88B73"
        />
        <StatCard
          label="Clics en form de WP"
          value={String(formLinkClicks.whatsapp)}
          trend={{ current: formLinkClicks.whatsapp, prev: formLinkClicks.whatsappPrevYear }}
          caption="link con utm_source=whatsapp"
          detail={formOutcomeLabel(formLinkClicks.whatsappPeople, formLinkClicks.whatsappStarted, formLinkClicks.whatsappSent, formLinkClicks.whatsappMobile, formLinkClicks.whatsappDesktop)}
          accent="#1565A0"
        />
        <StatCard
          label="Clics en form de Facebook"
          value={String(formLinkClicks.facebook)}
          trend={{ current: formLinkClicks.facebook, prev: formLinkClicks.facebookPrevYear }}
          caption="enlace de Facebook o fbclid"
          detail={formOutcomeLabel(formLinkClicks.facebookPeople, formLinkClicks.facebookStarted, formLinkClicks.facebookSent, formLinkClicks.facebookMobile, formLinkClicks.facebookDesktop)}
          accent="#1877F2"
        />
        <StatCard
          label="Clics en form de web"
          value={String(formLinkClicks.web)}
          trend={{ current: formLinkClicks.web, prev: formLinkClicks.webPrevYear }}
          caption="entradas al formulario desde la web"
          detail={formOutcomeLabel(formLinkClicks.webPeople, formLinkClicks.webStarted, formLinkClicks.webSent, formLinkClicks.webMobile, formLinkClicks.webDesktop)}
          accent="#C07170"
        />
      </div>

      <div className="mb-6">
        <ListCard
          title="Botones al formulario"
          emptyLabel="Sin datos todavía."
          rows={[
            { label: "Portada", value: formCtaClicks.hero },
            { label: "Menú", value: formCtaClicks.nav },
            { label: "Menú móvil", value: formCtaClicks.navMobile },
            { label: "Landing · arriba", value: formCtaClicks.landingHero },
            { label: "Landing · precio", value: formCtaClicks.landingPrice },
            { label: "Landing · abajo", value: formCtaClicks.landingFinal },
            { label: "Landing · botón fijo", value: formCtaClicks.landingSticky },
          ]}
        />
        <p className="text-[10px] text-warm-gray-300 mt-2 px-1">
          {formCtaClicks.total} {formCtaClicks.total === 1 ? "clic" : "clics"} · {formCtaClicks.people} {formCtaClicks.people === 1 ? "persona" : "personas"}
        </p>
      </div>

      <div className="bg-crema rounded-3xl p-5 mb-6">
        <p className="text-[10px] font-medium text-warm-gray-400 uppercase tracking-[0.12em] mb-4">
          Landing 90 días
        </p>
        <div className="space-y-4">
          <FunnelRow
            label="Visitaron la landing"
            value={landingConversion.people}
            max={Math.max(landingConversion.people, landingConversion.ctaPeople, landingConversion.formPeople, 1)}
            conversionFromPrev={null}
          />
          <FunnelRow
            label="Pulsaron un botón"
            value={landingConversion.ctaPeople}
            max={Math.max(landingConversion.people, landingConversion.ctaPeople, landingConversion.formPeople, 1)}
            conversionFromPrev={convRate(landingConversion.ctaPeople, landingConversion.people)}
          />
          <FunnelRow
            label="Llegaron al formulario"
            value={landingConversion.formPeople}
            max={Math.max(landingConversion.people, landingConversion.ctaPeople, landingConversion.formPeople, 1)}
            conversionFromPrev={convRate(landingConversion.formPeople, landingConversion.ctaPeople)}
          />
        </div>
        <p className="text-[10px] text-warm-gray-300 mt-3">
          {landingConversion.views} {landingConversion.views === 1 ? "visita" : "visitas"} · {landingConversion.people} {landingConversion.people === 1 ? "persona" : "personas"}
        </p>
      </div>

      {/* Daily trend */}
      <MonthlyDailyCharts pageviews={dailyPageviews} leads={dailyLeads} />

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
          rows={mergeTopPages(topPages)}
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
