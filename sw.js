// App da MK: guarda a tela no aparelho para abrir rápido e sem internet.
// Página: busca a versão nova primeiro (atualiza sozinho); sem internet, usa a guardada.
// Imagens e ícones: usa a guardada. Dados (Supabase) não passam por aqui.
// Lembrete de aniversário: o app guarda a lista em 'mk-dados'; o aparelho acorda o sw de tempos em tempos (Android/computador com o app instalado).
const V = 'mk-app-v2';
const BASE = ['./', 'manifest.webmanifest', 'icones/icone-192.png', 'icones/icone-512.png', 'img/logo.png', 'img/logo-branca.png', 'img/ripado-led.jpg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== 'mk-dados').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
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
async function avisarAniversarios() {
  const c = await caches.open('mk-dados');
  const lista = await c.match('aniv.json').then(r => r ? r.json() : []).catch(() => []);
  const d = new Date(); const hoje = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const ja = await c.match('avisado.json').then(r => r ? r.json() : {}).catch(() => ({}));
  if (ja.dia === hoje) return;
  const hj = lista.filter(x => x.d === hoje.slice(5));
  await c.put('avisado.json', new Response(JSON.stringify({ dia: hoje })));
  if (!hj.length) return;
  await self.registration.showNotification('Aniversário hoje', { body: hj.map(x => x.n).join(', ') + '. Mande os parabéns pela MK.', icon: 'icones/icone-192.png', tag: 'mk-aniv-' + hoje });
}
self.addEventListener('periodicsync', e => { if (e.tag === 'mk-aniv') e.waitUntil(avisarAniversarios()); });
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(ws => { const w = ws.find(x => 'focus' in x); if (w) { w.navigate('./#datas'); return w.focus(); } return self.clients.openWindow('./#datas'); }));
});
