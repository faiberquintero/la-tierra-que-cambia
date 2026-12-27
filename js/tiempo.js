// Máquina del tiempo: el cambio año por año dentro del mapa del territorio, con los cien cuadros y la franja de los cuarenta cambios.
// La misma vista se puede guardar como un video corto para compartir por celular.
import { T, G, GR, CLASES, FIR, ANIOS, ULT, COLECCION, AUTOR, VISOR, SUBE, BAJA, cto, serie, parte, cambio, firmeza, cien, ha, haS, n0, n1, esc, mayus } from './nucleo.js';
import { luzSVG, mezcla } from './graficas.js';
import { mapaDepto, mapaPais, colorCambio, leyenda } from './mapas.js';

const conMapa = t => t.nivel === 'pais' || (t.dc && !t.ind && !t.resto);
const cuadros = (t, k) => cien(t, k).flatMap(e => Array(e.n).fill(G[e.g].c));
function saltos(t, g) { const v = serie(t, g), d = v.slice(1).map((x, k) => x - v[k]), m = Math.max([...d].map(Math.abs).sort((a, b) => a - b)[Math.floor(d.length * 0.9)], 1); return d.map(q => ({ d: q, c: mezcla('#e9eeec', q < 0 ? BAJA : SUBE, Math.min(1, Math.abs(q) / m)) })); }

/* ---------- en la página ---------- */
export function maquinaHTML(t, g, a, k) {
  const s = saltos(t, g), mapa = conMapa(t) ? t.nivel === 'pais' ? mapaPais({ modo: 'cambio', g, i: a, j: k }, 'Colombia') : mapaDepto(t.dc, t.id, { modo: 'cambio', g, i: a, j: k }, 620, 460) : '';
  return `<section class="maquina" id="maquina"><div class="mq-mapa${mapa ? '' : ' sin'}">${mapa || `<p>MapBiomas publica las cifras de este territorio, pero este visor no tiene su límite para dibujarlo. Abajo puedes ver pasar los años con los cien cuadros.</p>`}</div>
    <div class="mq-lado"><output class="mq-anio" id="mq-anio"></output><p class="mq-num"><b id="mq-ha"></b><span id="mq-pt"></span></p><p class="mq-dif" id="mq-dif"></p><div class="mq-100" id="mq-100" role="img" aria-label="Cien cuadros con el reparto del territorio">${'<i></i>'.repeat(100)}</div><ul class="mq-ley">${GR.map(q => `<li><i style="background:${G[q].c}"></i>${G[q].cor ?? G[q].n} <b data-c="${q}"></b></li>`).join('')}</ul></div>
    <div class="mq-pie"><div class="mq-franja" id="mq-franja"><span class="mq-aguja" id="mq-aguja"></span><button type="button" data-anio="0" aria-label="Ir a ${ANIOS[0]}" class="ini"></button>${s.map((x, q) => `<button type="button" data-anio="${q + 1}" style="background:${x.c}" aria-label="${ANIOS[q + 1]}: ${haS(x.d)} frente a ${ANIOS[q]}" data-tip="${esc(`<b>De ${ANIOS[q]} a ${ANIOS[q + 1]}</b>${haS(x.d)}`)}" tabindex="-1"></button>`).join('')}</div>
      <div class="linea-t"><button type="button" class="boton" id="mq-play">Ver pasar los años</button><input type="range" id="mq-y" min="0" max="${ULT}" value="${k}" aria-label="Año"></div>
      <p class="mq-txt">Cada franja es un año. Naranja: ${G[g].a} ${G[g].pl ? 'disminuyeron' : 'disminuyó'} frente al año anterior. Azul: ${G[g].pl ? 'aumentaron' : 'aumentó'}. Toca una franja para ir a ese año.</p>${mapa ? leyenda('cambio', g).replace('de cada 100 hectáreas del municipio', `de cada 100 hectáreas del municipio, desde ${ANIOS[a]} hasta el año que ves`) : ''}</div></section>`;
}
export function moverMaquina(r, t, g, a, k) {
  const q = s => r.querySelector(s), v = serie(t, g), d = v[k] - v[a]; if (!q('#mq-anio')) return;
  r.querySelectorAll('.mq-mapa path[data-m]').forEach(e => { const m = T(e.dataset.m); if (m) e.setAttribute('fill', colorCambio(parte(m, g, k) - parte(m, g, a), g)); });
  q('#mq-anio').textContent = ANIOS[k]; q('#mq-ha').textContent = ha(v[k]); q('#mq-pt').textContent = ` de ${G[g].n.toLowerCase()}, ${n1(parte(t, g, k))} de cada 100`;
  const f = k === a ? null : k > a ? firmeza(t, g, a, k) : firmeza(t, g, k, a); q('#mq-dif').innerHTML = k === a ? `Año de partida` : `${luzSVG(f, 0.75)}<span><b style="color:${d < 0 ? BAJA : SUBE}">${haS(d)}</b> frente a ${ANIOS[a]}. ${FIR[f].l}.</span>`;
  const c = cuadros(t, k); r.querySelectorAll('#mq-100 i').forEach((e, n) => { e.style.background = c[n]; }); const p = Object.fromEntries(cien(t, k).map(e => [e.g, e.n])); r.querySelectorAll('.mq-ley b').forEach(e => { e.textContent = p[e.dataset.c]; });
  q('#mq-aguja').style.left = `${(k + 0.5) / (ULT + 1) * 100}%`; q('#mq-y').value = k;
}

/* ---------- video ---------- */
const VW = 720, VH = 1280, tx = (x, y, s, z, o = {}) => `<text x="${x}" y="${y}" font-size="${z}" fill="${o.c ?? '#17342c'}"${o.b ? ' font-weight="700"' : ''} text-anchor="${o.a ?? 'start'}">${esc(s)}</text>`;
function fondo(t, g, a) {
  const s = saltos(t, g), n = t.nivel === 'pais' ? 'Colombia' : t.nombre, z = n.length > 34 ? 30 : n.length > 24 ? 38 : 48;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VW} ${VH}" width="${VW}" height="${VH}" font-family="Arial,Helvetica,sans-serif"><rect width="${VW}" height="${VH}" fill="#fff"/><rect width="${VW}" height="150" fill="#0f3d2e"/>${GR.map((q, k) => `<rect x="${k * VW / 5}" y="150" width="${VW / 5}" height="8" fill="${G[q].c}"/>`).join('')}${tx(40, 78, n, z, { c: '#fff', b: 1 })}${tx(40, 122, `${G[g].n}: el cambio desde ${ANIOS[a]}`, 25, { c: '#cfe2d9' })}
    ${s.map((x, k) => `<rect x="${40 + (k + 1) * 640 / (ULT + 1)}" y="1096" width="${640 / (ULT + 1) + 0.6}" height="54" fill="${x.c}"/>`).join('')}<rect x="40" y="1096" width="${640 / (ULT + 1)}" height="54" fill="#d5e2dc"/>${tx(40, 1184, String(ANIOS[0]), 20, { c: '#51665f' })}${tx(680, 1184, String(ANIOS[ULT]), 20, { c: '#51665f', a: 'end' })}${tx(360, 1184, 'Naranja: disminuyó ese año. Azul: aumentó.', 20, { c: '#51665f', a: 'middle' })}
    <rect y="1204" width="${VW}" height="76" fill="#eef5f1"/>${tx(40, 1235, `Datos: MapBiomas Colombia, ${COLECCION.nombre}. Visor «${VISOR.nombre}».`, 18.5)}${tx(40, 1262, VISOR.enlace.replace(/^https?:\/\//, ''), 18.5, { c: '#1a5c86', b: 1 })}</svg>`;
}
const imagen = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('No se pudo dibujar el cuadro')); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); });
async function cuadro(x, F, t, g, a, k) {
  x.drawImage(F, 0, 0, VW, VH); const v = serie(t, g), d = v[k] - v[a], letra = (s, px, py, z, c = '#17342c', b = true, al = 'left') => { x.font = `${b ? 700 : 400} ${z}px Arial,Helvetica,sans-serif`; x.fillStyle = c; x.textAlign = al; x.fillText(s, px, py); };
  letra(String(ANIOS[k]), 40, 268, 100, '#0f3d2e'); letra(`${ha(v[k])}`.replace(/\u00a0/g, ' '), 680, 222, 40, '#17342c', true, 'right'); letra(k === a ? 'año de partida' : `${haS(d)}`.replace(/\u00a0/g, ' ') + ` desde ${ANIOS[a]}`, 680, 264, 27, k === a ? '#51665f' : d < 0 ? BAJA : SUBE, true, 'right');
  if (conMapa(t)) { const m = { modo: 'cambio', g, i: a, j: k }, s = t.nivel === 'pais' ? mapaPais(m, '').replace('<svg ', '<svg width="620" height="760" ') : mapaDepto(t.dc, t.id, m, 640, 520), i = await imagen(s), r = Math.min(640 / i.width, 520 / i.height); x.drawImage(i, 40 + (640 - i.width * r) / 2, 292 + (520 - i.height * r) / 2, i.width * r, i.height * r); }
  const c = cuadros(t, k), z = conMapa(t) ? 22 : 40, x0 = 40, y0 = conMapa(t) ? 838 : 330; c.forEach((q, n) => { x.fillStyle = q; x.fillRect(x0 + (n % 10) * z, y0 + Math.floor(n / 10) * z, z - 2, z - 2); });
  const e = cien(t, k), lx = conMapa(t) ? 300 : 40, ly = conMapa(t) ? 862 : 800; letra('De cada 100 hectáreas:', lx, ly - 8, 22, '#51665f', false); e.forEach((q, n) => { x.fillStyle = G[q.g].c; x.fillRect(lx, ly + 12 + n * 37, 22, 22); letra(`${q.n}`, lx + 74, ly + 31 + n * 37, 25, '#17342c', true, 'right'); letra(G[q.g].n, lx + 88, ly + 31 + n * 37, 23, '#17342c', false); });
  const w = 640 / (ULT + 1); x.strokeStyle = '#17342c'; x.lineWidth = 5; x.strokeRect(40 + k * w, 1090, w, 66);
}
export const TIPOVIDEO = () => typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream ? null : ['video/mp4;codecs=avc1.42E01F', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(q => MediaRecorder.isTypeSupported(q)) ?? null;
// Primero se preparan los 41 cuadros y luego se graban en tiempo real: unos doce segundos.
export async function grabar(t, g, a, avance = () => {}) {
  const tipo = TIPOVIDEO(); if (!tipo) throw new Error('Este navegador no puede crear videos');
  const F = await imagen(fondo(t, g, a)), cs = []; for (let k = a; k <= ULT; k++) { avance(`Preparando el año ${ANIOS[k]}`); const c = document.createElement('canvas'); c.width = VW; c.height = VH; await cuadro(c.getContext('2d'), F, t, g, a, k); cs.push(c); await new Promise(r => setTimeout(r)); }
  const L = document.createElement('canvas'); L.width = VW; L.height = VH; const x = L.getContext('2d'); x.drawImage(cs[0], 0, 0); const M = new MediaRecorder(L.captureStream(25), { mimeType: tipo, videoBitsPerSecond: 3.5e6 }), p = []; M.ondataavailable = e => e.data.size && p.push(e.data); const fin = new Promise(r => { M.onstop = r; });
  const paso = Math.max(190, Math.min(420, 9000 / cs.length)), t0 = performance.now(), dur = 900 + cs.length * paso + 2200; M.start(); avance('Grabando el video. No cierres esta pestaña.');
  await new Promise(r => { const q = setInterval(() => { const ms = performance.now() - t0, n = Math.max(0, Math.min(cs.length - 1, Math.floor((ms - 900) / paso))); x.drawImage(cs[n], 0, 0); x.fillStyle = ms % 80 < 40 ? '#eef5f1' : '#eef5f0'; x.fillRect(VW - 3, VH - 3, 2, 2); if (ms > dur) { clearInterval(q); r(); } }, 40); });
  M.stop(); await fin; const ext = tipo.includes('mp4') ? 'mp4' : 'webm'; return { ext, datos: new Blob(p, { type: tipo.split(';')[0] }) };
}
