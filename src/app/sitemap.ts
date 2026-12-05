import type { MetadataRoute } from "next";

import { site } from "@/content/site";
import { gamesLab } from "@/content/lab";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["/", "/about", "/book", "/replays", "/community", "/play", "/lab", ...gamesLab.map((item) => item.href)];
  return routes.map((path) => ({ url: path === "/" ? site.url : `${site.url}${path}` }));
}
