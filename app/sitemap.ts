import type { MetadataRoute } from "next";
import { getSiteContent } from "@/lib/cms/get-content";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { site } = await getSiteContent();
  return ["", "/about", "/experience", "/projects", "/events", "/testimonials", "/contact"].map((p) => ({
    url: `${site.url}${p}`,
    changeFrequency: "monthly",
    priority: p === "" ? 1 : 0.7,
  }));
}
