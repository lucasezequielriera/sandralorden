import { getTranslations } from "next-intl/server";

export default async function FaqJsonLd() {
  const tFaq = await getTranslations("FAQ");
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [1, 2, 3, 4, 5, 6].map((i) => ({
      "@type": "Question",
      name: tFaq(`q${i}`),
      acceptedAnswer: {
        "@type": "Answer",
        text: tFaq(`a${i}`),
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
    />
  );
}
