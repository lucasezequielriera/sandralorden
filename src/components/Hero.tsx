"use client";

import { useEffect, useRef } from "react";
import { m } from "framer-motion";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { MEDIA_LOGOS } from "@/lib/press-items";
import { trackFormCta } from "@/lib/track-form-cta";

const videoStyle: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  width: "100%",
  height: "100%",
  objectFit: "cover",
};

export default function Hero() {
  const t = useTranslations("Hero");
  const desktopRef = useRef<HTMLVideoElement>(null);
  const mobileRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const playVisible = () => {
      const isMobile = window.innerWidth < 768;
      [
        { ref: mobileRef, show: isMobile },
        { ref: desktopRef, show: !isMobile },
      ].forEach(({ ref, show }) => {
        if (!ref.current) return;
        if (show) {
          ref.current.preload = "auto";
          ref.current.style.display = "block";
          ref.current.play().catch(() => {});
        } else {
          ref.current.pause();
          ref.current.style.display = "none";
          ref.current.preload = "none";
        }
      });
    };
    playVisible();
    window.addEventListener("resize", playVisible, { passive: true });
    return () => window.removeEventListener("resize", playVisible);
  }, []);

  return (
    <>
      <section
        id="inicio"
        className="relative flex items-center overflow-hidden bg-crema min-h-[90svh] pt-24 pb-28 sm:pt-28 sm:pb-32"
      >
        <div className="hero-video-fade" aria-hidden>
          <video ref={desktopRef} loop muted playsInline preload="none" aria-hidden="true" style={videoStyle}>
            <source src="/videos/hero-bg.mp4" type="video/mp4" />
          </video>
          <video ref={mobileRef} loop muted playsInline preload="none" aria-hidden="true" style={videoStyle}>
            <source src="/videos/hero-bg-mobile.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-white/20" />
        </div>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-crema/70 min-[960px]:hidden" />

        <div className="relative z-10 w-full px-4 sm:px-6 text-center min-[960px]:pl-8 min-[960px]:text-left lg:pl-12">
          <m.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="inline-block w-fit rounded-full bg-rosa-100 px-2.5 py-1 text-[0.5rem] tracking-[0.12em] sm:px-3.5 sm:py-1.5 sm:text-[0.68rem] sm:tracking-[0.16em] uppercase text-rosa-500 font-medium mb-1 sm:mb-1.5"
          >
            {t("subtitle")}
          </m.p>

          <m.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="whitespace-nowrap font-[family-name:var(--font-allison)] text-[clamp(3.4rem,15vw,6.25rem)] min-[960px]:text-[clamp(3rem,12vw,8.5rem)] tracking-tight text-white min-[960px]:text-warm-dark leading-none"
          >
            {t("firstName")} {t("lastName")}
            <span className="sr-only">{t("h1Detail")}</span>
          </m.h1>

          <m.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.7 }}
            className="mt-6 sm:mt-8 max-w-xl min-[960px]:max-w-sm mx-auto min-[960px]:mx-0 font-[family-name:var(--font-body)] text-sm sm:text-[0.95rem] font-medium text-white min-[960px]:text-warm-gray-500 leading-relaxed px-2 min-[960px]:px-0"
          >
            {t("description")}
          </m.p>

          <m.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.9 }}
            className="mt-8 sm:mt-12 flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center min-[960px]:justify-start px-4 sm:px-0"
          >
            <Link
              href="/formulario"
              onClick={() => trackFormCta("hero")}
              className="inline-flex cursor-pointer items-center justify-center rounded-full bg-rosa-400 px-7 py-3.5 text-sm font-bold uppercase tracking-[0.12em] text-white shadow-[0_12px_28px_-14px_rgba(184,92,122,0.95)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-rosa-500 hover:shadow-lg"
            >
              {t("ctaPrimary")}
            </Link>
            <a
              href="#sobre-mi"
              className="inline-flex items-center justify-center rounded-full border border-warm-gray-200 bg-white px-7 py-3.5 text-sm font-medium uppercase tracking-[0.12em] text-rosa-500 shadow-[0_8px_18px_-12px_rgba(61,44,44,0.45)] transition-all duration-300 hover:bg-rosa-50"
            >
              {t("ctaSecondary")}
            </a>
          </m.div>
        </div>

        <div
          className="absolute inset-x-0 bottom-0 z-10 flex items-center gap-4 overflow-hidden bg-rosa-50/90 py-4 pl-4 sm:gap-8 sm:py-5 sm:pl-6 lg:pl-12"
          aria-label={t("logoStripLabel")}
        >
          <p className="w-max max-w-[7.75rem] shrink-0 font-[family-name:var(--font-allison)] text-[1.45rem] leading-[0.85] text-rosa-400 [-webkit-text-stroke:0.7px_currentColor] sm:max-w-[9.25rem] sm:text-[1.65rem]">
            {t("logoStripLeadLine1")}
            <br />
            {t("logoStripLeadLine2")}
          </p>
          <div className="min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_92%,transparent)]">
          <div className="hero-logo-marquee flex w-max items-center">
            {[0, 1].map((copy) => (
              <ul key={copy} className="flex items-center gap-12 sm:gap-16 md:gap-20 pr-12 sm:pr-16 md:pr-20" aria-hidden={copy === 1}>
                {MEDIA_LOGOS.map((logo) => (
                  <li key={`${copy}-${logo.name}`} className="shrink-0">
                    <Image
                      src={logo.src}
                      alt={copy === 0 ? logo.name : ""}
                      width={128}
                      height={48}
                      className="h-6 sm:h-7 w-auto max-w-[7.5rem] object-contain opacity-70"
                    />
                  </li>
                ))}
              </ul>
            ))}
          </div>
          </div>
        </div>

      </section>

    </>
  );
}
