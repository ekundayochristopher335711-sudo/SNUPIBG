# SNUPIBG

This is Pascal Stamatov’s creator site for SNUPIBG. It brings together his streams, replay videos, book, research, and community links.

## Run the site

Install Node.js 20.9 or newer, then run:

```sh
npm ci
npm run dev
```

Open <http://localhost:3000> in your browser.

## Publish on Cloudflare Pages

The site is exported as static files, so it does not need a server. Build it before uploading:

```powershell
  $env:NEXT_PUBLIC_SITE_URL = "https://snupibg.com"
npm run build
Compress-Archive -Path out\* -DestinationPath SNUPIBG-Cloudflare-Pages.zip -Force
```

If your Pages address is different, replace the URL before building. The archive contains the contents of `out`, ready for a Cloudflare Pages drag-and-drop deployment. In Cloudflare, choose **Workers & Pages → Create application → Drag and drop your files**.

## Where to make changes

- `src/content/site.ts` holds the profile, navigation, and channel links.
- `src/content/gaming.ts` holds the games, replays, and off-stream links.
- `src/app/` contains the pages and site-wide styles.
- `src/components/` contains reusable page sections and interactions.
- `public/art/` contains the artwork used on the site.
- `public/slice.js` powers the footer mini-game and contact shortcuts.
- `public/teaser.js` adds the Pascal’s Relativity video teaser to the home page.

Set `NEXT_PUBLIC_SITE_URL` to the public site address before building. The canonical links and sitemap use this value.
