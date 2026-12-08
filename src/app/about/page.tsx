import { Words } from "@/components/language";
import { BookCover } from "@/components/book-cover";
import Image from "next/image";

import { LocalTime } from "@/components/local-time";
import { ButtonLink, JsonLd } from "@/components/ui";
import { offStream, valleyBook } from "@/content/gaming";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { profilePageGraph } from "@/lib/schema";

export const metadata = pageMetadata({
  path: "/about",
  title: "About",
  description: "Meet Pascal Stamatov, the creator behind SNUPI_BG, and explore his gaming, book, and independent research.",
});

export default function AboutPage() {
  return (
    <div className="shell stream-section">
      <JsonLd data={profilePageGraph()} />
      <header className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_18rem]">
        <div>
          <h1 className="page-title"><Words>About Snupi</Words></h1>
          <p className="mt-4 text-2xl text-fg">{site.name}</p>
          <p className="mt-2 font-mono text-sm text-fg-muted"><Words>{site.location}</Words> · <LocalTime /></p>
          <p className="page-intro">
            <Words>Pascal streams League of Legends and osu! from Sofia. He plays Zed on the Rift and chases full combos in osu!standard.</Words>
          </p>
          <p className="page-intro"><Words>On the Rift, Pascal plays around Zed’s shadows and the timing of a return. In osu!standard, his Double Time full combos and Hard Rock plays are collected in the replay archive.</Words></p>
          <p className="page-intro"><Words>Beyond gaming, Pascal writes about Sofia, science, and cosmic horror in The Valley of the Roses. His independent study and interactive simulation offer two ways into Pascal’s Relativity, from reading the argument to exploring it on screen.</Words></p>
        </div>
        <div className="relative aspect-square w-full max-w-[18rem] overflow-hidden">
          <Image src="/art/crest.webp" alt="SNUPI_BG’s illustrated shadow-warrior crest" fill sizes="288px" className="object-contain p-5" />
        </div>
      </header>

      <section aria-labelledby="off-stream-heading" className="stream-section">
        <h2 id="off-stream-heading" className="section-title mb-6"><Words>Off-stream</Words></h2>
        <div className="offstream-pair grid gap-5 md:grid-cols-2">
          <article className="feature-surface overflow-hidden">
            <div className="book-cover-stage">
              <BookCover />
            </div>
            <div className="p-6">
              <h3 className="text-2xl font-semibold tracking-tight"><Words>{valleyBook.title}</Words></h3>
              <p className="mt-3 text-fg-muted"><Words>{valleyBook.description}</Words></p>
              <div className="mt-5 flex flex-wrap gap-3">
                <ButtonLink href="/book"><Words>About the book</Words></ButtonLink>
                <ButtonLink href={offStream.book} external variant="outline"><Words>Official book website</Words></ButtonLink>
              </div>
            </div>
          </article>
          <article id="relativity" className="feature-surface overflow-hidden">
            <Image src="/art/armillary.webp" alt="Antique brass armillary sphere with intersecting orbital rings" width={1200} height={800} className="research-print" />
            <div className="p-6"><h3 className="text-2xl font-semibold tracking-tight"><Words>Pascal’s Relativity</Words></h3>
            <p className="mt-3 text-fg-muted"><Words>Explore Pascal’s independent research and the companion simulation.</Words></p>
            <div className="mt-5 flex flex-wrap gap-3">
              <ButtonLink href={offStream.study} external><Words>Read the study</Words></ButtonLink>
              <ButtonLink href={offStream.simulation} external variant="outline"><Words>Open simulation</Words></ButtonLink>
            </div></div>
          </article>
        </div>
      </section>
    </div>
  );
}
