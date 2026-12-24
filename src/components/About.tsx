"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import AnimatedSection from "./AnimatedSection";

export default function About() {
  const t = useTranslations("About");
  return (
    <section id="sobre-mi" className="relative overflow-hidden bg-white pt-0 pb-16 sm:pb-24 min-[960px]:py-28" aria-labelledby="about-heading">
      <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[58%] min-[960px]:block" aria-hidden>
        <Image
          src="/images/IMG_1902.jpg"
          alt=""
          fill
          className="object-cover object-[center_18%]"
          sizes="62vw"
          style={{
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.25) 16%, black 46%)",
            maskImage:
              "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.25) 16%, black 46%)",
          }}
        />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
        <div className="relative -mx-4 mb-2 h-[68vw] max-h-80 overflow-hidden sm:-mx-6 min-[960px]:hidden">
          <Image
            src="/images/IMG_0427.JPG"
            alt={t("imageAlt")}
            fill
            className="object-cover object-[center_62%]"
            sizes="100vw"
            style={{
              WebkitMaskImage:
                "linear-gradient(to bottom, black 0%, black 62%, transparent 100%)",
              maskImage:
                "linear-gradient(to bottom, black 0%, black 62%, transparent 100%)",
            }}
          />
        </div>

        <div className="min-[960px]:max-w-[48%]">
            <AnimatedSection direction="right">
              <p className="mb-1 flex items-center gap-4 sm:mb-1.5">
                <span className="h-px w-8 bg-warm-gray-300 sm:w-12" aria-hidden="true" />
                <span className="inline-block w-fit rounded-full bg-rosa-100 px-2 py-0.5 text-[0.45rem] font-medium uppercase tracking-[0.1em] text-rosa-500 sm:px-2.5 sm:py-1 sm:text-[0.52rem] sm:tracking-[0.12em]">
                  {t("sectionLabel")}
                </span>
                <span className="h-px w-8 bg-warm-gray-300 sm:w-12" aria-hidden="true" />
              </p>
            </AnimatedSection>

            <AnimatedSection direction="right" delay={0.1}>
              <h2 id="about-heading" className="text-warm-dark leading-[1.05]">
                <span className="block font-[family-name:var(--font-playfair)] not-italic font-normal text-[2rem] sm:text-4xl md:text-[2.75rem] tracking-[-0.02em]">
                  {t("titleLine1")}
                </span>
                <span className="-mt-1 block font-[family-name:var(--font-allison)] not-italic font-normal text-[2.6rem] sm:text-[3.1rem] md:text-[3.6rem] leading-none text-rosa-400">
                  {t("titleLine2")}
                </span>
              </h2>
            </AnimatedSection>

            <AnimatedSection direction="right" delay={0.2}>
              <p className="mt-6 sm:mt-8 font-[family-name:var(--font-body)] text-sm sm:text-[0.95rem] font-medium text-warm-gray-500 leading-relaxed">
                {t("paragraph1")}
              </p>
            </AnimatedSection>

            <AnimatedSection direction="right" delay={0.3}>
              <p className="mt-4 font-[family-name:var(--font-body)] text-sm sm:text-[0.95rem] font-medium text-warm-gray-500 leading-relaxed">
                {t("paragraph2Start")}<strong className="text-warm-dark">{t("paragraph2Strong1")}</strong>{t("paragraph2Mid")}<strong className="text-warm-dark">{t("paragraph2Strong2")}</strong>{t("paragraph2End")}
              </p>
            </AnimatedSection>

            <AnimatedSection direction="right" delay={0.4}>
              <div className="mt-8 sm:mt-10 grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                {[
                  {
                    icon: (
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342" />
                      </svg>
                    ),
                    title: t("credTitle1"),
                    desc: t("credDesc1"),
                  },
                  {
                    icon: (
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v17.25m0 0c-1.472 0-2.882.265-4.185.75M12 20.25c1.472 0 2.882.265 4.185.75M18.75 4.97A48.416 48.416 0 0 0 12 4.5c-2.291 0-4.545.16-6.75.47m13.5 0c1.01.143 2.01.317 3 .52m-3-.52 2.62 10.726c.122.499-.106 1.028-.589 1.202a5.988 5.988 0 0 1-2.031.352 5.988 5.988 0 0 1-2.031-.352c-.483-.174-.711-.703-.59-1.202L18.75 4.971Zm-16.5.52c.99-.203 1.99-.377 3-.52m0 0 2.62 10.726c.122.499-.106 1.028-.589 1.202a5.989 5.989 0 0 1-2.031.352 5.989 5.989 0 0 1-2.031-.352c-.483-.174-.711-.703-.59-1.202L5.25 4.971Z" />
                      </svg>
                    ),
                    title: t("credTitle2"),
                    desc: t("credDesc2"),
                  },
                  {
                    icon: (
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
                      </svg>
                    ),
                    title: t("credTitle3"),
                    desc: t("credDesc3"),
                  },
                  {
                    icon: (
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 0 0-2.455 2.456Z" />
                      </svg>
                    ),
                    title: t("credTitle4"),
                    desc: t("credDesc4"),
                  },
                ].map((item) => (
                  <div key={item.title} className="group flex gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-rosa-200 bg-white text-rosa-500 shadow-[0_8px_18px_-12px_rgba(184,92,122,0.85)] transition-colors duration-300 group-hover:border-rosa-400 group-hover:bg-rosa-400 group-hover:text-white">
                      <span className="transition-transform duration-300 group-hover:scale-110">{item.icon}</span>
                    </div>
                    <div>
                      <p className="font-bold text-warm-dark text-sm">{item.title}</p>
                      <p className="text-xs text-warm-gray-400 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </AnimatedSection>
          </div>
      </div>
    </section>
  );
}
