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

  // Footer year
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
