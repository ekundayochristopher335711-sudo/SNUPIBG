import { Words } from "@/components/language";
import type { Metadata } from "next";

import { ReplayLibrary } from "@/components/replay-video";
import { ButtonLink } from "@/components/ui";
import { replays } from "@/content/gaming";
import { channels } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  path: "/replays",
  title: "Replays",
  description: "Watch SNUPI_BG’s osu! runs, from Double Time full combos to Hard Rock scores.",
});

export default function ReplaysPage() {
  return (
    <section className="shell stream-section replay-library" aria-labelledby="replay-heading">
      <header id="cover" className="stream-section__heading section-rail replay-library__heading" data-chronicle="">
        <div>
          <h1 id="replay-heading" className="page-title"><Words>Replays</Words></h1>
          <p className="page-intro"><Words>Full combos and scores from Snupi’s osu! runs.</Words></p>
        </div>
        <ButtonLink href={channels.youtube} external variant="outline"><Words>YouTube channel</Words></ButtonLink>
      </header>

      <ReplayLibrary replays={replays} deepLinks />
    </section>
  );
}
