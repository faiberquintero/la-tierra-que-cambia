// Textos automáticos: explican cada gráfica con las cifras del territorio elegido.
// La página y el informe usan estas mismas fichas, así nunca dicen cosas distintas.
import { TEC, G, GR, ANIOS, ULT, CLASES, FIR, COLECCION, AUTOR, VISOR, TIPOS, ZONAS, RUMBOS, GOBIERNOS, PLAN, DEP, T, cto, delDep, cambio, ciclos, parte, cien, serie, vaDe, firmeza, tasa, rango, rumbo, brutas, meta, hayTrans, detTrans, ha, haPar, haS, n0, n1, pctS, corto, canchas, mayus, signo } from './nucleo.js';
import * as C from './graficas.js';
import { mapaDecadas, fuenteMapa } from './mapas.js';

const y = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1];
const v = (g, s, p) => G[g].pl ? p : s;
export const per = (i, j) => `entre ${ANIOS[i]} y ${ANIOS[j]}`;
export const nomPer = (i, j) => j === ULT && i === 0 ? `Todo el periodo (${ANIOS[0]}–${ANIOS[ULT]})` : j === ULT ? `Los últimos ${j - i} años (${ANIOS[i]}–${ANIOS[j]})`.replace('Los últimos 1 años', 'El último año') : `De ${ANIOS[i]} a ${ANIOS[j]}`;
const minus = s => s.charAt(0).toLowerCase() + s.slice(1);
const aprox = d => !TEC && Math.abs(d) >= 5 ? `, unas ${canchas(d)} canchas de fútbol` : '';
const cierre = {
  firme: 'El dato es firme: supera con claridad el vaivén normal de las mediciones.',
  cuidado: 'Es un dato para tomar con cuidado: supera por poco el vaivén normal de las mediciones, se invierte al mover un año las fechas o es muy reciente.',
  nocon: 'La diferencia no se distingue bien del vaivén normal de las mediciones, así que no alcanza para afirmar que hubo un cambio.',
  peq: 'Es un área muy pequeña para medirla bien desde un satélite.',
};

const cierreTec = { firme: 'Cambio sólido: supera tres veces el ruido interanual de la serie.', cuidado: 'Cambio indicativo: está entre 1,5 y 3 veces el ruido interanual, no conserva el signo en la prueba de años vecinos o es muy reciente.', nocon: 'Cambio no concluyente: no se distingue del ruido interanual o no conserva el signo en la prueba de años vecinos.', peq: 'Área menor de 50 ha: no evaluable.' };
export function frase(t, g, i, j, conCierre = true) {
  const c = cambio(t, g, i, j), [ha1, ha2] = haPar(c.a, c.b);
  if (c.a < 0.5 && c.b < 0.5) return `MapBiomas no registra ${G[g].n.toLowerCase()} ${t.en} ${per(i, j)}.`;
  let s = Math.round(c.d) === 0
    ? `${mayus(G[g].a)} se ${v(g, 'mantuvo', 'mantuvieron')} casi igual ${per(i, j)}: ${ha(c.b)}.`
    : `${mayus(G[g].a)} ${v(g, 'pasó', 'pasaron')} de ${ha1} en ${ANIOS[i]} a ${ha2} en ${ANIOS[j]}. Son ${ha(c.d)} ${c.d > 0 ? 'más' : 'menos'}${c.pct !== null && Math.abs(c.pct) < 1000 ? ` (${pctS(c.pct)})` : ''}${aprox(c.d)}.`;
  return conCierre ? s + ' ' + (TEC ? cierreTec[c.f] : cierre[c.f]) : s;
}
export function composicion(t, k) {
  const l = cien(t, k).filter(e => e.n >= 1).sort((a, b) => b.n - a.n);
  return `En ${ANIOS[k]}, de cada 100 hectáreas ${t.en}, ${y(l.map(e => `${e.n} ${e.n === 1 ? 'era' : 'eran'} de ${G[e.g].n.toLowerCase()}`))}.`;
}
export function resumen(t, i, j) {
  const cs = GR.map(g => cambio(t, g, i, j)).filter(c => c.f !== 'peq'), ok = cs.filter(c => c.f !== 'nocon');
  const p = [composicion(t, j)];
  const baja = [...ok].sort((a, b) => a.d - b.d)[0], sube = [...ok].sort((a, b) => b.d - a.d)[0];
  if (!ok.length) p.push(`${mayus(per(i, j))} no se ve ningún cambio que supere el vaivén normal de los datos.`);
  else {
    if (baja && baja.d < 0) p.push(`Lo que más disminuyó ${per(i, j)}: ${minus(frase(t, baja.q, i, j))}`);
    if (sube && sube.d > 0) p.push(`Lo que más aumentó: ${minus(frase(t, sube.q, i, j))}`);
  }
  const N = t.g.N, d = N[j] - N[i], f = firmeza(t, 'N', i, j);
  if (f === 'firme' || f === 'cuidado') p.push(`Si se suman bosques y otra vegetación natural, el saldo es de ${haS(d)} ${per(i, j)}.`);
  return p;
}

/* ---------- fichas de cada gráfica ---------- */
const color = q => G[q[0]].c;
export const nomQ = q => q.includes('.') ? CLASES[q][0] : G[q].n;

export const figCuadritos = (t, i, j) => ({
  id: 'cuadritos', tit: TEC ? `Composición porcentual, ${ANIOS[i]} y ${ANIOS[j]}` : 'De cada 100 hectáreas', svg: w => C.cuadritos(t, i, j, w), W: 720,
  que: `Todo el territorio dibujado como 100 cuadritos iguales. A un lado está ${ANIOS[i]} y al otro ${ANIOS[j]}.`,
  como: 'Cada cuadrito vale 1 de cada 100 hectáreas. Si un color ocupa más cuadritos en el segundo dibujo, esa cobertura creció.',
  dice: composicion(t, i) + ' ' + composicion(t, j),
  tec: `Porcentajes sobre el área mapeada (${ha(t.total[j])}), redondeados por restos mayores para que sumen 100. Categorías de nivel 1 de la leyenda de MapBiomas.`,
});
export function figFlujo(t, i, j) {
  const m = hayTrans(t, i, j); if (!m) return null;
  const p = Object.entries(m).filter(([k]) => k[0] !== k[1]).sort((a, b) => b[1] - a[1]), tot = p.reduce((s, [, x]) => s + x, 0);
  if (tot < 50) return null;
  const nom = ([k, x]) => `${ha(x)} pasaron de ${G[k[0]].n.toLowerCase()} a ${G[k[1]].n.toLowerCase()}`, a = m['13'] ?? 0, b = m['31'] ?? 0;
  return {
    id: 'flujo', tit: `${TEC ? 'Transiciones entre categorías' : 'Qué se convirtió en qué'}, ${ANIOS[i]}–${ANIOS[j]}`, svg: w => C.flujo(m, i, j, w, `Transiciones ${t.en} ${per(i, j)}`), W: 720,
    que: 'Solo las hectáreas que cambiaron de una cobertura a otra. A la izquierda, lo que eran; a la derecha, lo que son.',
    como: 'Sigue cada cinta de izquierda a derecha. Entre más ancha, más hectáreas hicieron ese paso. El color es el de la cobertura de origen.',
    dice: `Cambiaron de cobertura ${ha(tot)}, ${n1(tot / t.total[j] * 100)} de cada 100 hectáreas. ${a + b >= 50 ? `${ha(a)} pasaron de ${G[1].n.toLowerCase()} a ${G[3].n.toLowerCase()}, y ${ha(b)} hicieron el camino contrario.` : `Lo principal: ${nom(p[0])}.`}`,
    tec: 'Matriz de transición publicada por MapBiomas, agrupada a nivel 1. Compara solo los dos años extremos, así que no ve pasos intermedios. MapBiomas reporta confusión entre bosque y mosaico agropecuario, y ese error infla los flujos en ambos sentidos.',
  };
}
export const figApiladas = (t, i, j) => ({
  id: 'apiladas', tit: TEC ? `Composición anual de la cobertura, ${ANIOS[0]}–${ANIOS[ULT]}` : 'La historia completa, año a año', svg: w => C.apiladas(t, i, j, w), W: 760,
  que: `Cómo se ha repartido el territorio cada año desde ${ANIOS[0]} hasta ${ANIOS[ULT]}.`,
  como: 'La altura total siempre es el 100 % del territorio. Una franja que se engorda ganó terreno; una que se adelgaza lo perdió. Las líneas punteadas marcan el periodo elegido.',
  dice: `${G[1].n}: del ${n1(parte(t, '1', 0))} % del territorio en ${ANIOS[0]} al ${n1(parte(t, '1', ULT))} % en ${ANIOS[ULT]}. ${G[3].n}: del ${n1(parte(t, '3', 0))} % al ${n1(parte(t, '3', ULT))} %.`,
  tec: 'Para 1992–1995 no hay imágenes Landsat en el archivo y MapBiomas rellenó los vacíos con el año anterior (ATBD, sección 4.5.3). Los cambios de esos años pueden aparecer más tarde de lo que ocurrieron.',
});
export function leerCiclos(t, g, n) {
  const cs = ciclos(n).map(c => ({ ...c, ...cambio(t, g, c.i, c.j) }));
  const firmes = cs.filter(c => c.f === 'firme' || c.f === 'cuidado');
  return { cs, firmes, peor: [...firmes].sort((a, b) => a.anual - b.anual)[0], mejor: [...firmes].sort((a, b) => b.anual - a.anual)[0] };
}
export function figCiclos(t, g, n) {
  const { cs, firmes, peor, mejor } = leerCiclos(t, g, n), e = c => `${ANIOS[c.i]}–${ANIOS[c.j]} (${haS(c.d)})`;
  let d = `Son ${cs.length} ciclos. `;
  if (!firmes.length) d += 'Ninguno muestra un cambio que supere el vaivén normal de los datos.';
  else {
    if (peor && peor.anual < 0) d += `La mayor caída fue en ${e(peor)}. `;
    if (mejor && mejor.anual > 0) d += `El mayor aumento fue en ${e(mejor)}. `;
    const u = cs[cs.length - 1]; d += `En el ciclo más reciente, ${e(u)}, el dato es «${FIR[u.f].n.toLowerCase()}».`;
  }
  return {
    id: 'ciclos', tit: `${G[g].n}: cambio cada ${n === 1 ? 'año' : n + ' años'}`, svg: w => C.barras(cs, w, `Cambio de ${G[g].n.toLowerCase()} por ciclos de ${n} años ${t.en}`), W: 760,
    que: `Cuántas hectáreas ${v(g, 'ganó o perdió', 'ganaron o perdieron')} ${G[g].a} en cada ciclo de ${n === 1 ? 'un año' : n + ' años'}, en promedio por año.`,
    como: 'Barras hacia abajo: disminuyó. Hacia arriba: aumentó. Las barras rayadas no se distinguen del vaivén normal, así que no conviene sacar conclusiones de ellas.' + (cs[0].parcial ? ` El primer ciclo está incompleto porque contamos hacia atrás desde ${ANIOS[ULT]}.` : ''),
    dice: d.trim(),
    tec: `Tasa anual media = (área final − área inicial) / años del ciclo. Vaivén de la serie: ${n0(vaDe(t, g))} ha. Entre más corto el ciclo, más pesa ese ruido.`,
    cs,
  };
}
export function figAcumulada(t) {
  const gs = GR.filter(g => Math.max(...t.g[g]) >= 50);
  return {
    id: 'acumulada', tit: `${TEC ? 'Cambio neto acumulado' : 'Ganancia o pérdida acumulada'} desde ${ANIOS[0]}`, svg: w => C.lineas(gs.map(g => ({ n: G[g].n, cor: G[g].cor, c: G[g].c, v: t.g[g].map(q => q - t.g[g][0]) })), w, { titulo: `Cambio acumulado ${t.en}`, cero: true, fmt: q => (q > 0 ? '+' : '') + corto(q), unidad: ' ha' }), W: 760,
    que: `Cuánto se ha alejado cada cobertura de lo que había en ${ANIOS[0]}.`,
    como: `Todas las líneas empiezan en cero. Por encima de cero hay más que en ${ANIOS[0]}; por debajo, menos. Donde la línea se inclina, el cambio se aceleró.`,
    dice: `Para ${ANIOS[ULT]}: ${y(gs.map(g => `${G[g].n.toLowerCase()} ${haS(t.g[g][ULT] - t.g[g][0])}`))}.`,
    tec: `Área de cada año menos el área de ${ANIOS[0]}. El primer y el último año no pasan por el filtro de frecuencia de MapBiomas, por lo que sus valores son algo menos estables.`,
  };
}
// Con quién se compara: un municipio con los de su departamento; el país, por departamentos; una cuenca, con las demás cuencas.
const MU = { uno: 'un municipio', dos: 'municipios', los: 'los municipios', al: 'del' }, DE = { uno: 'un departamento', dos: 'departamentos', los: 'los departamentos', al: 'del' };
export const zona = t => t.nivel === 'pais' ? { l: DEP, ...DE, de: 'Colombia' } : t.nivel === 'zona' ? { l: ZONAS.filter(z => z.tipo === t.tipo), uno: TIPOS[t.tipo].uno, dos: TIPOS[t.tipo].pl, los: TIPOS[t.tipo].los, al: TIPOS[t.tipo].art === 'la' ? 'de la' : 'del', de: 'Colombia' } : { l: delDep(t.dc), ...MU, de: t.d };
export function lugar(t, g, i, j) {
  const l = zona(t).l.map(m => ({ id: m.id, n: m.m, ...cambio(m, g, i, j) })).filter(e => e.a >= 1 || e.b >= 1).sort((a, b) => a.d - b.d);
  l.forEach((e, k) => { e.puesto = k + 1; e.v = e.d; e.det = `${haS(e.d)} (${pctS(e.pct)})`; });
  return l;
}
export function figLugar(t, g, i, j) {
  const z = zona(t), l = lugar(t, g, i, j), yo = l.find(e => e.id === t.id); let f = l;
  if (l.length > 14) { const s = new Set([...l.slice(0, 7), ...l.slice(-4), ...(yo ? l.slice(Math.max(0, yo.puesto - 2), yo.puesto + 1) : [])]); f = l.filter(e => s.has(e)); }
  const b = l.filter(e => e.d < 0).length;
  return {
    id: 'lugar', tit: `${G[g].n}: ${TEC ? 'clasificación de ' + z.los : z.los} de ${z.de}${TEC ? '' : ', en orden'}`, svg: w => C.escalafon(f, t.id, w, `${mayus(z.dos)} de ${z.de} según el cambio en ${G[g].n.toLowerCase()}`), W: 720,
    que: `${mayus(z.los)} de ${z.de}, ${z.al} que más perdió ${z.al === 'del' ? 'al' : 'a la'} que más ganó ${per(i, j)}.${f.length < l.length ? ` Se muestran los extremos${yo ? ' y los vecinos de puesto' : ''}, de ${l.length} en total.` : ''}`,
    como: 'El puesto 1 es el de mayor disminución en hectáreas. Un territorio grande puede perder más solo por su tamaño, así que mira también el porcentaje.',
    dice: (yo ? `${cto(t)} ocupa el puesto ${yo.puesto} de ${l.length}, con ${haS(yo.d)} (${pctS(yo.pct)}). ` : l.length ? `En primer lugar está ${l[0].n}, con ${haS(l[0].d)}. ` : '') + `En ${b} de ${l.length} ${z.dos} disminuyó.`,
    tec: 'Orden por cambio neto en hectáreas. Incluye cambios que el semáforo marca como no concluyentes.',
  };
}
export function figPuntos(t, g, i, j) {
  const z = zona(t), l = lugar(t, g, i, j).filter(e => e.a >= 50 && e.pct !== null && Math.abs(e.pct) <= 400), yo = l.find(e => e.id === t.id);
  return {
    id: 'puntos', tit: TEC ? 'Magnitud y tasa relativa del cambio' : 'Cuánto cambió y qué tan intenso fue', svg: w => C.puntos(l, t.id, w, `${mayus(z.dos)} de ${z.de}: hectáreas y porcentaje de cambio en ${G[g].n.toLowerCase()}`), W: 720,
    que: `Cada punto es ${z.uno} de ${z.de}. Compara las hectáreas que cambiaron con el porcentaje que eso representa.`,
    como: 'Más abajo: perdió más hectáreas. Más a la izquierda: perdió una parte mayor de lo que tenía. Pasa el cursor o toca un punto para ver el nombre.',
    dice: yo ? `${cto(t)} cambió en ${haS(yo.d)}, es decir, ${pctS(yo.pct)} frente a lo que tenía en ${ANIOS[i]}.` : `Hay ${l.length} ${z.dos} con datos suficientes.`,
    tec: 'Se excluyen los que tenían menos de 50 ha de la cobertura en el año inicial y los cambios superiores al 400 %.',
  };
}
// El cambio dentro del mapa, década por década (para los informes, que no se mueven).
export function figDecadas(t, g) {
  if (t.nivel === 'zona' || t.ind || t.resto || (t.nivel !== 'pais' && t.dc === '88')) return null;
  const ks = [[0, 10], [10, 20], [20, 30], [30, 40]].filter(k => k[1] <= ULT), cs = ks.map(([i, j]) => ({ i, j, ...cambio(t, g, i, j) })), ok = cs.filter(c => c.f === 'firme' || c.f === 'cuidado'), peor = [...ok].sort((a, b) => a.d - b.d)[0], mejor = [...ok].sort((a, b) => b.d - a.d)[0], e = c => `${ANIOS[c.i]}–${ANIOS[c.j]} (${haS(c.d)})`;
  return {
    id: 'decadas', tit: `${G[g].n}: el cambio en el mapa, década por década`, svg: () => mapaDecadas(t, g, ks), W: 760, mapa: true, fijo: true, gm: g,
    que: t.nivel === 'pais' ? 'El país en cuatro momentos. Cada departamento tiene un color según lo que cambió en esos diez años.' : `Los municipios de ${t.d} en cuatro momentos. El color dice cuánto cambió cada uno en esos diez años.`,
    como: `Naranja es disminución y azul es aumento. Los cuatro mapas usan la misma escala, así que se pueden comparar.${t.nivel === 'mun' ? ' El borde amarillo señala el municipio elegido.' : ''}`,
    dice: !ok.length ? `En ninguna década el cambio ${t.en} supera el vaivén normal de los datos.` : [peor && peor.d < 0 ? `La mayor pérdida ${t.en} fue en ${e(peor)}.` : '', mejor && mejor.d > 0 ? `El mayor aumento fue en ${e(mejor)}.` : ''].filter(Boolean).join(' '),
    tec: `Puntos porcentuales sobre el área mapeada de cada ${t.nivel === 'pais' ? 'departamento' : 'municipio'}, con cortes fijos. ${fuenteMapa}`,
  };
}

/* ---------- tablas ---------- */
export const tablaCambios = (t, i, j) => ({
  cab: ['Cobertura', ANIOS[i], ANIOS[j], 'Cambio', '%', 'Dato'],
  filas: GR.map(g => cambio(t, g, i, j)).filter(c => c.a >= 0.5 || c.b >= 0.5).map(c => [{ c: G[c.q].c, x: G[c.q].n }, ha(c.a), ha(c.b), haS(c.d), pctS(c.pct), { f: c.f }]),
});
export const tablaCiclos = (t, n) => ({
  cab: ['Ciclo', ...GR.map(g => G[g].n)],
  filas: ciclos(n).map(c => [`${ANIOS[c.i]}–${ANIOS[c.j]}${c.parcial ? ' *' : ''}`, ...GR.map(g => { const q = cambio(t, g, c.i, c.j); return { calor: q.anual, m: g, x: haS(q.d), ff: q.f }; })]),
  pie: ciclos(n)[0].parcial ? '* Ciclo incompleto.' : '',
});
export const tablaClases = (t, i, j, pagina = false) => ({
  cab: ['Clase', ...(pagina ? [`${ANIOS[0]}–${ANIOS[ULT]}`] : []), ANIOS[i], ANIOS[j], 'Cambio', '%', 'Dato'],
  filas: Object.keys(t.s).filter(q => CLASES[q]).map(q => cambio(t, q, i, j)).filter(c => c.a >= 0.5 || c.b >= 0.5).sort((a, b) => a.q[0] - b.q[0] || b.b - a.b)
    .map(c => [{ c: color(c.q), x: CLASES[c.q][0], q: c.q }, ...(pagina ? [{ sp: C.chispa(t.s[c.q], color(c.q)) }] : []), ha(c.a), ha(c.b), haS(c.d), pctS(c.pct), { f: c.f }]),
});

export function tablaTrans(t, i, j) {
  const l = detTrans(t, i, j); if (!l?.length) return null;
  return { cab: ['Era', 'Pasó a ser', 'Hectáreas'], filas: l.filter(([a, b]) => CLASES[a] && CLASES[b]).map(([a, b, x]) => [{ c: color(a), x: CLASES[a][0], q: a }, { c: color(b), x: CLASES[b][0], q: b }, ha(x)]) };
}

/* ---------- preguntas para llevar al territorio ---------- */
export function preguntas(t, i, j) {
  const c = Object.fromEntries(GR.map(g => [g, cambio(t, g, i, j)])), fi = q => q && (q.f === 'firme' || q.f === 'cuidado'), r = [], l = q => t.s[q] ? cambio(t, q, i, j) : null;
  if (fi(c[1]) && c[1].d < 0) r.push(`¿En qué veredas se perdió bosque ${per(i, j)}? ¿Coincide con zonas de reserva, nacimientos de agua o pendientes fuertes?`);
  const m = hayTrans(t, i, j);
  if (m && (m['31'] ?? 0) >= 200) r.push(`El mapa registra ${ha(m['31'])} que pasaron de cultivos y pastos a bosque. ¿En el terreno hay rastrojos que se volvieron monte, o son cafetales con sombra y plantaciones que el satélite confunde?`);
  if (fi(c[3]) && c[3].d > 0) r.push('¿Lo que creció son potreros, cultivos o tierra en descanso? En buena parte del país el mapa los junta, y solo quien conoce el territorio puede separarlos.');
  if (fi(l('2.7')) && l('2.7').d < 0) r.push('Disminuyó el páramo o arbustal andino. ¿Se ve en campo? ¿Qué dice la autoridad ambiental sobre esa zona?');
  if (fi(l('4.3')) && l('4.3').d > 0) r.push('Aumentó la minería. ¿Tiene título y licencia ambiental? Esa información se puede pedir a la Agencia Nacional de Minería y a la autoridad ambiental.');
  if (fi(l('4.2')) && l('4.2').d > 0) r.push('Crecieron los pueblos y ciudades. ¿El plan de ordenamiento territorial previó ese crecimiento en esas zonas?');
  r.push('¿El área que usa MapBiomas coincide con los límites que reconoce la alcaldía? Las diferencias pequeñas son normales y conviene mencionarlas.');
  return r;
}

/* ---------- gráficas para decidir ---------- */
export function figBruto(t, g) {
  const f = brutas(t, g); if (!f || Math.max(...f.map(e => e.gana + e.pierde)) < 50) return null;
  const p = f.reduce((s, e) => s + e.pierde, 0), n = f.reduce((s, e) => s + e.gana, 0), u = f[f.length - 1], peor = [...f].sort((a, b) => b.pierde - a.pierde)[0];
  return {
    id: 'perdida-ganancia', tit: `${G[g].n}: ${TEC ? 'ganancia y pérdida brutas por quinquenio' : 'lo que se ganó y lo que se perdió'}`, svg: w => C.brutas(f, w, `Ganancia y pérdida de ${G[g].n.toLowerCase()} ${t.en} cada cinco años`), W: 760, f,
    que: `Cada cinco años, cuántas hectáreas dejaron de ser ${G[g].n.toLowerCase()} y cuántas pasaron a serlo.`,
    como: 'La barra azul es lo que se ganó, la naranja lo que se perdió y la raya oscura es el saldo. Un saldo pequeño puede esconder mucho movimiento.',
    dice: `En ${ANIOS[u.i]}–${ANIOS[u.j]} se perdieron ${ha(u.pierde)} y se ganaron ${ha(u.gana)}: el saldo es de ${haS(u.neto)}. El quinquenio con más pérdida fue ${ANIOS[peor.i]}–${ANIOS[peor.j]} (${ha(peor.pierde)}).`,
    tec: `Suma de transiciones de MapBiomas desde y hacia la categoría, a nivel 1. En los ${f.length} quinquenios suman ${ha(p)} de pérdida y ${ha(n)} de ganancia. Un mismo sitio puede contarse más de una vez, y los errores de clasificación inflan ambos lados.`,
  };
}
export const filasGobierno = (t, g) => GOBIERNOS.map(p => ({ et: `${p.a}–${p.b}`, i: p.i, j: p.j, curso: p.curso, nota: p.curso ? `hasta ${COLECCION.fin}` : undefined, ...cambio(t, g, p.i, p.j) }));
export function figGobierno(t, g) {
  const cs = filasGobierno(t, g), ok = cs.filter(c => c.f === 'firme' || c.f === 'cuidado'), pe = [...ok].sort((a, b) => a.anual - b.anual)[0], e = c => `${c.et} (${haS(c.anual)} por año)`;
  return {
    id: 'periodos-gobierno', tit: `${G[g].n} en cada periodo de alcaldes y gobernadores`, svg: w => C.barras(cs, w, `Cambio anual de ${G[g].n.toLowerCase()} por periodo de gobierno local ${t.en}`), W: 760, cs,
    que: `Cuántas hectáreas por año ${v(g, 'ganó o perdió', 'ganaron o perdieron')} ${G[g].a} en cada periodo de gobierno local.`,
    como: 'Sirve para poner una línea de base y hacer seguimiento, no para calificar a una persona. El cambio depende de muchas causas: precios, vías, clima, orden público, normas nacionales y lo que venía de antes.',
    dice: ok.length ? (pe.anual < 0 ? `La caída más rápida fue en ${e(pe)}. ` : '') + `En el periodo actual, con datos hasta ${COLECCION.fin}, el cambio es de ${haS(cs[cs.length - 1].anual)} por año y el dato es «${FIR[cs[cs.length - 1].f].n.toLowerCase()}».` : 'Ningún periodo muestra un cambio que supere el vaivén normal de los datos.',
    tec: 'Cada periodo va del mapa del año anterior a la posesión al mapa del último año de gobierno. Son los periodos ordinarios: tres años hasta 2003 y cuatro desde 2004 (Acto Legislativo 02 de 2002). Algunos municipios tuvieron periodos atípicos.',
  };
}
export function figMeta(t, q, red) {
  const m = meta(t, q, red); if (m.c.d >= 0 || !['firme', 'cuidado'].includes(m.c.f)) return null; const [hi, hc] = haPar(m.igual, m.con);
  return {
    id: 'meta', tit: `Meta ${PLAN.ini}–${PLAN.fin}: ${G[q].n.toLowerCase()}`, svg: w => C.camino(serie(t, q), m, w, `Meta de ${G[q].n.toLowerCase()} ${t.en}`, G[q].c, PLAN), W: 760, m,
    que: `La historia de los últimos veinte años y dos caminos hasta ${PLAN.fin}: si el saldo sigue igual y si la pérdida se reduce ${red} % desde ${PLAN.ini}.`,
    como: 'La línea punteada naranja es el camino actual. La azul es el camino con la meta. La sombra muestra cuánto cambiaría el cálculo si se usaran años vecinos.',
    dice: `Al ritmo de los últimos diez años (${haS(m.a)} por año), en ${PLAN.fin} habría ${hi}. Con la meta habría ${hc}: ${ha(m.evita)} que no se perderían en cuatro años.`,
    tec: `Proyección lineal del saldo ${ANIOS[ULT - 10]}–${ANIOS[ULT]}; no es un pronóstico ni incluye causas. Banda: tasas de la prueba de años vecinos, de ${haS(m.aMin)} a ${haS(m.aMax)} por año. Entre ${ANIOS[ULT]} y ${PLAN.ini - 1} se supone el mismo ritmo.`,
  };
}
export const filasRango = (t, i, j) => GR.map(g => { const c = cambio(t, g, i, j), x = rango(t, g, i, j); return x && c.f !== 'peq' ? { q: g, n: G[g].n, c: G[g].c, d: c.d, min: x.min, max: x.max, igual: x.igual, k: x.n, f: c.f } : null; }).filter(Boolean);
export function figRango(t, i, j) {
  const f = filasRango(t, i, j); if (!f.length) return null; const fl = f.filter(e => e.igual < e.k);
  return {
    id: 'anios-vecinos', tit: `${TEC ? 'Sensibilidad a los años extremos' : '¿Y si se comparan otros años?'}, ${ANIOS[i]}–${ANIOS[j]}`, svg: w => C.rangos(f, w, `Prueba de años vecinos ${t.en}`), W: 760, f,
    que: 'El cambio se calculó otra vez corriendo un año el comienzo y el final. El punto es el valor original y la barra va del menor al mayor resultado.',
    como: 'Si la barra es corta y no cruza el cero, la conclusión no depende de los años elegidos. A la derecha: cuántas pruebas dan el mismo sentido.',
    dice: fl.length ? `Conviene no afirmar el sentido del cambio en ${y(fl.map(e => e.n.toLowerCase()))}: al mover los años, algunas pruebas dan lo contrario.` : 'Todas las coberturas mantienen el mismo sentido aunque se muevan los años.',
    tec: 'Hasta nueve combinaciones de años (inicio ±1, final ±1); son seis cuando el periodo termina en el último año disponible. Cada resultado se lleva a la duración del periodo original. Es una prueba de sensibilidad, no un intervalo de confianza.',
  };
}
export function figTema(q, t, i = 0, j = ULT) {
  const s = serie(t, q), c = cambio(t, q, i, j), mx = s.indexOf(Math.max(...s));
  return {
    id: 'tema', tit: `${G[q].n} ${t.en}, ${ANIOS[0]}–${ANIOS[ULT]}`, svg: w => C.lineas([{ n: G[q].n, c: G[q].c, v: s }], w, { titulo: `${G[q].n} ${t.en}`, cero: true, unidad: ' ha' }), W: 760,
    que: `Hectáreas de ${G[q].n.toLowerCase()} cada año.`, como: 'La línea sube cuando el área crece. El eje empieza en cero para no exagerar los cambios.',
    dice: frase(t, q, i, j) + (mx !== i && mx !== j ? ` El valor más alto fue en ${ANIOS[mx]}: ${ha(s[mx])}.` : ''),
    tec: `${G[q].tec}. Vaivén de la serie: ${n0(vaDe(t, q))} ha. ${c.a >= 1 && c.b >= 1 ? `Tasa anual: ${signo(tasa(c.a, c.b, j - i))}${Math.abs(tasa(c.a, c.b, j - i)).toFixed(2).replace('.', ',')} %.` : ''}${G[q].beta ? ' MapBiomas marca esta clase como beta: úsala solo como indicio.' : ''}`,
  };
}
export const figPartes = (l, k) => ({
  id: 'reparto', tit: `Cómo se reparte cada territorio en ${ANIOS[k]}`, svg: w => C.partes(l.map(t => ({ n: cto(t), p: Object.fromEntries(GR.map(g => [g, parte(t, g, k)])) })), w, `Reparto de coberturas en ${ANIOS[k]}`), W: 760,
  que: 'Cada barra es un territorio completo, repartido en las cinco coberturas.', como: 'Todas las barras miden lo mismo aunque los territorios tengan distinto tamaño. Compara el largo de cada color.',
  dice: l.length ? (o => `La mayor parte de bosques está en ${cto(o[0])} (${n1(parte(o[0], '1', k))} %) y la menor en ${cto(o[o.length - 1])} (${n1(parte(o[o.length - 1], '1', k))} %).`)([...l].sort((a, b) => parte(b, '1', k) - parte(a, '1', k))) : '', tec: 'Porcentaje sobre el área mapeada de cada territorio (se excluye la clase «No observado»).',
});
export function fraseRumbo(t, g) {
  const x = rumbo(t, g), r = RUMBOS[x.k], p = c => `${haS(c.anual)} por año entre ${ANIOS[c === x.antes ? x.A : x.B]} y ${ANIOS[c === x.antes ? x.B : ULT]}`;
  return { ...x, r, txt: `${g === 'A' ? mayus(G[g].a) : g === '3' && TEC || g === '4' && TEC ? mayus(G[g].a) : `El área de ${G[g].n.toLowerCase()}`} ${r.v}. El saldo fue de ${p(x.antes)}, y de ${p(x.ahora)}.` };
}

/* ---------- textos para documentos públicos ---------- */
const tec = g => G[g].tec.toLowerCase(), pc = x => `${n1(x)} %`, r2 = x => x === null ? 'n. d.' : `${signo(x)}${Math.abs(x).toFixed(2).replace('.', ',')} % anual`;
export function diagnostico(t) {
  const i = ULT - 10, j = ULT, b = cambio(t, '1', i, j), a = cambio(t, '3', i, j), N = cambio(t, 'N', i, j), R = rumbo(t, '1'), m = hayTrans(t, i, j), p = [];
  p.push(`De acuerdo con los datos de MapBiomas Colombia, Colección 4 (Fundación Gaia Amazonas, 2026), en ${ANIOS[j]} se mapearon ${ha(t.total[j])} ${t.en}. ${GR.filter(g => parte(t, g, j) >= 0.1).map(g => `${mayus(tec(g))}: ${ha(t.g[g][j])} (${pc(parte(t, g, j))})`).join('; ')}.`);
  p.push(`Entre ${ANIOS[i]} y ${ANIOS[j]} la formación boscosa pasó de ${ha(b.a)} a ${ha(b.b)}, una variación neta de ${haS(b.d)} (${pctS(b.pct)}; tasa de ${r2(tasa(b.a, b.b, 10))}). El área agropecuaria varió ${haS(a.d)} (${pctS(a.pct)}) y el conjunto de la vegetación natural, ${haS(N.d)} (${pctS(N.pct)}).${b.f === 'nocon' ? ' La variación de la formación boscosa no supera el ruido interanual de la serie, por lo que no permite afirmar una tendencia.' : ''}`);
  p.push(`Frente a la década ${ANIOS[R.A]}–${ANIOS[R.B]}, el comportamiento reciente de la formación boscosa se resume así: ${RUMBOS[R.k].v}. El saldo anual pasó de ${haS(R.antes.anual)} a ${haS(R.ahora.anual)}.${m && (m['13'] ?? 0) >= 50 ? ` En ese periodo, ${ha(m['13'])} de formación boscosa pasaron a uso agropecuario y ${ha(m['31'] ?? 0)} registraron el paso contrario.` : ''}`);
  p.push('Estas cifras provienen de la clasificación automática de imágenes Landsat con resolución de 30 metros. Son indicativas a escala municipal, no identifican causas ni responsables, y deben contrastarse con la información de la autoridad ambiental y con verificación en campo.');
  return p.map(s => s.replace(/C\.\./g, 'C.'));
}
export const AUTORIDADES = { alcaldia: 'Alcaldía municipal', car: 'Autoridad ambiental regional (CAR)', gobernacion: 'Gobernación', ministerio: 'Ministerio de Ambiente y Desarrollo Sostenible' };
export const autsDe = t => t.nivel === 'pais' ? ['ministerio'] : t.nivel === 'dep' ? ['gobernacion', 'car', 'ministerio'] : t.nivel === 'mun' && !t.ind && !t.resto ? ['alcaldia', 'car', 'gobernacion', 'ministerio'] : ['car', 'gobernacion', 'ministerio'];
export const autDe = (t, a) => autsDe(t).includes(a) ? a : autsDe(t)[0];
const PIDE = {
  alcaldia: ['Informar si el plan de ordenamiento territorial (POT, PBOT o EOT) y el plan de desarrollo vigentes incluyen un diagnóstico de la pérdida de bosque y de vegetación natural, y entregar copia de ese diagnóstico.', 'Indicar los programas, las metas y los indicadores del plan de desarrollo vigente relacionados con la conservación de bosques, páramos, humedales y nacimientos de agua, con su avance a la fecha.', 'Informar qué actuaciones ha adelantado la administración por tala, quema u ocupación de áreas protegidas en los últimos cinco años, y su estado.', 'Informar los recursos presupuestados y ejecutados en los últimos cuatro años para restauración, conservación y vigilancia ambiental.', 'Indicar cómo se aplican las determinantes ambientales en las zonas donde se registran los cambios descritos.'],
  car: ['Entregar la información oficial disponible sobre deforestación y estado de las coberturas naturales en el territorio, con su fuente y fecha.', 'Informar los permisos de aprovechamiento forestal vigentes y los otorgados en los últimos cinco años.', 'Informar el número y el estado de los procesos sancionatorios ambientales por tala o cambio de cobertura en los últimos cinco años.', 'Informar si existe plan de ordenación y manejo de la cuenca (POMCA), su estado y las determinantes ambientales aplicables al territorio.', 'Indicar si se han hecho visitas técnicas a las zonas con pérdida de cobertura natural y entregar copia de los informes.'],
  gobernacion: ['Indicar los programas, las metas y los indicadores del plan de desarrollo departamental relacionados con la reducción de la deforestación y la restauración, con su avance en el territorio.', 'Informar los recursos presupuestados y ejecutados en los últimos cuatro años con ese fin en el territorio.', 'Informar qué acciones de coordinación existen con la alcaldía y con la autoridad ambiental frente a la pérdida de cobertura natural.', 'Entregar los estudios o diagnósticos departamentales de cobertura del suelo que incluyan el territorio.'],
  ministerio: ['Entregar la información oficial más reciente sobre deforestación y estado de las coberturas naturales en el territorio, con su fuente y fecha.', 'Indicar las metas nacionales vigentes de reducción de la deforestación y de restauración, con su avance a la fecha.', 'Informar los recursos presupuestados y ejecutados en los últimos cuatro años con ese fin.', 'Informar qué lugares se priorizan para el control de la deforestación y con qué criterios.', 'Informar qué acciones de coordinación existen con las autoridades ambientales regionales, las gobernaciones y las alcaldías.'],
};
export function peticion(t, aut) {
  const i = ULT - 10, b = cambio(t, '1', i, ULT), a = cambio(t, '3', i, ULT), m = hayTrans(t, i, ULT), ray = '____________________';
  const h = [`Según MapBiomas Colombia, Colección 4 (${ANIOS[0]}–${ANIOS[ULT]}), en ${ANIOS[ULT]} había ${ha(b.b)} de bosque ${t.en}, el ${n1(parte(t, '1', ULT))} % del área mapeada.`,
    `Entre ${ANIOS[i]} y ${ANIOS[ULT]} el área de bosque varió ${haS(b.d)} (${pctS(b.pct)}) y el área de cultivos y pastos varió ${haS(a.d)} (${pctS(a.pct)}).`];
  if (m && (m['13'] ?? 0) >= 50) h.push(`En ese periodo, ${ha(m['13'])} pasaron de bosque a cultivos y pastos, y ${ha(m['31'] ?? 0)} hicieron el paso contrario.`);
  h.push('Estos datos vienen de imágenes de satélite, son indicativos y no señalan causas ni responsables. Por eso se solicita la información oficial que permita entenderlos.');
  return [{ t: 'titulo', x: 'Derecho de petición de información', s: `Borrador para completar y revisar · ${t.nombre}`, sobrio: true, sinPie: true },
    { t: 'p', x: `Ciudad y fecha: ${ray}` }, { t: 'p', x: `Señores\n${AUTORIDADES[aut]}\n${ray}` }, { t: 'p', x: `Asunto: solicitud de información sobre cambios en la cobertura del suelo ${t.en}.` },
    { t: 'p', x: `Yo, ${ray}${ray}, con documento de identidad n.º ${ray}, en ejercicio del derecho de petición consagrado en el artículo 23 de la Constitución Política y regulado por la Ley 1755 de 2015, presento la siguiente solicitud.` },
    { t: 'h', x: 'Hechos' }, { t: 'num', l: h }, { t: 'h', x: 'Peticiones' }, { t: 'num', l: PIDE[aut] },
    { t: 'h', x: 'Fundamentos' }, { t: 'p', x: 'Artículos 23 y 79 de la Constitución Política; Ley 1755 de 2015, cuyo artículo 14 fija diez (10) días siguientes a la recepción para resolver las peticiones de documentos y de información; Ley 1712 de 2014, sobre acceso a la información pública; y Ley 2273 de 2022, que aprobó el Acuerdo de Escazú.' },
    { t: 'h', x: 'Anexo y fuente de los datos' }, { t: 'p', x: cita() }, { t: 'p', x: `Cálculos del visor «${VISOR.nombre}», elaborado por ${AUTOR.nombre}: ${VISOR.enlace}` },
    { t: 'h', x: 'Notificaciones' }, { t: 'p', x: `Dirección: ${ray}${ray}\nCorreo electrónico: ${ray}${ray}\nTeléfono: ${ray}` }, { t: 'p', x: `\nFirma: ${ray}${ray}` },
    { t: 'nota', x: 'Este borrador es una ayuda y no reemplaza la asesoría de un abogado. Antes de radicarlo, completa los espacios, quita lo que no aplique y borra esta nota.' }];
}

/* ---------- límites, usos, normas, licencias y referencias ---------- */
export const LIMITES = [
  ['Un satélite no es una visita.', 'Cada punto del mapa mide 30 por 30 metros. MapBiomas considera adecuado el uso municipal, pero para una finca o una vereda recomienda tomar los datos solo como referencia y verificarlos en campo.'],
  ['El mapa también se equivoca.', 'En la última evaluación publicada, hecha sobre la Colección 2, acertó en unos 81 de cada 100 puntos del país: 88 en la Amazonía, 82 en los Andes, 80 en el Pacífico, 74 en el Caribe y 68 en la Orinoquía. Una confusión frecuente es entre bosque y mezcla de cultivos y pastos. MapBiomas aún no publica la evaluación de la Colección 4, que es la que usa este visor.'],
  ['Lo pequeño desaparece.', 'Se eliminan los parches de menos de media hectárea. Por eso las quebradas angostas y los lotes pequeños casi no se ven.'],
  ['El café no aparece por separado.', 'Suele quedar dentro de «mezcla de cultivos y pastos». Con mucha sombra, puede confundirse con bosque.'],
  ['Hay años con menos imágenes.', 'Para 1992 a 1995 no hubo imágenes y MapBiomas repitió el dato del año anterior. Los cambios de esos años pueden aparecer corridos.'],
  ['El último año es menos estable.', 'El primer y el último año no pasan por todos los filtros de MapBiomas. En la Colección 4, los cambios de bosque de los municipios entre 2024 y 2025 suman 1,8 veces los de un año típico de la década anterior. Por eso, un cambio de menos de cuatro años que termina en 2025 nunca sale en verde.'],
  ['Las colecciones no se mezclan.', 'Cada colección nueva rehace toda la serie y reemplaza a la anterior. Una misma cifra puede cambiar bastante entre colecciones, así que siempre hay que citar cuál se usó.'],
];
export const USOS = [
  ['Diagnóstico de un plan de desarrollo o de ordenamiento', 'Sí', 'Citando la fuente y contrastando con la autoridad ambiental.'],
  ['Seguimiento de metas municipales, de cuenca o de región', 'Sí', 'En periodos de cinco años o más y con dato firme.'],
  ['Convocatorias, proyectos e investigaciones', 'Sí', 'Con el informe técnico, que incluye método, límites y referencias.'],
  ['Veeduría, reuniones comunitarias y educación', 'Sí', 'Como punto de partida para preguntar y verificar.'],
  ['Derechos de petición', 'Sí', 'Para sustentar por qué se pide la información.'],
  ['Análisis de una vereda o una finca', 'Con apoyo', 'Solo como referencia. Hace falta visita o imágenes de mayor detalle.'],
  ['Procesos judiciales o sancionatorios', 'Con apoyo', 'Puede dar contexto. No es un dictamen pericial ni prueba por sí solo un hecho o una responsabilidad.'],
  ['Definir linderos, propiedad o límites municipales', 'No', 'El mapa no contiene predios ni reemplaza la cartografía oficial.'],
  ['Señalar quién taló o por qué', 'No', 'El dato muestra que hubo un cambio, no su causa ni su autor.'],
  ['Cifras oficiales de deforestación del país', 'No', 'La fuente oficial es el Ideam. Los métodos son distintos y las cifras no tienen por qué coincidir.'],
];
export const NORMAS = [
  ['Constitución Política, artículos 8, 23, 79 y 80', 'Protección de las riquezas naturales, derecho de petición, ambiente sano y planificación de los recursos naturales.', 'Fundamento general para pedir información y participar.'],
  ['Ley 152 de 1994, artículos 31, 39 y 40', 'Contenido, elaboración y aprobación de los planes de desarrollo territoriales. El proyecto se presenta al concejo o a la asamblea en los primeros cuatro meses de gobierno.', 'Línea de base y metas del diagnóstico ambiental.'],
  ['Ley 99 de 1993, artículo 111 (modificado por la Ley 2320 de 2023, artículo 3)', 'Ordena a departamentos, distritos y municipios destinar al menos el 1 % de sus ingresos corrientes de libre destinación a comprar o mantener áreas estratégicas para los acueductos.', 'Posible fuente de recursos para conservar bosque y vegetación natural en las cuencas que abastecen acueductos.'],
  ['Ley 1930 de 2018', 'Gestión integral de los páramos.', 'Contexto para los cambios en páramo, arbustal andino y humedales de alta montaña.'],
  ['Ley 388 de 1997, artículo 10 (modificado por la Ley 2294 de 2023, artículo 32)', 'Determinantes del ordenamiento territorial y su orden de prevalencia.', 'Contexto de cambio de coberturas para revisar POT, PBOT o EOT.'],
  ['Decreto 1076 de 2015 (compila el Decreto 1640 de 2012)', 'Planes de ordenación y manejo de cuencas hidrográficas (POMCA).', 'Series por cuenca para el diagnóstico y el seguimiento.'],
  ['Ley 1712 de 2014', 'Transparencia y acceso a la información pública.', 'Sustento para pedir datos oficiales y compararlos.'],
  ['Ley 1755 de 2015', 'Derecho fundamental de petición y plazos de respuesta.', 'Solicitud de información a las autoridades.'],
  ['Ley 850 de 2003', 'Veedurías ciudadanas.', 'Vigilancia de programas y recursos ambientales.'],
  ['Ley 2273 de 2022 (Sentencia C-359 de 2024)', 'Aprueba el Acuerdo de Escazú: información, participación y justicia en asuntos ambientales.', 'Acceso a información ambiental y participación.'],
  ['Ley 1564 de 2012, artículo 226', 'Requisitos del dictamen pericial.', 'Límite: este informe no es un dictamen pericial.'],
];
export const LICENCIAS = [
  ['Datos de cobertura y transiciones', 'MapBiomas Colombia, Fundación Gaia Amazonas', 'Creative Commons. La página de términos menciona dos versiones: CC BY-SA y CC BY 4.0', 'Usar, copiar, transformar y compartir. Hay que citar la fuente. Por precaución se aplica la condición más exigente: compartir con la misma licencia.'],
  ['Límites de municipios y departamentos', 'DANE, Marco Geoestadístico Nacional 2018, en la versión simplificada de John Alexis Guerra Gómez (paquete geo-colombia, licencia MIT)', 'Términos de uso del DANE', 'Usar, transformar y analizar, con esta cita: «Fuente: Departamento Administrativo Nacional de Estadística: www.dane.gov.co».'],
  ['Informes, fichas, gráficas, videos y tablas que genera el visor', `${AUTOR.nombre}, con datos de MapBiomas Colombia`, 'CC BY-SA 4.0', 'Usar en alcaldías, juntas, convocatorias, clases o publicaciones. Hay que citar el visor y MapBiomas, indicar los cambios y compartir con la misma licencia. Para un uso comercial de los datos, confirma antes con MapBiomas Colombia: sus preguntas frecuentes hablan de usos no comerciales o de interés público.'],
  ['Código y diseño del visor', AUTOR.nombre, 'Derechos reservados (versión 3.0 y posteriores)', 'Usar el visor en su dirección, leer el código y ejecutarlo para evaluarlo. Copiarlo a otro sitio, modificarlo para distribuirlo o explotarlo requiere autorización escrita del autor.'],
];
const hoy = () => new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
export const cita = () => `Fundación Gaia Amazonas. (${COLECCION.publicada}). Proyecto MapBiomas Colombia ${COLECCION.nombre}.0 - Mapeo Anual de Cobertura y Uso del Suelo [Conjunto de datos], recuperado el ${hoy()} a través del enlace https://colombia.mapbiomas.org/`;
export const citaVisor = () => `${AUTOR.cita} (${VISOR.anio}). ${VISOR.nombre}: ${VISOR.sub.charAt(0).toLowerCase() + VISOR.sub.slice(1)} (Versión ${VISOR.version}) [Aplicación web]. ${VISOR.enlace}`;
export const referencias = () => [
  'Congreso de la República de Colombia. (1994, 15 de julio). Ley 152 de 1994. Por la cual se establece la Ley Orgánica del Plan de Desarrollo. Diario Oficial 41.450. https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=327',
  'Congreso de la República de Colombia. (1997, 18 de julio). Ley 388 de 1997. https://www.anla.gov.co/wanla/eureka/normativa/leyes/ley-388-de-1997-ley-de-desarrollo-territorial',
  'Congreso de la República de Colombia. (2002, 6 de agosto). Acto Legislativo 02 de 2002. Por el cual se modifica el período de los gobernadores, diputados, alcaldes, concejales y ediles. Diario Oficial 44.893. https://www.alcaldiabogota.gov.co/sisjur/normas/Norma1.jsp?i=5562',
  'Congreso de la República de Colombia. (2003, 18 de noviembre). Ley 850 de 2003. Por medio de la cual se reglamentan las veedurías ciudadanas. Diario Oficial 45.376. https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=10570',
  'Congreso de la República de Colombia. (2014, 6 de marzo). Ley 1712 de 2014. Por medio de la cual se crea la Ley de Transparencia y del Derecho de Acceso a la Información Pública Nacional. https://www.unidadvictimas.gov.co/wp-content/uploads/Documentos/ley/Ley_1712_2014.pdf',
  'Congreso de la República de Colombia. (2015, 30 de junio). Ley 1755 de 2015. Por medio de la cual se regula el Derecho Fundamental de Petición. Diario Oficial 49.559. https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=65334',
  'Congreso de la República de Colombia. (2018, 27 de julio). Ley 1930 de 2018. Por medio de la cual se dictan disposiciones para la gestión integral de los páramos en Colombia. Diario Oficial 50.667. https://www.alcaldiabogota.gov.co/sisjur/normas/Norma1.jsp?i=80279',
  'Congreso de la República de Colombia. (2022, 5 de noviembre). Ley 2273 de 2022. Diario Oficial 52.209. https://www.alcaldiabogota.gov.co/sisjur/normas/Norma1.jsp?i=129713',
  'Congreso de la República de Colombia. (2023, 29 de agosto). Ley 2320 de 2023. Por medio de la cual se modifica la Ley 99 de 1993 y se dictan otras disposiciones. Diario Oficial 52.502. https://www.funcionpublica.gov.co/eva/gestornormativo/norma_pdf.php?i=217690',
  'Corte Constitucional de Colombia. (2024, 28 de agosto). Sentencia C-359 de 2024 (M. P. Jorge Enrique Ibáñez Najar). https://www.corteconstitucional.gov.co/relatoria/2024/c-359-24.htm',
  'Departamento Administrativo Nacional de Estadística. (2018). Marco Geoestadístico Nacional 2018 [Conjunto de datos]. https://geoportal.dane.gov.co/',
  'Fundación Gaia Amazonas. (2026). Documento de bases teóricas de algoritmo (ATBD) MapBiomas Colombia Colección 4: apéndice Colombia, Colección 4 de mapas anuales de cobertura y uso del suelo de Colombia. https://colombia.mapbiomas.org/descargas/documentos-descriptivos-del-metodo-atbd/',
  cita(),
  'Guerra Gómez, J. A. (s. f.). geo-colombia (Versión 0.1.0) [Paquete de software]. https://github.com/john-guerra/geoColombia',
  'MapBiomas Colombia. (s. f.). Términos de uso. Fundación Gaia Amazonas. https://colombia.mapbiomas.org/terminos-de-uso/',
  'Ministerio de Ambiente y Desarrollo Sostenible. (2012, 2 de agosto). Decreto 1640 de 2012. Diario Oficial 48.510. https://www.funcionpublica.gov.co/eva/gestornormativo/norma_pdf.php?i=49987',
  'Puyravaud, J.-P. (2003). Standardizing the calculation of the annual rate of deforestation. Forest Ecology and Management, 177(1-3), 593-596. https://doi.org/10.1016/S0378-1127(02)00335-3',
  'Rousseeuw, P. J., y Croux, C. (1993). Alternatives to the median absolute deviation. Journal of the American Statistical Association, 88(424), 1273-1283. https://doi.org/10.2307/2291267',
];
