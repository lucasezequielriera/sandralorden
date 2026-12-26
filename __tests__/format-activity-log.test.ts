import { describe, expect, it } from "vitest";
import { formatActivityLog } from "@/lib/format-activity-log";

describe("formatActivityLog", () => {
  it("traduce una visita a la landing premium", () => {
    expect(
      formatActivityLog(
        "Funnel event",
        "event:landing_premium_view;stage:landing_premium;plan:premium_90d;locale:en;email:"
      )
    ).toEqual({
      title: "Visitó la landing del programa",
      detail: "Programa premium de 90 días · en inglés",
    });
  });

  it("traduce el inicio de un pago con email", () => {
    expect(
      formatActivityLog(
        "Funnel event",
        "event:checkout_started;stage:checkout;plan:premium_90d;locale:es;email:ana@example.com"
      )
    ).toEqual({
      title: "Empezó un pago",
      detail: "Programa premium de 90 días · en español · ana@example.com",
    });
  });

  it("deja legibles los inicios de sesión", () => {
    expect(formatActivityLog("Inicio de sesión", "sandra@example.com")).toEqual({
      title: "Inicio de sesión",
      detail: "sandra@example.com",
    });
  });

  it("oculta identificadores internos de Stripe", () => {
    expect(
      formatActivityLog(
        "Pago confirmado",
        "Ana (ana@example.com) — Programa Premium 90 días — stripe_event:evt_123"
      )
    ).toEqual({
      title: "Pago confirmado",
      detail: "Ana (ana@example.com) — Programa Premium 90 días",
    });
  });
});
