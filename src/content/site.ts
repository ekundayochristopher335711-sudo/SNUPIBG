import type { StaticImageData } from "next/image";

export const site = {
  name: "Pascal Stamatov",
  brand: "SNUPI_BG",
  role: "Creator, streamer, and independent researcher",
  description: "Pascal Stamatov streams League of Legends and osu! as SNUPI_BG, writes fiction, and develops Pascal’s Relativity in Sofia, Bulgaria.",
  location: "Sofia, Bulgaria",
  timeZone: "Europe/Sofia",
  locale: "en_BG",
  url: process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://snupibg.vercel.app",
  portrait: null as { image: StaticImageData; alt: string; focus: string } | null,
} as const;

export const channels = {
  twitch: "https://www.twitch.tv/snupi_bg",
  kick: "https://kick.com/snupi-bg",
  youtube: "https://www.youtube.com/@snupi_bg",
  discord: "https://discord.com/invite/3rDSubTXZq",
  instagram: "https://www.instagram.com/snupi_bg/",
  linkedin: "https://www.linkedin.com/in/pascal-stamatov/",
} as const;

export const channelDirectory = {
  twitch: { name: "Twitch", detail: "League of Legends and osu! streams", href: channels.twitch },
  kick: { name: "Kick", detail: "Streams and past broadcasts", href: channels.kick },
  youtube: { name: "YouTube", detail: "osu! runs and gameplay uploads", href: channels.youtube },
  discord: { name: "Discord", detail: "Chat between streams", href: channels.discord },
  linkedin: { name: "LinkedIn", detail: "Pascal’s professional profile", href: channels.linkedin },
  instagram: { name: "Instagram", detail: "Updates off-stream", href: channels.instagram },
} as const;

export const streamChannels = ["twitch", "kick", "youtube"] as const;

export const nav = [
  { href: "/#arena", label: "Arena" },
  { href: "/replays", label: "Replays" },
  { href: "/book", label: "Book" },
  { href: "/about", label: "About" },
  { href: "/community", label: "Community" },
] as const;
