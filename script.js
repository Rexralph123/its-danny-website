/* ══════════════════════════════════════════
   PAGE LOADER
   ══════════════════════════════════════════ */
(function () {
  var SHOW_ONCE_PER_SESSION = false; // true = only the first page of a visit shows the loader
  var MIN_TIME_FIRST = 1600;         // minimum time on the first page of a visit (ms)
  var MIN_TIME_NEXT  = 600;          // shorter minimum when moving between pages (ms)
  var MAX_TIME = 8000;               // safety net on slow connections (ms)

  function initLoader() {
    var loader = document.getElementById('page-loader');
    if (!loader) return;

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
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLoader);
  } else {
    initLoader();
  }
})();

/* ══════════════════════════════════════════
   BOOKING FORM
   ══════════════════════════════════════════ */
function submitBooking() {
    const btn = document.getElementById("submitBtn");

    // Get values
    const firstName = document.getElementById("firstName").value.trim();
    const lastName = document.getElementById("lastName").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const fittingDate = document.getElementById("fittingDate").value;
    const fittingType = document.getElementById("fittingType").value;
    const design = document.getElementById("designSelect").value;
    const notes = document.getElementById("notes").value.trim();

    // Simple validation
    if (!firstName || !lastName || !email || !phone || !fittingDate || !fittingType) {
      alert("Please fill in all required fields.");
      return;
    }

    // Loading state
    btn.disabled = true;
    btn.innerHTML = "<span>Sending...</span>";

    // EmailJS template params
    const templateParams = {
      first_name: firstName,
      last_name: lastName,
      email: email,
      phone: phone,
      fitting_date: fittingDate,
      fitting_type: fittingType,
      design: design || "Not selected",
      notes: notes || "None",
    };

    // Send email
    emailjs.send("service_thu5ecq", "template_srzamgw", templateParams)
      .then(function (response) {
        console.log("SUCCESS!", response.status, response.text);

        // Hide form
        document.getElementById("formContent").style.display = "none";

        // Show success message
        document.getElementById("formSuccess").style.display = "block";

      }, function (error) {
        console.log("FAILED...", error);

        alert("Something went wrong. Please try again.");

        btn.disabled = false;
        btn.innerHTML = "<span>Confirm Booking →</span>";
      });
  }