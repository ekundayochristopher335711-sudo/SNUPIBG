import type { Metadata } from "next";

import { site } from "@/content/site";

const title = `${site.brand} — League of Legends & osu!`;
const image = {
  url: "/opengraph-image?discord=imperial-v2",
  width: 1200,
  height: 630,
  alt: `${site.brand} crest over the Shadow of the Sun artwork`,
};

export const metadata: Metadata = {
  title: { absolute: title },
  description: site.description,
  alternates: { canonical: "/share" },
  robots: { index: false, follow: true },
  openGraph: {
    type: "website",
    url: "/share",
    siteName: `${site.name} · ${site.brand}`,
    locale: site.locale,
    title,
    description: site.description,
    images: [image],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: site.description,
    images: [image],
  },
};

export { default } from "../page";
