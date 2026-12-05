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
      <div className="grid items-center gap-8 md:grid-cols-2">
        <div>
          <h1 id="community-title" className="page-title">Community</h1>
          <p className="page-intro">Find Pascal and the community between League of Legends and osu! streams.</p>
          <ButtonLink href={channels.discord} external className="mt-6">Join Discord</ButtonLink>
        </div>
        <div className="feature-surface relative aspect-[16/10] overflow-hidden">
          <Image src="/art/temple.webp" alt="An illustrated temple reflected in a lake at dusk" fill sizes="(min-width: 768px) 45vw, 90vw" className="object-cover" />
        </div>
      </div>
      <div className="community-directory home-section">
        <section aria-labelledby="community-watch">
          <h2 id="community-watch" className="section-title mb-4">Streams and uploads</h2>
          <ChannelLinks channels={streamChannels} />
        </section>
        <section aria-labelledby="community-social">
          <h2 id="community-social" className="section-title mb-4">Keep in touch</h2>
          <ChannelLinks channels={["discord", "instagram"]} />
        </section>
      </div>
    </section>
  );
}
