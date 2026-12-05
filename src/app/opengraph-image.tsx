import { ImageResponse } from "next/og";

import { site } from "@/content/site";
import { OgFrame, ogFonts, ogSize } from "@/lib/og";

export const alt = `${site.brand} — ${site.role}`;
export const size = ogSize;
export const contentType = "image/png";

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <OgFrame
        eyebrow="Player profile"
        title={site.brand}
        subtitle="Zed on the Rift. Full combos on the beatmap."
        footer="LEAGUE OF LEGENDS  ·  OSU!  ·  SOFIA, BULGARIA"
      />
    ),
    { ...size, fonts: await ogFonts() },
  );
}
