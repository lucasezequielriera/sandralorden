import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import Navigation from "@/components/Navigation";
import Services from "@/components/Services";
import Footer from "@/components/Footer";
import FloatingButtons from "@/components/FloatingButtons";
import CookieBanner from "@/components/CookieBanner";

const SITE_URL = "https://www.sandralorden.com";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Services" });
  const path = locale === "es" ? "/servicios" : "/en/servicios";
  const canonical = `${SITE_URL}${path}`;

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: {
      canonical,
      languages: {
        es: `${SITE_URL}/servicios`,
        en: `${SITE_URL}/en/servicios`,
        "x-default": `${SITE_URL}/servicios`,
      },
    },
    openGraph: {
      type: "website",
      title: t("metaTitle"),
      description: t("metaDescription"),
      url: canonical,
      locale: locale === "es" ? "es_ES" : "en_US",
      siteName: "Sandra Lorden",
    },
  };
}

export default async function ServiciosPage() {
  const t = await getTranslations("Page");
  const locale = await getLocale();
  const prefix = locale === "es" ? "" : "/en";

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: locale === "es" ? "Inicio" : "Home", path: locale === "es" ? "/" : "/en" },
          { name: locale === "es" ? "Servicios" : "Services", path: `${prefix}/servicios` },
        ]}
      />
      <a
        href="#main-content"
        className="fixed top-4 left-4 z-[100] px-4 py-2 bg-warm-dark text-white rounded-lg text-sm -translate-y-20 opacity-0 pointer-events-none focus:translate-y-0 focus:opacity-100 focus:pointer-events-auto transition-all"
      >
        {t("skipToContent")}
      </a>
      <Navigation />
      <main id="main-content">
        <Services />
      </main>
      <Footer />
      <FloatingButtons />
      <CookieBanner />
    </>
  );
}
