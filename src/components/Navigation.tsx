"use client";

import { useState, useEffect, useRef, useCallback, useTransition } from "react";
import { m, AnimatePresence } from "framer-motion";
import { useTranslations, useLocale } from "next-intl";
import { Link, useRouter, usePathname } from "@/i18n/navigation";
import { trackFormCta } from "@/lib/track-form-cta";

type HashNavLink = { type: "hash"; hash: string; label: string };
type RouteNavLink = { type: "route"; href: "/media-kit" | "/servicios"; label: string };
type NavLink = HashNavLink | RouteNavLink;

function navLinkKey(link: NavLink): string {
  return link.type === "hash" ? link.hash : link.href;
}

export default function Navigation() {
  const t = useTranslations("Navigation");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isHome = pathname === "/";
  const clearAtTop = isHome || pathname === "/servicios";
  const otherLocale = locale === "es" ? "en" : "es";
  const otherLabel = locale === "es" ? "EN" : "ES";

  function switchLocale() {
    startTransition(() => {
      router.replace(pathname, { locale: otherLocale });
    });
  }

  const navLinks: NavLink[] = [
    { type: "hash", hash: "inicio", label: t("home") },
    { type: "route", href: "/servicios", label: t("services") },
    { type: "route", href: "/media-kit", label: t("mediaKit") },
  ];

  const navLinkClassName =
    "text-sm font-medium text-warm-gray-500 transition-colors duration-300 hover:text-warm-dark relative group";

  function renderNavLink(link: NavLink, onClick?: () => void, mobile = false) {
    const className = mobile
      ? "block rounded-lg px-4 py-2.5 text-sm font-medium tracking-wide text-warm-dark transition-colors hover:bg-rosa-50 hover:text-rosa-500"
      : navLinkClassName;

    if (link.type === "route") {
      return (
        <Link key={navLinkKey(link)} href={link.href} className={className} onClick={onClick}>
          {link.label}
          {!mobile && (
            <span className="absolute -bottom-1 left-0 w-0 h-[1.5px] bg-rosa-300 transition-all duration-300 group-hover:w-full" />
          )}
        </Link>
      );
    }

    if (isHome) {
      return (
        <a key={navLinkKey(link)} href={`#${link.hash}`} className={className} onClick={onClick}>
          {link.label}
          {!mobile && (
            <span className="absolute -bottom-1 left-0 w-0 h-[1.5px] bg-rosa-300 transition-all duration-300 group-hover:w-full" />
          )}
        </a>
      );
    }

    return (
      <Link
        key={navLinkKey(link)}
        href={{ pathname: "/", hash: link.hash }}
        className={className}
        onClick={onClick}
      >
        {link.label}
        {!mobile && (
          <span className="absolute -bottom-1 left-0 w-0 h-[1.5px] bg-rosa-300 transition-all duration-300 group-hover:w-full" />
        )}
      </Link>
    );
  }

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const menuToggleRef = useRef<HTMLButtonElement>(null);

  const trapFocus = useCallback((e: KeyboardEvent) => {
    if (e.key === "Escape") {
      setIsMobileMenuOpen(false);
      menuToggleRef.current?.focus();
      return;
    }
    if (e.key !== "Tab") return;
    const container = mobileMenuRef.current;
    if (!container) return;
    const focusable = container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first) { e.preventDefault(); last.focus(); }
    } else {
      if (document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const closeOnOutside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (mobileMenuRef.current?.contains(target)) return;
      if (menuToggleRef.current?.contains(target)) return;
      setIsMobileMenuOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutside);
    return () => document.removeEventListener("pointerdown", closeOnOutside);
  }, [isMobileMenuOpen]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    document.addEventListener("keydown", trapFocus);
    requestAnimationFrame(() => {
      const container = mobileMenuRef.current;
      const first = container?.querySelector<HTMLElement>('a[href], button:not([disabled])');
      first?.focus();
    });
    return () => document.removeEventListener("keydown", trapFocus);
  }, [isMobileMenuOpen, trapFocus]);

  const solidBar = isScrolled || !clearAtTop;
  const logoClassName = `whitespace-nowrap font-[family-name:var(--font-allison)] text-2xl sm:text-4xl leading-none ${
    !solidBar && pathname !== "/servicios" ? "text-white min-[960px]:text-warm-dark" : "text-warm-dark"
  }`;
  const iconColor = solidBar ? "text-warm-dark" : "text-white";
  const mobileChip = solidBar
    ? "border-warm-dark text-warm-dark [-webkit-text-fill-color:#3D2C2C]"
    : pathname === "/servicios"
      ? "border-warm-dark text-warm-dark [-webkit-text-fill-color:#3D2C2C] md:border-white md:text-white md:[-webkit-text-fill-color:#fff]"
      : "border-white text-white [-webkit-text-fill-color:#fff]";

  const logo = isHome ? (
    <a href="#inicio" className={logoClassName}>
      Sandra Lorden
    </a>
  ) : (
    <Link href="/" className={logoClassName}>
      Sandra Lorden
    </Link>
  );

  return (
    <m.nav
      aria-label={t("ariaNav")}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        solidBar
          ? "bg-crema shadow-[0_10px_28px_-8px_rgba(61,44,44,0.18)]"
          : "bg-transparent"
      }`}
    >
      <div className="w-full px-4 sm:px-6">
        <div className="relative flex h-14 sm:h-16 items-center">
          <button
            ref={menuToggleRef}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`relative flex h-8 w-8 items-center justify-center min-[960px]:hidden ${iconColor}`}
            aria-label={isMobileMenuOpen ? t("ariaCloseMenu") : t("ariaOpenMenu")}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
          >
            <m.span
              aria-hidden
              animate={isMobileMenuOpen ? { opacity: 0, rotate: 90 } : { opacity: 1, rotate: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute flex flex-col gap-1.5"
            >
              <span className="block h-[1.5px] w-6 bg-current" />
              <span className="block h-[1.5px] w-6 bg-current" />
              <span className="block h-[1.5px] w-6 bg-current" />
            </m.span>
            <m.svg
              aria-hidden
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.6}
              strokeLinecap="round"
              animate={isMobileMenuOpen ? { opacity: 1, scale: 1, rotate: 0 } : { opacity: 0, scale: 0.6, rotate: -90 }}
              transition={{ duration: 0.25 }}
              className="absolute h-6 w-6"
            >
              <path d="M9 12h6" />
              <path d="M8 8.5v7" />
              <path d="M6 9.5v5" />
              <path d="M16 8.5v7" />
              <path d="M18 9.5v5" />
            </m.svg>
          </button>

          <div className="hidden items-center gap-5 min-[960px]:flex">
            {navLinks.map((link) => renderNavLink(link))}
          </div>

          <div className="absolute left-1/2 -translate-x-1/2">{logo}</div>

          <div className="ml-auto hidden items-center md:flex">
            <Link
              href="/formulario"
              onClick={() => trackFormCta("nav")}
              className="inline-flex cursor-pointer items-center rounded-full bg-rosa-400 px-5 py-2.5 text-sm font-bold text-white shadow-[0_12px_28px_-14px_rgba(184,92,122,0.95)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-rosa-500 hover:shadow-lg lg:px-6"
            >
              {t("cta")}
            </Link>
            <div
              aria-hidden={isScrolled}
              className={`flex items-center gap-2 overflow-hidden transition-[max-width,opacity,translate,padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isScrolled
                  ? "pointer-events-none max-w-0 translate-x-4 pl-0 opacity-0"
                  : "max-w-28 translate-x-0 pl-3 opacity-100"
              }`}
            >
              <button
                onClick={switchLocale}
                disabled={isPending || isScrolled}
                tabIndex={isScrolled ? -1 : 0}
                className={`flex h-9 w-9 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-full border text-xs font-semibold shadow-[0_8px_16px_-10px_rgba(61,44,44,0.45)] transition-colors disabled:opacity-50 ${mobileChip}`}
                aria-label={t("ariaLangSwitch")}
              >
                {otherLabel}
              </button>
              <Link
                href="/admin"
                tabIndex={isScrolled ? -1 : 0}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border shadow-[0_8px_16px_-10px_rgba(61,44,44,0.45)] transition-colors ${mobileChip}`}
                aria-label={t("ariaAdmin")}
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                </svg>
              </Link>
            </div>
          </div>

          <div
            aria-hidden={isScrolled}
            className={`ml-auto flex items-center gap-2 overflow-hidden transition-[max-width,opacity,translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:hidden ${
              isScrolled
                ? "pointer-events-none max-w-0 translate-x-4 opacity-0"
                : "max-w-24 translate-x-0 opacity-100"
            }`}
          >
            <button
              onClick={switchLocale}
              disabled={isPending || isScrolled}
              tabIndex={isScrolled ? -1 : 0}
              className={`flex h-8 w-8 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-full border text-[11px] font-semibold shadow-[0_8px_16px_-10px_rgba(61,44,44,0.45)] transition-colors disabled:opacity-50 ${mobileChip}`}
              aria-label={t("ariaLangSwitch")}
            >
              {otherLabel}
            </button>
            <Link
              href="/admin"
              tabIndex={isScrolled ? -1 : 0}
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border shadow-[0_8px_16px_-10px_rgba(61,44,44,0.45)] transition-colors ${mobileChip}`}
              aria-label={t("ariaAdmin")}
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
              </svg>
            </Link>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <m.div
            ref={mobileMenuRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={t("ariaOpenMenu")}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="absolute left-4 sm:left-6 top-full z-50 w-[min(18rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-rosa-100 bg-crema shadow-[0_18px_40px_-18px_rgba(61,44,44,0.28)]"
          >
            <div className="px-2 py-2">
              {navLinks.map((link) => (
                <div key={navLinkKey(link)}>
                  {renderNavLink(link, () => setIsMobileMenuOpen(false), true)}
                </div>
              ))}
              <Link
                href="/formulario"
                onClick={() => {
                  trackFormCta("nav_mobile");
                  setIsMobileMenuOpen(false);
                }}
                className="mt-1 inline-flex w-full cursor-pointer items-center justify-center rounded-full bg-rosa-400 px-4 py-2.5 text-sm font-bold text-white shadow-[0_12px_28px_-14px_rgba(184,92,122,0.95)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-rosa-500 hover:shadow-lg md:hidden"
              >
                {t("cta")}
              </Link>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </m.nav>
  );
}
