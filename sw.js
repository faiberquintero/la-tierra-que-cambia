// Uso sin internet. La página y el código se piden primero a la red, para tener siempre la versión nueva; los datos, las
// librerías y las letras se toman de la copia guardada. Al cambiar de versión se borra la copia anterior.
const V = 'tierra-3.0-c';
const LISTA = ['./', 'index.html', 'css/estilo.css', 'icono.svg', 'icono-192.png', 'manifest.webmanifest', ...['app', 'nucleo', 'graficas', 'textos', 'mapas', 'informe', 'hallazgos', 'ficha', 'tiempo', 'preguntas'].map(n => `js/${n}.js`), ...['d3.min', 'topojson-client.min', 'jspdf.umd.min', 'jspdf.plugin.autotable.min', 'docx.umd', 'jszip.min', 'qrcode'].map(n => `lib/${n}.js`), ...['bricolage', 'atkinson-400', 'atkinson-700'].map(n => `letras/${n}.woff2`), ...['municipios', 'transiciones', 'zonas', 'transiciones-zonas', 'letras', 'colombia.topo'].map(n => `datos/${n}.json`)];
const FIJO = /\/(datos|lib|letras)\//;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('tierra-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const guardar = async (q, r) => { if (r.ok) (await caches.open(V)).put(q, r.clone()); return r; };
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin) return;
  const copia = () => caches.match(q, { ignoreSearch: true, ignoreVary: true });
  e.respondWith(FIJO.test(u.pathname) ? copia().then(r => r ?? fetch(q).then(x => guardar(q, x))) : fetch(u.href, { cache: 'no-cache' }).then(x => guardar(q, x)).catch(async () => await copia() ?? (q.mode === 'navigate' ? await caches.match('index.html') : null) ?? Response.error()));
});
// Botón «Guardar en este aparato»: descarga todo y avisa cuánto falta.
self.addEventListener('message', e => {
  if (e.data !== 'guardar-todo') return; const p = e.ports[0];
  e.waitUntil((async () => {
    try {
      const c = await caches.open(V); let n = 0;
      for (const s of LISTA) { p.postMessage({ n: ++n, de: LISTA.length }); const u = new URL(s, self.registration.scope).href; if (FIJO.test(u) && await c.match(u)) continue; const r = await fetch(u, { cache: 'reload' }); if (!r.ok) throw new Error(`${u} ${r.status}`); await c.put(u, r); }
      p.postMessage({ listo: true });
    } catch (x) { p.postMessage({ error: String(x.message ?? x) }); }
  })());
});
