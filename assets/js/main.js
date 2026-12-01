// Studio DT1 — small enhancements (no dependencies)
(function () {
  // Mobile nav
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('open', !open);
    });
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        toggle.setAttribute('aria-expanded', 'false');
        nav.classList.remove('open');
      });
    });
  }

  // Header shadow on scroll
  var header = document.querySelector('.site-header');
  var onScroll = function () {
    if (header) header.classList.toggle('scrolled', window.scrollY > 10);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Reveal on scroll
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 80 + 'ms';
      io.observe(el);
    });
  } else {
    items.forEach(function (el) { el.classList.add('visible'); });
  }

  // Hero showcase slider
  var showcase = document.querySelector('.showcase');
  if (showcase) {
    var slides = showcase.querySelectorAll('.slide');
    var current = 0;
    var busy = false;

    var go = function (dir) {
      if (busy || slides.length < 2) return;
      busy = true;
      var from = slides[current];
      var nextIndex = (current + dir + slides.length) % slides.length;
      var to = slides[nextIndex];
      var dist = dir > 0 ? 80 : -80;

      // Place the incoming slide off to the side without animating.
      to.classList.add('no-anim');
      to.classList.remove('is-leaving');
      to.style.setProperty('--from', dist + 'px');
      void to.offsetWidth;
      to.classList.remove('no-anim');

      from.style.setProperty('--to', -dist + 'px');
      from.classList.remove('is-active');
      from.classList.add('is-leaving');
      from.setAttribute('aria-hidden', 'true');

      to.classList.add('is-active');
      to.removeAttribute('aria-hidden');


      setTimeout(function () {
        from.classList.remove('is-leaving');
        busy = false;
      }, 900);
      current = nextIndex;
    };

    document.querySelectorAll('.showcase-btn').forEach(function (btn) {
      btn.addEventListener('click', function () { go(Number(btn.getAttribute('data-dir'))); });
    });

    showcase.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    });

    // Swipe on touch screens
    var startX = null;
    var stage = showcase.querySelector('.showcase-stage');
    stage.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      startX = null;
    });
  }

  // Case study modals
  document.querySelectorAll('[data-case]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var dlg = document.getElementById(btn.getAttribute('data-case'));
      if (dlg && typeof dlg.showModal === 'function') dlg.showModal();
    });
  });
  document.querySelectorAll('.case-modal').forEach(function (dlg) {
    dlg.querySelectorAll('[data-close]').forEach(function (c) {
      c.addEventListener('click', function () { dlg.close(); });
    });
    // Close when clicking the dimmed area outside the box
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg) dlg.close();
    });
  });

  // Contact form: show a text box when "Something else" is chosen
  var typeSelect = document.getElementById('type');
  var otherField = document.querySelector('.field-other');
  if (typeSelect && otherField) {
    var otherInput = otherField.querySelector('input');
    var syncOther = function () {
      var show = typeSelect.value === 'Something else';
      otherField.hidden = !show;
      otherInput.required = show;
      if (show) otherInput.focus();
    };
    typeSelect.addEventListener('change', syncOther);
  }

  // Online questionnaire
  var qForm = document.querySelector('.q-form');
  if (qForm) {
    var groups = qForm.querySelectorAll('.q-group');

    groups.forEach(function (g) {
      var boxes = g.querySelectorAll('input[type="checkbox"], input[type="radio"]');
      var other = g.querySelector('.q-other');
      var otherInput = other && other.querySelector('input');
      var toggle = g.querySelector('[data-other-toggle]');
      var max = parseInt(g.getAttribute('data-max'), 10);

      boxes.forEach(function (b) {
        b.addEventListener('change', function () {
          if (toggle && other) {
            other.hidden = !toggle.checked;
            otherInput.required = toggle.checked;
            if (toggle.checked && b === toggle) otherInput.focus();
          }
          if (max) {
            var checked = g.querySelectorAll('input:checked').length;
            boxes.forEach(function (x) { if (!x.checked) x.disabled = checked >= max; });
          }
          clearError(g);
        });
      });
    });

    qForm.querySelectorAll('input[required]').forEach(function (inp) {
      inp.addEventListener('input', function () { clearError(inp.closest('.q-field')); });
    });

    function setError(el, msg) {
      el.classList.add('q-invalid');
      var e = el.querySelector('.q-error');
      if (e) { e.textContent = msg; e.hidden = false; }
    }
    function clearError(el) {
      if (!el) return;
      el.classList.remove('q-invalid');
      var e = el.querySelector('.q-error');
      if (e) e.hidden = true;
    }

    qForm.addEventListener('submit', function (ev) {
      var firstBad = null;
      qForm.querySelectorAll('.q-field:not(.q-group) input[required]').forEach(function (inp) {
        if (!inp.checkValidity()) { setError(inp.closest('.q-field'), ''); firstBad = firstBad || inp; }
      });
      groups.forEach(function (g) {
        if (g.hasAttribute('data-required-group') && !g.querySelector('input:checked')) {
          setError(g, 'Please choose at least one option.');
          firstBad = firstBad || g.querySelector('input');
        }
        var oi = g.querySelector('.q-other input');
        if (oi && oi.required && !oi.value.trim()) {
          setError(g, 'Please tell us a little more.');
          firstBad = firstBad || oi;
        }
      });
      var summary = qForm.querySelector('.q-summary');
      if (firstBad) {
        ev.preventDefault();
        if (summary) { summary.textContent = 'Please fill in the required fields marked with an asterisk.'; summary.hidden = false; }
        firstBad.closest('.q-field').scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(function () { firstBad.focus({ preventScroll: true }); }, 400);
      } else if (summary) {
        summary.hidden = true;
      }
    });
  }

  // Cookie banner
  // Stores the visitor's choice on their device. Optional cookies (such as
  // analytics) should only be loaded from loadOptionalCookies(), which runs
  // when someone has clicked "Accept".
  var CONSENT_KEY = 'dt1-cookie-consent';
  var getConsent = function () {
    try { return window.localStorage.getItem(CONSENT_KEY); } catch (e) { return null; }
  };
  var setConsent = function (value) {
    try { window.localStorage.setItem(CONSENT_KEY, value); } catch (e) {}
  };
  var loadOptionalCookies = function () {
    // Add analytics here, for example Google Analytics, so it only loads
    // after consent.
    document.dispatchEvent(new CustomEvent('dt1:cookies-accepted'));
  };
  var privacyHref = (function () {
    var about = document.querySelector('footer a[href$="about/"]');
    return about ? about.getAttribute('href').replace(/about\/$/, 'privacy/#cookies') : '/privacy/#cookies';
  })();
  var showCookieBar = function () {
    if (document.querySelector('.cookie-bar')) return;
    var bar = document.createElement('div');
    bar.className = 'cookie-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Cookie choices');
    bar.innerHTML =
      '<p>We use essential cookies to make our site work, and we\'d like to use analytics cookies to understand how it\'s used. ' +
      'Read more in our <a href="' + privacyHref + '">privacy policy</a>.</p>' +
      '<div class="cookie-actions">' +
      '<button type="button" class="btn btn-small btn-decline" data-consent="declined">Decline</button>' +
      '<button type="button" class="btn btn-small btn-light" data-consent="accepted">Accept</button>' +
      '</div>';
    bar.querySelectorAll('[data-consent]').forEach(function (b) {
      b.addEventListener('click', function () {
        var choice = b.getAttribute('data-consent');
        setConsent(choice);
        if (choice === 'accepted') loadOptionalCookies();
        bar.remove();
      });
    });
    document.body.appendChild(bar);
  };
  var consent = getConsent();
  if (consent === 'accepted') loadOptionalCookies();
  else if (!consent) showCookieBar();
  document.querySelectorAll('[data-cookie-settings]').forEach(function (b) {
    b.addEventListener('click', showCookieBar);
  });

  // Slide between the wedding and business homepages
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-slide-to]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1) return;
      var dir = link.getAttribute('data-slide-to'); // 'left' = new page arrives from the right
      var href = link.href;
      try { sessionStorage.setItem('dt1-slide', dir); } catch (err) {}
      if (reduceMotion) return;
      e.preventDefault();
      var wipe = document.createElement('div');
      wipe.className = 'page-wipe to-' + dir;
      document.documentElement.appendChild(wipe);
      document.documentElement.classList.add('leave-' + dir);
      setTimeout(function () { window.location.href = href; }, 620);
    });
  });
  if (/arrive-/.test(document.documentElement.className)) {
    setTimeout(function () { document.documentElement.classList.remove('arrive-left', 'arrive-right'); }, 900);
  }
  // If the visitor comes back with the browser's back button, tidy up
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    document.documentElement.classList.remove('leave-left', 'leave-right', 'arrive-left', 'arrive-right');
    document.querySelectorAll('.page-wipe').forEach(function (w) { w.remove(); });
  });

  // Footer year
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
