import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://www.sandralorden.com";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/admin",
          "/en/admin",
          "/login",
          "/en/login",
          "/cliente",
          "/en/cliente",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
