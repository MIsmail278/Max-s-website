/* ==========================================================================
   Max Liu, Ph.D. — site behaviour
   Vanilla, no dependencies. Every module fails soft if its markup is absent.
   ========================================================================== */

(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Image slots
     Placeholders stay visible until a real file loads at the <img> src, so
     dropping artwork into /assets/img swaps it in with no markup changes.
     ---------------------------------------------------------------------- */
  function initMedia() {
    var images = document.querySelectorAll('.media__img');

    Array.prototype.forEach.call(images, function (img) {
      function show() {
        // Guard against a browser that fires load on a broken/zero-size image.
        if (!img.naturalWidth) return;
        img.classList.add('is-loaded');
        var ph = img.parentElement.querySelector('.media__ph');
        if (ph) ph.setAttribute('aria-hidden', 'true');
      }

      if (img.complete) {
        show();
      } else {
        img.addEventListener('load', show, { once: true });
        img.addEventListener('error', function () {
          // Leave the labelled placeholder in place; nothing to clean up.
        }, { once: true });
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Header scroll state
     ---------------------------------------------------------------------- */
  function initHeader() {
    var header = document.getElementById('header');
    if (!header) return;

    var ticking = false;

    function update() {
      header.classList.toggle('is-stuck', window.scrollY > 24);
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });

    update();
  }

  /* ------------------------------------------------------------------------
     3. Navigation overlay — open/close, focus trap, Escape
     ---------------------------------------------------------------------- */
  function initNav() {
    var toggle = document.getElementById('navToggle');
    var nav = document.getElementById('nav');
    if (!toggle || !nav) return;

    var lastFocused = null;

    function focusables() {
      return Array.prototype.filter.call(
        nav.querySelectorAll('a[href], button:not([disabled])'),
        function (el) { return el.offsetParent !== null; }
      );
    }

    function open() {
      lastFocused = document.activeElement;
      nav.classList.add('is-open');
      nav.setAttribute('aria-hidden', 'false');
      toggle.setAttribute('aria-expanded', 'true');
      document.body.classList.add('is-locked');

      var first = focusables()[0];
      if (first) window.setTimeout(function () { first.focus(); }, 120);
    }

    function close() {
      nav.classList.remove('is-open');
      nav.setAttribute('aria-hidden', 'true');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('is-locked');
      if (lastFocused) lastFocused.focus();
    }

    function isOpen() {
      return toggle.getAttribute('aria-expanded') === 'true';
    }

    toggle.addEventListener('click', function () {
      isOpen() ? close() : open();
    });

    // Close when a destination is chosen.
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a[href^="#"]')) close();
    });

    document.addEventListener('keydown', function (event) {
      if (!isOpen()) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        close();
        return;
      }

      if (event.key !== 'Tab') return;

      var items = focusables();
      if (!items.length) return;

      var first = items[0];
      var last = items[items.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Scroll reveal
     ---------------------------------------------------------------------- */
  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (reduceMotion || !('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(items, function (el) { el.classList.add('is-in'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });

    Array.prototype.forEach.call(items, function (el) { observer.observe(el); });
  }

  /* ------------------------------------------------------------------------
     5. Experience timeline — WAI-ARIA tabs with roving tabindex
     ---------------------------------------------------------------------- */
  function initTimeline() {
    var root = document.getElementById('timeline');
    if (!root) return;

    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    var bars = Array.prototype.slice.call(root.querySelectorAll('.timeline__progress span'));
    if (!tabs.length) return;

    function select(tab, moveFocus) {
      tabs.forEach(function (item, index) {
        var active = item === tab;
        var panel = document.getElementById(item.getAttribute('aria-controls'));

        item.setAttribute('aria-selected', active ? 'true' : 'false');
        item.tabIndex = active ? 0 : -1;
        if (panel) panel.hidden = !active;
        if (bars[index]) bars[index].classList.toggle('is-active', active);
      });

      if (moveFocus) tab.focus();
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () { select(tab, false); });

      tab.addEventListener('keydown', function (event) {
        var index = tabs.indexOf(tab);
        var next = null;

        switch (event.key) {
          case 'ArrowRight':
          case 'ArrowDown': next = tabs[(index + 1) % tabs.length]; break;
          case 'ArrowLeft':
          case 'ArrowUp':   next = tabs[(index - 1 + tabs.length) % tabs.length]; break;
          case 'Home':      next = tabs[0]; break;
          case 'End':       next = tabs[tabs.length - 1]; break;
          default: return;
        }

        event.preventDefault();
        select(next, true);
      });
    });

    // Sync the progress bar with whichever tab the markup marked as selected.
    var initial = tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0];
    select(initial || tabs[0], false);
  }

  /* ------------------------------------------------------------------------
     6. Current-section highlighting in the nav overlay
     ---------------------------------------------------------------------- */
  function initSectionSpy() {
    var links = Array.prototype.slice.call(document.querySelectorAll('.nav__link[href^="#"]'));
    if (!links.length || !('IntersectionObserver' in window)) return;

    var map = {};
    var sections = [];

    links.forEach(function (link) {
      var id = link.getAttribute('href').slice(1);
      var section = document.getElementById(id);
      if (!section) return;
      map[id] = link;
      sections.push(section);
    });

    if (!sections.length) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = map[entry.target.id];
        if (!link) return;
        if (entry.isIntersecting) {
          links.forEach(function (other) { other.removeAttribute('aria-current'); });
          link.setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -45% 0px' });

    sections.forEach(function (section) { observer.observe(section); });
  }

  /* ------------------------------------------------------------------------
     Boot
     ---------------------------------------------------------------------- */
  function init() {
    initMedia();
    initHeader();
    initNav();
    initReveal();
    initTimeline();
    initSectionSpy();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
