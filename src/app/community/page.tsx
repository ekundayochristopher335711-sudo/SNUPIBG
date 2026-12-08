import { Words } from "@/components/language";
import Image from "next/image";

import { ChannelLinks } from "@/components/channel-links";
import { ButtonLink } from "@/components/ui";
import { channels, streamChannels } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  path: "/community",
  title: "Community",
  description: "Find SNUPI_BG on Discord, Twitch, Kick, YouTube and Instagram.",
});

export default function CommunityPage() {
  return (
    <section className="shell stream-section" aria-labelledby="community-title">
      <div className="community-pavilion">
        <div>
          <h1 id="community-title" className="page-title"><Words>Community</Words></h1>
          <p className="page-intro"><Words>Find Pascal and the community between League of Legends and osu! streams.</Words></p>
          <ButtonLink href={channels.discord} external className="mt-6"><Words>Join Discord</Words></ButtonLink>
        </div>
        <div className="community-pavilion__art">
          <Image src="/art/solar-pavilion.webp" alt="A crimson maple and a pavilion overlooking a bridge at sunset" fill unoptimized sizes="100vw" className="object-cover" />
        </div>
      </div>
      <div className="community-directory home-section">
        <section aria-labelledby="community-watch">
          <h2 id="community-watch" className="section-title mb-4"><Words>Streams and uploads</Words></h2>
          <ChannelLinks channels={streamChannels} />
        </section>
        <section aria-labelledby="community-social">
          <h2 id="community-social" className="section-title mb-4"><Words>Keep in touch</Words></h2>
          <ChannelLinks channels={["discord", "instagram", "linkedin"]} />
        </section>
      </div>
    </section>
  );
}
