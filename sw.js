// MEPTech Consultant Offline Service Worker
const CACHE_NAME = 'meptech-tools-v1.3';
const OFFLINE_URLS = [
  "./",
  "./DM_Plant_Design_Platform.html",
  "./NBC2026_Water_Demand_Calculator_v2.html",
  "./NBCS_2026_Drainage_Calculator.html",
  "./NBCS_2026_Pipe_Size_Calculator.html",
  "./RO_Plant_Sizing_Calculator.html",
  "./STP_Design_Calculator.html",
  "./Storm_Sump_Design_Tool.html",
  "./Water_Softener_Plant_Designer.html",
  "./Water_Treatment_Plant_Designer.html",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/img/meptech-logo.png",
  "./assets/js/engines/pipe_sizing_engine.js",
  "./assets/js/export_utils.js",
  "./assets/js/meptech_logo_data.js",
  "./assets/vendor/FileSaver.min.js",
  "./assets/vendor/chart.umd.min.js",
  "./assets/vendor/exceljs.min.js",
  "./assets/vendor/html-docx.js",
  "./assets/vendor/html2canvas.min.js",
  "./assets/vendor/jspdf.plugin.autotable.min.js",
  "./assets/vendor/jspdf.umd.min.js",
  "./assets/vendor/three.min.js",
  "./css/app.css",
  "./css/base.css",
  "./css/components.css",
  "./css/pages/DM_Plant_Design_Platform.css",
  "./css/pages/NBC2026_Water_Demand_Calculator_v2.css",
  "./css/pages/NBCS_2026_Drainage_Calculator.css",
  "./css/pages/NBCS_2026_Pipe_Size_Calculator.css",
  "./css/pages/RO_Plant_Sizing_Calculator.css",
  "./css/pages/STP_Design_Calculator.css",
  "./css/pages/Storm_Sump_Design_Tool.css",
  "./css/pages/Water_Softener_Plant_Designer.css",
  "./css/pages/Water_Treatment_Plant_Designer.css",
  "./css/pages/firefighting_calculator.css",
  "./css/pages/heat_pump_sizing_tool.css",
  "./css/pages/index.css",
  "./css/pages/meptech-plumbing-estimator.css",
  "./css/pages/pump-head-calculator.css",
  "./css/tokens.css",
  "./css/utilities.css",
  "./favicon.ico",
  "./firefighting_calculator.html",
  "./heat_pump_sizing_tool.html",
  "./index.html",
  "./manifest.webmanifest",
  "./meptech-plumbing-estimator.html",
  "./pump-head-calculator.html"
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(OFFLINE_URLS).catch((err) => {
        console.warn('[SW] Cache pre-fetch partial failure:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keyList) => Promise.all(
      keyList.map((key) => (key !== CACHE_NAME ? caches.delete(key) : null))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (event.request.mode === 'navigate' || (event.request.headers.get('accept') || '').includes('text/html')) {
    event.respondWith(
      fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const resClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, resClone));
        }
        return networkResponse;
      }).catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      const fetchPromise = fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
          const resClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, resClone));
        }
        return networkResponse;
      }).catch(() => {});
      return cachedResponse || fetchPromise;
    })
  );
});
