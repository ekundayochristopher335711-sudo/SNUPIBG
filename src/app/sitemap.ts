import type { MetadataRoute } from "next";

import { site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["/", "/about", "/book", "/replays", "/community"];
  return routes.map((path) => ({ url: path === "/" ? site.url : `${site.url}${path}` }));
}
