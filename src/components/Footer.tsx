"use client";

import { useTranslations } from "next-intl";
import posthog from "posthog-js";
import { Link } from "@/i18n/navigation";

export default function Footer() {
  const t = useTranslations("Footer");
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-rosa-100 pt-6 pb-2 sm:pt-8 sm:pb-3" role="contentinfo">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
        <div className="flex flex-col items-center gap-8 md:flex-row md:justify-between">
          {/* Logo */}
          <div className="text-center md:text-left">
            <Link
              href={{ pathname: "/", hash: "inicio" }}
              className="font-[family-name:var(--font-allison)] text-4xl text-warm-dark"
            >
              Sandra Lorden
            </Link>
            <p className="mt-1 text-xs text-warm-dark/70">
              {t("subtitle")}
            </p>
          </div>

          {/* Social */}
          <div className="flex flex-col items-center gap-2 md:items-end">
            <a
              href="https://www.instagram.com/sandralorden"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => posthog.capture("instagram_click", { account: "sandralorden", location: "footer" })}
              className="flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs text-warm-dark shadow-[0_8px_18px_-12px_rgba(61,44,44,0.45)] transition-all duration-300 hover:bg-rosa-200"
              aria-label={t("ariaIgPersonal")}
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069ZM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0Zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881Z" />
              </svg>
              @sandralorden
            </a>
            <a
              href="https://www.instagram.com/sandralordenfit"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => posthog.capture("instagram_click", { account: "sandralordenfit", location: "footer" })}
              className="flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs text-warm-dark shadow-[0_8px_18px_-12px_rgba(61,44,44,0.45)] transition-all duration-300 hover:bg-rosa-200"
              aria-label={t("ariaIgPro")}
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069ZM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0Zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881Z" />
              </svg>
              @sandralordenfit
            </a>
          </div>
        </div>

        <div className="mt-4 border-t border-warm-dark/15 pt-3 sm:mt-5 sm:pt-4">
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row sm:gap-4">
            <p className="text-xs text-warm-dark/70">
              &copy; {currentYear} Sandra Lorden. {t("rights")}
            </p>
            <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-xs text-warm-dark sm:justify-end sm:text-right">
              <Link href="/privacidad" className="transition-colors duration-300 hover:text-rosa-500">{t("privacyPolicy")}</Link>
              <span className="text-warm-dark/40" aria-hidden="true">·</span>
              <Link href="/aviso-legal" className="transition-colors duration-300 hover:text-rosa-500">{t("legalNotice")}</Link>
              <span className="text-warm-dark/40" aria-hidden="true">·</span>
              <Link href="/cookies" className="transition-colors duration-300 hover:text-rosa-500">{t("cookiePolicy")}</Link>
              <span className="text-warm-dark/40" aria-hidden="true">·</span>
              <Link href="/media-kit" className="transition-colors duration-300 hover:text-rosa-500">{t("mediaKit")}</Link>
            </p>
          </div>
          <p className="mt-10 text-center text-[0.65rem] uppercase tracking-[0.08em] text-warm-dark/70">
            {t("madeBy")}{" "}
            <a
              href="https://www.lucasriera.com"
              target="_blank"
              rel="author noopener noreferrer"
              className="text-warm-dark transition-colors hover:text-rosa-500"
            >
              Lucas Riera
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
