/* ITS DANNY – page loader. Include right after the #page-loader div. */
(function () {
  var loader = document.getElementById('page-loader');
  if (!loader) return;

  var SHOW_ONCE_PER_SESSION = false; // true = only the first page of a visit shows the loader
  var MIN_TIME_FIRST = 1600;         // minimum time on the first page of a visit (ms)
  var MIN_TIME_NEXT  = 600;          // shorter minimum when moving between pages (ms)
  var MAX_TIME = 8000;               // safety net on slow connections (ms)

  var seen = false;
  try {
    seen = !!sessionStorage.getItem('dannyLoaderSeen');
    sessionStorage.setItem('dannyLoaderSeen', '1');
  } catch (e) { /* storage blocked: treat as first visit */ }

  if (SHOW_ONCE_PER_SESSION && seen) {
    loader.remove();
    return;
  }

  var MIN_TIME = seen ? MIN_TIME_NEXT : MIN_TIME_FIRST;
  var fill = loader.querySelector('.pl-bar-fill');
  var start = Date.now();
  var progress = 0;
  var done = false;

  document.body.classList.add('is-loading');

  var timer = setInterval(function () {
    if (done) return;
    progress += (90 - progress) * 0.08;
    fill.style.width = progress + '%';
  }, 100);

  function finish() {
    if (done) return;
    done = true;
    clearInterval(timer);
    fill.style.width = '100%';
    var wait = Math.max(0, MIN_TIME - (Date.now() - start));
    setTimeout(function () {
      loader.classList.add('hide');
      document.body.classList.remove('is-loading');
      setTimeout(function () { loader.remove(); }, 700);
    }, wait + 250);
  }

  if (document.readyState === 'complete') finish();
  else window.addEventListener('load', finish);
  setTimeout(finish, MAX_TIME);
})();