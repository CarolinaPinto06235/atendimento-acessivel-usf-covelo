/* Atendimento Acessível · USF Covelo — funcionamento sem rede.
   Guarda a aplicação para que o ecrã continue a mostrar a informação se a rede falhar.
   Vai sempre primeiro à rede (para ter a versão mais recente) e só usa a cópia guardada se a rede falhar.
   Nunca guarda mensagens, entradas nem dados pessoais: a pasta /api/ não é guardada. */
const CACHE = "usf-covelo-v1";
const BASE = ["./", "index.html", "acessibilidade.html", "manifest.webmanifest", "logo-usf-covelo.png", "favicon.png", "icone-192.png", "icone-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || url.pathname.includes("/api/") || /\.(mp4|webm)$/.test(url.pathname) || req.headers.has("range")) return;
  e.respondWith(fetch(req).then(res => {
    if (res.ok) { const copia = res.clone(); caches.open(CACHE).then(c => c.put(req, copia)); }
    return res;
  }).catch(() => caches.match(req, {ignoreSearch: true}).then(r => r || caches.match("index.html"))));
});
