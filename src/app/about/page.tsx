import Image from "next/image";
import Link from "next/link";

import { LocalTime } from "@/components/local-time";
import { ButtonLink, JsonLd } from "@/components/ui";
import { offStream, valleyBook } from "@/content/gaming";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { profilePageGraph } from "@/lib/schema";

export const metadata = pageMetadata({
  path: "/about",
  title: "About",
  description: "Meet Pascal Stamatov, the League of Legends and osu! player behind SNUPI_BG, and explore his writing and research.",
});

export default function AboutPage() {
  return (
    <div className="shell stream-section">
      <JsonLd data={profilePageGraph()} />
      <header className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_18rem]">
        <div>
          <h1 className="page-title">About Snupi</h1>
          <p className="mt-4 text-2xl text-fg">{site.name}</p>
          <p className="mt-2 font-mono text-sm text-fg-muted">{site.location} · <LocalTime /></p>
          <p className="page-intro">
            Pascal streams League of Legends and osu! from Sofia. He plays Zed on the Rift and chases full combos in osu!standard.
          </p>
        </div>
        <div className="feature-surface relative aspect-square w-full max-w-[18rem] overflow-hidden">
          <Image src="/art/crest.webp" alt="SNUPI_BG’s illustrated shadow-warrior crest" fill sizes="288px" className="object-contain p-5" />
        </div>
      </header>

      <section aria-labelledby="off-stream-heading" className="stream-section">
        <h2 id="off-stream-heading" className="section-title mb-6">Off-stream</h2>
        <div className="grid gap-5 md:grid-cols-2">
          <article className="feature-surface overflow-hidden">
            <div className="relative aspect-[2/1]">
              <Image src={valleyBook.image} alt="" fill sizes="(min-width: 768px) 45vw, 90vw" className="object-cover" />
            </div>
            <div className="p-6">
              <h3 className="text-2xl font-semibold tracking-tight">{valleyBook.title}</h3>
              <p className="mt-3 text-fg-muted">{valleyBook.description}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <ButtonLink href="/book">About the book</ButtonLink>
                <ButtonLink href={offStream.shop} external variant="outline">Bookshop</ButtonLink>
              </div>
            </div>
          </article>
          <article id="relativity" className="feature-surface p-6">
            <h3 className="text-2xl font-semibold tracking-tight">Pascal’s Relativity</h3>
            <p className="mt-3 text-fg-muted">Explore Pascal’s independent research and the companion simulation.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <ButtonLink href={offStream.study} external>Read the study</ButtonLink>
              <ButtonLink href={offStream.simulation} external variant="outline">Open simulation</ButtonLink>
            </div>
            <p className="mt-7 text-sm text-fg-muted">The <Link href="/lab" className="link-underline text-fg">Lab</Link> also has interactive simulations.</p>
          </article>
        </div>
      </section>
    </div>
  );
}
