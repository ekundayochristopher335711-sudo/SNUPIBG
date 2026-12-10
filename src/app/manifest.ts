import type { MetadataRoute } from "next";

import { site } from "@/content/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.name} · ${site.brand}`,
    short_name: site.brand,
    description: site.description,
    start_url: "/",
    display: "browser",
    background_color: "#100d0e",
    theme_color: "#100d0e",
    icons: [{ src: "/icon.png", sizes: "256x256", type: "image/png" }],
  };
}
