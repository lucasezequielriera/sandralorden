const INTERNAL_PATH_PREFIXES = ["/admin", "/en/admin", "/cliente", "/en/cliente", "/login", "/en/login"];

const EXCLUDE_INTERNAL_PATHS_SQL = INTERNAL_PATH_PREFIXES.map(
  (prefix) => `NOT startsWith(properties.$pathname, '${prefix}')`
).join(" AND ");

const EXCLUDE_LOCALHOST_SQL = `(
  coalesce(properties.$host, '') NOT LIKE '%localhost%'
  AND coalesce(properties.$host, '') NOT LIKE '127.0.0.1%'
  AND coalesce(properties.$current_url, '') NOT LIKE '%localhost%'
)`;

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
  pageviewsPrevYear: number;
  visitors: number;
  visitorsPrevYear: number;
};

export async function getOverviewStats(days = 30): Promise<OverviewStats> {
  const { results } = await runHogQLQuery(`
    SELECT
      countIf(event = '$pageview' AND timestamp > now() - INTERVAL ${days} DAY) AS pageviews,
      countIf(event = '$pageview' AND timestamp > now() - INTERVAL 1 YEAR - INTERVAL ${days} DAY AND timestamp <= now() - INTERVAL 1 YEAR) AS pageviews_prev_year,
      count(DISTINCT if(event = '$pageview' AND timestamp > now() - INTERVAL ${days} DAY, person_id, NULL)) AS visitors,
      count(DISTINCT if(event = '$pageview' AND timestamp > now() - INTERVAL 1 YEAR - INTERVAL ${days} DAY AND timestamp <= now() - INTERVAL 1 YEAR, person_id, NULL)) AS visitors_prev_year
    FROM events
    WHERE timestamp > now() - INTERVAL 1 YEAR - INTERVAL ${days} DAY
      AND ${EXCLUDE_LOCALHOST_SQL}
      AND (event != '$pageview' OR (${EXCLUDE_INTERNAL_PATHS_SQL}))
  `);

  const row = (results[0] as number[]) ?? [0, 0, 0, 0];
  return {
    pageviews: row[0] ?? 0,
    pageviewsPrevYear: row[1] ?? 0,
    visitors: row[2] ?? 0,
    visitorsPrevYear: row[3] ?? 0,
  };
}

export type TopPage = { path: string; views: number };

export async function getTopPages(days = 30, limit = 6): Promise<TopPage[]> {
  const { results } = await runHogQLQuery(`
    SELECT properties.$pathname AS path, count() AS views
    FROM events
    WHERE event = '$pageview' AND timestamp > now() - INTERVAL ${days} DAY AND properties.$pathname IS NOT NULL
      AND ${EXCLUDE_INTERNAL_PATHS_SQL}
      AND ${EXCLUDE_LOCALHOST_SQL}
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
      AND ${EXCLUDE_LOCALHOST_SQL}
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
  whatsappClicksPrevYear: number;
  instagramClicks: number;
  instagramClicksPrevYear: number;
  contactFormSubmitted: number;
};

export async function getFunnelStats(days = 30): Promise<FunnelStats> {
  const [{ results }, prevYear] = await Promise.all([
    runHogQLQuery(`
      SELECT event, count(DISTINCT person_id) AS people
      FROM events
      WHERE event IN ('form_started', 'lead_form_completed', 'checkout_started', 'purchase_completed', 'whatsapp_click', 'instagram_click', 'contact_form_submitted')
        AND timestamp > now() - INTERVAL ${days} DAY
        AND ${EXCLUDE_LOCALHOST_SQL}
      GROUP BY event
    `),
    runHogQLQuery(`
      SELECT event, count(DISTINCT person_id) AS people
      FROM events
      WHERE event IN ('whatsapp_click', 'instagram_click')
        AND timestamp > now() - INTERVAL 1 YEAR - INTERVAL ${days} DAY
        AND timestamp <= now() - INTERVAL 1 YEAR
        AND ${EXCLUDE_LOCALHOST_SQL}
      GROUP BY event
    `),
  ]);

  const map = new Map((results as [string, number][]).map(([event, people]) => [event, people]));
  const prevYearMap = new Map((prevYear.results as [string, number][]).map(([event, people]) => [event, people]));
  return {
    formStarted: map.get("form_started") ?? 0,
    leadFormCompleted: map.get("lead_form_completed") ?? 0,
    checkoutStarted: map.get("checkout_started") ?? 0,
    purchaseCompleted: map.get("purchase_completed") ?? 0,
    whatsappClicks: map.get("whatsapp_click") ?? 0,
    whatsappClicksPrevYear: prevYearMap.get("whatsapp_click") ?? 0,
    instagramClicks: map.get("instagram_click") ?? 0,
    instagramClicksPrevYear: prevYearMap.get("instagram_click") ?? 0,
    contactFormSubmitted: map.get("contact_form_submitted") ?? 0,
  };
}

export type FormLinkClicks = {
  instagram: number;
  instagramPrevYear: number;
  instagramPeople: number;
  instagramStarted: number;
  instagramSent: number;
  instagramMobile: number;
  instagramDesktop: number;
  whatsapp: number;
  whatsappPrevYear: number;
  whatsappPeople: number;
  whatsappStarted: number;
  whatsappSent: number;
  whatsappMobile: number;
  whatsappDesktop: number;
  web: number;
  webPrevYear: number;
  webPeople: number;
  webStarted: number;
  webSent: number;
  webMobile: number;
  webDesktop: number;
  facebook: number;
  facebookPrevYear: number;
  facebookPeople: number;
  facebookStarted: number;
  facebookSent: number;
  facebookMobile: number;
  facebookDesktop: number;
};

const FORMULARIO_PATH_SQL = `(startsWith(properties.$pathname, '/formulario') OR startsWith(properties.$pathname, '/en/formulario'))`;
const FACEBOOK_FORM_CLICK_SQL = `((properties.utm_source IN ('facebook', 'fb', 'meta') OR properties.$current_url LIKE '%fbclid=%') AND (properties.utm_source IS NULL OR properties.utm_source = '' OR properties.utm_source NOT IN ('instagram', 'whatsapp')))`;
const WEB_FORM_CLICK_SQL = `((properties.utm_source IS NULL OR properties.utm_source = '' OR properties.utm_source NOT IN ('instagram', 'whatsapp')) AND NOT ${FACEBOOK_FORM_CLICK_SQL})`;
const FORM_SOURCE_SQL = `coalesce(nullIf(properties.source, ''), nullIf(properties.utm_source, ''))`;

export async function getFormLinkClicks(days = 30): Promise<FormLinkClicks> {
  const [{ results }, started, prevYear, sent] = await Promise.all([
    runHogQLQuery(`
      SELECT
        countIf(properties.utm_source = 'instagram') AS instagram,
        countIf(properties.utm_source = 'whatsapp') AS whatsapp,
        countIf(${WEB_FORM_CLICK_SQL}) AS web,
        countIf(${FACEBOOK_FORM_CLICK_SQL}) AS facebook,
        count(DISTINCT if(properties.utm_source = 'instagram', person_id, NULL)) AS instagram_people,
        count(DISTINCT if(properties.utm_source = 'whatsapp', person_id, NULL)) AS whatsapp_people,
        count(DISTINCT if(${WEB_FORM_CLICK_SQL}, person_id, NULL)) AS web_people,
        count(DISTINCT if(${FACEBOOK_FORM_CLICK_SQL}, person_id, NULL)) AS facebook_people,
        count(DISTINCT if(properties.utm_source = 'instagram' AND properties.$device_type = 'Mobile', person_id, NULL)) AS instagram_mobile,
        count(DISTINCT if(properties.utm_source = 'instagram' AND (properties.$device_type IS NULL OR properties.$device_type != 'Mobile'), person_id, NULL)) AS instagram_desktop,
        count(DISTINCT if(properties.utm_source = 'whatsapp' AND properties.$device_type = 'Mobile', person_id, NULL)) AS whatsapp_mobile,
        count(DISTINCT if(properties.utm_source = 'whatsapp' AND (properties.$device_type IS NULL OR properties.$device_type != 'Mobile'), person_id, NULL)) AS whatsapp_desktop,
        count(DISTINCT if(${WEB_FORM_CLICK_SQL} AND properties.$device_type = 'Mobile', person_id, NULL)) AS web_mobile,
        count(DISTINCT if(${WEB_FORM_CLICK_SQL} AND (properties.$device_type IS NULL OR properties.$device_type != 'Mobile'), person_id, NULL)) AS web_desktop,
        count(DISTINCT if(${FACEBOOK_FORM_CLICK_SQL} AND properties.$device_type = 'Mobile', person_id, NULL)) AS facebook_mobile,
        count(DISTINCT if(${FACEBOOK_FORM_CLICK_SQL} AND (properties.$device_type IS NULL OR properties.$device_type != 'Mobile'), person_id, NULL)) AS facebook_desktop
      FROM events
      WHERE event = '$pageview'
        AND timestamp > now() - INTERVAL ${days} DAY
        AND ${FORMULARIO_PATH_SQL}
        AND ${EXCLUDE_LOCALHOST_SQL}
    `),
    runHogQLQuery(`
      SELECT
        count(DISTINCT if(properties.source = 'instagram', person_id, NULL)) AS instagram,
        count(DISTINCT if(properties.source = 'whatsapp', person_id, NULL)) AS whatsapp,
        count(DISTINCT if(properties.source = 'web' OR properties.source IS NULL OR properties.source = '', person_id, NULL)) AS web,
        count(DISTINCT if(properties.source = 'facebook', person_id, NULL)) AS facebook
      FROM events
      WHERE event = 'form_started'
        AND timestamp > now() - INTERVAL ${days} DAY
        AND ${EXCLUDE_LOCALHOST_SQL}
    `),
    runHogQLQuery(`
      SELECT
        countIf(properties.utm_source = 'instagram') AS instagram,
        countIf(properties.utm_source = 'whatsapp') AS whatsapp,
        countIf(${WEB_FORM_CLICK_SQL}) AS web,
        countIf(${FACEBOOK_FORM_CLICK_SQL}) AS facebook
      FROM events
      WHERE event = '$pageview'
        AND timestamp > now() - INTERVAL 1 YEAR - INTERVAL ${days} DAY
        AND timestamp <= now() - INTERVAL 1 YEAR
        AND ${FORMULARIO_PATH_SQL}
        AND ${EXCLUDE_LOCALHOST_SQL}
    `),
    runHogQLQuery(`
      SELECT
        countIf(${FORM_SOURCE_SQL} = 'instagram') AS instagram,
        countIf(${FORM_SOURCE_SQL} = 'whatsapp') AS whatsapp,
        countIf(${FORM_SOURCE_SQL} = 'web') AS web,
        countIf(${FORM_SOURCE_SQL} = 'facebook') AS facebook
      FROM events
      WHERE event = 'lead_form_completed'
        AND timestamp > now() - INTERVAL ${days} DAY
        AND ${EXCLUDE_LOCALHOST_SQL}
    `),
  ]);

  const row = (results[0] as number[]) ?? Array(16).fill(0);
  const startedRow = (started.results[0] as number[]) ?? [0, 0, 0, 0];
  const prevRow = (prevYear.results[0] as number[]) ?? [0, 0, 0, 0];
  const sentRow = (sent.results[0] as number[]) ?? [0, 0, 0, 0];
  return {
    instagram: row[0] ?? 0,
    instagramPrevYear: prevRow[0] ?? 0,
    instagramPeople: row[4] ?? 0,
    instagramStarted: startedRow[0] ?? 0,
    instagramSent: sentRow[0] ?? 0,
    instagramMobile: row[8] ?? 0,
    instagramDesktop: row[9] ?? 0,
    whatsapp: row[1] ?? 0,
    whatsappPrevYear: prevRow[1] ?? 0,
    whatsappPeople: row[5] ?? 0,
    whatsappStarted: startedRow[1] ?? 0,
    whatsappSent: sentRow[1] ?? 0,
    whatsappMobile: row[10] ?? 0,
    whatsappDesktop: row[11] ?? 0,
    web: row[2] ?? 0,
    webPrevYear: prevRow[2] ?? 0,
    webPeople: row[6] ?? 0,
    webStarted: startedRow[2] ?? 0,
    webSent: sentRow[2] ?? 0,
    webMobile: row[12] ?? 0,
    webDesktop: row[13] ?? 0,
    facebook: row[3] ?? 0,
    facebookPrevYear: prevRow[3] ?? 0,
    facebookPeople: row[7] ?? 0,
    facebookStarted: startedRow[3] ?? 0,
    facebookSent: sentRow[3] ?? 0,
    facebookMobile: row[14] ?? 0,
    facebookDesktop: row[15] ?? 0,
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
        AND ${EXCLUDE_LOCALHOST_SQL}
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
      AND (
        coalesce(e.properties.$host, '') NOT LIKE '%localhost%'
        AND coalesce(e.properties.$host, '') NOT LIKE '127.0.0.1%'
        AND coalesce(e.properties.$current_url, '') NOT LIKE '%localhost%'
      )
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

export type RevenueStats = {
  revenue: number;
  purchases: number;
  revenuePrevYear: number;
  purchasesPrevYear: number;
};

export async function getRevenueStats(days = 30): Promise<RevenueStats> {
  const { results } = await runHogQLQuery(`
    SELECT
      sumIf(toFloat(properties.revenue), timestamp > now() - INTERVAL ${days} DAY) AS revenue,
      countIf(timestamp > now() - INTERVAL ${days} DAY) AS purchases,
      sumIf(toFloat(properties.revenue), timestamp > now() - INTERVAL 1 YEAR - INTERVAL ${days} DAY AND timestamp <= now() - INTERVAL 1 YEAR) AS revenue_prev_year,
      countIf(timestamp > now() - INTERVAL 1 YEAR - INTERVAL ${days} DAY AND timestamp <= now() - INTERVAL 1 YEAR) AS purchases_prev_year
    FROM events
    WHERE event = 'purchase_completed'
      AND timestamp > now() - INTERVAL 1 YEAR - INTERVAL ${days} DAY
      AND ${EXCLUDE_LOCALHOST_SQL}
  `);

  const row = (results[0] as [number | null, number, number | null, number]) ?? [0, 0, 0, 0];
  return {
    revenue: row[0] ?? 0,
    purchases: row[1] ?? 0,
    revenuePrevYear: row[2] ?? 0,
    purchasesPrevYear: row[3] ?? 0,
  };
}

export type DailyCount = { date: string; count: number };

function formatLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function assertIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error("Fecha inválida");
  }
}

async function getDailyCountsRange(
  event: string,
  start: string,
  end: string,
  excludeInternalPaths = false
): Promise<DailyCount[]> {
  assertIsoDate(start);
  assertIsoDate(end);

  const { results } = await runHogQLQuery(`
    SELECT toDate(timestamp) AS day, count() AS count
    FROM events
    WHERE event = '${event}'
      AND timestamp >= toDateTime('${start} 00:00:00')
      AND timestamp < toDateTime('${end} 00:00:00') + INTERVAL 1 DAY
      AND ${EXCLUDE_LOCALHOST_SQL}
      ${excludeInternalPaths ? `AND ${EXCLUDE_INTERNAL_PATHS_SQL}` : ""}
    GROUP BY day
    ORDER BY day
  `);

  const countByDay = new Map(
    (results as [string, number][]).map(([day, count]) => [String(day).slice(0, 10), count])
  );

  const out: DailyCount[] = [];
  const cursor = new Date(`${start}T00:00:00`);
  const last = new Date(`${end}T00:00:00`);
  while (cursor <= last) {
    const key = formatLocalDate(cursor);
    out.push({ date: key, count: countByDay.get(key) ?? 0 });
    cursor.setDate(cursor.getDate() + 1);
  }
  return out;
}

export function getMetricsMonthRange(monthsBack = 11) {
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth() - monthsBack, 1);
  return { start: formatLocalDate(start), end: formatLocalDate(today) };
}

export async function getDailyPageviewsRange(start: string, end: string): Promise<DailyCount[]> {
  return getDailyCountsRange("$pageview", start, end, true);
}

export async function getDailyLeadsRange(start: string, end: string): Promise<DailyCount[]> {
  return getDailyCountsRange("lead_form_completed", start, end);
}

export type FormCtaClicks = {
  hero: number;
  nav: number;
  navMobile: number;
  landingHero: number;
  landingPrice: number;
  landingFinal: number;
  landingSticky: number;
  total: number;
  people: number;
};

const LANDING_PATH_SQL = `(
  startsWith(properties.$pathname, '/programa-de-90-dias')
  OR startsWith(properties.$pathname, '/en/programa-de-90-dias')
  OR startsWith(properties.$pathname, '/landing')
  OR startsWith(properties.$pathname, '/en/landing')
)`;

export type LandingConversion = {
  views: number;
  people: number;
  ctaPeople: number;
  formPeople: number;
};

export async function getLandingConversion(days = 30): Promise<LandingConversion> {
  const [{ results: views }, cta, form] = await Promise.all([
    runHogQLQuery(`
      SELECT count() AS views, count(DISTINCT person_id) AS people
      FROM events
      WHERE event = '$pageview'
        AND timestamp > now() - INTERVAL ${days} DAY
        AND ${LANDING_PATH_SQL}
        AND ${EXCLUDE_LOCALHOST_SQL}
    `),
    runHogQLQuery(`
      SELECT count(DISTINCT person_id) AS people
      FROM events
      WHERE timestamp > now() - INTERVAL ${days} DAY
        AND ${EXCLUDE_LOCALHOST_SQL}
        AND (
          event = 'landing_premium_cta'
          OR (event = 'form_cta_click' AND startsWith(properties.location, 'landing_'))
        )
    `),
    runHogQLQuery(`
      SELECT count(DISTINCT person_id) AS people
      FROM events
      WHERE event = '$pageview'
        AND timestamp > now() - INTERVAL ${days} DAY
        AND ${FORMULARIO_PATH_SQL}
        AND properties.$current_url LIKE '%program=premium-90-dias%'
        AND ${EXCLUDE_LOCALHOST_SQL}
    `),
  ]);

  const viewRow = (views[0] as number[]) ?? [0, 0];
  const ctaRow = (cta.results[0] as number[]) ?? [0];
  const formRow = (form.results[0] as number[]) ?? [0];
  return {
    views: viewRow[0] ?? 0,
    people: viewRow[1] ?? 0,
    ctaPeople: ctaRow[0] ?? 0,
    formPeople: formRow[0] ?? 0,
  };
}

export async function getFormCtaClicks(days = 30): Promise<FormCtaClicks> {
  const { results } = await runHogQLQuery(`
    SELECT
      countIf(properties.location = 'hero') AS hero,
      countIf(properties.location = 'nav') AS nav,
      countIf(properties.location = 'nav_mobile') AS nav_mobile,
      countIf(properties.location = 'landing_hero') AS landing_hero,
      countIf(properties.location = 'landing_price') AS landing_price,
      countIf(properties.location = 'landing_final') AS landing_final,
      countIf(properties.location = 'landing_sticky') AS landing_sticky,
      count() AS total,
      count(DISTINCT person_id) AS people
    FROM events
    WHERE event = 'form_cta_click'
      AND timestamp > now() - INTERVAL ${days} DAY
      AND ${EXCLUDE_LOCALHOST_SQL}
  `);

  const row = (results[0] as number[]) ?? [0, 0, 0, 0, 0, 0, 0, 0, 0];
  return {
    hero: row[0] ?? 0,
    nav: row[1] ?? 0,
    navMobile: row[2] ?? 0,
    landingHero: row[3] ?? 0,
    landingPrice: row[4] ?? 0,
    landingFinal: row[5] ?? 0,
    landingSticky: row[6] ?? 0,
    total: row[7] ?? 0,
    people: row[8] ?? 0,
  };
}
