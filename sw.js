// Bu dosyayı mobil_aktar.py üretir, elle değiştirme.
// Tüm dosyaları telefona kaydeder, uygulama internetsiz açılır.
const SURUM = "kart-asistani-07a30ad88a";
const DOSYALAR = [
  "./",
  "depo.js",
  "dil.js",
  "index.html",
  "manifest.webmanifest",
  "oneri.js",
  "semboller/11517.png",
  "semboller/21365.png",
  "semboller/21818.png",
  "semboller/2261.png",
  "semboller/2275.png",
  "semboller/2314.png",
  "semboller/2317.png",
  "semboller/2339.png",
  "semboller/23392.png",
  "semboller/2367.png",
  "semboller/2369.png",
  "semboller/2374.png",
  "semboller/2381.png",
  "semboller/2423.png",
  "semboller/2432.png",
  "semboller/2440.png",
  "semboller/2445.png",
  "semboller/2450.png",
  "semboller/2458.png",
  "semboller/2459.png",
  "semboller/2462.png",
  "semboller/2467.png",
  "semboller/2474.png",
  "semboller/24791.png",
  "semboller/2494.png",
  "semboller/2497.png",
  "semboller/2530.png",
  "semboller/2540.png",
  "semboller/2541.png",
  "semboller/25498.png",
  "semboller/2573.png",
  "semboller/25786.png",
  "semboller/25940.png",
  "semboller/2608.png",
  "semboller/2617.png",
  "semboller/2618.png",
  "semboller/2622.png",
  "semboller/2673.png",
  "semboller/26913.png",
  "semboller/2737.png",
  "semboller/2786.png",
  "semboller/28099.png",
  "semboller/28431.png",
  "semboller/2859.png",
  "semboller/2871.png",
  "semboller/2928.png",
  "semboller/3082.png",
  "semboller/3116.png",
  "semboller/3241.png",
  "semboller/3244.png",
  "semboller/32464.png",
  "semboller/32669.png",
  "semboller/32747.png",
  "semboller/32749.png",
  "semboller/3308.png",
  "semboller/3389.png",
  "semboller/33954.png",
  "semboller/35545.png",
  "semboller/35547.png",
  "semboller/37986.png",
  "semboller/38801.png",
  "semboller/4570.png",
  "semboller/4962.png",
  "semboller/5441.png",
  "semboller/5508.png",
  "semboller/5526.png",
  "semboller/5584.png",
  "semboller/5921.png",
  "semboller/6061.png",
  "semboller/6456.png",
  "semboller/6556.png",
  "semboller/6926.png",
  "semboller/7114.png",
  "semboller/7131.png",
  "semboller/7141.png",
  "semboller/7152.png",
  "semboller/7185.png",
  "semboller/7196.png",
  "semboller/7202.png",
  "semboller/7217.png",
  "semboller/7764.png",
  "semboller/8088.png",
  "semboller/8129.png",
  "semboller/8195.png",
  "semboller/8312.png",
  "semboller/8619.png",
  "semboller/8652.png",
  "semboller/8666.png",
  "semboller/8718.png",
  "simgeler/simge-180.png",
  "simgeler/simge-192.png",
  "simgeler/simge-512.png",
  "stil.css",
  "uygulama.js",
  "veriler.json"
];

self.addEventListener("install", (olay) => {
  olay.waitUntil(caches.open(SURUM)
    .then((depo) => depo.addAll(DOSYALAR.map((d) => new Request(d, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", (olay) => {
  olay.waitUntil(caches.keys()
    .then((adlar) => Promise.all(adlar
      .filter((ad) => ad.startsWith("kart-asistani-") && ad !== SURUM).map((ad) => caches.delete(ad))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (olay) => {
  if (olay.request.method !== "GET") return;
  olay.respondWith(caches.open(SURUM)
    .then((depo) => depo.match(olay.request, { ignoreSearch: true }))
    .then((kayitli) => kayitli || fetch(olay.request)));
});
