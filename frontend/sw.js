const CACHE_NAME = "adimplan-pwa-v214";
const PRECACHE_URLS = [
  "./blog-reading-bookmarks.js",
  "./admin-announcements.js",
  "./araclar-quick-filter.js",
  "./coach-booking-card.js",
  "./coach-risk-radar.js",
  "./exam-builder-templates.js",
  "./flashcard-srs-stats.js",
  "./focus-session-log.js",
  "./goal-tracker-widget.js",
  "./institution-readiness-checklist.js",
  "./kronometre-analytics.js",
  "./optical-history-export.js",
  "./parent-weekly-insights.js",
  "./pricing-calculator.js",
  "./program-export-templates.js",
  "./score-to-pref-bridge.js",
  "./student-streak-focus.js",
  "./super-admin-health.js",
  "./weekly-summary-share.js",
 "./notification-center.js",
  "./kac-net.html",
  "./odak-araclari.html",
  "./tercih-robotu.html",
  "./adimplan-shell.js",
  "./student-wrong-notebook.js",
  './', './index.html',
  './login.html',
  './app.html',
  './app-core.js',
  './weekly-planner.js',
  './app-curriculum.js',
  './app-charts.js',
  './app-home.js',
  './app-session.js',
  './app-reports.js',
  './coach-live-panel.js',
  './admin.html',
  './manifest.json',
  './super-admin.html',
  './kurum-basvuru.html',
  './davet.html',
  './live-common.js',
  './students-live.js',
  './topics-live.js',
  './week-live.js',
  './goals-live.js',
  './wrong-live.js',
  './analysis-live.js',
  './summary-live.js',
  './today-live.js',
  './screen-rating.js',
  './first-steps.js',
  './sus-survey.js',
  './page-views.js',
  './tasks-live.js',
  './student-extra-live.js',
  './exams-live.js',
  './messages-live.js',
  './announcements-live.js',
  './verilerim.html',
  './support-contact.js',
  './adimplan-error-handler.js',
  './404.html',
  './coach-modules.js?v=7',
  './app-lazy-vendors.js',
  './admin-auth.js?v=1',
  './favicon.svg',
  './program.html',
  './student.html',
  "./student-hub-plus.js",
  "./student-resources-share.js",
  './pricing.html',
  './supabase-sync.js',
  './coach-live-hooks.js',
  './student-live-hooks.js',
  './student-notifications.js',
'./auth-callback.js',
  './parent-report.html',
  './parent-portal.html',
  './parent-portal.js',
  './tw-optical-reader.css',
  './tw-parent-report.css',
  './tw-pricing.css',
  './tw-coach-panel.css',
  './tw-program.css',
  './tw-student.css',
  './optical-reader.html',
  './site-content.js',
  './super-admin-content.js',
  './puan-hesapla.html',
  './super-admin-ops.js',
'./admin-enhancements.js',
'./adimplan-v33-tools.js',
'./reset-password.html',
  './optical-reader-enhancements.js',
  './adimplan-design-system.css',
  './landing-polish.css',
  './adimplan-modern-ui.css',
  './adimplan-motion.css',
  './adimplan-motion.js',
  './student-tools-plus.js',
  './adimplan-announcements.js',
  './davet-enhancements.js',
  './net-simulator.js',
  './sinav-hazirla.html',
  './koc-profili.html',
  './deneme-kronometre.html',
  './flashcard.html',
  './index-quick-tools.js',
  "./araclar.html",
  "./blog.html",
];
// "cleanUrls" yayında /app.html -> /app yönlendirir. Yönlendirilmiş bir yanıt
// sayfa gezinmesine servis edilemediği için önbelleğe temiz bir kopyası yazılır.
async function toCacheable(response) {
  if (!response.redirected) return response;
  return new Response(await response.blob(), {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers
  });
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        PRECACHE_URLS.map(async (path) => {
          const response = await fetch(path, { cache: 'reload' });
          if (!response.ok) throw new Error(`Precache failed: ${path}`);
          await cache.put(path, await toCacheable(response));
        })
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

async function offlineFallback(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request, { ignoreSearch: true });
  if (cached) return cached;
  // HTML yedeği yalnızca sayfa gezinmelerine döner; script/görsel isteklerine değil.
  if (request.mode !== 'navigate') return Response.error();
  const path = new URL(request.url).pathname.replace(/\/$/, '');
  const page = path.split('/').pop();
  if (page && !page.includes('.')) {
    const clean = await cache.match(`./${page}.html`);
    if (clean) return clean;
  }
  return (await cache.match('./index.html')) || Response.error();
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  const isStaticAsset = /\.(svg|png|jpg|jpeg|webp|woff2|ico)$/i.test(url.pathname);
  if (isStaticAsset) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cachedResponse = await cache.match(event.request);
        const networkPromise = fetch(event.request, { cache: 'no-cache' })
          .then(async (networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              const copy = await toCacheable(networkResponse.clone());
              await cache.put(event.request, copy);
            }
            return networkResponse;
          })
          .catch(() => null);
        event.waitUntil(networkPromise);
        return cachedResponse || (await networkPromise) || offlineFallback(event.request);
      })
    );
    return;
  }
  event.respondWith(
    fetch(event.request, { cache: 'no-cache' })
      .then(async (networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const copy = await toCacheable(networkResponse.clone());
          const cache = await caches.open(CACHE_NAME);
          await cache.put(event.request, copy);
        }
        return networkResponse;
      })
      .catch(() => offlineFallback(event.request))
  );
});
