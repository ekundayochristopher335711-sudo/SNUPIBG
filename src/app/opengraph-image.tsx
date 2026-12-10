import { ImageResponse } from "next/og";

import { site } from "@/content/site";
import { OgFrame, ogArtwork, ogFonts, ogLogo, ogSize } from "@/lib/og";

export const alt = `${site.brand} — ${site.role}`;
export const size = ogSize;
export const contentType = "image/png";
export const dynamic = "force-static";

export default async function OpengraphImage() {
  const [logo, artwork] = await Promise.all([ogLogo(), ogArtwork()]);
  return new ImageResponse(
    <OgFrame logo={logo} artwork={artwork} />,
    { ...size, fonts: await ogFonts() },
  );
}
