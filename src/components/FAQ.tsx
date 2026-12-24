"use client";

import { useState } from "react";
import { m, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";
import AnimatedSection from "./AnimatedSection";

export default function FAQ() {
  const t = useTranslations("FAQ");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggle = (i: number) => {
    setOpenIndex(openIndex === i ? null : i);
  };

  const faqs = [
    { question: t("q1"), answer: t("a1") },
    { question: t("q2"), answer: t("a2") },
    { question: t("q3"), answer: t("a3") },
    { question: t("q4"), answer: t("a4") },
    { question: t("q5"), answer: t("a5") },
    { question: t("q6"), answer: t("a6") },
  ];

  return (
    <section className="bg-crema py-12 sm:py-16 md:py-20" aria-labelledby="faq-heading">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-12">
        <div className="text-center mb-12 sm:mb-16">
          <AnimatedSection>
            <p className="mb-1 flex items-center justify-center gap-4 sm:mb-1.5">
              <span className="h-px w-8 bg-warm-gray-300 sm:w-12" aria-hidden="true" />
              <span className="inline-block w-fit rounded-full bg-rosa-100 px-2 py-0.5 text-[0.45rem] font-medium uppercase tracking-[0.1em] text-rosa-500 sm:px-2.5 sm:py-1 sm:text-[0.52rem] sm:tracking-[0.12em]">
                {t("sectionLabel")}
              </span>
              <span className="h-px w-8 bg-warm-gray-300 sm:w-12" aria-hidden="true" />
            </p>
          </AnimatedSection>
          <AnimatedSection delay={0.1}>
            <h2 id="faq-heading" className="text-warm-dark leading-[1.05]">
              <span className="font-[family-name:var(--font-playfair)] text-[2rem] font-normal tracking-[-0.02em] sm:text-4xl md:text-[2.75rem]">
                {t("titleStart")}
              </span>
              <span className="inline-block font-[family-name:var(--font-allison)] text-[2.6rem] leading-none text-rosa-400 sm:text-[3.1rem] md:text-[3.6rem]">
                {t("titleHighlight")}
              </span>
            </h2>
          </AnimatedSection>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <AnimatedSection key={i} delay={i * 0.05}>
              <div className="bg-white rounded-xl sm:rounded-2xl border border-warm-gray-100/50 overflow-hidden">
                <button
                  onClick={() => toggle(i)}
                  className="w-full flex items-center justify-between gap-4 p-5 sm:p-6 text-left cursor-pointer"
                  aria-expanded={openIndex === i}
                  aria-controls={`faq-answer-${i}`}
                  id={`faq-question-${i}`}
                >
                  <span className="pr-2 text-base font-bold text-warm-dark sm:text-lg">
                    {faq.question}
                  </span>
                  <m.div
                    animate={{ rotate: openIndex === i ? 45 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="w-6 h-6 rounded-full bg-rosa-50 flex items-center justify-center flex-shrink-0"
                  >
                    <svg className="w-3.5 h-3.5 text-rosa-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                  </m.div>
                </button>
                <AnimatePresence>
                  {openIndex === i && (
                    <m.div
                      id={`faq-answer-${i}`}
                      role="region"
                      aria-labelledby={`faq-question-${i}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-5 font-[family-name:var(--font-body)] text-sm font-medium leading-relaxed text-warm-gray-500 sm:px-6 sm:pb-6 sm:text-[0.95rem]">
                        {faq.answer}
                      </p>
                    </m.div>
                  )}
                </AnimatePresence>
              </div>
            </AnimatedSection>
          ))}
        </div>
      </div>
    </section>
  );
}
