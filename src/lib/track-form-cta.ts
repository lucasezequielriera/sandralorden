import posthog from "posthog-js";

export type FormCtaLocation =
  | "hero"
  | "nav"
  | "nav_mobile"
  | "landing_hero"
  | "landing_price"
  | "landing_final"
  | "landing_sticky";

export function trackFormCta(location: FormCtaLocation) {
  posthog.capture("form_cta_click", { location });
}
