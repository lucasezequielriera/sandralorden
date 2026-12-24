"use client";

import { useState } from "react";
import Image from "next/image";
import { m, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";
import AnimatedSection from "./AnimatedSection";

type ServiceTab = "presencial" | "online";

export default function Services() {
  const t = useTranslations("Services");
  const [activeTab, setActiveTab] = useState<ServiceTab>("presencial");

  return (
    <section id="servicios" className="relative overflow-hidden bg-crema pt-28 pb-16 sm:pt-32 sm:pb-20 md:pb-24" aria-labelledby="services-heading">
      <div
        className="pointer-events-none absolute top-0 left-0 h-[34rem] w-[52%] md:hidden"
        aria-hidden
        style={{
          WebkitMaskImage:
            "linear-gradient(to right, #000 0%, #000 58%, transparent 100%), linear-gradient(to bottom, #000 62%, transparent 100%)",
          maskImage:
            "linear-gradient(to right, #000 0%, #000 58%, transparent 100%), linear-gradient(to bottom, #000 62%, transparent 100%)",
          WebkitMaskComposite: "source-in",
          maskComposite: "intersect",
        }}
      >
        <Image
          src="/images/IMG_6836.JPG"
          alt=""
          fill
          priority
          sizes="52vw"
          className="object-cover object-[center_18%]"
        />
      </div>
      <div
        className="pointer-events-none absolute top-0 right-0 hidden h-[32rem] w-[58%] md:block"
        aria-hidden
        style={{
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.2) 38%, #000 72%), linear-gradient(to bottom, #000 62%, transparent 100%)",
          maskImage:
            "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.2) 38%, #000 72%), linear-gradient(to bottom, #000 62%, transparent 100%)",
          WebkitMaskComposite: "source-in",
          maskComposite: "intersect",
        }}
      >
        <Image
          src="/images/IMG_6836.JPG"
          alt=""
          fill
          priority
          sizes="58vw"
          className="object-cover object-[center_18%]"
        />
        <div className="absolute inset-0 bg-white/20" />
      </div>
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
        <div className="mb-6 max-md:ml-auto max-md:w-[50%] max-md:text-left sm:mb-8 md:max-w-[46%] md:text-left">
          <AnimatedSection>
            <p className="mb-1 flex items-center gap-4 sm:mb-1.5">
              <span className="h-px w-8 bg-warm-gray-300 sm:w-12" aria-hidden="true" />
              <span className="inline-block w-fit rounded-full bg-rosa-100 px-2 py-0.5 text-[0.45rem] font-medium uppercase tracking-[0.1em] text-rosa-500 sm:px-2.5 sm:py-1 sm:text-[0.52rem] sm:tracking-[0.12em]">
                {t("sectionLabel")}
              </span>
              <span className="h-px w-8 bg-warm-gray-300 sm:w-12" aria-hidden="true" />
            </p>
          </AnimatedSection>
          <AnimatedSection delay={0.1}>
            <h1 id="services-heading" className="text-warm-dark leading-[1.05] max-md:w-fit max-md:max-w-full">
              <span className="block font-[family-name:var(--font-playfair)] not-italic font-normal text-[2rem] sm:text-4xl md:text-[2.75rem] tracking-[-0.02em]">
                {t("titleStart")}
              </span>
              <span className="-mt-1 block font-[family-name:var(--font-allison)] not-italic font-normal text-[2.6rem] sm:text-[3.1rem] md:text-[3.6rem] leading-none text-rosa-400 max-md:text-right">
                {t("titleHighlight")}
              </span>
            </h1>
          </AnimatedSection>
          <AnimatedSection delay={0.2}>
            <p className="mt-6 font-[family-name:var(--font-body)] text-sm font-medium leading-relaxed text-warm-gray-500 sm:mt-8 sm:text-[0.95rem]">
              {t("description")}
            </p>
          </AnimatedSection>
        </div>

        {/* Tab selector */}
        <AnimatedSection delay={0.25}>
          <div className="mb-4 flex justify-center max-md:ml-auto max-md:w-[50%] max-md:justify-start sm:mb-5">
            <div className="inline-flex bg-white rounded-full p-1 border border-warm-gray-100/50 shadow-sm" role="tablist" aria-label={t("sectionLabel")}>
              <button
                role="tab"
                aria-selected={activeTab === "presencial"}
                aria-controls="panel-presencial"
                id="tab-presencial"
                onClick={() => setActiveTab("presencial")}
                className={`relative px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full text-xs sm:text-[0.8rem] font-medium transition-all duration-300 ${
                  activeTab === "presencial"
                    ? "text-white"
                    : "text-warm-gray-400 hover:text-warm-dark"
                }`}
              >
                {activeTab === "presencial" && (
                  <m.div
                    layoutId="serviceTabs"
                    className="absolute inset-0 bg-rosa-400 rounded-full"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{t("tabPresencial")}</span>
              </button>
              <button
                role="tab"
                aria-selected={activeTab === "online"}
                aria-controls="panel-online"
                id="tab-online"
                onClick={() => setActiveTab("online")}
                className={`relative px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full text-xs sm:text-[0.8rem] font-medium transition-all duration-300 ${
                  activeTab === "online"
                    ? "text-white"
                    : "text-warm-gray-400 hover:text-warm-dark"
                }`}
              >
                {activeTab === "online" && (
                  <m.div
                    layoutId="serviceTabs"
                    className="absolute inset-0 bg-rosa-400 rounded-full"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{t("tabOnline")}</span>
              </button>
            </div>
          </div>
        </AnimatedSection>

        {/* Content */}
        <AnimatePresence mode="wait">
          {activeTab === "presencial" ? (
            <m.div
              key="presencial"
              role="tabpanel"
              id="panel-presencial"
              aria-labelledby="tab-presencial"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="mx-auto max-w-5xl bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-warm-gray-100/50 md:grid md:grid-cols-2 md:gap-x-10 md:gap-y-4 md:items-start">
                <h3 className="font-[family-name:var(--font-allison)] not-italic font-normal text-[2.6rem] sm:text-[3.1rem] leading-none text-rosa-400 mb-3 md:col-span-2 md:mb-0">
                  {t("presencialTitle")}
                </h3>
                <div>
                <p className="font-[family-name:var(--font-body)] text-sm sm:text-[0.95rem] font-medium text-warm-gray-500 leading-relaxed mb-3">
                  {t("presencialDesc1")}
                </p>
                <p className="font-[family-name:var(--font-body)] text-sm sm:text-[0.95rem] font-medium text-warm-gray-500 leading-relaxed mb-5">
                  {t("presencialDesc2")}
                </p>
                <ul className="flex flex-col gap-1.5">
                  {([
                    t("presencialFeature1"),
                    t("presencialFeature2"),
                    t("presencialFeature3"),
                    t("presencialFeature4"),
                  ] as string[]).map((f) => (
                    <li key={f} className="flex items-center gap-2 font-[family-name:var(--font-body)] text-[0.7rem] sm:text-xs font-medium text-warm-gray-500">
                      <svg className="h-3.5 w-3.5 shrink-0 text-rosa-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>
                </div>

                <div className="mt-6 space-y-3 border-t border-warm-gray-100 pt-5 md:mt-0 md:border-t-0 md:pt-0">
                  {[
                    {
                      title: t("individual"),
                      rows: [
                        { label: t("sesion1h"), price: "50 €" },
                        { label: t("bono10"), price: "450 €" },
                      ],
                    },
                    {
                      title: t("pareja"),
                      rows: [
                        { label: t("sesion1h"), price: "60 €" },
                        { label: t("bono10"), price: "550 €" },
                      ],
                    },
                    {
                      title: t("gruposReducidos"),
                      rows: [{ label: t("porPersonaHora"), prefix: t("priceFrom"), price: t("priceFromAmount") }],
                    },
                  ].map((group) => (
                    <div key={group.title}>
                      <p className="font-[family-name:var(--font-body)] font-bold text-warm-dark text-[0.95rem] mb-1">{group.title}:</p>
                      {group.rows.map((row) => (
                        <div key={row.label} className="flex items-center gap-3 py-0.5 leading-none">
                          <p className="font-[family-name:var(--font-body)] text-sm font-medium leading-none text-warm-gray-500 shrink-0">{row.label}</p>
                          <span className="h-px flex-1 bg-rosa-300" aria-hidden="true" />
                          <p className="w-[4.75rem] shrink-0 whitespace-nowrap text-right font-[family-name:var(--font-body)] text-lg font-medium leading-none text-warm-dark">
                            {"prefix" in row && row.prefix && <span className="mr-1 text-xs font-normal text-warm-gray-400">{row.prefix}</span>}
                            {row.price}
                          </p>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </m.div>
          ) : (
            <m.div
              key="online"
              role="tabpanel"
              id="panel-online"
              aria-labelledby="tab-online"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* How it works */}
              <div className="bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-10 border border-warm-gray-100/50 mb-6 sm:mb-8">
                <h3 className="font-[family-name:var(--font-allison)] not-italic font-normal text-[2.6rem] sm:text-[3.1rem] leading-none text-rosa-400 mb-3">
                  {t("onlineTitle")}
                </h3>
                <p className="font-[family-name:var(--font-body)] text-sm sm:text-[0.95rem] font-medium text-warm-gray-500 leading-relaxed mb-6">
                  {t("onlineDesc")}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                  {([
                    { step: "1", title: t("step1Title"), desc: t("step1Desc") },
                    { step: "2", title: t("step2Title"), desc: t("step2Desc") },
                    { step: "3", title: t("step3Title"), desc: t("step3Desc") },
                  ]).map((item) => (
                    <div key={item.step} className="text-center sm:text-left">
                      <div className="w-10 h-10 mx-auto sm:mx-0 rounded-full bg-rosa-100 text-rosa-500 flex items-center justify-center font-[family-name:var(--font-allison)] text-2xl leading-none mb-3">
                        {item.step}
                      </div>
                      <h4 className="font-bold text-warm-dark text-sm sm:text-base mb-1.5">{item.title}</h4>
                      <p className="font-[family-name:var(--font-body)] text-[0.7rem] sm:text-xs font-medium leading-relaxed text-warm-dark">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {([
                  {
                    title: t("nutricionTitle"),
                    desc: t("nutricionDesc"),
                    price: "59 €",
                    tags: [] as string[],
                    features: [] as string[],
                    featured: false,
                    saving: "",
                  },
                  {
                    title: t("entrenamientoTitle"),
                    desc: t("entrenamientoDesc"),
                    price: "59 €",
                    tags: [t("enGimnasio"), t("enCasa")],
                    features: [] as string[],
                    featured: false,
                    saving: "",
                  },
                  {
                    title: t("packTitle"),
                    desc: t("packDesc"),
                    price: "89 €",
                    tags: [] as string[],
                    features: [t("packFeature1"), t("packFeature2"), t("packFeature3"), t("packFeature4"), t("packFeature5")],
                    featured: true,
                    saving: t("packSaving"),
                  },
                ]).map((plan) => (
                  <div
                    key={plan.title}
                    className={`rounded-2xl bg-white p-5 sm:p-6 ${plan.featured ? "border-2 border-rosa-200 sm:col-span-2" : "border border-warm-gray-100/50"}`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        {plan.featured && (
                          <span className="mb-1 inline-block rounded-full bg-rosa-400 px-2.5 py-0.5 text-[0.65rem] font-medium text-white">
                            {t("masPopular")}
                          </span>
                        )}
                        <h4 className="font-[family-name:var(--font-allison)] not-italic font-normal text-[2.15rem] sm:text-[2.45rem] leading-none text-rosa-400">
                          {plan.title}
                        </h4>
                        <p className="mt-1 font-[family-name:var(--font-body)] text-xs sm:text-sm font-medium leading-relaxed text-warm-gray-500">
                          {plan.desc}
                        </p>
                        {plan.tags.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {plan.tags.map((tag) => (
                              <span key={tag} className="rounded-full bg-rosa-50 px-2.5 py-0.5 text-xs text-rosa-500">{tag}</span>
                            ))}
                          </div>
                        )}
                      </div>
                      <p className="shrink-0 whitespace-nowrap text-right leading-none text-warm-dark">
                        <span className="font-[family-name:var(--font-body)] text-2xl sm:text-3xl font-semibold tracking-tight">{plan.price}</span>
                        <span className="text-xs font-normal text-warm-gray-400"> {t("perMonth")}</span>
                      </p>
                    </div>
                    {plan.features.length > 0 && (
                      <ul className="mt-3 grid gap-1 sm:grid-cols-2 sm:gap-x-8">
                        {plan.features.map((feature) => (
                          <li key={feature} className="flex items-center gap-2 font-[family-name:var(--font-body)] text-xs sm:text-sm font-medium text-warm-gray-500">
                            <svg className="h-3.5 w-3.5 shrink-0 text-rosa-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                            </svg>
                            {feature}
                          </li>
                        ))}
                      </ul>
                    )}
                    {plan.saving && <p className="mt-2 text-xs text-rosa-400">{plan.saving}</p>}
                  </div>
                ))}
              </div>

              {/* Extra info */}
              <div className="mt-3 bg-rosa-50/50 rounded-2xl px-5 py-3 sm:px-6 text-center">
                <p className="font-[family-name:var(--font-body)] text-[0.7rem] sm:text-xs font-medium leading-relaxed text-warm-gray-500">
                  {t("extraInfo")}
                  <br className="hidden sm:block" />
                  {t("extraInfo2")}<strong className="text-warm-dark">{t("extraInfoBold")}</strong>
                </p>
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
