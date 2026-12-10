import type { MetadataRoute } from "next";
import { getPublicClasses } from "@/lib/homework-data";
import { appUrl } from "@/lib/utils";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = appUrl().replace(/\/$/, "");
  const classes = await getPublicClasses();
  return [
    { url: siteUrl, changeFrequency: "hourly", priority: 1 },
    ...classes.filter((item) => !item.isDefault).map((item) => ({
      url: `${siteUrl}/sinif/${item.slug}`,
      changeFrequency: "hourly" as const,
      priority: 0.9,
    })),
    { url: `${siteUrl}/senaryolar`, changeFrequency: "weekly", priority: 0.8 },
  ];
}
