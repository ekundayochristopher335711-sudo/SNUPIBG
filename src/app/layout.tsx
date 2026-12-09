import { LanguageProvider, Words } from "@/components/language";
import type { Metadata, Viewport } from "next";

import { ChronicleMotion } from "@/components/chronicle-motion";
import { Entrance } from "@/components/entrance";
import { DeferRenderScript } from "@/components/defer-render-script";
import { MenuScript } from "@/components/menu-script";
import { SiteAtmosphere } from "@/components/site-atmosphere";
import { SiteToast } from "@/components/site-toast";
import { SiteFooter } from "@/components/site-footer";
import { OffscreenPause } from "@/components/offscreen-pause";
import { RefreshPositionScript } from "@/components/refresh-position-script";
import { ShadowStrike } from "@/components/shadow-strike";
import { SiteHeader } from "@/components/site-header";
import { ThemeScript } from "@/components/theme";
import { JsonLd } from "@/components/ui";
import { site } from "@/content/site";
import { siteGraph } from "@/lib/schema";

import { cinzel, cinzelDecorative, cormorant, roboto } from "./fonts";
import "./globals.css";
import "./gaming.css";
import "./chronicle.css";
import "./shadow-chronicle.css";
import "./site-atmosphere.css";
import "./theme-reveal.css";
import "./imperial.css";
import "./entrance.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.brand} — League of Legends & osu!`,
    template: `%s — ${site.name} · ${site.brand}`,
  },
  description: site.description,
  applicationName: site.brand,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: site.locale,
    url: "/",
    siteName: `${site.name} · ${site.brand}`,
    title: `${site.brand} — League of Legends & osu!`,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.brand} — League of Legends & osu!`,
    description: site.description,
  },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  // Black is the default theme whatever the system prefers (the toggle offers light).
  themeColor: "#171410",
  colorScheme: "dark light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${roboto.variable} ${cinzel.variable} ${cormorant.variable} ${cinzelDecorative.variable}`}
    >
      <head>
        <ThemeScript />
        <MenuScript />
        <DeferRenderScript />
        <RefreshPositionScript />
      </head>
      <body className="min-h-dvh">
        <LanguageProvider>
        <SiteAtmosphere />
        {/* The site-wide WebSite and Person entities; pages refer to them by @id. */}
        <JsonLd data={siteGraph()} />
        <a href="#main" className="skip-link">
          <Words>Skip to content</Words>
        </a>
        <Entrance />
        <SiteHeader />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <SiteFooter />
        <SiteToast />
        <ChronicleMotion />
        <OffscreenPause />
        <ShadowStrike />
        </LanguageProvider>
      </body>
    </html>
  );
}
