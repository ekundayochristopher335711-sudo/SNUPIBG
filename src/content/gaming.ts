import { channels } from "./site";

export const games = [
  {
    slug: "league-of-legends",
    name: "League of Legends",
    title: "The Rift",
    focus: "Zed · Solo queue",
    description: "Shadow swaps, tight escapes, and the timing behind a clean Zed outplay.",
    image: "/art/shadows.webp",
    href: channels.twitch,
    action: "Watch on Twitch",
    external: true,
  },
  {
    slug: "osu",
    name: "osu!",
    title: "The Beatmap",
    focus: "osu!standard · Double Time",
    description: "Rhythm, aim, and the chase for a full combo. Watch the runs in the replay archive.",
    image: "/art/bell-courtyard.webp",
    href: "/replays",
    action: "Browse replays",
    external: false,
  },
] as const;

export const replays = [
  {
    slug: "scarlet-night", id: "_Z05pNb9_VA", title: "Scarlet Night", detail: "Double Time · Full combo",
    duration: "2:14", image: "/art/scarlet.jpg", tint: "#c05253",
    description: "A fast full combo. Follow the cursor through the jumps and watch the combo counter hold to the end.",
  },
  {
    slug: "dream-walker", id: "WVLoStreLdI", title: "Dream Walker", detail: "Double Time · Full combo",
    duration: "2:43", image: "/art/dream.jpg", tint: "#8664ae",
    description: "A longer Double Time run with the combo intact from start to finish.",
  },
  {
    slug: "rip-and-tear", id: "V15I8XIaoks", title: "Rip & Tear", detail: "Hard Rock · 353pp",
    duration: "4:27", image: "/art/rip.jpg", tint: "#b46a53",
    description: "A 353pp Hard Rock play. Watch the tighter aim and timing across the full map.",
  },
] as const;

export type Replay = (typeof replays)[number];

export const offStream = {
  book: "https://pascalsrelativity.com/#book",
  shop: "https://pascalsrelativity.com/shop/",
  study: "https://doi.org/10.5281/zenodo.24639978",
  simulation: "https://pascalsrelativity.com/simulation/",
} as const;

export const valleyBook = {
  title: "The Valley of the Roses",
  description: "A story that begins in Sofia and reaches beyond the stars, bringing autobiography, hard science, and cosmic horror together.",
  format: "E-book",
  languages: "English and Bulgarian",
  image: "/art/pascals-relativity-cover.jpg",
} as const;

export function watchReplay(id: string) {
  return `https://www.youtube.com/watch?v=${id}`;
}
