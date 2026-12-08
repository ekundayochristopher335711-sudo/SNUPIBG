import { CitadelEntrance } from "@/components/citadel-entrance";
import { Words } from "@/components/language";
import { BookCover } from "@/components/book-cover";
import Link from "next/link";

import { Arena } from "@/components/arena";
import { BiographyScroll } from "@/components/biography-scroll";
import { HeroMotion } from "@/components/hero-motion";
import { HeroSigil } from "@/components/hero-sigil";
import { ReplayLibrary } from "@/components/replay-video";
import { ButtonLink, JsonLd } from "@/components/ui";
import { WatchScreen } from "@/components/watch-screen";
import { offStream, replays, valleyBook } from "@/content/gaming";
import { channels, site } from "@/content/site";
import { homePageGraph } from "@/lib/schema";

export default function HomePage() {
  return (
    <>
      <CitadelEntrance />
      <JsonLd data={homePageGraph()} />
      <HeroMotion>
        <div aria-hidden="true" className="stream-hero__frame" />
        <div className="shell stream-hero__body">
          <div className="stream-hero__copy">
            <p className="stream-hero__games"><span aria-hidden="true" /> <Words>Shadow of the Sun</Words> <span aria-hidden="true">/</span> <Words>Sofia, BG</Words></p>
            <HeroSigil />
            <p className="stream-hero__lede"><Words>Well met, traveler. Come watch me take Zed into the Rift or see how long I can hold a combo in osu! Double Time.</Words></p>
            <div className="stream-hero__actions">
              <ButtonLink href="#watch"><Words>Watch here</Words></ButtonLink>
              <ButtonLink href="#observatory" variant="outline"><Words>Explore the research</Words></ButtonLink>
            </div>
          </div>
        </div>
      </HeroMotion>

      <BiographyScroll />
      <WatchScreen />

      <Arena />

      <section id="highlights" aria-labelledby="replays-title" className="shell home-section">
        <div className="stream-section__heading section-rail" data-chronicle="">
          <h2 id="replays-title" className="section-title"><Words>osu! replays</Words></h2>
          <ButtonLink href="/replays" variant="ghost"><Words>All replays</Words></ButtonLink>
        </div>
        <ReplayLibrary replays={replays} />
      </section>

      <section id="observatory" className="shell home-section" aria-labelledby="observatory-title">
        <div className="home-observatory" data-chronicle="">
          <div className="home-observatory__art" aria-hidden="true" />
          <div className="home-observatory__copy">
            <p className="label"><Words>Research Observatory</Words></p>
            <h2 id="observatory-title" className="section-title"><Words>Pascal’s Relativity</Words></h2>
            <p><Words>Explore Pascal Stamatov’s independent research and try its companion simulation.</Words></p>
            <div className="home-observatory__actions">
              <ButtonLink href={offStream.simulation} external><Words>Open simulation</Words></ButtonLink>
              <ButtonLink href={offStream.study} variant="outline" external><Words>Read the study</Words></ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <section id="book" className="shell home-section" aria-labelledby="home-book-title">
        <div className="book-preview" data-chronicle="">
          <div className="book-preview__art book-cover-stage">
            <BookCover />
          </div>
          <div className="book-preview__copy">
            <p className="label"><Words>By</Words> {site.name} · <Words>{valleyBook.format}</Words></p>
            <h2 id="home-book-title"><Words>{valleyBook.title}</Words></h2>
            <p><Words>{valleyBook.description}</Words></p>
            <div className="book-hero__actions"><ButtonLink href="/book"><Words>Explore the book</Words></ButtonLink><ButtonLink href={offStream.book} external variant="outline"><Words>Official book website</Words></ButtonLink></div>
          </div>
        </div>
      </section>

      <div className="shell home-section">
        <section id="between-streams" aria-labelledby="home-community-title">
          <div className="between-copy">
              <h2 id="home-community-title" className="section-title"><Words>Between streams</Words></h2>
              <p><Words>Talk Zed, share beatmaps, or hang out with other viewers on Discord.</Words></p>
              <ButtonLink href={channels.discord} external><Words>Join Discord</Words></ButtonLink>
              <Link className="community-all" href="/community"><Words>All channels</Words> <span aria-hidden="true">→</span></Link>
            </div>

        </section>
      </div>

    </>
  );
}
