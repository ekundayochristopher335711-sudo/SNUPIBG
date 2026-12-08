import { sfx } from "./sound";

export type Theme = "light" | "dark";

const CUT_DURATION = 2220;
const strikes = ["diagonal", "return", "spine"] as const;
let cutting = false;

function cutGeometry(width: number, height: number, theme: Theme) {
  let x = width * .5;
  let y = height * .46;
  let closest = Infinity;

  for (const heading of document.querySelectorAll(".sigil__stage, main h1, main h2")) {
    const bounds = heading.getBoundingClientRect();
    const middle = bounds.top + bounds.height * .51;
    if (bounds.width < 40 || bounds.height < 22 || middle < height * .18 || middle > height * .73) continue;
    const distance = Math.abs(middle - height * .46);
    if (distance >= closest) continue;
    closest = distance;
    x = Math.min(width * .74, Math.max(width * .22, bounds.left + bounds.width * .5));
    y = middle;
  }

  const direction = theme === "light" ? -1 : 1;
  const slope = Math.min(width < height ? .42 : .25, height * .34 / width) * direction;
  const nicks = [[0, 0], [.11, .48], [.19, -.45], [.28, 1.12], [.37, -.94], [.45, .65],
    [.54, -1.42], [.62, .88], [.69, -.56], [.78, .7], [.88, -.35], [1, 0]];
  const edge = nicks.map(([ratio, nick]) => [ratio * 100, y + (width * ratio - x) * slope + nick * height / 100]);
  const upperHeight = Math.min(height, Math.ceil(Math.max(...edge.map(([, vertical]) => vertical))));
  const lowerStart = Math.max(0, Math.floor(Math.min(...edge.map(([, vertical]) => vertical))));
  const points = (offset: number, reversed = false) => {
    const ordered = reversed ? edge.slice().reverse() : edge;
    return ordered.map(([horizontal, vertical]) => `${horizontal.toFixed(2)}% ${(vertical + offset).toFixed(2)}px`).join(", ");
  };

  const returnSlope = Math.tan(34 * Math.PI / 180) * direction;
  const spineSlope = Math.tan(77 * Math.PI / 180) * direction;
  const across = nicks.map(([ratio, nick]) => `${ratio * 100}% ${height / 2 + (ratio - .5) * width * returnSlope + nick * 4}px`);
  const down = nicks.map(([ratio, nick]) => `${width / 2 + (ratio - .5) * height / spineSlope + nick * 4}px ${ratio * 100}%`);
  return {
    "--first-top": `polygon(0 0,100% 0,${points(0,true)})`,
    "--first-bottom": `polygon(${points(0)},100% 100%,0 100%)`,
    "--return-top": `polygon(0 0,100% 0,${across.slice().reverse().join(",")})`,
    "--return-bottom": `polygon(${across.join(",")},100% 100%,0 100%)`,
    "--spine-left": `polygon(0 0,${down.join(",")},0 100%)`,
    "--spine-right": `polygon(100% 0,100% 100%,${down.slice().reverse().join(",")})`,
    "--book-cut-x": `${x * 100 / width}%`,
    "--book-cut-y": `${y * 100 / height}%`,
    "--book-cut-height": `${height}px`,
    "--paper-upper-height": `${upperHeight}px`,
    "--paper-lower-start": `${lowerStart}px`,
    "--paper-upper-pivot": `${y}px`,
    "--paper-lower-pivot": `${y - lowerStart}px`,
    "--diagonal-angle": `${Math.atan(slope) * 180 / Math.PI}deg`,
    "--upper-paper": `polygon(0 0, 100% 0, ${points(0, true)})`,
    "--lower-paper": `polygon(${points(-lowerStart)}, 100% 100%, 0 100%)`,
    "--upper-fibers": `polygon(${points(-7)}, ${points(0, true)})`,
    "--lower-fibers": `polygon(${points(-lowerStart)}, ${points(8 - lowerStart, true)})`,
  };
}

function fragmentScene(width: number, height: number, palette: Theme) {
  // Copy only visible ink and reuse the chapter art. The moving fragments
  // never capture the viewport, duplicate a player, or clone the page tree.
  const scene = document.createElement("div");
  scene.className = "theme-book-cut__scene";
  const visible = (bounds: DOMRect) =>
    bounds.width > 8 && bounds.height > 8 && bounds.bottom > 0 && bounds.top < height;

  function position(fragment: HTMLElement, bounds: DOMRect) {
    Object.assign(fragment.style, {
      top: `${bounds.top}px`, left: `${bounds.left}px`,
      width: `${Math.min(width, bounds.width)}px`, height: `${bounds.height}px`,
    });
    scene.append(fragment);
  }

  const hero = document.querySelector<HTMLElement>(".stream-hero");
  const heroBounds = hero?.getBoundingClientRect();
  if (heroBounds && visible(heroBounds)) {
    const art = document.createElement("span");
    art.className = "theme-book-cut__hero";
    position(art, heroBounds);
    if (heroBounds.top <= 0 && heroBounds.bottom >= height) scene.dataset.covered = "";
  }

  const panel = document.querySelector<HTMLElement>(".watch-screen__poster");
  const panelBounds = panel?.getBoundingClientRect();
  if (panelBounds && visible(panelBounds)) {
    const screen = document.createElement("span");
    screen.className = "theme-book-cut__screen";
    position(screen, panelBounds);
  }

  // Reuse the selected Arena print and its colour panel without copying any
  // moving silhouettes, controls, or the inactive game into the tear.
  const arena = document.querySelector<HTMLElement>(".arena-scene:not([hidden])");
  const field = arena?.querySelector<HTMLElement>(".arena-scene__field");
  const copy = arena?.querySelector<HTMLElement>(".arena-scene__copy");
  for (const surface of [field, copy]) {
    if (!surface) continue;
    const bounds = surface.getBoundingClientRect();
    if (!visible(bounds)) continue;
    const layer = document.createElement("span");
    layer.style.background = surface === field
      ? `${getComputedStyle(surface).getPropertyValue("--arena-art")} center / cover no-repeat`
      : getComputedStyle(surface).background;
    position(layer, bounds);
  }

  const scroll = document.querySelector<HTMLElement>(".bio-scroll");
  const scrollBounds = scroll?.getBoundingClientRect();
  if (scroll && scrollBounds && visible(scrollBounds)) {
    const paper = scroll.cloneNode(true) as HTMLElement;
    paper.classList.add("theme-book-cut__parchment");
    paper.style.setProperty("--scroll-art", getComputedStyle(scroll).getPropertyValue("--scroll-art"));
    position(paper, scrollBounds);
  }

  const heroName = document.querySelector<HTMLElement>(".sigil__stage");
  const text = document.querySelectorAll<HTMLElement>(
    "main h1, main h2, .stream-hero__games, .stream-hero__lede, .stream-hero__actions .site-button, .watch-screen__panel p, .arena-scene h3, .arena-scene__focus, .arena-scene__description, .arena-scene__actions .site-button",
  );
  for (const source of [heroName, ...text]) {
    if (!source) continue;
    const bounds = source.getBoundingClientRect();
    if (!visible(bounds)) continue;

    const name = source === heroName ? source.querySelector(".sigil__name") : null;
    if (source === heroName && (!name || getComputedStyle(name).visibility === "hidden")) continue;
    const ink = document.createElement("div");
    ink.className = "theme-book-cut__ink";
    const style = getComputedStyle(source);
    Object.assign(ink.style, {
      fontFamily: style.fontFamily, fontSize: style.fontSize, fontWeight: style.fontWeight,
      lineHeight: style.lineHeight, letterSpacing: style.letterSpacing, color: style.color,
      textAlign: style.textAlign, textShadow: style.textShadow, textTransform: style.textTransform,
      textWrap: style.textWrap,
    });
    if (source.matches(".site-button")) {
      ink.classList.add("theme-book-cut__button");
      Object.assign(ink.style, { background: style.background, border: style.border, borderRadius: style.borderRadius });
    }
    if (name) {
      for (const child of name.childNodes) ink.append(child.cloneNode(true));
    } else {
      ink.textContent = source.textContent;
    }
    position(ink, bounds);
  }

  scene.dataset.palette = palette;
  return scene;
}

function makeBookCuts(theme: Theme, width: number, height: number) {
  const overlay = document.createElement("div");
  overlay.className = "theme-book-cut";
  overlay.style.setProperty("--book-cut-duration", `${CUT_DURATION}ms`);
  overlay.setAttribute("aria-hidden", "true");
  overlay.inert = true;

  for (const [property, value] of Object.entries(cutGeometry(width, height, theme))) {
    overlay.style.setProperty(property, value);
  }

  const scene = fragmentScene(width, height, theme === "light" ? "dark" : "light");
  for (const side of ["upper", "lower"]) {
    const leaf = document.createElement("div");
    leaf.className = "theme-book-cut__leaf";
    leaf.dataset.leaf = side;
    const paper = document.createElement("div");
    paper.className = "theme-book-cut__paper";
    paper.append(side === "upper" ? scene.cloneNode(true) : scene);
    leaf.append(paper);
    overlay.append(leaf);
  }

  const sounds = theme === "light"
    ? (["paper-slice", "paper-return", "paper-split"] as const)
    : (["paper-return", "paper-slice", "paper-split"] as const);

  strikes.forEach((name, index) => {
    const strike = document.createElement("span");
    strike.className = "theme-book-cut__strike";
    strike.dataset.strike = name;

    const blade = document.createElement("span");
    blade.className = "theme-book-cut__blade";
    blade.addEventListener("animationstart", (event) => {
      if (event.animationName === "book-blade" && !document.hidden) sfx(sounds[index]);
    }, { once: true });
    strike.append(blade);

    for (let i = 0; i < 4; i++) {
      const scrap = document.createElement("i");
      scrap.className = "theme-book-cut__scrap";
      strike.append(scrap);
    }
    overlay.append(strike);
  });
  return overlay;
}

/** Open two static fragments over the live page when the blade lands. */
export function revealTheme(theme: Theme, update: () => void) {
  if (cutting) return;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (document.hidden || motion.matches) {
    update();
    if (!document.hidden) sfx("click");
    return;
  }

  const root = document.documentElement;
  const overlay = makeBookCuts(theme, root.clientWidth, root.clientHeight);
  let applied = false;
  let finished = false;
  cutting = true;
  root.dataset.swordTransition = theme;

  function apply() {
    if (applied) return;
    applied = true;
    update();
  }

  function finish() {
    if (finished) return;
    finished = true;
    window.clearTimeout(watchdog);
    document.removeEventListener("visibilitychange", respectMotion);
    motion.removeEventListener("change", respectMotion);
    apply();
    overlay.remove();
    delete root.dataset.swordTransition;
    cutting = false;
  }

  function respectMotion() {
    if (motion.matches || document.hidden) finish();
  }

  overlay.addEventListener("animationstart", (event) => {
    if (event.target === overlay && event.animationName === "book-impact") apply();
  });
  document.addEventListener("visibilitychange", respectMotion);
  motion.addEventListener("change", respectMotion);
  const watchdog = window.setTimeout(finish, CUT_DURATION + 500);
  document.body.append(overlay);

  const effects = overlay.getAnimations({ subtree: true });
  // Let any strike events dispatch before removing their elements.
  void Promise.allSettled(effects.map((effect) => effect.finished)).then(() => requestAnimationFrame(finish));
}
