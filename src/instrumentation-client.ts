import posthog from "posthog-js";

function readStoredConsent(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("cookie-consent");
}

const consent = readStoredConsent();

posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
  api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
  defaults: "2026-05-30",
  person_profiles: "identified_only",
  opt_out_capturing_by_default: consent !== "all",
  session_recording: {
    maskAllInputs: true,
  },
});

if (typeof window !== "undefined") {
  window.addEventListener("cookie-consent-change", (e) => {
    const value = (e as CustomEvent<string>).detail;
    if (value === "all") {
      posthog.opt_in_capturing();
    } else {
      posthog.opt_out_capturing();
    }
  });
}
