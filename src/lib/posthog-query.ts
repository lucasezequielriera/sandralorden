const INTERNAL_PATH_PREFIXES = ["/admin", "/en/admin", "/cliente", "/en/cliente", "/login", "/en/login"];

const EXCLUDE_INTERNAL_PATHS_SQL = INTERNAL_PATH_PREFIXES.map(
  (prefix) => `NOT startsWith(properties.$pathname, '${prefix}')`
).join(" AND ");

function getApiHost(): string {
  const ingestHost = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com";
  return ingestHost.replace(".i.posthog.com", ".posthog.com");
}

async function runHogQLQuery(query: string): Promise<{ columns: string[]; results: unknown[][] }> {
  const apiHost = getApiHost();
  const projectId = process.env.POSTHOG_PROJECT_ID;
  const apiKey = process.env.POSTHOG_PERSONAL_API_KEY;

  if (!projectId || !apiKey) {
    throw new Error("Falta configurar POSTHOG_PROJECT_ID o POSTHOG_PERSONAL_API_KEY");
  }

  const res = await fetch(`${apiHost}/api/projects/${projectId}/query/`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query: { kind: "HogQLQuery", query } }),
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`PostHog query error (${res.status}): ${text.slice(0, 300)}`);
  }

  const data = await res.json();
  return { columns: data.columns ?? [], results: data.results ?? [] };
}

export type OverviewStats = {
  pageviews: number;
  pageviewsPrev: number;
  visitors: number;
  visitorsPrev: number;
};

export async function getOverviewStats(days = 30): Promise<OverviewStats> {
  const { results } = await runHogQLQuery(`
    SELECT
      countIf(event = '$pageview' AND timestamp > now() - INTERVAL ${days} DAY) AS pageviews,
      countIf(event = '$pageview' AND timestamp <= now() - INTERVAL ${days} DAY AND timestamp > now() - INTERVAL ${days * 2} DAY) AS pageviews_prev,
      count(DISTINCT if(event = '$pageview' AND timestamp > now() - INTERVAL ${days} DAY, person_id, NULL)) AS visitors,
      count(DISTINCT if(event = '$pageview' AND timestamp <= now() - INTERVAL ${days} DAY AND timestamp > now() - INTERVAL ${days * 2} DAY, person_id, NULL)) AS visitors_prev
    FROM events
    WHERE timestamp > now() - INTERVAL ${days * 2} DAY
      AND (event != '$pageview' OR (${EXCLUDE_INTERNAL_PATHS_SQL}))
  `);

  const row = (results[0] as number[]) ?? [0, 0, 0, 0];
  return { pageviews: row[0] ?? 0, pageviewsPrev: row[1] ?? 0, visitors: row[2] ?? 0, visitorsPrev: row[3] ?? 0 };
}

export type TopPage = { path: string; views: number };

export async function getTopPages(days = 30, limit = 6): Promise<TopPage[]> {
  const { results } = await runHogQLQuery(`
    SELECT properties.$pathname AS path, count() AS views
    FROM events
    WHERE event = '$pageview' AND timestamp > now() - INTERVAL ${days} DAY AND properties.$pathname IS NOT NULL
      AND ${EXCLUDE_INTERNAL_PATHS_SQL}
    GROUP BY path
    ORDER BY views DESC
    LIMIT ${limit}
  `);

  return (results as [string, number][]).map(([path, views]) => ({ path, views }));
}

export type ChannelStat = { source: string; visits: number };

export async function getChannels(days = 30, limit = 6): Promise<ChannelStat[]> {
  const { results } = await runHogQLQuery(`
    SELECT
      multiIf(
        properties.utm_source IS NOT NULL AND properties.utm_source != '', properties.utm_source,
        properties.$referring_domain IS NULL OR properties.$referring_domain IN ('', '$direct'), 'Directo',
        properties.$referring_domain
      ) AS source,
      count() AS visits
    FROM events
    WHERE event = '$pageview' AND timestamp > now() - INTERVAL ${days} DAY
      AND ${EXCLUDE_INTERNAL_PATHS_SQL}
    GROUP BY source
    ORDER BY visits DESC
    LIMIT ${limit}
  `);

  return (results as [string, number][]).map(([source, visits]) => ({ source, visits }));
}

export type FunnelStats = {
  formStarted: number;
  leadFormCompleted: number;
  checkoutStarted: number;
  purchaseCompleted: number;
  whatsappClicks: number;
  contactFormSubmitted: number;
};

export async function getFunnelStats(days = 30): Promise<FunnelStats> {
  const { results } = await runHogQLQuery(`
    SELECT event, count(DISTINCT person_id) AS people
    FROM events
    WHERE event IN ('form_started', 'lead_form_completed', 'checkout_started', 'purchase_completed', 'whatsapp_click', 'contact_form_submitted')
      AND timestamp > now() - INTERVAL ${days} DAY
    GROUP BY event
  `);

  const map = new Map((results as [string, number][]).map(([event, people]) => [event, people]));
  return {
    formStarted: map.get("form_started") ?? 0,
    leadFormCompleted: map.get("lead_form_completed") ?? 0,
    checkoutStarted: map.get("checkout_started") ?? 0,
    purchaseCompleted: map.get("purchase_completed") ?? 0,
    whatsappClicks: map.get("whatsapp_click") ?? 0,
    contactFormSubmitted: map.get("contact_form_submitted") ?? 0,
  };
}

export type ChannelFunnel = { channel: string; leads: number; checkouts: number; purchases: number };

export async function getChannelFunnel(days = 30): Promise<ChannelFunnel[]> {
  const { results } = await runHogQLQuery(`
    WITH session_channel AS (
      SELECT
        $session_id AS session_id,
        argMin(
          multiIf(
            properties.utm_source IS NOT NULL AND properties.utm_source != '', properties.utm_source,
            properties.$referring_domain IS NULL OR properties.$referring_domain IN ('', '$direct'), 'Directo',
            properties.$referring_domain
          ),
          timestamp
        ) AS channel
      FROM events
      WHERE event = '$pageview' AND timestamp > now() - INTERVAL ${days} DAY AND $session_id IS NOT NULL
        AND ${EXCLUDE_INTERNAL_PATHS_SQL}
      GROUP BY session_id
    )
    SELECT
      sc.channel AS channel,
      countIf(e.event = 'lead_form_completed') AS leads,
      countIf(e.event = 'checkout_started') AS checkouts,
      countIf(e.event = 'purchase_completed') AS purchases
    FROM events e
    JOIN session_channel sc ON e.$session_id = sc.session_id
    WHERE e.event IN ('lead_form_completed', 'checkout_started', 'purchase_completed')
      AND e.timestamp > now() - INTERVAL ${days} DAY
    GROUP BY channel
    ORDER BY leads DESC
  `);

  return (results as [string, number, number, number][]).map(([channel, leads, checkouts, purchases]) => ({
    channel,
    leads,
    checkouts,
    purchases,
  }));
}

export type RevenueStats = { revenue: number; purchases: number };

export async function getRevenueStats(days = 30): Promise<RevenueStats> {
  const { results } = await runHogQLQuery(`
    SELECT sum(toFloat(properties.revenue)) AS revenue, count() AS purchases
    FROM events
    WHERE event = 'purchase_completed' AND timestamp > now() - INTERVAL ${days} DAY
  `);

  const row = (results[0] as [number | null, number]) ?? [0, 0];
  return { revenue: row[0] ?? 0, purchases: row[1] ?? 0 };
}

export type DailyCount = { date: string; count: number };

async function getDailyCounts(event: string, days: number, excludeInternalPaths = false): Promise<DailyCount[]> {
  const { results } = await runHogQLQuery(`
    SELECT toDate(timestamp) AS day, count() AS count
    FROM events
    WHERE event = '${event}' AND timestamp > now() - INTERVAL ${days} DAY
      ${excludeInternalPaths ? `AND ${EXCLUDE_INTERNAL_PATHS_SQL}` : ""}
    GROUP BY day
    ORDER BY day
  `);

  const countByDay = new Map((results as [string, number][]).map(([day, count]) => [day, count]));

  const out: DailyCount[] = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    out.push({ date: key, count: countByDay.get(key) ?? 0 });
  }
  return out;
}

export async function getDailyPageviews(days = 30): Promise<DailyCount[]> {
  return getDailyCounts("$pageview", days, true);
}

export async function getDailyLeads(days = 30): Promise<DailyCount[]> {
  return getDailyCounts("lead_form_completed", days);
}
