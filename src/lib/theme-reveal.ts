const IMPACT_MS = 155;
const SLASH_MS = 610;

let finishActive: (() => void) | undefined;
let activeSnapshot: ViewTransition | undefined;

/** Draw one slash across the viewport and switch themes when the blade reaches the far edge. */
export function revealTheme(update: () => void) {
  finishActive?.();
  if (document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    update();
    return;
  }

  const slash = document.createElement("div");
  slash.className = "theme-sword-slash";
  slash.setAttribute("aria-hidden", "true");
  if (!document.startViewTransition) {
    slash.style.setProperty("--cut-ink", getComputedStyle(document.documentElement).getPropertyValue("--ink"));
    slash.append(document.createElement("i"), document.createElement("i"));
  }
  document.body.append(slash);

  let applied = false;
  const apply = () => {
    if (applied) return;
    applied = true;
    update();
  };
  let snapshot: ViewTransition | undefined;
  const impact = window.setTimeout(() => {
    if (!document.startViewTransition) return apply();
    const html = document.documentElement;
    html.dataset.swordTransition = "";
    try {
      snapshot = document.startViewTransition(apply);
      activeSnapshot = snapshot;
      const release = () => {
        if (activeSnapshot !== snapshot) return;
        delete html.dataset.swordTransition;
        activeSnapshot = undefined;
      };
      void snapshot.finished.then(release, release);
    } catch {
      delete html.dataset.swordTransition;
      apply();
    }
  }, IMPACT_MS);
  const end = window.setTimeout(finish, SLASH_MS);

  function finish() {
    window.clearTimeout(impact);
    window.clearTimeout(end);
    snapshot?.skipTransition();
    apply();
    slash.remove();
    finishActive = undefined;
  }

  finishActive = finish;
}
