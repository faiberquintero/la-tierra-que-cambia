// Uso sin internet. La página y el código se piden primero a la red, para tener siempre la versión nueva; los datos y las
// librerías se toman de la copia guardada. Al cambiar de versión se borra la copia anterior.
const V = 'tierra-3.0', NPM = 'https://cdn.jsdelivr.net/npm/';
const LETRAS = 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&display=swap';
const SITIO = ['./', 'index.html', 'css/estilo.css', 'icono.svg', 'icono-192.png', 'manifest.webmanifest', ...['app', 'nucleo', 'graficas', 'textos', 'mapas', 'informe', 'hallazgos', 'ficha', 'tiempo', 'preguntas'].map(n => `js/${n}.js`), ...['municipios', 'transiciones', 'zonas', 'transiciones-zonas', 'letras', 'colombia.topo'].map(n => `datos/${n}.json`)];
const LIBRERIAS = ['d3@7.9.0/dist/d3.min.js', 'topojson-client@3.1.0/dist/topojson-client.min.js', 'jspdf@2.5.2/dist/jspdf.umd.min.js', 'jspdf-autotable@3.8.4/dist/jspdf.plugin.autotable.min.js', 'docx@8.5.0/build/index.umd.js', 'jszip@3.10.1/dist/jszip.min.js', 'qrcode-generator@1.4.4/qrcode.js'].map(n => NPM + n);
const AJENOS = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('tierra-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const guardar = async (q, r) => { if (r.ok || r.type === 'opaque') (await caches.open(V)).put(q, r.clone()); return r; };
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || (u.origin !== location.origin && !AJENOS.includes(u.hostname))) return;
  const fijo = u.origin !== location.origin || u.pathname.includes('/datos/'), copia = () => caches.match(q, { ignoreSearch: u.origin === location.origin, ignoreVary: true });
  e.respondWith(fijo ? copia().then(r => r ?? fetch(q).then(x => guardar(q, x))) : fetch(q).then(x => guardar(q, x)).catch(async () => await copia() ?? (q.mode === 'navigate' ? await caches.match('index.html') : null) ?? Response.error()));
});
// Botón «Guardar en este aparato»: descarga todo y avisa cuánto falta.
self.addEventListener('message', e => {
  if (e.data !== 'guardar-todo') return; const p = e.ports[0];
  e.waitUntil((async () => {
    try {
      const c = await caches.open(V), l = [...SITIO.map(s => new URL(s, self.registration.scope).href), ...LIBRERIAS]; let n = 0; const de = l.length + 1;
      for (const u of l) { p.postMessage({ n: ++n, de }); const externa = !u.startsWith(location.origin); if ((externa || u.includes('/datos/')) && await c.match(u)) continue; const r = await fetch(u, externa ? { mode: 'cors' } : { cache: 'reload' }); if (!r.ok) throw new Error(`${u} ${r.status}`); await c.put(u, r); }
      p.postMessage({ n: de, de }); try { const r = await fetch(LETRAS), s = await r.clone().text(); await c.put(LETRAS, r); for (const m of s.matchAll(/url\((https:[^)]+)\)/g)) if (!await c.match(m[1])) await c.put(m[1], await fetch(m[1])); } catch { /* sin las letras, la página usa las del aparato */ }
      p.postMessage({ listo: true });
    } catch (x) { p.postMessage({ error: String(x.message ?? x) }); }
  })());
});
