// App da MK: guarda a tela no aparelho para abrir rápido e sem internet.
// Página: busca a versão nova primeiro (atualiza sozinho); sem internet, usa a guardada.
// Imagens e ícones: usa a guardada. Dados (Supabase) não passam por aqui.
const V = 'mk-app-v1';
const BASE = ['./', 'manifest.webmanifest', 'icones/icone-192.png', 'icones/icone-512.png', 'img/logo.png', 'img/logo-branca.png', 'img/ripado-led.jpg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; const u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(V).then(x => x.put('./', c)); return res; })
      .catch(() => caches.match('./')));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; })));
});
