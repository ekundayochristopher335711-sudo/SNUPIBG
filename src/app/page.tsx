import Image from "next/image";
import Link from "next/link";

import { BiographyScroll } from "@/components/biography-scroll";
import { HeroMotion } from "@/components/hero-motion";
import { HeroSigil } from "@/components/hero-sigil";
import { ReplayLibrary } from "@/components/replay-video";
import { ButtonLink, JsonLd } from "@/components/ui";
import InkRidges from "@/components/ui/ink-ridges";
import { WatchScreen } from "@/components/watch-screen";
import { games, offStream, replays, valleyBook } from "@/content/gaming";
import { channels, site } from "@/content/site";
import { homePageGraph } from "@/lib/schema";

export default function HomePage() {
  return (
    <>
      <JsonLd data={homePageGraph()} />
      <HeroMotion>
        <div aria-hidden="true" className="stream-hero__frame" />
        <div className="shell stream-hero__body">
          <div className="stream-hero__copy">
            <p className="stream-hero__games"><span aria-hidden="true" /> Shadow of the Sun <span aria-hidden="true">/</span> Sofia, BG</p>
            <HeroSigil />
            <p className="stream-hero__lede">A mind in motion. A shadow in the Rift. A universe still unfolding.</p>
            <p className="stream-hero__identity">League of Legends, osu! and independent research.</p>
            <div className="stream-hero__actions">
              <ButtonLink href="#watch">Watch here</ButtonLink>
              <ButtonLink href="#observatory" variant="outline">Explore the research</ButtonLink>
            </div>
          </div>
        </div>
      </HeroMotion>

      <BiographyScroll />
      <WatchScreen />

      <section id="arena" className="shell home-section gate-arena" aria-labelledby="arena-title">
        <header className="arena-gate">
          <div className="arena-gate__sign">
            <span className="arena-gate__sun" aria-hidden="true" />
            <h2 id="arena-title">The Arena</h2>
            <nav aria-label="Choose a game">
              {games.map((game) => <a key={game.slug} href={"#" + game.slug}>{game.name}</a>)}
            </nav>
          </div>
        </header>
        <div className="arena-grid">
          {games.map((game) => (
            <article key={game.slug} id={game.slug} className="arena-tile">
              <Image src={game.image} alt="" fill sizes="(min-width: 48rem) 47vw, 95vw" className="object-cover arena-tile__image" />
              <div className="arena-tile__body">
                <p>{game.name} · {game.focus}</p>
                <h3>{game.title}</h3>
                <p className="arena-tile__description">{game.description}</p>
                <div className="arena-tile__actions">
                  <ButtonLink href={game.href} external={game.external} variant="outline">{game.action}</ButtonLink>
                  {game.slug === "league-of-legends" && (
                    <a className="arena-tile__clip-link" href={`${channels.twitch}/clips`} target="_blank" rel="noreferrer">
                      Twitch clips <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="highlights" aria-labelledby="replays-title" className="shell home-section">
        <div className="stream-section__heading section-rail" data-chronicle="">
          <h2 id="replays-title" className="section-title">osu! replays</h2>
          <ButtonLink href="/replays" variant="ghost">All replays</ButtonLink>
        </div>
        <ReplayLibrary replays={replays} />
      </section>

      <section id="observatory" className="shell home-section" aria-labelledby="observatory-title">
        <div className="home-observatory" data-chronicle="">
          <div className="home-observatory__art" aria-hidden="true" />
          <div className="home-observatory__copy">
            <p className="label">Research Observatory</p>
            <h2 id="observatory-title" className="section-title">Pascal’s Relativity</h2>
            <p>Explore Pascal Stamatov’s independent research and try its companion simulation.</p>
            <div className="home-observatory__actions">
              <ButtonLink href={offStream.simulation} external>Open simulation</ButtonLink>
              <ButtonLink href={offStream.study} variant="outline" external>Read the study</ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <section id="book" className="shell home-section" aria-labelledby="home-book-title">
        <div className="book-preview" data-chronicle="">
          <div className="book-preview__art">
            <Image src={valleyBook.image} alt="" fill sizes="(min-width: 43rem) 40vw, 95vw" className="object-cover" />
          </div>
          <div className="book-preview__copy">
            <p className="label">By {site.name} · {valleyBook.format}</p>
            <h2 id="home-book-title">{valleyBook.title}</h2>
            <p>{valleyBook.description}</p>
            <ButtonLink href="/book">Explore the book</ButtonLink>
          </div>
        </div>
      </section>

      <div className="shell home-section">
        <section id="between-streams" aria-labelledby="home-community-title">
          <InkRidges
            className="ridge-community"
            seed={18}
            horizon={0.57}
            sunPosition={[0.8, 0.76]}
            sunSize={0.12}
            sunColor="#ae4635"
            drift={0}
            birds={0}
            scrollDepth={0}
            dprCap={1}
          >
            <div className="ridge-community__content">
              <h2 id="home-community-title" className="section-title">Between streams</h2>
              <p>Talk Zed, share beatmaps, or hang out with other viewers on Discord.</p>
              <ButtonLink href={channels.discord} external>Join Discord</ButtonLink>
              <Link className="community-all" href="/community">All channels <span aria-hidden="true">→</span></Link>
            </div>
          </InkRidges>
        </section>
      </div>

      <div className="shell home-section home-extras">
        <section className="arcade-feature" aria-labelledby="arcade-title">
          <div>
            <h2 id="arcade-title" className="section-title">DEBUG<span className="text-accent">.EXE</span></h2>
            <p>Patch bugs, grab power-ups, and beat your high score in the browser arcade.</p>
          </div>
          <ButtonLink href="/play">Play the arcade</ButtonLink>
        </section>
        <section className="home-lab" aria-labelledby="home-lab-title">
          <h2 id="home-lab-title">Ink Ridges</h2>
          <p>Paint a new mountain range and watch the ink settle into the ridges.</p>
          <ButtonLink href="/lab/ink-ridges" variant="outline">Open the Lab demo</ButtonLink>
        </section>
      </div>
    </>
  );
}
