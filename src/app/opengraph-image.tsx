import { ImageResponse } from "next/og";

import { site } from "@/content/site";
import { OgFrame, ogFonts, ogLogo, ogSize } from "@/lib/og";

export const alt = `${site.brand} — ${site.role}`;
export const size = ogSize;
export const contentType = "image/png";

export default async function OpengraphImage() {
  const logo = await ogLogo();
  return new ImageResponse(
    (
      <OgFrame
        logo={logo}
        eyebrow="Player profile"
        title={site.brand}
        subtitle="Zed on the Rift. Full combos on the beatmap."
        footer="LEAGUE OF LEGENDS  ·  OSU!  ·  SOFIA, BULGARIA"
      />
    ),
    { ...size, fonts: await ogFonts() },
  );
}
