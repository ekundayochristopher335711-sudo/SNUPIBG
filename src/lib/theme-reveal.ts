export type Theme = "light" | "dark";

const SWEEP_MS = 930;
const VEIL_IMPACT_MS = 420;
let sweeping = false;

/** Keep the current page visible until the blade reveals the next palette. */
export function revealTheme(theme: Theme, update: () => void) {
  if (sweeping) return false;

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (document.hidden || motion.matches) {
    update();
    return true;
  }

  const root = document.documentElement;
  const slash = document.createElement("div");
  const edge = document.createElement("span");
  slash.className = "theme-sword-slash";
  slash.setAttribute("aria-hidden", "true");
  edge.className = "theme-sword-slash__edge";
  slash.append(edge);

  sweeping = true;
  root.dataset.swordTransition = theme;
  root.style.setProperty("--sword-duration", `${SWEEP_MS}ms`);

  let transition: ViewTransition | undefined;
  let impactTimer: number | undefined;
  let endTimer: number | undefined;
  let applied = false;
  let finished = false;

  function apply() {
    if (applied) return;
    applied = true;
    update();
  }

  function finish() {
    if (finished) return;
    finished = true;
    window.clearTimeout(impactTimer);
    window.clearTimeout(endTimer);
    document.removeEventListener("visibilitychange", respectMotion);
    motion.removeEventListener("change", respectMotion);
    apply();
    slash.remove();
    root.style.removeProperty("--sword-duration");
    delete root.dataset.swordTransition;
    sweeping = false;
  }

  function respectMotion() {
    if (!motion.matches && !document.hidden) return;
    transition?.skipTransition();
    finish();
  }

  function playWithoutSnapshots() {
    slash.dataset.fallback = "";
    document.body.append(slash);
    impactTimer = window.setTimeout(apply, VEIL_IMPACT_MS);
    endTimer = window.setTimeout(finish, SWEEP_MS);
  }

  document.addEventListener("visibilitychange", respectMotion);
  motion.addEventListener("change", respectMotion);

  if (typeof document.startViewTransition === "function") {
    try {
      transition = document.startViewTransition(() => {
        apply();
        // The blade gets its own layer in the new view and stays out of the old snapshot.
        if (!finished) document.body.append(slash);
      });
      void transition.ready.catch(() => undefined);
      void transition.finished.then(finish, finish);
    } catch {
      playWithoutSnapshots();
    }
  } else {
    playWithoutSnapshots();
  }

  return true;
}
