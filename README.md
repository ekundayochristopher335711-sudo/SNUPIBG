# SNUPI_BG

A gaming site for Pascal Stamatov, who streams League of Legends and osu! from Sofia, Bulgaria.

## Run locally

```sh
npm ci
npm run dev
```

The default preview is at http://localhost:3000. Run `npm run check` for lint, TypeScript, and tests, or `npm run build` for a production build.

| Location | What it controls |
| --- | --- |
| `src/content/site.ts` | Profile, channel links, and navigation |
| `src/content/gaming.ts` | Games, replays, and off-stream links |
| `public/art/` | Crest, eclipse hero, and gameplay posters |
| `src/app/gaming.css` | Site layouts, hero animation, and theme transition |
| `src/game/` | The DEBUG.EXE browser arcade game |

Set `NEXT_PUBLIC_SITE_URL` to the site's public origin when deploying. Metadata, the sitemap, and the canonical links use this value.
