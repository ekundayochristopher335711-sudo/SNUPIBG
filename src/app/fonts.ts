import localFont from "next/font/local";

export const roboto = localFont({
  src: "../fonts/client/Roboto.woff",
  variable: "--font-roboto",
  weight: "100 900",
  display: "swap",
  adjustFontFallback: false,
});

export const cinzel = localFont({
  src: "../fonts/client/Cinzel.woff",
  variable: "--font-cinzel",
  weight: "400 900",
  display: "swap",
  adjustFontFallback: false,
});

export const cormorant = localFont({
  src: "../fonts/client/CormorantGaramond.woff",
  variable: "--font-cormorant",
  weight: "300 700",
  display: "swap",
  adjustFontFallback: false,
});

export const cinzelDecorative = localFont({
  src: "../fonts/client/CinzelDecorative.woff",
  variable: "--font-cinzel-decorative",
  weight: "400",
  display: "swap",
  adjustFontFallback: false,
  preload: false,
});
