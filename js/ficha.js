// Ficha de una página: el territorio completo en una hoja. El mismo diseño se dibuja en la pantalla (SVG), en PDF con texto real y como imagen para compartir por celular.
import { G, GR, ANIOS, ULT, FIR, COLECCION, AUTOR, VISOR, cto, cambio, cien, parte, ha, haS, n0, n1, pctS, esc } from './nucleo.js';
import { hallazgos, prioridad, porque, PRIO, codigo } from './hallazgos.js';
import { mapaDepto, mapaPais } from './mapas.js';
import { preguntas } from './textos.js';

export const W = 794, H = 1123;
export const enlaceVer = t => `${VISOR.enlace}#verificar-${t.id}.${codigo(t)}`;
const NPM = 'https://cdn.jsdelivr.net/npm/';
let qrListo = null;
export const conQR = () => qrListo ??= new Promise((s, n) => { if (window.qrcode) return s(); const e = document.createElement('script'); e.src = NPM + 'qrcode-generator@1.4.4/qrcode.js'; e.onload = () => s(); e.onerror = () => n(new Error('No cargó el generador de códigos QR')); document.head.append(e); }).catch(e => { qrListo = null; throw e; });
export function qr(u) { if (!window.qrcode) return { n: 21, l: [] }; const q = window.qrcode(0, 'M'); q.addData(u); q.make(); const n = q.getModuleCount(), l = []; for (let f = 0; f < n; f++) for (let c = 0; c < n; c++) if (q.isDark(f, c)) l.push([c, f]); return { n, l }; }
export const qrSVG = (u, w = 110) => { const { n, l } = qr(u), k = w / (n + 4); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${w}" width="${w}" height="${w}" role="img" aria-label="Código QR para comprobar las cifras"><rect width="${w}" height="${w}" fill="#fff"/><path fill="#111" d="${l.map(([c, f]) => `M${((c + 2) * k).toFixed(2)} ${((f + 2) * k).toFixed(2)}h${(k + 0.05).toFixed(2)}v${(k + 0.05).toFixed(2)}h-${(k + 0.05).toFixed(2)}z`).join('')}"/></svg>`; };

/* Cuarenta años en una franja: cada columna es un año repartido en las cinco coberturas. */
function franja(t, w, h) {
  const n = ANIOS.length, a = w / n; let s = '';
  for (let i = 0; i < n; i++) { let y = 0; for (const g of GR) { const q = parte(t, g, i) / 100 * h; if (q > 0.05) s += `<rect x="${(i * a).toFixed(2)}" y="${y.toFixed(2)}" width="${(a + 0.3).toFixed(2)}" height="${(q + 0.3).toFixed(2)}" fill="${G[g].c}"/>`; y += q; } }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${s}</svg>`;
}
function cuadros(t, i, w) {
  const l = cien(t, i).flatMap(e => Array(e.n).fill(G[e.g].c)), k = w / 10; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${w}" width="${w}" height="${w}">${l.map((c, q) => `<rect x="${(q % 10 * k + 1).toFixed(1)}" y="${(Math.floor(q / 10) * k + 1).toFixed(1)}" width="${(k - 2).toFixed(1)}" height="${(k - 2).toFixed(1)}" rx="2" fill="${c}"/>`).join('')}</svg>`;
}

/* ---------- el diseño, una sola vez ---------- */
function componer(t, L) {
  const M = 34, A = W - 2 * M, b = cambio(t, '1', ULT - 10, ULT), P = prioridad(t), co = codigo(t), hm = hallazgos(t, 4);
  L.rect(0, 0, W, 112, '#0f3d2e'); GR.forEach((g, k) => L.rect(k * W / 5, 112, W / 5, 6, G[g].c));
  L.text(M, 32, `${VISOR.nombre} · Ficha de una página`, { s: 12.5, c: '#cfe2d9' });
  const nom = t.nivel === 'pais' ? 'Colombia' : t.nombre, ts = [33, 28, 24, 20].find(s => L.mide(nom, s, true) <= A) ?? 18; L.text(M, 70, nom, { s: ts, b: true, c: '#ffffff' });
  L.text(M, 95, `Cómo cambió la tierra entre ${ANIOS[0]} y ${ANIOS[ULT]}. Área mapeada: ${ha(t.total[ULT])}.`, { s: 13.5, c: '#cfe2d9' });
  // Tres cifras
  const caja = (k, tit, num, sub, c, f) => { const w = (A - 24) / 3, x = M + k * (w + 12); L.rect(x, 134, w, 92, '#f1f6f3', 9); L.rect(x, 134, 7, 92, c); L.text(x + 18, 154, tit, { s: 12, c: '#51665f' }); const s = [25, 21, 18].find(z => L.mide(num, z, true) < w - 48) ?? 15; L.text(x + 18, 184, num, { s, b: true, c: '#17342c' }); L.parrafo(x + 18, 203, sub, w - 28, { s: 11, c: '#33514a', al: 13.5, max: 2 }); if (f) L.luz(x + w - 24, 144, f); };
  caja(0, `Bosque en ${ANIOS[ULT]}`, ha(b.b), `${n1(parte(t, '1', ULT))} de cada 100 hectáreas.`, G[1].c);
  caja(1, 'Cambio del bosque en diez años', b.f === 'peq' ? '—' : haS(b.d), b.f === 'peq' ? 'Muy poca área para medirlo.' : `${pctS(b.pct)}. ${FIR[b.f].l}.`, b.d < 0 ? '#b4532a' : '#2b6f9e', b.f === 'peq' ? null : b.f);
  caja(2, '¿Dónde actuar primero?', PRIO[P.k].n, P.k === 'sin' ? 'El cambio no se distingue del vaivén.' : P.k === 'poco' ? 'Hay menos de 50 ha de bosque.' : { mas: 'La pérdida se aceleró.', nueva: 'La pérdida es reciente.', igual: 'La pérdida sigue al mismo ritmo.', menos: 'La pérdida perdió velocidad.', giro: 'Antes disminuía.', sube: 'Antes no disminuía.', nada: '' }[P.r], PRIO[P.k].c);
  // Mapa o franja grande, y los cien cuadros
  const y0 = 252, conMapa = t.nivel === 'pais' || (t.dc && !t.ind && !t.resto), m = { modo: 'cambio', g: '1', i: ULT - 10, j: ULT };
  L.text(M, y0, conMapa ? t.nivel === 'pais' ? `Dónde cambió el bosque, ${ANIOS[ULT - 10]}–${ANIOS[ULT]}` : `Cambio del bosque en ${t.d}, ${ANIOS[ULT - 10]}–${ANIOS[ULT]}` : 'Cuarenta años, año por año', { s: 14, b: true });
  if (conMapa) { L.svg(t.nivel === 'pais' ? mapaPais(m, 'Colombia') : mapaDepto(t.dc, t.id, m, 390, 226), M, y0 + 8, 390, 226); L.text(M, y0 + 246, 'Naranja: disminuyó. Azul: aumentó. Gris claro: casi igual.', { s: 10.5, c: '#51665f' }); }
  else { L.svg(franja(t, 390, 200), M, y0 + 14, 390, 200); L.text(M, y0 + 232, String(ANIOS[0]), { s: 11, c: '#51665f' }); L.text(M + 390, y0 + 232, String(ANIOS[ULT]), { s: 11, c: '#51665f', a: 'end' }); }
  const xq = 462; L.text(xq, y0, `De cada 100 hectáreas, en ${ANIOS[ULT]}`, { s: 14, b: true }); L.svg(cuadros(t, ULT, 168), xq, y0 + 12, 168, 168);
  const c0 = cien(t, 0), c1 = cien(t, ULT); GR.forEach((g, k) => { const y = y0 + 25 + k * 34; L.rect(xq + 182, y - 10, 12, 12, G[g].c, 3); L.text(xq + 200, y, G[g].cor ?? G[g].n, { s: 11.5, b: true }); L.text(xq + 200, y + 14, `${c1[k].n} (en ${ANIOS[0]}: ${c0[k].n})`, { s: 10.5, c: '#51665f' }); });
  if (conMapa) { L.svg(franja(t, 298, 34), xq, y0 + 192, 298, 34); L.text(xq, y0 + 240, `${ANIOS[0]}`, { s: 10.5, c: '#51665f' }); L.text(xq + 298, y0 + 240, `${ANIOS[ULT]}`, { s: 10.5, c: '#51665f', a: 'end' }); L.text(xq + 149, y0 + 240, 'Cuarenta años, año por año', { s: 10.5, c: '#51665f', a: 'middle' }); }
  // Hallazgos: los que quepan
  let y = 528; L.text(M, y, 'Lo que hay que saber', { s: 18, b: true, c: '#0f3d2e' }); y += 12; const pie = 962;
  for (const [k, x] of hm.entries()) {
    const n1_ = L.lineas(x.txt, A - 34, 12), n2 = L.lineas('Qué hacer: ' + x.hacer, A - 34, 12, true), al = 22 + (n1_.length + n2.length) * 16 + 10; if (y + al > pie) break;
    y += 10; L.rect(M, y, 24, 24, '#ffc53d', 12); L.text(M + 12, y + 17, String(k + 1), { s: 14, b: true, a: 'middle', c: '#2b2100' }); L.text(M + 34, y + 16, x.tit, { s: 14.5, b: true }); y += 34;
    n1_.forEach(l => { L.text(M + 34, y, l, { s: 12, c: '#2a3d37' }); y += 16; }); n2.forEach(l => { L.text(M + 34, y, l, { s: 12, b: true, c: '#1a5c86' }); y += 16; });
  }
  // Si sobra espacio, preguntas para la conversación
  if (y + 74 < pie) { y += 20; L.rect(M, y, A, 2, '#d5e2dc'); y += 26; L.text(M, y, 'Para conversar', { s: 14.5, b: true, c: '#0f3d2e' }); y += 6; for (const q of preguntas(t, ULT - 10, ULT)) { const l = L.lineas(q, A - 16, 12); if (y + l.length * 16 + 8 > pie) break; y += 8; L.circ(M + 4, y + 7, 2.6, '#1f8a55'); l.forEach(s => { y += 12; L.text(M + 16, y, s, { s: 12, c: '#2a3d37' }); y += 4; }); } }
  // Pie: comprobación, fuente y contacto
  L.rect(0, 982, W, H - 982, '#eef5f1'); L.rect(0, 982, W, 2, '#0f3d2e'); L.qr(enlaceVer(t), M, 996, 104);
  const x = M + 122, a = A - 122; L.text(x, 1014, `Comprueba estas cifras. Código ${co}`, { s: 14, b: true, c: '#0f3d2e' });
  L.parrafo(x, 1032, 'Escanea el código con la cámara del celular: abre el visor con los datos de este territorio para que los compares.', a, { s: 11.2, c: '#2a3d37', al: 14.5, max: 2 });
  L.parrafo(x, 1064, `Datos: MapBiomas Colombia, ${COLECCION.nombre} (${ANIOS[0]}–${ANIOS[ULT]}). Son indicativos: no muestran causas ni responsables, y no reemplazan una visita ni un concepto oficial.`, a, { s: 10.2, c: '#51665f', al: 13, max: 2 });
  L.text(x, 1096, `${AUTOR.nombre} · ${AUTOR.personal} · ${new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })}`, { s: 10.2, c: '#51665f' });
}
const partir = (mide, s, a, z, b) => { const l = []; let c = ''; for (const w of String(s).split(' ')) { const n = c ? c + ' ' + w : w; if (c && mide(n, z, b) > a) { l.push(c); c = w; } else c = n; } if (c) l.push(c); return l; };
const LUCES = ['#35d98a', '#ffc533', '#ff6156'];
const comunes = L => { L.lineas = (s, a, z, b) => partir(L.mide, s, a, z, b); L.parrafo = (x, y, s, a, o) => { let l = L.lineas(s, a, o.s, o.b); if (o.max && l.length > o.max) { l = l.slice(0, o.max); l[o.max - 1] = l[o.max - 1].replace(/[ ,.;]*\S*$/, '…'); } l.forEach((t, k) => L.text(x, y + k * o.al, t, o)); return l.length; }; L.luz = (x, y, f) => { const on = FIR[f].luz; L.rect(x, y, 14, 32, '#1c2e28', 5); for (let k = 0; k < 3; k++) L.circ(x + 7, y + 6 + k * 10, 3.7, on === k ? LUCES[k] : '#566a63'); }; return L; };

/* ---------- pantalla e imagen ---------- */
let lz = null; const medir = (s, z, b) => { lz ??= document.createElement('canvas').getContext('2d'); lz.font = `${b ? 700 : 400} ${z}px Arial, Helvetica, sans-serif`; return lz.measureText(s).width * 1.02; };
export function fichaSVG(t) {
  let s = ''; const L = comunes({
    mide: medir, rect: (x, y, w, h, c, r = 0) => { s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"${r ? ` rx="${r}"` : ''}/>`; }, circ: (x, y, r, c) => { s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`; },
    text: (x, y, q, o) => { s += `<text x="${x}" y="${y}" font-size="${o.s}" fill="${o.c ?? '#17342c'}"${o.b ? ' font-weight="700"' : ''}${o.a ? ` text-anchor="${o.a}"` : ''}>${esc(q)}</text>`; },
    svg: (q, x, y, w, h) => { const v = q.match(/viewBox="([^"]+)"/)[1]; s += `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${v}">${q.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replace(/ data-(m|tip)="[^"]*"/g, '')}</svg>`; },
    qr: (u, x, y, w) => L.svg(qrSVG(u, w), x, y, w, w),
  });
  componer(t, L); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Ficha de una página: ${esc(t.nombre)}" font-family="Arial,Helvetica,sans-serif"><rect width="${W}" height="${H}" fill="#fff"/>${s}</svg>`;
}

/* ---------- PDF con texto real ---------- */
// d: documento de jsPDF. FN: nombre de la letra ya cargada. png: función que convierte un SVG en imagen.
export async function fichaPDF(t, d, FN, limpia, png) {
  const k = 210 / W, pend = []; const L = comunes({
    mide: (s, z, b) => { d.setFont(FN, b ? 'bold' : 'normal'); d.setFontSize(z * 0.75); return d.getTextWidth(limpia(s)) / k; },
    rect: (x, y, w, h, c, r = 0) => { d.setFillColor(c); r ? d.roundedRect(x * k, y * k, w * k, h * k, r * k, r * k, 'F') : d.rect(x * k, y * k, w * k, h * k, 'F'); }, circ: (x, y, r, c) => { d.setFillColor(c); d.circle(x * k, y * k, r * k, 'F'); },
    text: (x, y, s, o) => { d.setFont(FN, o.b ? 'bold' : 'normal'); d.setFontSize(o.s * 0.75); d.setTextColor(o.c ?? '#17342c'); d.text(limpia(s), x * k, y * k, { align: { end: 'right', middle: 'center' }[o.a] ?? 'left' }); },
    svg: (s, x, y, w, h) => pend.push({ s, x, y, w, h }), qr: (u, x, y, w) => { const { n, l } = qr(u), q = w / (n + 4); d.setFillColor('#ffffff'); d.rect(x * k, y * k, w * k, w * k, 'F'); d.setFillColor('#111111'); for (const [c, f] of l) d.rect((x + (c + 2) * q) * k, (y + (f + 2) * q) * k, q * k + 0.02, q * k + 0.02, 'F'); },
  });
  componer(t, L);
  for (const p of pend) { const im = await png(p.s, 0, 3), r = Math.min(p.w / im.W, p.h / im.H), w = im.W * r, h = im.H * r; d.addImage(im.url, 'PNG', (p.x + (p.w - w) / 2) * k, (p.y + (p.h - h) / 2) * k, w * k, h * k, undefined, 'FAST'); }
}
