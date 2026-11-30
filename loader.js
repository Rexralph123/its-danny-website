/* ITS DANNY – page loader.
   Include right after the #page-loader div in <body> (no defer/async). */
(function () {
  'use strict';

  var loader = document.getElementById('page-loader');
  var body = document.body;

  // No loader on this page? Make sure nothing stays locked.
  if (!loader) {
    body.classList.remove('is-loading');
    return;
  }

  var SHOW_ONCE_PER_SESSION = false; // true = only the first page of a visit shows the loader
  var MIN_TIME_FIRST = 1800;         // letter animation time on the first page of a visit (ms)
  var MIN_TIME_NEXT  = 700;          // shorter when moving between pages (ms)
  var FONT_WAIT      = 1500;         // max wait for fonts before animating anyway (ms)
  var MAX_TIME       = 4500;         // hard cap, never keep visitors waiting longer (ms)

  var seen = false;
  try {
    seen = !!sessionStorage.getItem('dannyLoaderSeen');
    sessionStorage.setItem('dannyLoaderSeen', '1');
  } catch (e) { /* storage blocked: treat as first visit */ }

  if (SHOW_ONCE_PER_SESSION && seen) {
    body.classList.remove('is-loading');
    if (loader.parentNode) loader.parentNode.removeChild(loader);
    return;
  }

  var MIN_TIME = seen ? MIN_TIME_NEXT : MIN_TIME_FIRST;
  var fill = loader.querySelector('.pl-bar-fill');

  var progress = 0;
  var animStart = 0;
  var domReady = false;
  var holds = 0;
  var done = false;

  function setBar(p) {
    progress = p;
    if (fill) fill.style.width = p + '%';
  }

  // Smooth progress that eases toward 90%, jumps to 100% on finish
  var ticker = setInterval(function () {
    if (!done) setBar(progress + (90 - progress) * 0.08);
  }, 100);

  /* 1. Start the letter animation only once the brand fonts are in,
        so the text never appears in a fallback font and then jumps. */
  function startAnim() {
    if (animStart) return;
    animStart = Date.now();
    loader.classList.add('pl-ready');
    check();
  }

  function fontsReady() {
    return new Promise(function (resolve) {
      var link = document.querySelector('link[href*="fonts.googleapis.com"]');

      function loadFaces() {
        if (!document.fonts || !document.fonts.load) return resolve();
        Promise.all([
          document.fonts.load('400 1em "Bebas Neue"', 'ITS DANNY'),
          document.fonts.load('italic 300 1em "Cormorant Garamond"', 'African Couture')
        ]).then(resolve, resolve);
      }

      if (!link || link.dataset.ready === '1') {
        loadFaces();
      } else {
        link.addEventListener('load', loadFaces);
        link.addEventListener('error', resolve);
      }
    });
  }

  var fontTimeout = new Promise(function (resolve) { setTimeout(resolve, FONT_WAIT); });
  Promise.race([fontsReady(), fontTimeout]).then(startAnim, startAnim);

  /* 2. Wait for the HTML only (NOT every image / video on the page) */
  if (document.readyState !== 'loading') {
    domReady = true;
  } else {
    document.addEventListener('DOMContentLoaded', function () {
      domReady = true;
      check();
    });
  }

  /* 3. Finish when: animation has played, DOM is ready, nothing is holding */
  function check() {
    if (done || !animStart || !domReady || holds > 0) return;
    var wait = MIN_TIME - (Date.now() - animStart);
    if (wait > 0) { setTimeout(check, wait); return; }
    finish();
  }

  function finish() {
    if (done) return;
    done = true;
    clearInterval(ticker);
    setBar(100);
    setTimeout(function () {
      loader.classList.add('hide');
      body.classList.remove('is-loading');
      setTimeout(function () {
        if (loader.parentNode) loader.parentNode.removeChild(loader);
      }, 700);
    }, 250);
  }

  /* Hard cap: never keep anyone waiting longer than MAX_TIME */
  setTimeout(function () {
    startAnim();
    finish();
  }, MAX_TIME);

  /* Pages call these to keep the loader up while they fetch data
     (index + shop hold it until the products are on screen). */
  window.DannyLoader = {
    hold: function () { holds++; },
    release: function () { holds = Math.max(0, holds - 1); check(); }
  };

  /* Back/forward cache: never show a stuck loader */
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) {
      body.classList.remove('is-loading');
      if (loader.parentNode) loader.parentNode.removeChild(loader);
    }
  });
})();