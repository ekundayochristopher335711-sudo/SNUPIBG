/* Pascal's Relativity teaser block for snupibg.com.
   Added after hydration (not in the server HTML) so React never sees a mismatch.
   A MutationObserver re-adds it after client-side navigation back to the home page. */
(function () {
  var YT = 'zvcae6nddAQ';
  var CONSENT_KEY = 'snupi-video-consent-v1';
  var CSS =
    '#pr-teaser-home .pr-tz-wrap{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:28px;align-items:center}' +
    '@media (max-width:760px){#pr-teaser-home .pr-tz-wrap{grid-template-columns:1fr;gap:18px}}' +
    '#pr-teaser-home .pr-tz-label{display:flex;align-items:center;gap:10px;font:600 .72rem/1 var(--font-mono,ui-monospace,monospace);letter-spacing:.16em;text-transform:uppercase;color:var(--accent);margin:0 0 14px}' +
    '#pr-teaser-home .pr-tz-label::before{content:"";width:28px;height:2px;background:currentColor;flex:none}' +
    '#pr-teaser-home .pr-tz-copy .section-title{margin:0}' +
    '#pr-teaser-home .pr-tz-tagline{font-family:var(--font-serif,cormorant,serif);font-style:italic;font-size:clamp(1.2rem,1rem + .9vw,1.55rem);line-height:1.3;color:var(--fg);margin:12px 0 0;padding-left:14px;border-left:3px solid var(--accent)}' +
    '#pr-teaser-home .pr-tz-desc{color:var(--fg-muted);font-size:1rem;line-height:1.6;max-width:52ch;margin:14px 0 22px}' +
    '#pr-teaser-home .pr-tz-desc strong{color:var(--fg);font-weight:600}' +
    '#pr-teaser-home .pr-tz-privacy{color:var(--fg-muted);font-size:.82rem;line-height:1.45;margin:12px 0 0}' +
    '#pr-teaser-home .pr-tz-actions{display:flex;flex-wrap:wrap;gap:12px}' +
    '#pr-teaser-home .pr-tz-video{position:relative;aspect-ratio:16/9;border:1px solid var(--engraving,rgba(217,178,106,.55));border-radius:4px;overflow:hidden;background:#000;cursor:pointer;box-shadow:0 18px 50px rgba(0,0,0,.35)}' +
    '#pr-teaser-home .pr-tz-video img,#pr-teaser-home .pr-tz-video iframe{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border:0}' +
    '#pr-teaser-home .pr-tz-video img{filter:brightness(.85);transition:filter .3s,transform .6s}' +
    '#pr-teaser-home .pr-tz-video:hover img,#pr-teaser-home .pr-tz-video:focus-visible img{filter:brightness(1);transform:scale(1.02)}' +
    '#pr-teaser-home .pr-tz-play{position:absolute;left:50%;top:50%;width:72px;height:72px;transform:translate(-50%,-50%);border-radius:50%;border:2px solid #e8c98c;background:rgba(23,20,16,.7);box-shadow:0 0 26px rgba(224,38,63,.5)}' +
    '#pr-teaser-home .pr-tz-play::after{content:"";position:absolute;left:28px;top:21px;border-style:solid;border-width:15px 0 15px 24px;border-color:transparent transparent transparent #e0263f}' +
    '#pr-teaser-home .pr-tz-consent{position:absolute;inset:0;display:grid;place-content:center;gap:12px;padding:18px;background:#171410;color:#f4e9d5;text-align:center;cursor:default}' +
    '#pr-teaser-home .pr-tz-consent p{margin:0;line-height:1.45}' +
    '#pr-teaser-home .pr-tz-consent div{display:flex;justify-content:center;flex-wrap:wrap;gap:8px}' +
    '#pr-teaser-home .pr-tz-consent button{min-height:42px;padding:8px 12px;border:1px solid #d7b881;color:#171410;background:#d7b881;cursor:pointer}' +
    '#pr-teaser-home .pr-tz-consent button:last-child{background:transparent;color:#f4e9d5}';

  function videosAllowed() {
    try { return localStorage.getItem(CONSENT_KEY) === 'allowed'; } catch (e) { return false; }
  }

  function privacyText() {
    return document.documentElement.lang === 'bg'
      ? 'Пускането на видеото зарежда съдържание от YouTube и може да използва бисквитки.'
      : 'Playing this video loads YouTube content and may set cookies.';
  }

  function build() {
    var s = document.createElement('section');
    s.id = 'pr-teaser-home';
    s.className = 'shell home-section';
    s.setAttribute('aria-labelledby', 'pr-teaser-title');
    s.innerHTML =
      '<div class="pr-tz-wrap">' +
        '<div class="pr-tz-video" role="button" tabindex="0" aria-label="Play the Pascal’s Relativity teaser">' +
          '<img src="/art/relativity-teaser-thumb.jpg" alt="Pascal’s Relativity teaser" loading="lazy">' +
          '<span class="pr-tz-play" aria-hidden="true"></span>' +
        '</div>' +
        '<div class="pr-tz-copy">' +
          '<p class="pr-tz-label">New · Official teaser</p>' +
          '<h2 id="pr-teaser-title" class="section-title">Pascal’s Relativity 3.14</h2>' +
          '<p class="pr-tz-tagline">One hundred deaths… and still you want to live.</p>' +
          '<p class="pr-tz-desc">A gamer dies for the 100th time and wakes inside a dying rose universe. Every revival costs one memory. <strong>The manhwa is coming.</strong></p>' +
          '<div class="pr-tz-actions">' +
            '<a class="site-button site-button--solid" href="https://youtu.be/' + YT + '" target="_blank" rel="noopener noreferrer">Watch on YouTube<span aria-hidden="true">↗</span></a>' +
          '</div>' +
          '<p class="pr-tz-privacy" data-pr-privacy>' + privacyText() + '</p>' +
        '</div>' +
      '</div>';
    var v = s.querySelector('.pr-tz-video');
    var poster = v.innerHTML;
    function bindPoster() {
      v.innerHTML = poster;
      v.style.cursor = '';
      v.setAttribute('role', 'button');
      v.setAttribute('tabindex', '0');
      v.onclick = play;
      v.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(); } };
    }
    function ask() {
      v.onclick = null; v.onkeydown = null;
      v.removeAttribute('role'); v.removeAttribute('tabindex');
      v.innerHTML = '';
      var box = document.createElement('div'); box.className = 'pr-tz-consent';
      var message = document.createElement('p');
      message.textContent = document.documentElement.lang === 'bg'
        ? 'Този клип може да използва бисквитки от YouTube. Да разрешим ли видеата?'
        : 'This teaser can use YouTube cookies. Allow videos to play it here?';
      var actions = document.createElement('div');
      var allow = document.createElement('button'); allow.type = 'button';
      allow.textContent = document.documentElement.lang === 'bg' ? 'Разреши видеата и пусни' : 'Allow videos and play';
      allow.onclick = function () {
        try { localStorage.setItem(CONSENT_KEY, 'allowed'); } catch (e) {}
        window.dispatchEvent(new Event('snupi:video-consent'));
        play();
      };
      var cancel = document.createElement('button'); cancel.type = 'button';
      cancel.textContent = document.documentElement.lang === 'bg' ? 'Отказ' : 'Cancel';
      cancel.onclick = bindPoster;
      actions.append(allow, cancel); box.append(message, actions); v.appendChild(box);
      allow.focus();
    }
    function play() {
      if (!videosAllowed()) { ask(); return; }
      v.onclick = null; v.onkeydown = null;
      v.removeAttribute('role'); v.removeAttribute('tabindex');
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + YT + '?autoplay=1&rel=0';
      f.title = 'Pascal’s Relativity 3.14 — Official Teaser';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      v.innerHTML = ''; v.appendChild(f); v.style.cursor = 'default';
    }
    v.addEventListener('snupi:video-off', bindPoster);
    v.onclick = play;
    v.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(); } };
    return s;
  }

  function ensure() {
    var book = document.getElementById('book');
    if (!book || document.getElementById('pr-teaser-home')) return;
    if (!document.getElementById('pr-teaser-css')) {
      var st = document.createElement('style'); st.id = 'pr-teaser-css'; st.textContent = CSS;
      document.head.appendChild(st);
    }
    book.parentNode.insertBefore(build(), book);
  }

  function start() {
    ensure();
    window.addEventListener('snupi:video-consent', function () {
      if (videosAllowed()) return;
      var video = document.querySelector('#pr-teaser-home .pr-tz-video iframe');
      if (video) video.parentNode.dispatchEvent(new Event('snupi:video-off'));
    });
    window.addEventListener('snupi:language', function () {
      var note = document.querySelector('#pr-teaser-home [data-pr-privacy]');
      if (note) note.textContent = privacyText();
    });
    new MutationObserver(ensure).observe(document.body, { childList: true, subtree: true });
  }
  // wait until React has hydrated before touching the DOM
  if (document.readyState === 'complete') setTimeout(start, 400);
  else window.addEventListener('load', function () { setTimeout(start, 400); });
})();
