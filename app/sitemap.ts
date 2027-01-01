import type { MetadataRoute } from "next";
import { canonicalPaths, siteUrl } from "@/lib/routes";

export default function sitemap(): MetadataRoute.Sitemap {
  // Do not label every page as newly modified on each build.
  return Array.from(new Set(canonicalPaths)).map(path => ({
    url: path === "/" ? siteUrl : siteUrl + path,
  }));
}
