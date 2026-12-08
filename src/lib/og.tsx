import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { site } from "@/content/site";

export const ogSize = { width: 1200, height: 630 };

export async function ogLogo() {
  const logo = await readFile(join(process.cwd(), "public/art/crest.webp"));
  return `data:image/webp;base64,${logo.toString("base64")}`;
}

export async function ogFonts() {
  const dir = join(process.cwd(), "src/fonts/og");
  const [sans, mono] = await Promise.all([
    readFile(join(dir, "Geist-Regular.ttf")),
    readFile(join(dir, "GeistMono-Regular.ttf")),
  ]);
  return [
    { name: "Sans", data: sans, style: "normal" as const, weight: 400 as const },
    { name: "Mono", data: mono, style: "normal" as const, weight: 400 as const },
  ];
}

export function OgFrame({
  eyebrow,
  title,
  italic,
  subtitle,
  footer,
  tint = "#f4bc79",
  logo,
}: {
  eyebrow: string;
  title: string;
  italic?: string;
  subtitle: string;
  footer: string;
  tint?: string;
  logo?: string;
}) {
  return (
    <div style={{ position: "relative", overflow: "hidden", width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#121015", color: "#f8f2ea", fontFamily: "Sans", padding: 72 }}>
      <div style={{ position: "absolute", right: -75, top: -160, width: 560, height: 560, borderRadius: 560, border: `3px solid ${tint}`, boxShadow: `0 0 105px ${tint}55`, background: "#181219" }} />
      <div style={{ display: "flex", alignItems: "center", gap: 20, color: tint, fontFamily: "Mono", fontSize: 21, letterSpacing: 2 }}>
        {logo && (
          // ImageResponse requires a data URI image here to embed the crest in the share card.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} width="88" height="88" alt="" style={{ width: "88px", height: "88px", borderRadius: "88px", border: `2px solid ${tint}` }} />
        )}
        {title === site.brand ? eyebrow : `${site.brand} / ${eyebrow}`}
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 20, fontSize: title.length > 22 ? 66 : 92, letterSpacing: -4, lineHeight: 1.04 }}>
          {title}{italic && <span style={{ color: tint }}>{italic}</span>}
        </div>
        <p style={{ margin: "22px 0 0", color: "#d6c5ce", fontSize: 28, lineHeight: 1.3, maxWidth: 880 }}>{subtitle}</p>
      </div>
      <div style={{ display: "flex", paddingTop: 22, borderTop: "1px solid #f8f2ea40", color: "#d6c5ce", fontFamily: "Mono", fontSize: 17, letterSpacing: 1 }}>{footer}</div>
    </div>
  );
}
