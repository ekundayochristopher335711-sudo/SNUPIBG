# SNUPI_BG

A creator website for Pascal Stamatov, combining SNUPI_BG gaming and community with Pascal’s Relativity and his book.

## Run locally

```sh
npm ci
npm run dev
```

The default preview is at http://localhost:3000. Run `npm run lint`, `npm run typecheck`, and `npm run build` to check the production site.

| Location | What it controls |
| --- | --- |
| `src/content/site.ts` | Creator profile, channel links, and navigation |
| `src/content/gaming.ts` | Games, replays, book, and research links |
| `public/art/` | SNUPI_BG’s artwork and gameplay posters |
| `src/app/gaming.css` | Site layout, hero animation, and theme transition |

Set `NEXT_PUBLIC_SITE_URL` to the site's public origin when deploying. Metadata, the sitemap, and the canonical links use this value.
