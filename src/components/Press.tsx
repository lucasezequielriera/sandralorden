"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { PRESS_ITEMS, MEDIA_LOGOS, type PressItem } from "@/lib/press-items";

const CARD_PHOTOS = [
  "/images/IMG_1902.jpg",
  "/images/IMG_0427.JPG",
  "/images/IMG_6836.JPG",
  "/images/IMG_0832.JPG",
  "/images/IMG_6803.JPG",
  "/images/IMG_1632.JPG",
  "/images/IMG_8324.JPG",
];

function formatPressDate(iso: string, locale: string) {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (day === 1) {
    return date.toLocaleDateString(locale, { month: "long", year: "numeric" });
  }
  return date.toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" });
}

function photoFor(index: number) {
  return CARD_PHOTOS[index % CARD_PHOTOS.length];
}

export default function Press() {
  const t = useTranslations("Press");
  const locale = useLocale();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [showAll, setShowAll] = useState(false);
  const [panelHeight, setPanelHeight] = useState(0);

  function toggleAll() {
    const panel = panelRef.current;
    if (!showAll && panel) setPanelHeight(panel.scrollHeight);
    setShowAll((open) => !open);
  }

  function scrollCards(direction: number) {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * Math.round(el.clientWidth * 0.72), behavior: "smooth" });
  }

  return (
    <section id="prensa" className="overflow-hidden bg-crema py-16 sm:py-24" aria-labelledby="press-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-1 flex items-center justify-center gap-4 sm:mb-1.5">
            <span className="h-px w-8 bg-warm-gray-300 sm:w-12" aria-hidden="true" />
            <span className="inline-block w-fit rounded-full bg-rosa-100 px-2 py-0.5 text-[0.45rem] font-medium uppercase tracking-[0.1em] text-rosa-500 sm:px-2.5 sm:py-1 sm:text-[0.52rem] sm:tracking-[0.12em]">
              {t("sectionLabel")}
            </span>
            <span className="h-px w-8 bg-warm-gray-300 sm:w-12" aria-hidden="true" />
          </p>
          <h2 id="press-heading" className="text-warm-dark leading-[1.05]">
            <span className="block font-[family-name:var(--font-playfair)] text-[2rem] font-normal tracking-[-0.02em] sm:text-4xl md:text-[2.75rem]">
              {t("titleStart")}
            </span>
            <span className="-mt-1 block font-[family-name:var(--font-allison)] text-[2.6rem] leading-none text-rosa-400 sm:text-[3.1rem] md:text-[3.6rem]">
              {t("titleHighlight")}
            </span>
          </h2>
        </div>

        <div className="mt-8 overflow-x-auto sm:mt-10 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <ul className="mx-auto flex w-max items-center">
            {MEDIA_LOGOS.map((logo, index) => (
              <li key={logo.name} className="flex shrink-0 items-center">
                {index > 0 && <span className="mx-3 h-4 w-px shrink-0 bg-warm-gray-300 sm:mx-4" aria-hidden="true" />}
                <Image
                  src={logo.src}
                  alt={logo.name}
                  width={120}
                  height={36}
                  className="h-5 w-auto max-w-[5.25rem] object-contain sm:h-6"
                />
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mt-8 sm:mt-12">
          <button
            type="button"
            onClick={() => scrollCards(-1)}
            className="absolute top-1/2 left-0 z-10 hidden h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-warm-gray-200 bg-white text-warm-dark shadow-sm md:flex"
            aria-label={t("ariaPrev")}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 6 9 12l6 6" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => scrollCards(1)}
            className="absolute top-1/2 right-0 z-10 hidden h-10 w-10 translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-warm-gray-200 bg-white text-warm-dark shadow-sm md:flex"
            aria-label={t("ariaNext")}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="m9 6 6 6-6 6" />
            </svg>
          </button>

          <div
            ref={scrollerRef}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-1 pt-3 pb-6 md:px-8 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {PRESS_ITEMS.map((item, index) => (
              <PressCard
                key={item.url}
                item={item}
                photo={photoFor(index)}
                layout={index % 3 === 1 ? "split" : "photo"}
                readLabel={t("readArticle")}
                meta={`${formatPressDate(item.date, locale)} · ${item.place[locale === "en" ? "en" : "es"]}`}
              />
            ))}
          </div>
        </div>

        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={toggleAll}
            aria-expanded={showAll}
            className="inline-flex cursor-pointer items-center rounded-full bg-rosa-400 px-7 py-3.5 text-sm font-bold text-white shadow-[0_12px_28px_-14px_rgba(184,92,122,0.95)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-rosa-500 hover:shadow-lg lg:px-8"
          >
            {showAll ? t("seeLess") : t("seeAll")}
          </button>
        </div>

        <div
          ref={panelRef}
          inert={showAll ? undefined : true}
          aria-hidden={!showAll}
          className="overflow-hidden transition-[height,margin-top] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ height: showAll ? panelHeight : 0, marginTop: showAll ? "2rem" : 0 }}
        >
          <div
            className={`grid grid-cols-1 gap-3 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:grid-cols-2 ${
              showAll ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0"
            }`}
          >
              {PRESS_ITEMS.map((item) => (
                <a
                  key={`all-${item.url}`}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-2xl bg-white px-5 py-4 transition-shadow hover:shadow-md"
                >
                  <p className="font-[family-name:var(--font-playfair)] text-lg leading-none text-warm-dark">{item.name}</p>
                  <p className="mt-1.5 font-[family-name:var(--font-body)] text-xs font-medium text-warm-gray-400">
                    {formatPressDate(item.date, locale)}
                    <span aria-hidden="true"> · </span>
                    {item.place[locale === "en" ? "en" : "es"]}
                  </p>
                  <p className="mt-2 font-[family-name:var(--font-body)] text-sm font-medium leading-relaxed text-warm-gray-500">{item.title}</p>
                  <p className="mt-3 text-[0.7rem] font-medium tracking-[0.14em] text-warm-dark uppercase">{t("readArticle")} →</p>
                </a>
              ))}
            </div>
        </div>

        <ul className="mx-auto mt-12 flex max-w-4xl flex-col items-center justify-center gap-8 sm:mt-14 md:flex-row md:gap-8">
          <Stat value={t("statClientsValue")} label={t("statClientsLabel")} />
          <Stat value={`+${PRESS_ITEMS.length}`} label={t("statPressLabel")} />
          <Stat value={t("statYearsValue")} label={t("statYearsLabel")} />
        </ul>
      </div>
    </section>
  );
}

function PressCard({
  item,
  photo,
  layout,
  readLabel,
  meta,
}: {
  item: PressItem;
  photo: string;
  layout: "split" | "photo";
  readLabel: string;
  meta: string;
}) {
  const isTv = item.type === "TV";

  if (layout === "split") {
    return (
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex h-[17.5rem] w-[19.5rem] shrink-0 snap-start overflow-hidden rounded-2xl bg-white shadow-[0_16px_40px_-28px_rgba(61,44,44,0.45)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_22px_44px_-24px_rgba(61,44,44,0.55)] sm:w-[24rem]"
      >
        <div className="flex min-w-0 flex-1 flex-col p-5">
          <p className="font-[family-name:var(--font-playfair)] text-[1.65rem] leading-none text-warm-dark">{item.name}</p>
          <p className="mt-1.5 font-[family-name:var(--font-body)] text-[0.7rem] font-medium text-warm-gray-400">{meta}</p>
          <p className="mt-2 line-clamp-3 font-[family-name:var(--font-body)] text-sm font-medium leading-relaxed text-warm-gray-500">{item.title}</p>
          <p className="mt-auto pt-4 text-[0.68rem] font-medium tracking-[0.14em] text-warm-dark uppercase">
            {readLabel} <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
          </p>
        </div>
        <div className="relative w-[42%] overflow-hidden">
          <Image src={photo} alt={`${item.name}: ${item.title}`} fill sizes="180px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
        </div>
      </a>
    );
  }

  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
        className="group flex h-[17.5rem] w-[16.5rem] shrink-0 snap-start flex-col overflow-hidden rounded-2xl bg-white shadow-[0_16px_40px_-28px_rgba(61,44,44,0.45)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_22px_44px_-24px_rgba(61,44,44,0.55)] sm:w-[18.5rem]"
    >
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <Image src={photo} alt={`${item.name}: ${item.title}`} fill sizes="300px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
        {isTv && (
          <span className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-warm-dark">
            <svg viewBox="0 0 24 24" className="ml-0.5 h-4 w-4" fill="currentColor" aria-hidden="true">
              <path d="M8 5.5v13l11-6.5-11-6.5Z" />
            </svg>
          </span>
        )}
      </div>
      <div className="px-4 py-3.5">
        <p className="font-[family-name:var(--font-playfair)] text-xl leading-none text-warm-dark">{item.name}</p>
        <p className="mt-1 font-[family-name:var(--font-body)] text-[0.68rem] font-medium text-warm-gray-400">{meta}</p>
        <p className="mt-1 line-clamp-2 font-[family-name:var(--font-body)] text-xs font-medium leading-relaxed text-warm-gray-500">{item.title}</p>
      </div>
    </a>
  );
}

function Laurel({ mirror = false }: { mirror?: boolean }) {
  return (
    <svg
      viewBox="0 0 11.4 24"
      fill="currentColor"
      aria-hidden="true"
      className={`h-9 w-auto shrink-0 text-warm-gray-400 sm:h-11 ${mirror ? "-scale-x-100" : ""}`}
    >
      <path d="M9.52 0.00C8.88 0.10 8.15 0.49 7.69 0.94C7.23 1.39 6.86 2.15 6.79 2.79C6.77 3.01 6.89 3.15 7.11 3.14C7.78 3.10 8.53 2.75 8.99 2.23C9.43 1.77 9.80 1.03 9.90 0.37C9.92 0.11 9.79 -0.03 9.52 0.00ZM3.83 1.12C3.46 1.68 3.24 2.48 3.28 3.12C3.29 3.80 3.62 4.56 4.11 5.04C4.27 5.20 4.46 5.17 4.58 5.00C4.95 4.44 5.17 3.63 5.11 2.99C5.07 2.36 4.77 1.61 4.35 1.10C4.18 0.90 3.98 0.92 3.83 1.12ZM7.09 4.51C6.43 4.63 5.72 5.05 5.31 5.56C5.18 5.71 5.21 5.90 5.39 6.02C5.97 6.37 6.80 6.48 7.45 6.30C8.10 6.16 8.82 5.73 9.23 5.24C9.40 5.04 9.36 4.84 9.12 4.74C8.54 4.48 7.74 4.38 7.09 4.51ZM1.39 4.80C1.10 5.41 0.99 6.22 1.11 6.86C1.23 7.53 1.66 8.24 2.21 8.64C2.38 8.77 2.55 8.71 2.66 8.51C2.95 7.94 3.05 7.13 2.91 6.48C2.78 5.84 2.36 5.13 1.89 4.69C1.72 4.54 1.51 4.58 1.39 4.80ZM5.09 7.69C4.46 7.91 3.81 8.40 3.46 8.98C3.34 9.15 3.40 9.34 3.60 9.43C4.23 9.68 5.06 9.68 5.69 9.43C6.32 9.19 6.99 8.66 7.31 8.10C7.44 7.90 7.37 7.71 7.13 7.63C6.50 7.46 5.69 7.47 5.09 7.69ZM0.02 9.95C-0.05 10.60 0.13 11.40 0.48 11.98C0.81 12.57 1.46 13.09 2.10 13.27C2.30 13.33 2.48 13.22 2.50 13.00C2.57 12.37 2.38 11.57 2.03 10.99C1.67 10.44 1.04 9.91 0.46 9.68C0.23 9.58 0.04 9.68 0.02 9.95ZM4.48 11.39C3.97 11.81 3.54 12.52 3.40 13.17C3.37 13.36 3.48 13.52 3.69 13.53C4.37 13.55 5.16 13.25 5.65 12.81C6.15 12.38 6.59 11.67 6.73 11.03C6.77 10.79 6.63 10.62 6.39 10.63C5.73 10.69 4.97 10.97 4.48 11.39ZM6.32 13.97C5.72 14.18 5.07 14.67 4.69 15.18C4.30 15.70 4.06 16.48 4.09 17.17C4.11 17.38 4.25 17.49 4.47 17.45C5.13 17.30 5.83 16.83 6.18 16.25C6.55 15.69 6.79 14.91 6.74 14.26C6.74 13.99 6.58 13.88 6.32 13.97ZM0.01 14.92C0.10 15.56 0.48 16.31 0.96 16.77C1.42 17.26 2.18 17.59 2.86 17.61C3.08 17.62 3.21 17.48 3.17 17.26C3.06 16.58 2.68 15.87 2.20 15.44C1.73 14.99 1.00 14.63 0.36 14.56C0.10 14.52 -0.04 14.67 0.01 14.92ZM7.82 16.19C7.35 16.62 6.94 17.32 6.82 17.95C6.68 18.61 6.78 19.44 7.07 20.00C7.16 20.21 7.34 20.24 7.53 20.11C8.06 19.73 8.49 19.01 8.60 18.33C8.73 17.70 8.62 16.87 8.32 16.27C8.22 16.03 8.01 16.00 7.82 16.19ZM10.07 18.45C9.72 18.99 9.52 19.78 9.54 20.42C9.59 21.09 9.90 21.86 10.33 22.34C10.47 22.50 10.65 22.50 10.79 22.33C11.22 21.82 11.45 21.01 11.38 20.33C11.34 19.69 11.02 18.93 10.58 18.42C10.41 18.23 10.22 18.24 10.07 18.45ZM4.65 19.18C4.04 18.96 3.22 18.94 2.60 19.13C2.36 19.21 2.29 19.39 2.42 19.61C2.79 20.18 3.44 20.70 4.04 20.92C4.66 21.17 5.50 21.17 6.13 20.90C6.34 20.83 6.39 20.66 6.27 20.46C5.92 19.90 5.27 19.39 4.65 19.18ZM7.76 22.17C7.12 22.12 6.32 22.29 5.78 22.62C5.55 22.76 5.52 22.97 5.72 23.14C6.21 23.59 6.97 23.94 7.63 23.98C8.30 24.07 9.10 23.86 9.64 23.45C9.82 23.33 9.83 23.14 9.66 22.99C9.18 22.54 8.42 22.22 7.76 22.17Z" />
    </svg>
  );
}

function StatValue({ value }: { value: string }) {
  const plusBefore = value.startsWith("+");
  const plusAfter = value.endsWith("+");
  const digits = value.replace(/^\+|\+$/g, "");
  const plus = <span className="relative -top-[0.07em]">+</span>;

  return (
    <span className="inline-flex items-center font-[family-name:var(--font-body)] text-xl font-semibold leading-none tracking-tight text-warm-dark sm:text-2xl">
      {plusBefore && plus}
      {digits}
      {plusAfter && plus}
    </span>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <li className="flex w-[14.25rem] shrink-0 items-center justify-between">
      <Laurel />
      <div className="px-1 text-center">
        <StatValue value={value} />
        <span className="mt-1 block font-[family-name:var(--font-body)] text-[0.7rem] font-bold leading-tight text-warm-gray-500 sm:text-xs">
          {label}
        </span>
      </div>
      <Laurel mirror />
    </li>
  );
}
