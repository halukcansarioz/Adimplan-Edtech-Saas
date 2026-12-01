(function () {
'use strict';

var prefersReduced = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function isScrollProgressPage() {
var path = window.location.pathname || '/';
var clean = path.replace(/\/+$/, '') || '/';
return clean === '/' || clean === '/index.html' || clean === '/pricing' || clean === '/pricing.html';
}

function initScrollProgress() {
if (!isScrollProgressPage()) return;
if (document.querySelector('.ap-scroll-progress')) return;
var bar = document.createElement('div');
bar.className = 'ap-scroll-progress';
bar.setAttribute('aria-hidden', 'true');
document.body.appendChild(bar);
var rafId = 0;
function update() {
rafId = 0;
var doc = document.documentElement;
var max = doc.scrollHeight - window.innerHeight;
var pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
bar.style.transform = 'scaleX(' + pct + ')';
}
function onScroll() {
if (!rafId) rafId = window.requestAnimationFrame(update);
}
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll, { passive: true });
update();
}

function initRevealObserver() {
var targets = document.querySelectorAll('.ap-reveal');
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
var observer = new window.IntersectionObserver(function (entries) {
for (var i = 0; i < entries.length; i++) {
if (entries[i].isIntersecting) {
entries[i].target.classList.add('ap-in');
observer.unobserve(entries[i].target);
}
}
}, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
for (var j = 0; j < targets.length; j++) {
observer.observe(targets[j]);
}
window.addEventListener('pagehide', function () {
window.clearTimeout(fallbackTimer);
observer.disconnect();
}, { once: true });
}

function initLazyImages() {
var imgs = document.querySelectorAll('img');
if (!imgs.length) return;
var vh = window.innerHeight || document.documentElement.clientHeight || 800;
for (var i = 0; i < imgs.length; i++) {
var img = imgs[i];
if (!img.hasAttribute('loading')) {
var rect = img.getBoundingClientRect();
if (rect.top > vh * 1.1) {
img.setAttribute('loading', 'lazy');
}
}
if (!img.hasAttribute('decoding')) {
img.setAttribute('decoding', 'async');
}
}
}

function initAutoScripts() {
var scripts = [/*'/**/'adimplan-cmdk.js?v=77', 'support-contact.js?v=79', 'adimplan-bug-report.js?v=79', 'adimplan-i18n.js?v=78', 'adimplan-pwa-install.js?v=76'];
for (var i = 0; i < scripts.length; i++) {
var src = scripts[i];
var base = src.split('?')[0];
if (document.querySelector('script[src*="' + base + '"]')) continue;
var s = document.createElement('script');
s.src = '/' + src;
s.defer = true;
document.head.appendChild(s);
}
}

function boot() {
initScrollProgress();
initRevealObserver();
initLazyImages();
initAutoScripts();
}

if (document.readyState === 'loading') {
document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
boot();
}
})();
