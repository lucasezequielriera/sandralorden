import type { MetadataRoute } from "next";

const baseUrl = "https://www.sandralorden.com";

function entry(
  path: string,
  priority: number,
  changeFrequency: "weekly" | "monthly",
): MetadataRoute.Sitemap[number] {
  const es = path === "/" ? baseUrl : `${baseUrl}${path}`;
  const en = path === "/" ? `${baseUrl}/en` : `${baseUrl}/en${path}`;
  return {
    url: es,
    changeFrequency,
    priority,
    alternates: {
      languages: {
        es,
        en,
      },
    },
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    entry("/", 1, "weekly"),
    {
      url: `${baseUrl}/en`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    entry("/servicios", 0.85, "monthly"),
    {
      url: `${baseUrl}/en/servicios`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    entry("/programa-de-90-dias", 0.85, "monthly"),
    {
      url: `${baseUrl}/en/programa-de-90-dias`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    entry("/landing", 0.7, "monthly"),
    {
      url: `${baseUrl}/en/landing`,
      changeFrequency: "monthly",
      priority: 0.65,
    },
    entry("/media-kit", 0.75, "monthly"),
    {
      url: `${baseUrl}/en/media-kit`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];
}
