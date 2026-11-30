(function () {
  'use strict';

  var prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function isScrollProgressPage() {
    var path = (window.location && window.location.pathname) || '/';
    var clean = path.toLowerCase().replace(/\/+$/, '') || '/';
    return (
      clean === '/' ||
      clean === '/index.html' ||
      clean === '/pricing' ||
      clean === '/pricing.html'
    );
  }

  function initScrollProgress() {
    if (!isScrollProgressPage() || !document.body) return;
    if (document.querySelector('.ap-scroll-progress')) return;

    var bar = document.createElement('div');
    bar.className = 'ap-scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);

    var ticking = false;
    function updateBar() {
      ticking = false;
      var doc = document.documentElement;
      var maxScroll = (doc.scrollHeight || 0) - (window.innerHeight || doc.clientHeight || 0);
      var ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        if (typeof window.requestAnimationFrame === 'function') {
          window.requestAnimationFrame(updateBar);
        } else {
          updateBar();
        }
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateBar();
  }

  function initRevealObserver() {
    var targets = document.querySelectorAll('.ap-reveal, .im-c, .card, .plan-card, .feature-card');
    if (!targets.length) return;

    function showAll() {
      for (var i = 0; i < targets.length; i++) {
        targets[i].classList.add('ap-in');
      }
    }

    if (prefersReduced || typeof window.IntersectionObserver !== 'function') {
      showAll();
      return;
    }

    var fallbackTimer = window.setTimeout(showAll, 400);
    var observer = new window.IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            entries[i].target.classList.add('ap-in');
            observer.unobserve(entries[i].target);
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    for (var j = 0; j < targets.length; j++) {
      observer.observe(targets[j]);
    }

    window.addEventListener(
      'pagehide',
      function () {
        window.clearTimeout(fallbackTimer);
        observer.disconnect();
      },
      { once: true }
    );
  }

  function initLazyImages() {
    var imgs = document.querySelectorAll('img');
    if (!imgs.length) return;
    var vh = window.innerHeight || document.documentElement.clientHeight || 800;

    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      var rect = img.getBoundingClientRect();
      if (rect.top > vh) {
        if (!img.hasAttribute('loading')) {
          img.setAttribute('loading', 'lazy');
        }
        if (!img.hasAttribute('decoding')) {
          img.setAttribute('decoding', 'async');
        }
      }
    }
  }
  function loadBugReport() {
    if (document.querySelector('script[src*="adimplan-bug-report.js"]')) return;
    var s = document.createElement('script');
    s.src = 'adimplan-bug-report.js?v=70';
    s.defer = true;
    (document.head || document.body || document.documentElement).appendChild(s);
  }

  function loadI18n() {
    if (document.querySelector('script[src*="adimplan-i18n.js"]')) return;
    var s = document.createElement('script');
    s.src = 'adimplan-i18n.js?v=71';
    s.defer = true;
    (document.head || document.body || document.documentElement).appendChild(s);
  }
  
  function boot() {
    initScrollProgress();
    initRevealObserver();
    initLazyImages();
    loadBugReport();
    loadI18n();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
