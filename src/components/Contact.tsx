"use client";

import { useState } from "react";
import Image from "next/image";
import { m, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";
import posthog from "posthog-js";
import { Link } from "@/i18n/navigation";
import AnimatedSection from "./AnimatedSection";

export default function Contact() {
  const t = useTranslations("Contact");
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    service: "",
    message: "",
    _hp: "",
  });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formState),
      });
      if (!res.ok) throw new Error();
      setStatus("sent");
      setFormState({ name: "", email: "", service: "", message: "", _hp: "" });
    } catch {
      setStatus("error");
    }
  };

  const fieldClass =
    "w-full rounded-xl border border-warm-gray-200 bg-white px-4 py-3 font-[family-name:var(--font-body)] text-sm font-medium text-warm-dark outline-none transition duration-300 placeholder:font-normal placeholder:text-warm-gray-300 focus:border-rosa-300 focus:ring-4 focus:ring-rosa-100";
  const labelClass =
    "mb-2 block font-[family-name:var(--font-body)] text-xs font-medium uppercase tracking-[0.12em] text-warm-gray-500";

  return (
    <section id="contacto" className="relative overflow-hidden bg-gradient-to-br from-rosa-50 via-crema to-marron-50 pt-6 pb-10 sm:pt-8 sm:pb-14 md:pt-10 md:pb-16" aria-labelledby="contact-heading">
      <div
        className="pointer-events-none relative h-[min(78vw,28rem)] w-full sm:h-[min(56vw,24rem)] lg:h-[min(42vw,32rem)]"
        aria-hidden
        style={{
          WebkitMaskImage: "linear-gradient(to bottom, #000 58%, transparent 100%)",
          maskImage: "linear-gradient(to bottom, #000 58%, transparent 100%)",
        }}
      >
        <Image
          src="/images/IMG_8324.JPG"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-[center_18%]"
        />
        <div className="absolute inset-0 bg-white/20" />
      </div>
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 sm:gap-16 lg:gap-24">
          {/* Left - Info */}
          <div>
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
              <h2 id="contact-heading" className="text-warm-dark leading-[1.05]">
                <span className="font-[family-name:var(--font-playfair)] text-[2rem] font-normal tracking-[-0.02em] sm:text-4xl md:text-[2.75rem]">
                  {t("titleStart")}
                </span>
                <span className="inline-block font-[family-name:var(--font-allison)] text-[2.6rem] leading-none text-rosa-400 sm:text-[3.1rem] md:text-[3.6rem]">
                  {t("titleHighlight")}
                </span>
              </h2>
            </AnimatedSection>
            <AnimatedSection delay={0.2}>
              <p className="mt-4 font-[family-name:var(--font-body)] text-sm font-medium leading-relaxed text-warm-gray-500 sm:mt-6 sm:text-[0.95rem]">
                {t("description")}
              </p>
            </AnimatedSection>

            <AnimatedSection delay={0.3}>
              <div className="mt-8 sm:mt-10 space-y-5 sm:space-y-6">
                <a href="mailto:sandralordenfit@gmail.com" className="flex items-center gap-4 group">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-rosa-200 bg-white text-rosa-500 shadow-[0_8px_18px_-12px_rgba(184,92,122,0.85)] transition-colors duration-300 group-hover:border-rosa-400 group-hover:bg-rosa-400 group-hover:text-white">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-warm-dark">Email</p>
                    <p className="text-sm text-warm-gray-400 group-hover:text-rosa-400 transition-colors">sandralordenfit@gmail.com</p>
                  </div>
                </a>

                <a
                  href="https://www.instagram.com/sandralordenfit"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => posthog.capture("instagram_click", { account: "sandralordenfit", location: "contact" })}
                  className="flex items-center gap-4 group"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-rosa-200 bg-white text-rosa-500 shadow-[0_8px_18px_-12px_rgba(184,92,122,0.85)] transition-colors duration-300 group-hover:border-rosa-400 group-hover:bg-rosa-400 group-hover:text-white">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069ZM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0Zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881Z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-warm-dark">{t("igPro")}</p>
                    <p className="text-sm text-warm-gray-400 group-hover:text-rosa-400 transition-colors">@sandralordenfit</p>
                  </div>
                </a>

                <a
                  href="https://www.instagram.com/sandralorden"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => posthog.capture("instagram_click", { account: "sandralorden", location: "contact" })}
                  className="flex items-center gap-4 group"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-rosa-200 bg-white text-rosa-500 shadow-[0_8px_18px_-12px_rgba(184,92,122,0.85)] transition-colors duration-300 group-hover:border-rosa-400 group-hover:bg-rosa-400 group-hover:text-white">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069ZM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0Zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881Z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-warm-dark">{t("igPersonal")}</p>
                    <p className="text-sm text-warm-gray-400 group-hover:text-rosa-400 transition-colors">@sandralorden</p>
                  </div>
                </a>

                <div className="group flex items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-rosa-200 bg-white text-rosa-500 shadow-[0_8px_18px_-12px_rgba(184,92,122,0.85)] transition-colors duration-300 group-hover:border-rosa-400 group-hover:bg-rosa-400 group-hover:text-white">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-warm-dark">{t("location")}</p>
                    <p className="text-sm text-warm-gray-400">{t("locationValue")}</p>
                  </div>
                </div>
              </div>
            </AnimatedSection>
          </div>

          {/* Right - Form */}
          <AnimatedSection direction="right" delay={0.2}>
            <AnimatePresence mode="wait">
              {status === "sent" ? (
                <m.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex min-h-[400px] flex-col items-center justify-center rounded-3xl border border-white/80 bg-white/95 p-6 text-center shadow-[0_24px_50px_-28px_rgba(61,44,44,0.45)] backdrop-blur-md sm:p-8 lg:p-10"
                >
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-rosa-100 to-rosa-200 flex items-center justify-center mb-5">
                    <svg className="w-7 h-7 text-rosa-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                    </svg>
                  </div>
                  <h3 className="font-[family-name:var(--font-display)] italic text-2xl font-light text-warm-dark mb-2">
                    {t("successTitle")}
                  </h3>
                  <p className="text-sm text-warm-gray-400 mb-6 max-w-xs">
                    {t("successDesc")}
                  </p>
                  <button
                    onClick={() => setStatus("idle")}
                    className="text-sm text-rosa-400 hover:text-rosa-500 font-medium transition-colors cursor-pointer"
                  >
                    {t("sendAnother")}
                  </button>
                </m.div>
              ) : (
                <m.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onSubmit={handleSubmit}
                  className="rounded-3xl border border-white/80 bg-white/95 p-6 shadow-[0_24px_50px_-28px_rgba(61,44,44,0.45)] backdrop-blur-md sm:p-8 lg:p-10"
                >
                  <div className="space-y-5">
                    <div>
                      <label htmlFor="contact-name" className={labelClass}>
                        {t("labelName")}
                      </label>
                      <input
                        type="text"
                        id="contact-name"
                        required
                        value={formState.name}
                        onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                        className={fieldClass}
                        placeholder={t("placeholderName")}
                      />
                    </div>

                    <div>
                      <label htmlFor="contact-email" className={labelClass}>
                        {t("labelEmail")}
                      </label>
                      <input
                        type="email"
                        id="contact-email"
                        required
                        value={formState.email}
                        onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                        className={fieldClass}
                        placeholder={t("placeholderEmail")}
                      />
                    </div>

                    <div>
                      <label htmlFor="contact-service" className={labelClass}>
                        {t("labelService")}
                      </label>
                      <div className="relative">
                        <select
                          id="contact-service"
                          value={formState.service}
                          onChange={(e) => setFormState({ ...formState, service: e.target.value })}
                          className={`${fieldClass} appearance-none pr-10`}
                        >
                          <option value="">{t("placeholderService")}</option>
                          <option value="Entrenamiento Presencial">{t("optPresencial")}</option>
                          <option value="Asesoría Online - Nutrición">{t("optNutricion")}</option>
                          <option value="Asesoría Online - Entrenamiento">{t("optEntrenamiento")}</option>
                          <option value="Asesoría Online - Pack Completo">{t("optPack")}</option>
                        </select>
                        <svg viewBox="0 0 24 24" className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-warm-gray-400" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
                        </svg>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="contact-message" className={labelClass}>
                        {t("labelMessage")}
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        value={formState.message}
                        onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                        className={`${fieldClass} resize-none`}
                        placeholder={t("placeholderMessage")}
                      />
                    </div>

                    <input
                      type="text"
                      name="_hp"
                      value={formState._hp}
                      onChange={(e) => setFormState({ ...formState, _hp: e.target.value })}
                      className="absolute opacity-0 h-0 w-0 overflow-hidden"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                    />

                    <div role="alert" aria-live="polite">
                      {status === "error" && (
                        <p className="text-sm text-red-400 text-center">
                          {t("errorSend")}
                        </p>
                      )}
                    </div>

                    <label className="flex cursor-pointer items-start gap-3">
                      <input type="checkbox" required className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-warm-gray-200 accent-rosa-400" />
                      <span className="font-[family-name:var(--font-body)] text-xs font-medium leading-relaxed text-warm-gray-500">
                        {t("privacyCheck")}{" "}
                        <Link href="/privacidad" target="_blank" className="text-rosa-400 underline underline-offset-2 hover:text-rosa-500">{t("privacyLink")}</Link>
                      </span>
                    </label>

                    <m.button
                      type="submit"
                      disabled={status === "sending"}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.99 }}
                      className="w-full cursor-pointer rounded-full bg-rosa-400 px-8 py-3.5 text-sm font-bold text-white shadow-[0_12px_28px_-14px_rgba(184,92,122,0.95)] transition-all duration-300 hover:bg-rosa-500 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 sm:py-4"
                    >
                      {status === "sending" ? t("sending") : t("sendMessage")}
                    </m.button>
                  </div>
                </m.form>
              )}
            </AnimatePresence>
          </AnimatedSection>
        </div>
      </div>
    </section>
  );
}
