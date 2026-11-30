/* ═══════════════════════════════════════════════════════════
   ITS DANNY — CHRISTMAS THEME SWITCH
   One line in the <head> of each page turns the theme on:
       <script src="christmas.js"></script>
   Switch it off: delete that line, or just let the end date pass.
   Preview any time:  index.html?xmas=on   (xmas=off to clear)
   Keep christmas.js and christmas.css in the same folder.
═══════════════════════════════════════════════════════════ */
(function () {
  var CONFIG = {
    start: '2026-11-28',
    end:   '2027-01-05',                  // theme switches itself off after this date
    heroBadge:   'The Christmas Edit — 2026',     // home page badge
    shopEyebrow: 'Christmas 2026 Collection',     // shop page eyebrow
    bannerSub:   'Book your fitting early',       // edit this when you have a last-order date
    bannerCta:   'Book now',
    loaderText:  'Merry Christmas',
    footerGreeting: 'Merry Christmas and a prosperous New Year from all of us at ITS DANNY.'
  };

  var root = document.documentElement;

  /* ── Is the theme on? (date range, or ?xmas=on / ?xmas=off preview) ── */
  function toDate(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  var now = new Date();
  var inRange = now >= toDate(CONFIG.start) &&
                now < new Date(toDate(CONFIG.end).getTime() + 86400000);
  var forced = null;
  try {
    var m = location.search.match(/[?&]xmas=(on|off)/);
    if (m) sessionStorage.setItem('xmasPreview', m[1]);
    forced = sessionStorage.getItem('xmasPreview');
  } catch (e) { /* storage blocked: use the date range */ }
  var on = forced === 'on' ? true : forced === 'off' ? false : inRange;
  if (!on) return;

  root.classList.add('xmas');

  /* ── Load the stylesheet that sits next to this script ── */
  var self = document.currentScript;
  var base = self && self.src ? self.src.replace(/christmas\.js(\?.*)?$/, '') : '';
  var link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = base + 'christmas.css';
  document.head.appendChild(link);

  /* ── Announcement text ── */
  function bannerMessage() {
    var y = now.getFullYear();
    var today = new Date(y, now.getMonth(), now.getDate());
    var n = Math.round((new Date(y, 11, 25) - today) / 86400000);
    if (now.getMonth() === 0 || n < 0) return { main: 'Happy New Year from ITS DANNY', sub: '' };
    if (n === 0) return { main: 'Merry Christmas from ITS DANNY', sub: '' };
    if (n === 1) return { main: 'Christmas is tomorrow', sub: '' };
    return { main: n + ' days to Christmas', sub: CONFIG.bannerSub };
  }

  function buildBanner() {
    try { if (sessionStorage.getItem('xmasBarClosed') === '1') return; } catch (e) {}
    var msg = bannerMessage();
    var href = document.getElementById('booking') ? '#booking' : 'index.html#booking';
    var bar = document.createElement('div');
    bar.id = 'xmas-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Christmas announcement');
    bar.innerHTML =
      '<span class="xmas-main">' + msg.main + '</span>' +
      (msg.sub ? '<span class="xmas-sub">' + msg.sub + '</span>' : '') +
      '<a class="xmas-cta" href="' + href + '">' + CONFIG.bannerCta + '</a>' +
      '<button type="button" class="xmas-close" aria-label="Dismiss announcement">&times;</button>';
    document.body.insertBefore(bar, document.body.firstChild);
    root.classList.add('xmas-has-bar');

    bar.querySelector('.xmas-close').addEventListener('click', function () {
      bar.remove();
      root.classList.remove('xmas-has-bar', 'xmas-scrolled');
      try { sessionStorage.setItem('xmasBarClosed', '1'); } catch (e) {}
    });

    function onScroll() { root.classList.toggle('xmas-scrolled', window.scrollY > 36); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ── Small copy changes (only while the theme is on) ── */
  function tweakCopy() {
    var badge = document.querySelector('.hero-badge');
    if (badge && CONFIG.heroBadge) badge.textContent = CONFIG.heroBadge;

    var eyebrow = document.querySelector('.page-hero-eyebrow');
    if (eyebrow && CONFIG.shopEyebrow) eyebrow.textContent = CONFIG.shopEyebrow;

    var subs = document.querySelectorAll('.pl-sub');
    for (var i = 0; i < subs.length; i++) subs[i].textContent = CONFIG.loaderText;

    var fb = document.querySelector('footer .footer-bottom');
    if (fb && CONFIG.footerGreeting) {
      var g = document.createElement('p');
      g.className = 'xmas-greeting';
      g.textContent = CONFIG.footerGreeting;
      fb.parentNode.insertBefore(g, fb);
    }
  }

  /* ── Snowfall ── */
  function startSnow() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var canvas = document.createElement('canvas');
    canvas.id = 'xmas-snow';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0, flakes = [], running = true;

    function size() {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();
    window.addEventListener('resize', size);

    var count = Math.round(Math.min(90, Math.max(35, w / 18)));
    for (var i = 0; i < count; i++) {
      flakes.push({
        x: Math.random() * w, y: Math.random() * h,
        r: Math.random() * 1.8 + 0.7,       // radius
        v: Math.random() * 0.6 + 0.3,       // fall speed
        a: Math.random() * Math.PI * 2,     // sway phase
        gold: Math.random() < 0.4           // gold flakes stay visible on cream sections
      });
    }

    function tick() {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.a += 0.012;
        f.y += f.v;
        f.x += Math.sin(f.a) * 0.35;
        if (f.y > h + 6) { f.y = -6; f.x = Math.random() * w; }
        if (f.x > w + 6) f.x = -6; else if (f.x < -6) f.x = w + 6;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = f.gold ? 'rgba(232,168,74,.75)' : 'rgba(255,253,248,.85)';
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    tick();

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) running = false;
      else if (!running) { running = true; tick(); }
    });
  }

  function init() { buildBanner(); tweakCopy(); startSnow(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();