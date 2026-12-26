// Gráficas: cada función devuelve un SVG como texto. Los colores van escritos en el SVG
// para que la misma gráfica sirva en la página, en el PDF, en Word y como imagen.
import { G, GR, ANIOS, ULT, FIR, SUBE, BAJA, NEUTRO, n0, n1, corto, haS, ha, pctS, esc, cien, parte, serie, mayus } from './nucleo.js';

const TINTA = '#17342c', SUAVE = '#5b706a', REJA = '#e1e9e6', EJE = '#a9b8b3';
const F = `font-family="'Atkinson Hyperlegible',Arial,Helvetica,sans-serif"`;
const abrir = (w, h, t) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(t)}" ${F}>`;
const txt = (x, y, s, o = {}) => `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" font-size="${o.s ?? 13}" fill="${o.c ?? TINTA}" text-anchor="${o.a ?? 'start'}"${o.b ? ' font-weight="700"' : ''}>${esc(s)}</text>`;
const tip = s => ` data-tip="${esc(s)}"`;

// Marcas redondas para un eje
export function marcas(min, max, n = 5) {
  if (min === max) max = min + 1;
  const b = (max - min) / n, p = 10 ** Math.floor(Math.log10(b)), e = b / p;
  const k = (e >= 7.5 ? 10 : e >= 3.5 ? 5 : e >= 1.5 ? 2 : 1) * p, r = [];
  for (let v = Math.ceil(min / k - 1e-9) * k; v <= max + k * 1e-6; v += k) r.push(+v.toPrecision(12));
  return r;
}
const aniosEje = w => { const p = w < 460 ? 13 : 5, r = []; for (let i = 0; i <= ULT; i++) if ((p === 5 && ANIOS[i] % 5 === 0 && ULT - i > 2) || (p === 13 && i % 13 === 0 && ULT - i > 6) || i === ULT) r.push(i); if (r[0] !== 0) r.unshift(0); return r; };

// Semáforo pequeño, dibujado (posición de la luz + color + texto aparte)
export function luz(f, x = 0, y = 0, k = 1) {
  const d = FIR[f], on = d.luz;
  const l = i => `<circle cx="${x + 7 * k}" cy="${y + (6 + i * 10) * k}" r="${3.7 * k}" fill="${on === i ? ['#35d98a', '#ffc533', '#ff6156'][i] : '#566a63'}"/>`;
  return `<rect x="${x}" y="${y}" width="${14 * k}" height="${32 * k}" rx="${5 * k}" fill="#1c2e28"/>${l(0)}${l(1)}${l(2)}`;
}
export const luzSVG = (f, k = 1) => `<svg class="luz" width="${14 * k}" height="${32 * k}" viewBox="0 0 ${14 * k} ${32 * k}" aria-hidden="true">${luz(f, 0, 0, k)}</svg>`;

/* 1. De cada 100 hectáreas */
export function cuadritos(t, i, j, w) {
  const dos = w >= 480, an = dos ? (w - 40) / 2 : w, lado = Math.min(an, 300), c = lado / 10;
  const alto = lado + 34 + GR.length * 22 + 14, h = dos ? alto : alto * 2 + 10;
  let s = abrir(w, h, `De cada 100 hectáreas ${t.en}, en ${ANIOS[i]} y en ${ANIOS[j]}`);
  [i, j].forEach((a, k) => {
    const x0 = dos ? k * (an + 40) + (an - lado) / 2 : (w - lado) / 2, y0 = dos ? 0 : k * (alto + 10);
    const r = cien(t, a), antes = cien(t, i);
    s += txt(x0, y0 + 18, String(ANIOS[a]), { s: 20, b: 1 });
    let q = 0;
    for (const e of r) for (let m = 0; m < e.n; m++, q++)
      s += `<rect x="${(x0 + (q % 10) * c + 1).toFixed(1)}" y="${(y0 + 28 + Math.floor(q / 10) * c + 1).toFixed(1)}" width="${(c - 2).toFixed(1)}" height="${(c - 2).toFixed(1)}" rx="3" fill="${G[e.g].c}"${tip(`<b>${G[e.g].n}, ${ANIOS[a]}</b>${n1(e.v)} de cada 100 hectáreas`)}/>`;
    r.forEach((e, m) => {
      const y = y0 + 28 + lado + 20 + m * 22, dif = e.n - antes[m].n;
      const num = e.n === 0 && e.v > 0 ? 'menos de 1' : String(e.n);
      s += `<rect x="${x0}" y="${y - 11}" width="13" height="13" rx="3" fill="${G[e.g].c}"/>` + txt(x0 + 20, y, G[e.g].n, { s: 13.5 }) + txt(x0 + lado, y, num + (k && dif ? ` (${dif > 0 ? '+' : '−'}${Math.abs(dif)})` : ''), { a: 'end', b: 1, s: 13.5 });
    });
  });
  return s + '</svg>';
}

/* 2. Áreas apiladas a lo largo de los años */
export function apiladas(t, i, j, w) {
  const ancho = w >= 560, h = ancho ? 340 : 300, L = 8, R = ancho ? 176 : 8, A = 22, B = 30, W = w - L - R, H = h - A - B;
  const x = k => L + k * W / ULT, y = v => A + H - v * H / 100;
  let s = abrir(w, h, `Reparto del territorio ${t.en}, año a año, de ${ANIOS[0]} a ${ANIOS[ULT]}`);
  const ac = ANIOS.map(() => 0), et = [];
  for (const g of GR) {
    const ab = [...ac]; ANIOS.forEach((_, k) => { ac[k] += parte(t, g, k); });
    if (!t.g[g].some(v => v > 0)) continue;
    s += `<path d="M${ac.map((v, k) => `${x(k).toFixed(1)},${y(v).toFixed(1)}`).join('L')}L${ab.map((v, k) => `${x(k).toFixed(1)},${y(v).toFixed(1)}`).reverse().join('L')}Z" fill="${G[g].c}" stroke="#fff" stroke-width="1.5"/>`;
    et.push({ g, y: y((ac[ULT] + ab[ULT]) / 2), v: parte(t, g, ULT) });
  }
  if (i > 0 || j < ULT) {
    if (i > 0) s += `<rect x="${x(0)}" y="${A}" width="${x(i) - x(0)}" height="${H}" fill="#fff" opacity=".55"/>`;
    if (j < ULT) s += `<rect x="${x(j)}" y="${A}" width="${x(ULT) - x(j)}" height="${H}" fill="#fff" opacity=".55"/>`;
  }
  [i, j].forEach(k => { s += `<line x1="${x(k)}" x2="${x(k)}" y1="${A - 6}" y2="${A + H}" stroke="${TINTA}" stroke-width="1.5" stroke-dasharray="4 3"/>`; });
  s += txt(Math.max(L, Math.min(x(i), L + W - 90)), A - 9, String(ANIOS[i]), { s: 12, b: 1, a: i > 2 ? 'middle' : 'start' }) + txt(x(j), A - 9, String(ANIOS[j]), { s: 12, b: 1, a: ancho && j < ULT ? 'middle' : 'end' });
  aniosEje(W).forEach((k, m, l) => { s += txt(x(k), h - 9, String(ANIOS[k]), { s: 12, c: SUAVE, a: m === 0 ? 'start' : m === l.length - 1 ? 'end' : 'middle' }); });
  if (ancho) {
    let pr = A - 12;
    // etiquetas a la derecha, sin encimarse
    const o = [...et].sort((a, b) => a.y - b.y);
    o.forEach(e => { e.p = Math.max(e.y, pr + 19); pr = e.p; });
    const ex = o.length ? o[o.length - 1].p - (A + H + 4) : 0;
    if (ex > 0) for (let m = o.length - 1, tope = A + H + 4; m >= 0; m--) { o[m].p = Math.min(o[m].p, tope); tope = o[m].p - 19; }
    o.forEach(e => {
      s += `<path d="M${x(ULT) + 2},${e.y.toFixed(1)}L${x(ULT) + 9},${e.p.toFixed(1)}" stroke="${G[e.g].c}" stroke-width="2" fill="none"/>` +
        txt(x(ULT) + 13, e.p + 4, `${G[e.g].cor} ${e.v < 0.5 ? '<1' : n0(e.v)} %`, { s: 12.5 });
    });
  }
  ANIOS.forEach((a, k) => {
    const c = W / ULT;
    s += `<rect class="col" x="${(x(k) - c / 2).toFixed(1)}" y="${A}" width="${c.toFixed(1)}" height="${H}" fill="${TINTA}" fill-opacity="0"${tip(`<b>${a}</b>` + GR.filter(g => t.g[g].some(v => v > 0)).map(g => `<i style="background:${G[g].c}"></i>${G[g].n}: ${ha(t.g[g][k])} (${n1(parte(t, g, k))} %)`).join('<br>'))}/>`;
  });
  return s + '</svg>';
}

/* 3. Balance: qué ganó y qué perdió */
export function balance(filas, w, titulo) {
  const an = w >= 560, fh = an ? 46 : 62, h = filas.length * fh + 30, L = an ? 178 : 6, R = 34, m = Math.max(...filas.map(f => Math.abs(f.d)), 1);
  const res = an ? 92 : 78, W = w - L - R, cx = L + W / 2, k = (W / 2 - res) / m;
  let s = abrir(w, h, titulo);
  s += txt(cx - 8, 14, 'Disminuyó', { a: 'end', s: 12, c: BAJA, b: 1 }) + txt(cx + 8, 14, 'Aumentó', { s: 12, c: SUBE, b: 1 }) + `<line x1="${cx}" x2="${cx}" y1="22" y2="${h - 4}" stroke="${EJE}"/>`;
  filas.forEach((f, i) => {
    const y = 26 + i * fh, by = an ? y + 10 : y + 26, l = Math.max(Math.abs(f.d) * k, Math.round(f.d) ? 1.5 : 0), neg = f.d < 0;
    s += `<g${tip(`<b>${esc(f.n)}</b>De ${ha(f.a)} a ${ha(f.b)}<br>Cambio: ${haS(f.d)} (${pctS(f.pct)})<br>${FIR[f.f].l}`)}><rect x="0" y="${y}" width="${w}" height="${fh}" fill="#fff" fill-opacity="0"/>`;
    if (an) s += `<rect x="0" y="${by + 5}" width="13" height="13" rx="3" fill="${f.c}"/>` + txt(20, by + 16, f.n, { s: 13.5 });
    else s += `<rect x="${L}" y="${y + 6}" width="12" height="12" rx="3" fill="${f.c}"/>` + txt(L + 18, y + 17, f.n, { s: 13.5 });
    s += `<rect x="${neg ? cx - l : cx}" y="${by}" width="${l.toFixed(1)}" height="24" rx="4" fill="${neg ? BAJA : SUBE}"${f.f === 'nocon' || f.f === 'peq' ? ' opacity=".42"' : ''}/>`;
    s += txt(neg ? cx - l - 7 : cx + l + 7, by + 17, haS(f.d), { a: neg ? 'end' : 'start', b: 1, s: 13 }) + luz(f.f, w - 18, by - 4) + '</g>';
  });
  return s + '</svg>';
}

/* 4. Barras por ciclo (hectáreas por año, para poder comparar ciclos de distinta duración) */
export function barras(cs, w, titulo) {
  const h = 330, L = 58, R = 6, A = 16, B = cs.length > 14 ? 34 : 52, W = w - L - R, H = h - A - B;
  let a = Math.min(0, ...cs.map(c => c.anual)), b = Math.max(0, ...cs.map(c => c.anual));
  const pad = (b - a || 1) * 0.12; a = a < 0 ? a - pad : 0; b = b > 0 ? b + pad : 0; if (a === b) b = 1;
  const y = v => A + H - (v - a) / (b - a) * H, bw = W / cs.length, an = Math.min(bw - 3, 74);
  let s = abrir(w, h, titulo) + `<defs><pattern id="ry" width="6" height="6" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="${BAJA}" opacity=".3"/><rect width="2.4" height="6" fill="${BAJA}"/></pattern><pattern id="rz" width="6" height="6" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="${SUBE}" opacity=".3"/><rect width="2.4" height="6" fill="${SUBE}"/></pattern></defs>`;
  for (const v of marcas(a, b, 5)) s += `<line x1="${L}" x2="${w - R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="${v === 0 ? EJE : REJA}" stroke-width="${v === 0 ? 1.5 : 1}"/>` + txt(L - 7, y(v) + 4, (v > 0 ? '+' : '') + corto(v), { a: 'end', s: 11.5, c: SUAVE });
  const cada = Math.ceil(cs.length * 40 / W), num = bw > 46;
  cs.forEach((c, k) => {
    const x = L + k * bw + (bw - an) / 2, y0 = y(0), y1 = y(c.anual), neg = c.anual < 0, flojo = c.f === 'nocon' || c.f === 'peq';
    s += `<g${tip(`<b>${c.et ?? `${ANIOS[c.i]}–${ANIOS[c.j]}`}${c.parcial ? ' (ciclo incompleto)' : c.nota ? ` (${c.nota})` : ''}</b>Por año: ${haS(c.anual)}<br>En todo el ciclo: ${haS(c.d)}<br>${FIR[c.f].l}`)}><rect x="${L + k * bw}" y="${A}" width="${bw}" height="${H}" fill="#fff" fill-opacity="0"/><rect x="${x.toFixed(1)}" y="${Math.min(y0, y1).toFixed(1)}" width="${an.toFixed(1)}" height="${Math.max(Math.abs(y1 - y0), 1).toFixed(1)}" rx="${Math.min(4, an / 4)}" fill="${flojo ? `url(#${neg ? 'ry' : 'rz'})` : neg ? BAJA : SUBE}"/></g>`;
    if (num) s += txt(x + an / 2, neg ? y1 + 15 : y1 - 6, (c.anual > 0 ? '+' : '') + corto(c.anual), { a: 'middle', s: 12, b: 1 });
    if (cs.length > 14) { if ((cs.length - 1 - k) % cada === 0) s += txt(x + an / 2, h - 12, String(ANIOS[c.j]), { a: 'middle', s: 11.5, c: SUAVE }); }
    else s += txt(x + an / 2, h - 31, c.et ? (bw > 74 ? c.et : c.et.slice(0, 4)) : bw > 74 ? `${ANIOS[c.i]}–${String(ANIOS[c.j])}` : `${ANIOS[c.i]}`, { a: 'middle', s: bw < 40 ? 10 : 11.5, c: SUAVE }) + (bw > 74 ? '' : txt(x + an / 2, h - 17, c.et ? 'a ' + c.et.slice(5) : `a ${ANIOS[c.j]}`, { a: 'middle', s: bw < 40 ? 9.5 : 11.5, c: SUAVE })) + (c.parcial || c.nota ? txt(x + an / 2, h - 3, c.nota ?? 'incompleto', { a: 'middle', s: bw < 60 ? 9.5 : 11, c: SUAVE }) : '');
  });
  return s + '</svg>';
}

/* 5. Líneas. series: [{n, c, v, dash}] */
export function lineas(series, w, { titulo, fmt = corto, unidad = '', cero = false, ini = 0 }) {
  const an = w >= 620, h = 320, L = 58, R = an ? 168 : 12, A = 16, B = 30, W = w - L - R, H = h - A - B;
  const todo = series.flatMap(s => s.v.slice(ini)); let a = Math.min(...todo), b = Math.max(...todo);
  if (cero) { a = Math.min(0, a); b = Math.max(0, b); } const p = (b - a || Math.abs(b) || 1) * 0.08; a = a >= 0 && a - p < 0 ? 0 : a - (a === 0 ? 0 : p); b += p;
  const x = k => L + (k - ini) * W / (ULT - ini), y = v => A + H - (v - a) / (b - a) * H;
  let s = abrir(w, h, titulo);
  for (const v of marcas(a, b, 5)) s += `<line x1="${L}" x2="${L + W}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="${v === 0 ? EJE : REJA}" stroke-width="${v === 0 ? 1.5 : 1}"/>` + txt(L - 7, y(v) + 4, fmt(v), { a: 'end', s: 11.5, c: SUAVE });
  aniosEje(W).filter(k => k >= ini).forEach((k, m, l) => { s += txt(x(k), h - 9, String(ANIOS[k]), { s: 12, c: SUAVE, a: m === 0 ? 'start' : m === l.length - 1 ? 'end' : 'middle' }); });
  const fin = [];
  for (const q of series) {
    s += `<path d="M${q.v.slice(ini).map((v, k) => `${x(k + ini).toFixed(1)},${y(v).toFixed(1)}`).join('L')}" fill="none" stroke="${q.c}" stroke-width="2.6" stroke-linejoin="round"${q.dash ? ` stroke-dasharray="${q.dash}"` : ''}/><circle cx="${x(ULT)}" cy="${y(q.v[ULT]).toFixed(1)}" r="4.5" fill="${q.c}" stroke="#fff" stroke-width="2"/>`;
    fin.push({ q, y: y(q.v[ULT]) });
  }
  if (an) { let pr = -99; fin.sort((m, n) => m.y - n.y).forEach(e => { e.p = Math.max(e.y, pr + 17); pr = e.p; s += txt(L + W + 12, e.p + 4, e.q.n.length > 22 ? (e.q.cor ?? e.q.n.slice(0, 21) + '…') : e.q.n, { s: 12.5, b: series.length < 5 }); }); }
  const c = W / (ULT - ini);
  for (let k = ini; k <= ULT; k++) s += `<rect class="col" x="${(x(k) - c / 2).toFixed(1)}" y="${A}" width="${c.toFixed(1)}" height="${H}" fill="${TINTA}" fill-opacity="0"${tip(`<b>${ANIOS[k]}</b>` + series.map(q => `<i style="background:${q.c}"></i>${esc(q.n)}: ${fmt(q.v[k])}${unidad}`).join('<br>'))}/>`;
  return s + '</svg>';
}

/* 6. Franjas: una por año */
export function franjas(v, w, titulo) {
  const d = v.slice(1).map((x, k) => x - v[k]), m = Math.max([...d].map(Math.abs).sort((a, b) => a - b)[Math.floor(d.length * 0.9)], 1);
  const h = 132, H = 92, bw = w / d.length; let s = abrir(w, h, titulo);
  d.forEach((q, k) => {
    const f = Math.min(1, Math.abs(q) / m);
    s += `<rect x="${(k * bw).toFixed(2)}" y="0" width="${(bw + 0.4).toFixed(2)}" height="${H}" fill="${mezcla('#eef1f0', q < 0 ? BAJA : SUBE, f)}"${tip(`<b>De ${ANIOS[k]} a ${ANIOS[k + 1]}</b>${haS(q)}`)}/>`;
  });
  aniosEje(w).filter(k => k > 0).forEach(k => { s += txt(k === ULT ? w : (k - 0.5) * bw, h - 22, String(ANIOS[k]), { a: k === ULT ? 'end' : 'middle', s: 12, c: SUAVE }); });
  s += txt(0, h - 4, 'Más naranja: disminuyó más ese año', { s: 12, c: BAJA, b: 1 }) + txt(w, h - 4, w < 480 ? 'Más azul: aumentó' : 'Más azul: aumentó más ese año', { a: 'end', s: 12, c: SUBE, b: 1 });
  return s + '</svg>';
}
export function mezcla(a, b, f) {
  const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), x = p(a), y = p(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * f).toString(16).padStart(2, '0')).join('');
}

/* 7. Clasificación de municipios */
export function escalafon(filas, id, w, titulo, fmt = haS, tono = null) {
  const an = w >= 520, L = an ? 190 : 122, R = 8, fh = 27, h = filas.length * fh + 8, W = w - L - R;
  const a = Math.min(0, ...filas.map(f => f.v)), b = Math.max(0, ...filas.map(f => f.v)), res = 78;
  const izq = a < 0 ? res : 0, der = b > 0 ? res : 0, k = (W - izq - der) / ((b - a) || 1), cx = L + izq - a * k;
  let s = abrir(w, h, titulo) + `<line x1="${cx}" x2="${cx}" y1="2" y2="${h - 2}" stroke="${EJE}"/>`;
  filas.forEach((f, i) => {
    const y = 4 + i * fh, neg = f.v < 0, l = Math.max(Math.abs(f.v) * k, 1), yo = f.id === id;
    s += `<g${tip(`<b>${esc(f.nt ?? f.n)}</b>Puesto ${f.puesto}<br>${esc(f.det ?? fmt(f.v))}`)}>${yo ? `<rect x="0" y="${y - 1}" width="${w}" height="${fh - 1}" rx="5" fill="#fff1cf"/>` : `<rect x="0" y="${y}" width="${w}" height="${fh}" fill="#fff" fill-opacity="0"/>`}` +
      txt(6, y + 17, `${f.puesto}. ${f.n.length > (an ? 24 : 14) ? f.n.slice(0, an ? 23 : 13) + '…' : f.n}`, { s: 12.5, b: yo }) +
      `<rect x="${(neg ? cx - l : cx).toFixed(1)}" y="${y + 4}" width="${l.toFixed(1)}" height="17" rx="3.5" fill="${tono ?? (neg ? BAJA : SUBE)}"${yo || tono ? '' : ' opacity=".62"'}/>` + txt(neg ? cx - l - 5 : cx + l + 5, y + 17, fmt(f.v), { a: neg ? 'end' : 'start', s: 12, b: yo }) + '</g>';
  });
  return s + '</svg>';
}

/* 8. Puntos: tamaño del cambio frente a su intensidad */
export function puntos(filas, id, w, titulo) {
  const h = 360, L = 62, R = 14, A = 18, B = 44, W = w - L - R, H = h - A - B;
  const e = (k) => { let a = Math.min(0, ...filas.map(f => f[k])), b = Math.max(0, ...filas.map(f => f[k])); const p = (b - a || 1) * 0.08; return [a - (a < 0 ? p : 0), b + p]; };
  const [xa, xb] = e('pct'), [ya, yb] = e('d'), x = v => L + (v - xa) / (xb - xa) * W, y = v => A + H - (v - ya) / (yb - ya) * H;
  let s = abrir(w, h, titulo);
  for (const v of marcas(ya, yb, 5)) s += `<line x1="${L}" x2="${w - R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="${v === 0 ? EJE : REJA}"/>` + txt(L - 7, y(v) + 4, (v > 0 ? '+' : '') + corto(v), { a: 'end', s: 11.5, c: SUAVE });
  for (const v of marcas(xa, xb, w < 480 ? 4 : 7)) s += `<line x1="${x(v).toFixed(1)}" x2="${x(v).toFixed(1)}" y1="${A}" y2="${A + H}" stroke="${v === 0 ? EJE : REJA}"/>` + txt(x(v), A + H + 17, `${v > 0 ? '+' : v < 0 ? '−' : ''}${n0(v)} %`, { a: 'middle', s: 11.5, c: SUAVE });
  s += txt(L + W, h - 6, 'Cambio frente a lo que había al comienzo (%)', { a: 'end', s: 12, c: SUAVE }) + txt(4, 12, 'Hectáreas', { s: 12, c: SUAVE });
  for (const f of [...filas].sort((a, b) => (a.id === id) - (b.id === id))) {
    const yo = f.id === id;
    s += `<circle cx="${x(f.pct).toFixed(1)}" cy="${y(f.d).toFixed(1)}" r="${yo ? 8 : 5.5}" fill="${yo ? '#e8930c' : '#5b8f86'}" fill-opacity="${yo ? 1 : 0.6}" stroke="#fff" stroke-width="1.5"${tip(`<b>${esc(f.n)}</b>${haS(f.d)}<br>${pctS(f.pct)}`)}/>`;
    if (yo) { const iz = x(f.pct) > L + W * 0.65; s += txt(x(f.pct) + (iz ? -13 : 13), y(f.d) + 5, f.n, { a: iz ? 'end' : 'start', b: 1, s: 13.5 }); }
  }
  return s + '</svg>';
}

/* 9. Línea mínima para tablas */
export function chispa(v, c) {
  const a = Math.min(...v), b = Math.max(...v), W = 92, H = 24, r = b - a || 1;
  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M${v.map((q, k) => `${(k * (W - 6) / ULT + 1).toFixed(1)},${(H - 3 - (q - a) / r * (H - 6)).toFixed(1)}`).join('L')}" fill="none" stroke="${c}" stroke-width="2"/><circle cx="${W - 5}" cy="${(H - 3 - (v[ULT] - a) / r * (H - 6)).toFixed(1)}" r="2.8" fill="${c}"/></svg>`;
}

/* 10. Qué se convirtió en qué (solo las hectáreas que cambiaron) */
export function flujo(m, i, j, w, titulo) {
  const an = w >= 560, L = an ? 176 : 108, h = an ? 380 : 400, A = 30, B = 8, gap = 14, bw = 15;
  const pares = Object.entries(m).filter(([k, v]) => k[0] !== k[1] && v > 0), tot = pares.reduce((s, [, v]) => s + v, 0) || 1;
  const sum = (k, g) => pares.reduce((s, [q, v]) => s + (q[k] === g ? v : 0), 0);
  const lado = k => { const n = GR.filter(g => sum(k, g) > 0).map(g => ({ g, v: sum(k, g) })), H = h - A - B - gap * Math.max(n.length - 1, 0), e = H / tot; let y = A; n.forEach(o => { o.y = y; o.h = o.v * e; o.u = y; y += o.h + gap; }); return { n, e }; };
  const o = lado(0), d = lado(1), x0 = L, x1 = w - L - bw;
  let s = abrir(w, h, titulo) + txt(x0 + bw, 15, `Era en ${ANIOS[i]}`, { b: 1, a: an ? 'end' : 'middle' }) + txt(x1, 15, `Es en ${ANIOS[j]}`, { b: 1, a: an ? 'start' : 'middle' });
  for (const a of o.n) for (const b of d.n) {
    const v = m[a.g + b.g] ?? 0; if (a.g === b.g || !v) continue;
    const ha0 = v * o.e, hb = v * d.e, xa = x0 + bw, xm = (xa + x1) / 2;
    s += `<path class="cinta" d="M${xa},${a.u.toFixed(1)}C${xm},${a.u.toFixed(1)} ${xm},${b.u.toFixed(1)} ${x1},${b.u.toFixed(1)}v${hb.toFixed(1)}C${xm},${(b.u + hb).toFixed(1)} ${xm},${(a.u + ha0).toFixed(1)} ${xa},${(a.u + ha0).toFixed(1)}Z" fill="${G[a.g].c}" fill-opacity=".45"${tip(`<b>${G[a.g].n} → ${G[b.g].n.toLowerCase()}</b>${ha(v)}<br>${n1(v / tot * 100)} % de lo que cambió`)}/>`;
    a.u += ha0; b.u += hb;
  }
  const rot = (l, x, a) => { // etiquetas con separación mínima
    let p = A - 40; const q = l.map(n => ({ n, y: n.y + n.h / 2 })); q.forEach(e => { e.p = Math.max(e.y, p + 31); p = e.p; });
    for (let k = q.length - 1, t = h - 16; k >= 0; k--) { q[k].p = Math.min(q[k].p, t); t = q[k].p - 31; }
    q.forEach(({ n, p }) => { s += `<rect x="${x === 0 ? x0 : x1}" y="${n.y.toFixed(1)}" width="${bw}" height="${Math.max(n.h, 1.5).toFixed(1)}" rx="3" fill="${G[n.g].c}"/>` + txt(x === 0 ? x0 - 9 : x1 + bw + 9, p, G[n.g].cor, { a, s: an ? 13.5 : 11.5, b: 1 }) + txt(x === 0 ? x0 - 9 : x1 + bw + 9, p + 15, ha(n.v), { a, s: an ? 12.5 : 11, c: SUAVE }); });
  };
  rot(o.n, 0, 'end'); rot(d.n, 1, 'start');
  return s + '</svg>';
}

/* 11. Lo que se perdió y lo que se ganó, por separado, en cada quinquenio */
export function brutas(fs, w, titulo) {
  const an = w >= 520, h = 340, L = 58, R = 6, A = 30, B = 42, W = w - L - R, H = h - A - B;
  const mg = Math.max(...fs.map(f => f.gana), 1), mp = Math.max(...fs.map(f => f.pierde), 1), a = -mp * 1.14, b = mg * 1.14, y = v => A + H - (v - a) / (b - a) * H, bw = W / fs.length, x0 = Math.min(bw - 8, 64);
  let s = abrir(w, h, titulo) + txt(L, 14, 'Se ganó', { s: 12.5, b: 1, c: SUBE }) + txt(L + 62, 14, 'Se perdió', { s: 12.5, b: 1, c: BAJA }) + `<rect x="${L + 134}" y="8" width="18" height="4" rx="2" fill="${TINTA}"/>` + txt(L + 157, 14, 'Saldo', { s: 12.5, b: 1 });
  for (const v of marcas(a, b, 5)) s += `<line x1="${L}" x2="${w - R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="${v === 0 ? EJE : REJA}" stroke-width="${v === 0 ? 1.5 : 1}"/>` + txt(L - 7, y(v) + 4, (v > 0 ? '+' : '') + corto(v), { a: 'end', s: 11.5, c: SUAVE });
  fs.forEach((f, k) => {
    const x = L + k * bw + (bw - x0) / 2, e = `${ANIOS[f.i]}–${ANIOS[f.j]}`;
    s += `<g${tip(`<b>${e}</b>Se ganó: ${ha(f.gana)}<br>Se perdió: ${ha(f.pierde)}<br>Saldo: ${haS(f.neto)}`)}><rect x="${L + k * bw}" y="${A}" width="${bw}" height="${H}" fill="#fff" fill-opacity="0"/><rect x="${x.toFixed(1)}" y="${y(f.gana).toFixed(1)}" width="${x0.toFixed(1)}" height="${Math.max(y(0) - y(f.gana), 1).toFixed(1)}" rx="4" fill="${SUBE}"/><rect x="${x.toFixed(1)}" y="${y(0).toFixed(1)}" width="${x0.toFixed(1)}" height="${Math.max(y(-f.pierde) - y(0), 1).toFixed(1)}" rx="4" fill="${BAJA}"/><rect x="${(x - 4).toFixed(1)}" y="${(y(f.neto) - 2.5).toFixed(1)}" width="${(x0 + 8).toFixed(1)}" height="5" rx="2.5" fill="${TINTA}" stroke="#fff" stroke-width="1.4"/></g>`;
    if (bw > 48) s += txt(x + x0 / 2, y(f.gana) - 6, '+' + corto(f.gana), { a: 'middle', s: 11.5 }) + txt(x + x0 / 2, y(-f.pierde) + 15, corto(-f.pierde), { a: 'middle', s: 11.5 });
    s += bw > 74 ? txt(x + x0 / 2, h - 14, e, { a: 'middle', s: 11.5, c: SUAVE }) : txt(x + x0 / 2, h - 24, String(ANIOS[f.i]), { a: 'middle', s: an ? 11 : 10, c: SUAVE }) + txt(x + x0 / 2, h - 10, `a ${ANIOS[f.j]}`, { a: 'middle', s: an ? 11 : 10, c: SUAVE });
  });
  return s + '</svg>';
}

/* 12. Meta: historia, camino actual y camino con la meta */
export function camino(v, m, w, titulo, color, plan) {
  const an = w >= 560, h = 330, L = 62, R = an ? 158 : 16, A = 22, B = 30, W = w - L - R, H = h - A - B, ini = ULT - 20, a0 = ANIOS[ini], a1 = plan.fin;
  const todo = [...v.slice(ini), m.igual, m.con, m.hoy + m.aMin * (a1 - ANIOS[ULT])]; let a = Math.min(...todo), b = Math.max(...todo); const p = (b - a || 1) * 0.14; a = Math.max(0, a - p); b += p;
  const x = t => L + (t - a0) * W / (a1 - a0), y = q => A + H - (q - a) / (b - a) * H, y0 = ANIOS[ULT], y1 = plan.ini - 1;
  let s = abrir(w, h, titulo) + `<rect x="${x(plan.ini - 0.5).toFixed(1)}" y="${A - 14}" width="${(x(a1) - x(plan.ini - 0.5)).toFixed(1)}" height="${H + 14}" fill="#fff4d6"/>` + txt((x(plan.ini - 0.5) + x(a1)) / 2, A - 3, an ? `${plan.ini}–${a1}` : '', { a: 'middle', s: 11.5, b: 1 });
  for (const q of marcas(a, b, 5)) s += `<line x1="${L}" x2="${L + W}" y1="${y(q).toFixed(1)}" y2="${y(q).toFixed(1)}" stroke="${REJA}"/>` + txt(L - 7, y(q) + 4, corto(q), { a: 'end', s: 11.5, c: SUAVE });
  [a0, 2010, 2015, 2020, 2025, a1].filter((t, k, l) => l.indexOf(t) === k && (an || t !== 2010)).forEach(t => { s += txt(x(t), h - 9, String(t), { a: t === a1 ? 'end' : t === a0 ? 'start' : 'middle', s: 12, c: SUAVE }); });
  s += `<path d="M${x(y0)},${y(m.hoy)}L${x(a1)},${y(m.hoy + m.aMax * (a1 - y0))}L${x(a1)},${y(m.hoy + m.aMin * (a1 - y0))}Z" fill="${BAJA}" opacity=".13"/>`;
  s += `<path d="M${v.slice(ini).map((q, k) => `${x(a0 + k).toFixed(1)},${y(q).toFixed(1)}`).join('L')}" fill="none" stroke="${color}" stroke-width="3"/>`;
  s += `<path d="M${x(y0)},${y(m.hoy)}L${x(a1)},${y(m.igual)}" fill="none" stroke="${BAJA}" stroke-width="2.6" stroke-dasharray="7 5"/><path d="M${x(y1)},${y(m.base)}L${x(a1)},${y(m.con)}" fill="none" stroke="${SUBE}" stroke-width="3"/>`;
  s += `<circle cx="${x(y0)}" cy="${y(m.hoy)}" r="5" fill="${color}" stroke="#fff" stroke-width="2"/><circle cx="${x(a1)}" cy="${y(m.igual)}" r="5" fill="${BAJA}" stroke="#fff" stroke-width="2"/><circle cx="${x(a1)}" cy="${y(m.con)}" r="5" fill="${SUBE}" stroke="#fff" stroke-width="2"/>`;
  if (an) { let q1 = y(m.con), q2 = y(m.igual); if (q2 - q1 < 36) { const c = (q1 + q2) / 2; q1 = c - 18; q2 = c + 18; } q2 = Math.min(q2, h - 24); q1 = Math.min(q1, q2 - 36); s += txt(L + W + 13, q1 - 1, 'Con la meta', { s: 12.5, b: 1 }) + txt(L + W + 13, q1 + 14, ha(m.con), { s: 12.5, c: SUAVE }) + txt(L + W + 13, q2 - 1, 'Si todo sigue igual', { s: 12.5, b: 1 }) + txt(L + W + 13, q2 + 14, ha(m.igual), { s: 12.5, c: SUAVE }); }
  return s + '</svg>';
}

/* 13. Prueba de años vecinos: valor calculado y rango */
export function rangos(fs, w, titulo) {
  const an = w >= 520, fh = an ? 40 : 56, L = an ? 190 : 8, R = 84, h = fs.length * fh + 34, W = w - L - R, a = Math.min(0, ...fs.map(f => f.min)), b = Math.max(0, ...fs.map(f => f.max)), p = (b - a || 1) * 0.05, x = v => L + (v - a + p) / (b - a + 2 * p) * W;
  let s = abrir(w, h, titulo);
  for (const v of marcas(a, b, an ? 6 : 4)) s += `<line x1="${x(v).toFixed(1)}" x2="${x(v).toFixed(1)}" y1="4" y2="${h - 24}" stroke="${v === 0 ? EJE : REJA}" stroke-width="${v === 0 ? 1.6 : 1}"/>` + txt(x(v), h - 8, (v > 0 ? '+' : '') + corto(v), { a: 'middle', s: 11.5, c: SUAVE });
  fs.forEach((f, k) => {
    const y = 4 + k * fh + (an ? fh / 2 : fh - 18);
    s += `<g${tip(`<b>${esc(f.n)}</b>Cambio: ${haS(f.d)}<br>Probando años vecinos: de ${haS(f.min)} a ${haS(f.max)}<br>${f.igual} de ${f.k} pruebas dan el mismo sentido`)}><rect x="0" y="${4 + k * fh}" width="${w}" height="${fh}" fill="#fff" fill-opacity="0"/>${txt(an ? 0 : L, an ? y + 4 : y - 18, f.n, { s: 13 })}<rect x="${x(f.min).toFixed(1)}" y="${y - 5}" width="${Math.max(x(f.max) - x(f.min), 2).toFixed(1)}" height="10" rx="5" fill="${f.c}" opacity=".32"/><circle cx="${x(f.d).toFixed(1)}" cy="${y}" r="6.5" fill="${f.c}" stroke="#fff" stroke-width="2"/>${txt(w - 8, y + 4, `${f.igual} de ${f.k}`, { a: 'end', s: 12.5, b: 1 })}</g>`;
  });
  return s + '</svg>';
}

/* 14. Parte natural y parte transformada, una barra por territorio */
export function partes(fs, w, titulo) {
  const fh = 34, L = w >= 560 ? 210 : 118, h = fs.length * fh + 6, W = w - L - 4; let s = abrir(w, h, titulo);
  fs.forEach((f, k) => { let x = L; const y = 3 + k * fh; s += txt(0, y + 18, f.n.length > (w >= 560 ? 28 : 15) ? f.n.slice(0, w >= 560 ? 27 : 14) + '…' : f.n, { s: 12.5, b: f.yo });
    for (const g of GR) { const v = f.p[g], l = v * W / 100; if (l <= 0) continue; s += `<rect x="${x.toFixed(1)}" y="${y}" width="${Math.max(l - 1, 0.4).toFixed(1)}" height="25" rx="2.5" fill="${G[g].c}"${tip(`<b>${esc(f.n)}</b>${G[g].n}: ${n1(v)} %`)}/>`; if (l > 40) s += `<text x="${(x + l / 2).toFixed(1)}" y="${y + 17}" font-size="12" font-weight="700" text-anchor="middle" fill="${g === '2' || g === '3' ? '#1d1500' : '#fff'}" pointer-events="none">${n0(v)} %</text>`; x += l; } });
  return s + '</svg>';
}
