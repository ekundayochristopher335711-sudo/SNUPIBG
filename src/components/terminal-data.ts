import { replays } from "@/content/gaming";
import { channels, nav } from "@/content/site";

export const terminalData = {
  replays,
  routes: new Map([
    ["home", "/"],
    ...nav.map((item) => [item.label.toLowerCase(), item.href] as const),
    ["lab", "/lab"],
    ["lol", "/#league-of-legends"],
    ["osu", "/#osu"],
  ]),
  channels: [
    { name: "Twitch", href: channels.twitch },
    { name: "Kick", href: channels.kick },
    { name: "YouTube", href: channels.youtube },
    { name: "Discord", href: channels.discord },
  ],
};
