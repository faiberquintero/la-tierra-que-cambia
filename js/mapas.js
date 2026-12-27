// Mapas: proyección cónica equivalente (conserva las áreas). Límites: DANE, MGN 2018.
import { TOPO, T, G, ANIOS, FIR, SUBE, BAJA, parte, cambio, serie, haS, ha, n1, esc, signo, COLECCION } from './nucleo.js';
import { PRIO, prioridad, porque } from './hallazgos.js';
import { mezcla } from './graficas.js';
const d3 = window.d3, tj = window.topojson;
export const W = 620, H = 760;
let prep = null;

export function preparar() {
  if (prep) return prep;
  const mun = tj.feature(TOPO, TOPO.objects.mun).features, dep = tj.feature(TOPO, TOPO.objects.dep).features;
  const tierra = { type: 'FeatureCollection', features: dep.filter(f => f.id !== '88') };
  const pr = d3.geoConicEqualArea().parallels([-1, 10]).rotate([73.5, 0]).fitExtent([[14, 8], [W - 8, H - 8]], tierra);
  // San Andrés y Providencia van en un recuadro: están a más de 700 km de la costa.
  const isla = { type: 'FeatureCollection', features: mun.filter(f => f.id.startsWith('88')) };
  const pi = d3.geoMercator().fitExtent([[26, 40], [84, 120]], isla);
  const p = d3.geoPath(pr), q = d3.geoPath(pi);
  const via = f => f.id.startsWith('88') ? q : p, red = s => s.replace(/(\.\d)\d+/g, '$1');
  prep = {
    pr,
    mun: mun.map(f => ({ id: f.id, n: f.properties.n, dc: f.id.slice(0, 2), d: red(via(f)(f)), b: via(f).bounds(f), t: T(f.id), f })),
    dep: dep.filter(f => f.id !== '88').map(f => ({ id: f.id, n: f.properties.n, d: red(p(f)), b: p.bounds(f) })),
  };
  return prep;
}

/* Escalas de color fijas: el mismo color significa lo mismo en cualquier año. Las coberturas escasas (minas, ciudades, palma) usan cortes más finos. */
const AMPLIAS = ['1', '2', '3', 'N', 'A', '1.1', '2.2', '3.4'], fina = g => !AMPLIAS.includes(g);
export const CORTES = { hay: [1, 10, 25, 50, 75], cambio: [-20, -10, -5, -1, 1, 5, 10, 20], hayF: [0.1, 0.5, 2, 5, 15], cambioF: [-5, -2, -0.5, -0.1, 0.1, 0.5, 2, 5] };
const cor = (m, g) => CORTES[m + (fina(g) ? 'F' : '')], N = v => String(v).replace('.', ',').replace('-', '−');
const TH = [0.03, 0.2, 0.4, 0.6, 0.8, 1], tonoHay = (g, k) => mezcla('#f3f5f1', mezcla(G[g].c, '#0d2a20', 0.18), TH[k]);
const TC = ['#8f3b18', mezcla('#eceeec', BAJA, 0.78), mezcla('#eceeec', BAJA, 0.5), mezcla('#eceeec', BAJA, 0.24), '#eceeec', mezcla('#eceeec', SUBE, 0.24), mezcla('#eceeec', SUBE, 0.5), mezcla('#eceeec', SUBE, 0.78), '#174f77'];
export const colorHay = (g, v) => tonoHay(g, cor('hay', g).filter(c => v >= c).length);
export const colorCambio = (v, g = '1') => TC[cor('cambio', g).filter(q => v >= q).length];
export function leyenda(modo, g, cuenta = null) {
  const c = cor(modo === 'hay' ? 'hay' : 'cambio', g), item = ([t, k]) => `<span><i style="background:${k}"></i>${t}</span>`;
  if (modo === 'prioridad') return `<div class="ley-mapa col"><b>${G[g].n}: dónde actuar primero</b><div>${Object.entries(PRIO).map(([k, x]) => `<span><i style="background:${x.c}"></i><span><strong>${x.n}</strong>${cuenta ? ` · ${cuenta[k] ?? 0} municipios` : ''}<small>${x.d}</small></span></span>`).join('')}</div></div>`;
  const l = modo === 'hay'
    ? [`menos de ${N(c[0])}`, ...c.slice(0, -1).map((v, k) => `${N(v)} a ${N(c[k + 1])}`), `más de ${N(c[4])}`].map((t, k) => [t, tonoHay(g, k)])
    : [`${N(c[0])} o más`, `${N(c[0])} a ${N(c[1])}`, `${N(c[1])} a ${N(c[2])}`, `${N(c[2])} a ${N(c[3])}`, 'casi igual', `+${N(c[4])} a +${N(c[5])}`, `+${N(c[5])} a +${N(c[6])}`, `+${N(c[6])} a +${N(c[7])}`, `+${N(c[7])} o más`].map((t, k) => [t, TC[k]]);
  return `<div class="ley-mapa"><b>${modo === 'hay' ? `De cada 100 hectáreas, cuántas son de ${G[g].n.toLowerCase()}` : `Cambio en ${G[g].n.toLowerCase()}, de cada 100 hectáreas del municipio`}</b><div>${l.map(item).join('')}<span><i class="trama"></i>sin dato por municipio</span></div></div>`;
}
export function valor(t, m) { return m.modo === 'hay' ? parte(t, m.g, m.j) : parte(t, m.g, m.j) - parte(t, m.g, m.i); }
export const color = (t, m) => !t ? 'url(#trama)' : m.modo === 'prioridad' ? PRIO[prioridad(t, m.g).k].c : m.modo === 'hay' ? colorHay(m.g, valor(t, m)) : colorCambio(valor(t, m), m.g);
export function tipMapa(e, m) {
  if (!e.t) return `<b>${esc(e.n)}</b>Área no municipalizada en el mapa del DANE.<br>MapBiomas la reporta por territorio indígena:<br>búscalo en la lista de su departamento.`;
  if (m.modo === 'hay') return `<b>${esc(e.t.nombre)}</b>${G[m.g].n} en ${ANIOS[m.j]}: ${ha(serie(e.t, m.g)[m.j])}<br>${n1(parte(e.t, m.g, m.j))} de cada 100 hectáreas`;
  if (m.modo === 'prioridad') { const p = prioridad(e.t, m.g); return `<b>${esc(e.t.nombre)}</b>${PRIO[p.k].n}<br>${porque(p)}`; }
  const c = cambio(e.t, m.g, m.i, m.j);
  return `<b>${esc(e.t.nombre)}</b>${G[m.g].n}, ${ANIOS[m.i]} a ${ANIOS[m.j]}: ${haS(c.d)}<br>${signo(+c.pp.toFixed(1))}${n1(c.pp)} de cada 100 hectáreas<br>${FIR[c.f].l}`;
}
const TRAMA = '<defs><pattern id="trama" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#e6eae8"/><rect width="1.6" height="6" fill="#b9c4c0"/></pattern></defs>';

// Mapa completo. m: {modo, g, i, j}
export function mapaPais(m, titulo) {
  const p = preparar();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titulo)}" class="mapa">${TRAMA}<g class="zona"><rect x="18" y="30" width="76" height="100" rx="8" fill="none" stroke="#a9b8b3"/>` +
    p.mun.map(e => `<path d="${e.d}" data-m="${e.id}" fill="${color(e.t, m)}" stroke="#fff" stroke-width=".35"/>`).join('') +
    p.dep.map(e => `<path d="${e.d}" fill="none" stroke="#4d625b" stroke-width=".7" pointer-events="none"/>`).join('') +
    `<text x="56" y="146" text-anchor="middle" font-size="11" fill="#5b706a" font-family="'Atkinson Hyperlegible',Arial,sans-serif">San Andrés</text></g></svg>`;
}

// Mapa de un departamento con un municipio resaltado (para «Mi territorio» y el informe)
export function mapaDepto(dc, idM, m, w = 620, h = 420, barra = true) {
  const p = preparar(), l = p.mun.filter(e => e.dc === dc);
  if (!l.length) return '';
  const pr = dc === '88' ? d3.geoMercator() : d3.geoConicEqualArea().parallels([-1, 10]).rotate([73.5, 0]);
  pr.fitExtent([[10, 10], [w - 10, h - (barra ? 34 : 10)]], { type: 'FeatureCollection', features: l.map(e => e.f) });
  const g = d3.geoPath(pr), k = pr.scale();
  // barra de escala en km (radio terrestre 6371 km)
  const km = [1, 2, 5, 10, 20, 50, 100, 200].filter(v => v / 6371 * k < w * 0.28).pop() ?? 1, bar = km / 6371 * k;
  const yo = l.find(e => e.id === idM);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Mapa de ${esc(T('D' + dc)?.m ?? '')}" class="mapa" font-family="'Atkinson Hyperlegible',Arial,sans-serif">${TRAMA}` +
    l.map(e => `<path d="${g(e.f)}" data-m="${e.id}" fill="${color(e.t, m)}" stroke="#fff" stroke-width=".8"/>`).join('') +
    (yo ? `<path d="${g(yo.f)}" fill="none" stroke="#17342c" stroke-width="3.2" stroke-linejoin="round" pointer-events="none"/><path d="${g(yo.f)}" fill="none" stroke="#ffc53d" stroke-width="1.4" pointer-events="none"/>` : '') +
    (barra ? `<path d="M12,${h - 14}v5h${bar.toFixed(1)}v-5" fill="none" stroke="#17342c" stroke-width="1.5"/><text x="${18 + bar}" y="${h - 9}" font-size="12" fill="#5b706a">${km} km</text>` : '') + '</svg>';
}
// Cuatro mapas pequeños, uno por década, con la misma escala de color. El país se colorea por departamentos.
export function mapaDecadas(t, g, ks, w = 760) {
  const n = ks.length, a = w / n, p = preparar(), b = p.dep.find(e => e.id === t.dc)?.b, h = Math.round((a - 6) * (b ? Math.max(0.55, Math.min(1.35, (b[1][1] - b[0][1]) / (b[1][0] - b[0][0]) * 1.04)) : 1.18)); let s = '';
  ks.forEach(([i, j], k) => {
    const m = { modo: 'cambio', g, i, j }; s += `<text x="${k * a + a / 2}" y="17" text-anchor="middle" font-size="15" font-weight="700" fill="#17342c">${ANIOS[i]}–${ANIOS[j]}</text>`;
    if (t.nivel === 'pais') s += `<svg x="${k * a + 4}" y="24" width="${a - 8}" height="${h}" viewBox="0 0 ${W} ${H}">${p.dep.map(e => `<path d="${e.d}" fill="${color(T('D' + e.id), m)}" stroke="#fff" stroke-width="2"/>`).join('')}</svg>`;
    else s += mapaDepto(t.dc, t.id, m, Math.round(a - 6), h, false).replace('<svg ', `<svg x="${k * a + 3}" y="24" `).replace(/ data-m="[^"]*"/g, '');
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h + 30}" width="${w}" height="${h + 30}" role="img" aria-label="Cambio por década en ${esc(t.d ?? 'Colombia')}" font-family="'Atkinson Hyperlegible',Arial,sans-serif">${s}</svg>`;
}
export const fuenteMapa = `Datos: MapBiomas Colombia, ${COLECCION.nombre}. Límites: DANE, MGN 2018. Proyección cónica equivalente.`;
