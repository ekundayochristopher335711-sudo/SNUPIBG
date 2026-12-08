import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { site } from "@/content/site";

export const ogSize = { width: 1200, height: 630 };

export async function ogLogo() {
  const logo = await readFile(join(process.cwd(), "public/art/og-crest.png"));
  return `data:image/png;base64,${logo.toString("base64")}`;
}

export async function ogArtwork() {
  const artwork = await readFile(join(process.cwd(), "public/art/og-imperial.png"));
  return `data:image/png;base64,${artwork.toString("base64")}`;
}

export async function ogFonts() {
  const dir = join(process.cwd(), "src/fonts/client");
  const [sans, display] = await Promise.all([
    readFile(join(dir, "Roboto-OG.ttf")),
    readFile(join(dir, "Cinzel-OG.ttf")),
  ]);
  return [
    { name: "Sans", data: sans, style: "normal" as const, weight: 400 as const },
    { name: "Display", data: display, style: "normal" as const, weight: 700 as const },
  ];
}

export function OgFrame({
  artwork,
  logo,
}: {
  artwork: string;
  logo: string;
}) {
  return (
    <div style={{ position: "relative", overflow: "hidden", width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end", background: "#180d0e", color: "#f8eedb", fontFamily: "Sans" }}>
      {/* ImageResponse embeds local images from their data URIs. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={artwork} alt="" width="1200" height="630" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, #130b0be8 0%, #1d1010bd 43%, #180b0877 100%)" }} />
      <div style={{ display: "flex", flexDirection: "column", position: "relative", padding: "52px 64px 46px", background: "linear-gradient(0deg, #1b0d0deb, transparent)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 25 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} width="140" height="140" alt="" style={{ width: 140, height: 140 }} />
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ color: "#e9c487", fontSize: 19, letterSpacing: 5 }}>SHADOW OF THE SUN</div>
            <div style={{ fontFamily: "Display", fontSize: 76, lineHeight: 1, letterSpacing: -2 }}>{site.brand}</div>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 29, paddingTop: 19, borderTop: "2px solid #e5b872a3", fontSize: 20, letterSpacing: 2, color: "#f8e5c6" }}>
          <span>LEAGUE OF LEGENDS · OSU!</span>
          <span>SOFIA, BULGARIA</span>
        </div>
      </div>
    </div>
  );
}
