import type { MetadataRoute } from "next";
import { getSiteContent } from "@/lib/cms/get-content";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { site } = await getSiteContent();
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${site.url}/sitemap.xml` };
}
