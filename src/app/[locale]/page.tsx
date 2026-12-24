import dynamic from "next/dynamic";
import { getLocale, getTranslations } from "next-intl/server";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import FaqJsonLd from "@/components/FaqJsonLd";
import Navigation from "@/components/Navigation";
import Hero from "@/components/Hero";
import About from "@/components/About";
import FloatingButtons from "@/components/FloatingButtons";
import CookieBanner from "@/components/CookieBanner";

const SectionLoader = () => <div className="py-20 sm:py-28" />;
const Press = dynamic(() => import("@/components/Press"), { loading: SectionLoader });
const Testimonials = dynamic(() => import("@/components/Testimonials"), { loading: SectionLoader });
const FAQ = dynamic(() => import("@/components/FAQ"), { loading: SectionLoader });
const Contact = dynamic(() => import("@/components/Contact"), { loading: SectionLoader });
const Footer = dynamic(() => import("@/components/Footer"));

export default async function Home() {
  const t = await getTranslations("Page");
  const locale = await getLocale();
  return (
    <>
      <FaqJsonLd />
      <BreadcrumbJsonLd
        items={[{ name: locale === "es" ? "Inicio" : "Home", path: locale === "es" ? "/" : "/en" }]}
      />
      <a
        href="#main-content"
        className="fixed top-4 left-4 z-[100] px-4 py-2 bg-warm-dark text-white rounded-lg text-sm -translate-y-20 opacity-0 pointer-events-none focus:translate-y-0 focus:opacity-100 focus:pointer-events-auto transition-all"
      >
        {t("skipToContent")}
      </a>
      <Navigation />
      <main id="main-content">
        <Hero />
        <About />
        <Press />
        <Testimonials />
        <FAQ />
        <Contact />
      </main>
      <Footer />
      <FloatingButtons />
      <CookieBanner />
    </>
  );
}
