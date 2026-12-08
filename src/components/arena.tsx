"use client";

import { Words } from "@/components/language";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";

import { ButtonLink } from "@/components/ui";
import { games } from "@/content/gaming";
import { channels } from "@/content/site";

import { sfx } from "@/lib/sound";
import "./arena.css";

type Game = typeof games[number];
type GameSlug = Game["slug"];

function currentGame(): GameSlug {
  return games.find((game) => "#" + game.slug === window.location.hash)?.slug ?? games[0].slug;
}

function subscribe(listener: () => void) {
  const events = ["hashchange", "popstate", "arena-select"];
  events.forEach((event) => window.addEventListener(event, listener));
  return () => events.forEach((event) => window.removeEventListener(event, listener));
}

// The server renders ordinary deep links. Hydration adds arrow-key navigation
// and lets visitors change scenes without moving their reading position.
function serverGame() { return null; }

function selectGame(slug: GameSlug) {
  if (window.location.hash === "#" + slug) return;
  window.history.pushState(null, "", "#" + slug);
  window.dispatchEvent(new Event("arena-select"));
}

function ArenaScene({ game, active }: { game: Game; active: GameSlug | null }) {
  const [take, replay] = useState(0);
  const field = useRef<HTMLDivElement>(null);
  const lastPlay = useRef(-Infinity);
  useEffect(() => {
    const node = field.current;
    if (!node || active !== game.slug) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    function play() {
      if (motion.matches || performance.now() - lastPlay.current < 5200) return;
      lastPlay.current = performance.now();
      replay(n => n + 1);
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) play();
      else lastPlay.current = -Infinity;
    }, {threshold: .25});
    observer.observe(node);
    node.addEventListener("pointerenter", play);
    return () => { observer.disconnect(); node.removeEventListener("pointerenter", play); };
  }, [active, game.slug]);
  const isRift = game.slug === "league-of-legends";

  return (
    <article id={game.slug} className="arena-scene" data-game={game.slug}
      role={active ? "tabpanel" : undefined} aria-labelledby={active ? "pick-" + game.slug : "title-" + game.slug}
      hidden={active !== null && active !== game.slug}
      style={{ "--arena-art": `url("${game.image}")` } as CSSProperties}>
      <div ref={field} className="arena-scene__field">
        <div className="arena-scene__plane" aria-hidden="true">
          <div className="arena-scene__print" />
          <div className="arena-take" key={take} data-replay={take > 0 ? "" : undefined}>
            {isRift ? (
              <>
                <i className="arena-echo arena-echo--out" />
                <i className="arena-echo arena-echo--back" />
                <i className="arena-blade" onAnimationStart={() => sfx("slash")} />
              </>
            ) : (
              <div className="arena-notes">
                {[1, 2, 3, 4, 5, 6].map((number) => <i className="arena-note" key={number} onAnimationStart={e => { if (e.animationName === "arena-hit") sfx("drum"); }}>{number}</i>)}
                <i className="arena-cursor" />
              </div>
            )}
          </div>
        </div>
        <div className="arena-scene__gate" aria-hidden="true"><i /><i /></div>

      </div>
      <div className="arena-scene__copy">
        <p className="arena-scene__focus"><Words>{game.focus}</Words></p>
        <h3 id={"title-" + game.slug}><Words>{game.title}</Words></h3>
        <p className="arena-scene__description"><Words>{game.description}</Words></p>
        <div className="arena-scene__actions">
          <ButtonLink href={game.href} external={game.external}><Words>{game.action}</Words></ButtonLink>
          {isRift && <ButtonLink href={channels.twitch + "/clips"} variant="ghost" external><Words>Twitch clips</Words></ButtonLink>}
        </div>
      </div>
    </article>
  );
}

export function Arena() {
  const active = useSyncExternalStore(subscribe, currentGame, serverGame);
  const tabs = useRef<Array<HTMLAnchorElement | null>>([]);

  function handleKey(event: KeyboardEvent<HTMLAnchorElement>, index: number) {
    let next: number;
    switch (event.key) {
      case "ArrowRight": next = (index + 1) % games.length; break;
      case "ArrowLeft": next = (index - 1 + games.length) % games.length; break;
      case " ": next = index; break;
      case "Home": next = 0; break;
      case "End": next = games.length - 1; break;
      default: return;
    }
    event.preventDefault();
    tabs.current[next]?.focus({ preventScroll: true });
    selectGame(games[next].slug);
  }

  function handleClick(event: MouseEvent<HTMLAnchorElement>, slug: GameSlug) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    selectGame(slug);
  }

  return (
    <section id="arena" className="shell home-section game-arena" aria-labelledby="arena-title"
      data-chronicle="" data-pending={active === null ? "" : undefined}>
      <div className="game-arena__header">
        <h2 id="arena-title"><Words>The Arena</Words></h2>
        <div className="game-arena__rule" aria-hidden="true" />
        <nav className="arena-picks" aria-label="Choose a game" role={active ? "tablist" : undefined}>
          {games.map((game, index) => (
            <a key={game.slug} id={"pick-" + game.slug} href={"#" + game.slug}
              ref={(node) => { tabs.current[index] = node; }} role={active ? "tab" : undefined}
              aria-controls={game.slug} aria-selected={active ? active === game.slug : undefined}
              tabIndex={active && active !== game.slug ? -1 : undefined}
              onClick={(event) => handleClick(event, game.slug)} onKeyDown={(event) => handleKey(event, index)}>
              <i className="arena-picks__mark" aria-hidden="true" />{game.name}
            </a>
          ))}
        </nav>
      </div>
      {games.map((game) => <ArenaScene key={game.slug} game={game} active={active} />)}
    </section>
  );
}
