export type FormattedActivity = {
  title: string;
  detail: string;
};

const PLAN_LABELS: Record<string, string> = {
  premium_90d: "Programa premium de 90 días",
  monthly_50: "Plan mensual",
};

const LOCALE_LABELS: Record<string, string> = {
  es: "en español",
  en: "en inglés",
};

const FUNNEL_TITLES: Record<string, string> = {
  landing_premium_view: "Visitó la landing del programa",
  landing_premium_cta: "Pulsó el botón de la landing",
  checkout_started: "Empezó un pago",
  form_started: "Empezó el formulario",
  lead_form_completed: "Completó el formulario",
  purchase_completed: "Completó una compra",
  whatsapp_click: "Pulsó el botón de WhatsApp",
  contact_form_submitted: "Envió el formulario de contacto",
};

const WEBHOOK_STEP_TITLES: Record<string, string> = {
  checkout_core: "Pago registrado",
  checkout_access_email: "Email de acceso preparado",
  invoice_paid_core: "Renovación registrada",
  invoice_failed_core: "Fallo de cobro registrado",
  subscription_deleted_core: "Cancelación registrada",
};

const ACTION_TITLES: Record<string, string> = {
  "Funnel event": "Actividad en la web",
  "Webhook step": "Confirmación automática del pago",
  "Stripe checkout processed": "Pago procesado",
  "Cliente: email de acceso enviado": "Email de acceso enviado al cliente",
  "Pago confirmado (confirm fallback)": "Pago confirmado",
  "Sandra: pago confirmado (email)": "Aviso de pago enviado a Sandra",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pendiente",
  paid: "Pagado",
  cancelled: "Cancelado",
};

function parseKeyedDetails(details: string): Record<string, string> {
  const parsed: Record<string, string> = {};
  for (const part of details.split(";")) {
    const separator = part.indexOf(":");
    if (separator <= 0) continue;
    const key = part.slice(0, separator).trim();
    const value = part.slice(separator + 1).trim();
    if (key) parsed[key] = value;
  }
  return parsed;
}

function joinParts(parts: Array<string | undefined>): string {
  return parts.filter((part): part is string => Boolean(part && part.trim())).join(" · ");
}

function planLabel(plan: string | undefined): string | undefined {
  if (!plan) return undefined;
  return PLAN_LABELS[plan] ?? plan;
}

function localeLabel(locale: string | undefined): string | undefined {
  if (!locale) return undefined;
  return LOCALE_LABELS[locale] ?? locale;
}

function stripInternalMarkers(details: string): string {
  return details
    .replace(/\s*[—·]\s*stripe_event:[^\s]+/gi, "")
    .replace(/\s*stripe_event:[^\s;]+/gi, "")
    .replace(/\s*stripe_session:[^\s;]+/gi, "")
    .replace(/\s*access_mail:[^\s;]+/gi, "")
    .replace(/\s*sandra_payment_notify:[^\s;]+/gi, "")
    .replace(/\s*confirm_core:[^\s;]+/gi, "")
    .replace(/;?(?:email|plan|source|step):[^;]*/gi, "")
    .replace(/^[;\s·—]+|[;\s·—]+$/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function formatFunnel(details: string): FormattedActivity {
  const parsed = parseKeyedDetails(details);
  const eventName = parsed.event ?? "";
  const title = FUNNEL_TITLES[eventName] ?? "Actividad en la web";
  const detail = joinParts([
    planLabel(parsed.plan),
    localeLabel(parsed.locale),
    parsed.email || undefined,
  ]);
  return { title, detail };
}

function formatInvoiceStatus(details: string): string {
  return details.replace(/\s*→\s*(pending|paid|cancelled)\s*$/i, (_, status: string) => {
    return ` → ${STATUS_LABELS[status.toLowerCase()] ?? status}`;
  });
}

export function formatActivityLog(action: string, details = ""): FormattedActivity {
  const rawDetails = details.trim();

  if (action === "Funnel event" || rawDetails.startsWith("event:")) {
    return formatFunnel(rawDetails);
  }

  if (action === "Webhook step") {
    const parsed = parseKeyedDetails(rawDetails);
    return {
      title: WEBHOOK_STEP_TITLES[parsed.step ?? ""] ?? "Confirmación automática del pago",
      detail: "",
    };
  }

  const title = ACTION_TITLES[action] ?? action;
  const parsed = parseKeyedDetails(rawDetails);

  if (action === "Stripe checkout processed" || action === "Pago confirmado (confirm fallback)") {
    return {
      title,
      detail: joinParts([planLabel(parsed.plan), parsed.email || undefined]),
    };
  }

  if (
    action === "Cliente: email de acceso enviado" ||
    action === "Sandra: pago confirmado (email)"
  ) {
    return {
      title,
      detail: parsed.email || stripInternalMarkers(rawDetails),
    };
  }

  if (action === "Factura actualizada") {
    return { title, detail: formatInvoiceStatus(rawDetails) };
  }

  if (action === "Pago confirmado" || action === "Renovación cobrada" || action === "Pago fallido" || action === "Suscripción cancelada") {
    return { title, detail: stripInternalMarkers(rawDetails) };
  }

  return { title, detail: rawDetails };
}
