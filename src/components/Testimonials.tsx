"use client";

import { useRef } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";

export default function Testimonials() {
  const t = useTranslations("Testimonials");
  const scrollerRef = useRef<HTMLDivElement>(null);

  const testimonials = [
    {
      name: t("t1Name"),
      service: t("t1Service"),
      text: t("t1Text"),
      instagram: "https://www.instagram.com/p/DRMYcFQjErz/",
    },
    {
      name: t("t2Name"),
      service: t("t2Service"),
      text: t("t2Text"),
      instagram: "https://www.instagram.com/p/DMpYy2ltDr4/",
    },
    {
      name: t("t3Name"),
      service: t("t3Service"),
      text: t("t3Text"),
      instagram: "https://www.instagram.com/p/DLo9bq9tj0g/",
    },
    {
      name: t("t4Name"),
      service: t("t4Service"),
      text: t("t4Text"),
      instagram: "https://www.instagram.com/p/DKtyGmXNDWs/",
    },
    {
      name: t("t5Name"),
      service: t("t5Service"),
      text: t("t5Text"),
      instagram: "https://www.instagram.com/p/DJTV_A9NWA1/",
    },
    {
      name: t("t6Name"),
      service: t("t6Service"),
      text: t("t6Text"),
      instagram: "https://www.instagram.com/p/C9mEOnfNvvr/",
    },
  ];

  function scrollCards(direction: number) {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * Math.round(el.clientWidth * 0.72), behavior: "smooth" });
  }

  return (
    <section id="testimonios" className="relative overflow-hidden bg-crema py-16 sm:py-20" aria-labelledby="testimonials-heading">
      <div className="pointer-events-none absolute top-0 left-0 h-80 w-full sm:h-[28rem] lg:hidden" aria-hidden="true">
        <Image
          src="/images/IMG_0832.JPG"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-[48%_36%]"
          style={{
            WebkitMaskImage:
              "linear-gradient(to right, #000 0%, #000 52%, transparent 100%), linear-gradient(to bottom, #000 58%, transparent 100%)",
            maskImage:
              "linear-gradient(to right, #000 0%, #000 52%, transparent 100%), linear-gradient(to bottom, #000 58%, transparent 100%)",
            WebkitMaskComposite: "source-in",
            maskComposite: "intersect",
          }}
        />
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[58%] lg:block" aria-hidden="true">
        <Image
          src="/images/IMG_0832.JPG"
          alt=""
          fill
          sizes="58vw"
          className="object-cover object-[58%_42%]"
          style={{
            WebkitMaskImage:
              "linear-gradient(to right, #000 0%, #000 52%, rgba(0,0,0,0.35) 74%, transparent 100%)",
            maskImage:
              "linear-gradient(to right, #000 0%, #000 52%, rgba(0,0,0,0.35) 74%, transparent 100%)",
          }}
        />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
        <div className="pt-44 sm:pt-56 lg:ml-auto lg:w-[48%] lg:pt-4">
            <p className="mb-4 flex items-center gap-4">
              <span className="h-px w-8 bg-warm-gray-300 sm:w-12" aria-hidden="true" />
              <span className="inline-block w-fit rounded-full bg-rosa-100 px-2 py-0.5 text-[0.45rem] font-medium uppercase tracking-[0.1em] text-rosa-500 sm:px-2.5 sm:py-1 sm:text-[0.52rem] sm:tracking-[0.12em]">
                {t("sectionLabel")}
              </span>
              <span className="h-px w-8 bg-warm-gray-300 sm:w-12" aria-hidden="true" />
            </p>
            <h2 id="testimonials-heading" className="max-w-xl text-warm-dark leading-[1.05]">
              <span className="block font-[family-name:var(--font-playfair)] text-[2rem] font-normal tracking-[-0.02em] sm:text-4xl md:text-[2.75rem]">
                {t("titleStart")}
              </span>
              <span className="-mt-1 block font-[family-name:var(--font-allison)] text-[2.6rem] leading-none text-rosa-400 sm:text-[3.1rem] md:text-[3.6rem]">
                {t("titleHighlight")}
              </span>
            </h2>
            <p className="mt-4 max-w-md font-[family-name:var(--font-body)] text-sm font-medium leading-relaxed text-warm-gray-500 sm:text-[0.95rem]">
              {t("description")}
            </p>
            <div className="mt-6 flex gap-2">
              <button
                type="button"
                onClick={() => scrollCards(-1)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-warm-gray-200 bg-white text-warm-dark shadow-sm transition-colors hover:border-warm-gray-300"
                aria-label={t("ariaPrev")}
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 6 9 12l6 6" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => scrollCards(1)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-warm-gray-200 bg-white text-warm-dark shadow-sm transition-colors hover:border-warm-gray-300"
                aria-label={t("ariaNext")}
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m9 6 6 6-6 6" />
                </svg>
              </button>
            </div>
          </div>

        <div
          ref={scrollerRef}
          className="relative z-10 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pt-3 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {testimonials.map((item) => (
            <article
              key={item.name}
              className="flex w-[min(100%,19.5rem)] shrink-0 snap-start flex-col rounded-2xl border border-warm-gray-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg sm:w-[22rem] sm:p-6"
            >
              <p className="flex-1 font-[family-name:var(--font-playfair)] text-sm leading-relaxed text-warm-dark">
                “{item.text}”
              </p>
              <div className="mt-5 flex items-end justify-between gap-3">
                <div>
                  <p className="font-[family-name:var(--font-body)] text-sm font-medium text-warm-dark">{item.name}</p>
                  <p className="mt-0.5 font-[family-name:var(--font-body)] text-xs text-warm-gray-400">{item.service}</p>
                </div>
                <a
                  href={item.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 text-rosa-400 transition-colors hover:text-rosa-500"
                  aria-label={t("ariaInstagram", { name: item.name })}
                >
                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069ZM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0Zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881Z" />
                  </svg>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
