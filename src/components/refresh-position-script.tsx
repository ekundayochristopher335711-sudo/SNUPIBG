/** A reload of the home page starts at the hero. Hash links still open their section. */
const script = `(function(){
  var nav = performance.getEntriesByType('navigation')[0];
  if (!nav || nav.type !== 'reload' || location.pathname !== '/' || location.hash) return;
  history.scrollRestoration = 'manual';
  function top(){
    var html = document.documentElement;
    var previous = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    html.style.scrollBehavior = previous;
  }
  top();
  document.addEventListener('DOMContentLoaded', top, {once:true});
  window.addEventListener('pageshow', top, {once:true});
})();`;

export function RefreshPositionScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
