// Hallazgos: qué tiene de particular cada territorio. Las mismas reglas se aplican a los 1.102 municipios, a los departamentos,
// las cuencas, los biomas y las regiones. La página, las respuestas y los informes usan esta lista, así nunca dicen cosas distintas.
import { T, MUN, DEP, ZONAS, TIPOS, G, GR, ANIOS, ULT, FIR, TEC, cto, delDep, cambio, serie, parte, vaDe, rumbo, hayTrans, ha, haS, n0, n1, pctS, mayus } from './nucleo.js';
import * as X from './textos.js';

const ok = c => c.f === 'firme' || c.f === 'cuidado', A = ULT - 10, min = s => s.charAt(0).toLowerCase() + s.slice(1);
// Peso por tamaño: 100 ha suman 4 puntos; un millón, 12.
const tam = d => Math.min(14, 2 * Math.log10(Math.max(1, Math.abs(d))));
// Los compañeros de comparación: los municipios del mismo departamento, los demás departamentos o las zonas del mismo tipo.
export function pares(t) {
  if (t.nivel === 'mun' && !t.ind && !t.resto) return { l: delDep(t.dc), de: `los ${delDep(t.dc).length} municipios de ${t.d}` };
  if (t.nivel === 'dep') return { l: DEP, de: `los ${DEP.length} departamentos, incluida Bogotá` };
  if (t.nivel === 'zona') { const l = ZONAS.filter(z => z.tipo === t.tipo); return { l, de: `${TIPOS[t.tipo].los.replace(/^(las|los) /, `$1 ${l.length} `)}` }; }
  return { l: [], de: '' };
}
// Año atípico: un solo año concentra buena parte del cambio del periodo y se sale con claridad del vaivén.
export function anioRaro(t, q, i, j) {
  const v = serie(t, q), d = v[j] - v[i], s = Math.max(vaDe(t, q), 0.5); if (Math.abs(d) < 1) return null;
  let m = null; for (let k = i + 1; k <= j; k++) { const e = v[k] - v[k - 1]; if (Math.sign(e) === Math.sign(d) && (!m || Math.abs(e) > Math.abs(m.d))) m = { k, d: e }; }
  if (!m || Math.abs(m.d) < 3 * s) return null; const parteDe = m.d / d; return parteDe >= 0.4 ? { ...m, p: parteDe } : null;
}
const CLAVE = { '4.3': [20, 'La minería'], '5.3': [20, 'Los nevados'], '2.7': [18, 'El páramo y el arbustal andino'], '2.8': [18, 'Los humedales de páramo'], '1.2': [18, 'Los manglares'], '2.1': [12, 'Los humedales y la vegetación inundable'], '3.2': [10, 'La palma de aceite'], '4.2': [8, 'Los pueblos y ciudades'], '3.5': [6, 'El arroz'], '3.1': [6, 'Las plantaciones forestales'], '2.2': [8, 'Las sabanas y herbazales'] };
const sing = q => /^(La|El) /.test(CLAVE[q][1]);
const HACER = {
  '4.3': 'Pregunta a la Agencia Nacional de Minería y a la autoridad ambiental por los títulos y las licencias de la zona.', '5.3': 'Consulta el seguimiento de glaciares del Ideam, que es la fuente oficial.',
  '2.7': 'Compara con la delimitación oficial del páramo y con lo que dice la autoridad ambiental.', '2.8': 'Compara con la delimitación oficial del páramo y visita los humedales más cercanos.', '1.2': 'Compara con la zonificación de manglares de la autoridad ambiental.', '2.1': 'Revisa si el cambio coincide con sequías, drenajes o rellenos.',
  '3.2': 'Revisa qué cobertura había antes en esas áreas.', '4.2': 'Revisa si el plan de ordenamiento previó ese crecimiento.', '3.5': 'Confirma con los productores si el cambio es permanente o de una cosecha.', '3.1': 'Confirma qué especies son y desde cuándo están sembradas.', '2.2': 'Las sabanas también son ecosistemas naturales: inclúyelas en el seguimiento.',
};

// En los documentos técnicos la misma recomendación va en redacción impersonal.
const FORMAL = {
  'Inclúyelo entre las prioridades: lo que pase aquí pesa en las cifras de todo el país.': 'Incluirlo entre las prioridades, por su peso en el total nacional.',
  'Averigua qué funcionó, para mantenerlo.': 'Identificar qué factores explican la mejora, para mantenerlos.',
  'Averigua qué reemplazó esa vegetación: potreros, cultivos, quemas u obras.': 'Identificar qué cobertura reemplazó a la vegetación natural y con qué uso.',
  'Cada parche cuenta: haz un inventario de los que quedan, sobre todo junto al agua.': 'Inventariar los relictos de vegetación natural, con prioridad en las rondas hídricas.',
  'Compara con la delimitación oficial del páramo y con lo que dice la autoridad ambiental.': 'Contrastar con la delimitación oficial del páramo y con la información de la autoridad ambiental.',
  'Compara con la delimitación oficial del páramo y visita los humedales más cercanos.': 'Contrastar con la delimitación oficial del páramo y verificar en campo los humedales.',
  'Compara con la zonificación de manglares de la autoridad ambiental.': 'Contrastar con la zonificación de manglares de la autoridad ambiental.',
  'Confirma con los productores si el cambio es permanente o de una cosecha.': 'Confirmar con los productores si el cambio es permanente o estacional.',
  'Confirma en el terreno qué vegetación es y desde cuándo está.': 'Verificar en campo el tipo de vegetación y su antigüedad.',
  'Confirma en el terreno si es monte que se recupera, una plantación o un cafetal con sombra.': 'Verificar en campo si se trata de regeneración natural, plantaciones o cafetales con sombra.',
  'Confirma qué especies son y desde cuándo están sembradas.': 'Verificar las especies y la fecha de siembra.',
  'Consulta el seguimiento de glaciares del Ideam, que es la fuente oficial.': 'Consultar el seguimiento de glaciares del Ideam, que es la fuente oficial.',
  'Es el momento de actuar: pregunta qué cambió en la zona en los últimos diez años.': 'Indagar qué cambió en la zona durante la última década y priorizar su seguimiento.',
  'Espera la próxima colección antes de sacar conclusiones de ese año.': 'Esperar la próxima colección antes de interpretar ese año.',
  'La meta puede ser conservar. Vigila los frentes nuevos, aunque sean pequeños.': 'Orientar la meta a la conservación y vigilar los frentes nuevos, aunque sean pequeños.',
  'Las sabanas también son ecosistemas naturales: inclúyelas en el seguimiento.': 'Incluir las sabanas en el seguimiento, por tratarse de ecosistemas naturales.',
  'Mira qué municipios concentran la pérdida y empieza por ellos.': 'Identificar los municipios que concentran la pérdida y priorizarlos.',
  'No mires solo el saldo: un bosque nuevo no reemplaza de inmediato a uno viejo.': 'Analizar la pérdida y la ganancia brutas, además del saldo: un bosque joven no equivale a uno maduro.',
  'No uses esta cifra para decir que el bosque subió o bajó. Sirve como línea de base.': 'No interpretar esta cifra como aumento o disminución. Puede usarse como línea base.',
  'Pon este tema entre los primeros del plan de desarrollo.': 'Priorizar este tema en el plan de desarrollo y en el seguimiento.',
  'Pregunta a la Agencia Nacional de Minería y a la autoridad ambiental por los títulos y las licencias de la zona.': 'Solicitar a la Agencia Nacional de Minería y a la autoridad ambiental la información de títulos y licencias.',
  'Revisa qué cobertura había antes en esas áreas.': 'Revisar qué cobertura existía antes en esas áreas.',
  'Revisa si el cambio coincide con sequías, drenajes o rellenos.': 'Revisar si el cambio coincide con sequías, drenajes o rellenos.',
  'Revisa si el plan de ordenamiento previó ese crecimiento.': 'Contrastar el crecimiento con el plan de ordenamiento territorial.',
  'Revisa si queda poco por perder o si algo está funcionando.': 'Establecer si la desaceleración obedece a la gestión o al agotamiento de la cobertura.',
  'Ubica con la comunidad las zonas donde ocurrió y pregunta por los permisos de aprovechamiento.': 'Ubicar con las comunidades las zonas de pérdida y revisar los permisos de aprovechamiento forestal.',
  'Usa estos datos como línea de base.': 'Usar estos datos como línea base.',
  'Usa la serie de cuarenta años para mostrar la magnitud, y la última década para fijar metas.': 'Usar la serie completa para dimensionar el cambio y la última década para fijar metas.',
};
const registro = s => !TEC ? s : FORMAL[s] ?? s.replace(/^Revisa imágenes/, 'Revisar imágenes');

export function hallazgos(t, max = 5) {
  const h = [], pon = (k, peso, tit, txt, hacer, f) => h.push({ k, peso, tit, txt, hacer: registro(hacer), f }), P = pares(t), u = t.total[ULT], esMun = t.nivel === 'mun' || t.nivel === 'zona', m10 = hayTrans(t, A, ULT);
  const fr = (q, i = A, j = ULT) => X.frase(t, q, i, j, false);
  /* bosque y otra vegetación natural */
  for (const q of ['1', '2']) {
    const c = cambio(t, q, A, ULT); if (c.f === 'peq') continue; const b = q === '1', nom = b ? 'bosque' : TEC ? 'vegetación natural no boscosa' : 'otra vegetación natural';
    if (ok(c)) {
      const o = P.l.length > 3 ? P.l.map(x => [x.id, serie(x, q)[ULT] - serie(x, q)[A]]).sort((a, z) => (a[1] - z[1]) * (c.d < 0 ? 1 : -1)) : [], p = o.findIndex(e => e[0] === t.id) + 1, alto = p && p <= Math.min(5, Math.ceil(P.l.length / 4));
      const dest = m10 ? Object.entries(m10).filter(([k]) => c.d < 0 ? k[0] === q && k[1] !== q : k[1] === q && k[0] !== q).sort((a, z) => z[1] - a[1])[0] : null;
      pon('nat' + q, 50 + Math.min(26, Math.abs(c.pct ?? 0) * 2) + (c.f === 'firme' ? 8 : 0) + (alto ? 6 : 0) + tam(c.d) - (b ? 0 : 10), `${c.d < 0 ? 'Se perdió' : 'Aumentó'}${c.d < 0 ? '' : b ? ' el' : ' la'} ${nom} en los últimos diez años`,
        `${fr(q)}${alto ? ` Es el puesto ${p} en ${c.d < 0 ? 'pérdida' : 'aumento'} entre ${P.de}.` : ''}${dest && dest[1] >= 50 ? ` El paso más grande fue de ${min(G[dest[0][0]].n)} a ${min(G[dest[0][1]].n)}: ${ha(dest[1])}.` : ''}`,
        c.d < 0 ? !esMun ? 'Mira qué municipios concentran la pérdida y empieza por ellos.' : b ? 'Ubica con la comunidad las zonas donde ocurrió y pregunta por los permisos de aprovechamiento.' : 'Averigua qué reemplazó esa vegetación: potreros, cultivos, quemas u obras.' : b ? 'Confirma en el terreno si es monte que se recupera, una plantación o un cafetal con sombra.' : 'Confirma en el terreno qué vegetación es y desde cuándo está.', c.f);
      const r = anioRaro(t, q, A, ULT);
      if (r) pon('raro' + q, 66 + 12 * r.p - (b ? 0 : 8), `Un solo año concentra ${r.p >= 0.95 ? 'todo ese cambio' : `el ${n0(r.p * 100)} % de ese cambio`}`,
        `Entre ${ANIOS[r.k - 1]} y ${ANIOS[r.k]} el cambio fue de ${haS(r.d)}${r.p > 1 ? ', más que el saldo de toda la década' : ''}. Un salto así puede ser un hecho real o un cambio en la clasificación del mapa${r.k === ULT ? ', sobre todo porque el último año pasa por menos filtros' : ''}.`,
        `Revisa imágenes de mayor detalle de ${ANIOS[r.k - 1]} y ${ANIOS[r.k]} antes de fijar una meta o buscar una causa.`, 'cuidado');
      const R = X.fraseRumbo(t, q), pr = { nueva: 74, mas: 72, giro: 60, menos: 46 }[R.k];
      if (pr) pon('rumbo' + q, pr - (b ? 0 : 8), { nueva: `La pérdida de ${nom} es reciente`, mas: `La pérdida de ${nom} se acelera`, giro: `${b ? 'El bosque' : mayus(G[q].a)} pasó de disminuir a aumentar`, menos: `La pérdida de ${nom} perdió velocidad` }[R.k], R.txt, { nueva: 'Es el momento de actuar: pregunta qué cambió en la zona en los últimos diez años.', mas: 'Pon este tema entre los primeros del plan de desarrollo.', giro: 'Averigua qué funcionó, para mantenerlo.', menos: 'Revisa si queda poco por perder o si algo está funcionando.' }[R.k], R.ahora.f);
    } else if (b && c.f === 'nocon') pon('quieto', 44, TEC ? 'La formación boscosa no muestra un cambio concluyente' : 'El bosque no muestra un cambio claro', `${fr('1')} La diferencia no supera el vaivén normal de los datos.`, 'No uses esta cifra para decir que el bosque subió o bajó. Sirve como línea de base.', 'nocon');
  }
  /* largo plazo y lo que queda */
  const L = cambio(t, '1', 0, ULT); if (L.f === 'firme' && L.pct <= -15) pon('largo', 50 + Math.min(18, -L.pct / 4), `Desde ${ANIOS[0]} se perdió ${L.pct <= -48 ? 'cerca de la mitad del bosque o más' : L.pct <= -30 ? 'cerca de un tercio del bosque o más' : 'una parte importante del bosque'}`, fr('1', 0), 'Usa la serie de cuarenta años para mostrar la magnitud, y la última década para fijar metas.', L.f);
  const N = parte(t, 'N', ULT); if (N < 12 && u >= 500) pon('poca', 58 - N, 'Queda poca vegetación natural', `Solo ${n1(N)} de cada 100 hectáreas son de bosque u otra vegetación natural: ${ha(t.g.N[ULT])}.`, 'Cada parche cuenta: haz un inventario de los que quedan, sobre todo junto al agua.', null);
  else if (N >= 88 && u >= 500) pon('mucha', 47, 'Conserva la mayor parte de su vegetación natural', `${n0(N)} de cada 100 hectáreas son de bosque u otra vegetación natural: ${ha(t.g.N[ULT])}.`, 'La meta puede ser conservar. Vigila los frentes nuevos, aunque sean pequeños.', null);
  /* clases que merecen atención */
  const co = T('CO');
  for (const q of Object.keys(CLAVE)) {
    if (!t.s[q]) continue; const c = cambio(t, q, A, ULT), [pz, nom] = CLAVE[q], s1 = sing(q);
    if (ok(c) && Math.abs(c.d) >= 50 && (Math.abs(c.pct ?? 100) >= 15 || Math.abs(c.d) >= 0.01 * u)) { const natu = q[0] === '1' || q[0] === '2' || q === '5.3', r = q === '2.2' && Math.abs(c.pct ?? 0) < 15 ? -10 : 0;
      pon('c' + q, 36 + pz + r + Math.min(14, Math.abs(c.pct ?? 40) / 8) + (c.f === 'firme' ? 4 : 0) + (natu && c.d < 0 ? 4 : 0) - (natu && c.d > 0 ? 14 : 0) - (Math.abs(c.d) < 2e-4 * u ? 14 : 0), `${nom} ${c.d > 0 ? s1 ? 'aumentó' : 'aumentaron' : s1 ? 'disminuyó' : 'disminuyeron'}`, fr(q), HACER[q], c.f); }
    if (t.nivel !== 'pais') { const p = serie(t, q)[ULT] / (serie(co, q)[ULT] || 1) * 100, tope = esMun ? 3 : 15; if (p >= tope && serie(t, q)[ULT] >= 300) pon('p' + q, 42 + Math.min(20, p / (esMun ? 1 : 4)), `Tiene una parte importante de ${min(nom)} del país`, `En ${ANIOS[ULT]} reunía ${ha(serie(t, q)[ULT])}, el ${n1(p)} % del total nacional.`, 'Inclúyelo entre las prioridades: lo que pase aquí pesa en las cifras de todo el país.', null); }
  }
  /* mucho movimiento, saldo pequeño */
  if (m10 && t.g[1][ULT] >= 200) { let p = 0, n = 0; for (const [k, x] of Object.entries(m10)) if (k[0] !== k[1]) { if (k[0] === '1') p += x; if (k[1] === '1') n += x; } const s = Math.abs(n - p); if (Math.min(p, n) >= 300 && Math.min(p, n) > 1.5 * s) pon('mueve', 45 + Math.min(8, Math.log10(p)), 'El saldo del bosque esconde mucho movimiento', `En diez años se perdieron ${ha(p)} y se ganaron ${ha(n)} en otros sitios. El saldo es de ${haS(n - p)}.`, 'No mires solo el saldo: un bosque nuevo no reemplaza de inmediato a uno viejo.', null); }
  /* el último mapa */
  const v1 = t.g[1], u1 = v1[ULT] - v1[ULT - 1]; if (!h.some(e => e.k === 'raro1' && e.txt.includes(String(ANIOS[ULT]))) && t.g[1][ULT] >= 200 && Math.abs(u1) >= 4 * Math.max(vaDe(t, '1'), 0.5)) pon('ultimo', 43, 'El último mapa muestra un salto', `Entre ${ANIOS[ULT - 1]} y ${ANIOS[ULT]} el bosque cambió ${haS(u1)}, mucho más que en un año normal. El último mapa pasa por menos filtros.`, 'Espera la próxima colección antes de sacar conclusiones de ese año.', 'cuidado');
  h.sort((a, b) => b.peso - a.peso);
  // Sin repetir: el año atípico va después del cambio al que se refiere, y el largo plazo no desplaza a la última década.
  const r = []; for (const e of h) { if (r.length >= max) break; if (e.k.startsWith('raro') && !r.some(x => x.k === 'nat' + e.k.slice(4))) { const p = h.find(x => x.k === 'nat' + e.k.slice(4)); if (p && r.length < max - 1) r.push(p); else continue; } if (!r.includes(e)) r.push(e); }
  if (!r.length) { const g = [...GR].sort((a, b) => parte(t, b, ULT) - parte(t, a, ULT))[0]; r.push({ k: 'base', peso: 1, tit: 'No se ve ningún cambio destacado', txt: `La cobertura más extensa es ${min(G[g].n)}, con ${ha(t.g[g][ULT])} (${n1(parte(t, g, ULT))} %). Los demás cambios no superan el vaivén normal de los datos o son muy pequeños.`, hacer: registro('Usa estos datos como línea de base.'), f: null }); }
  return r;
}

/* ---------- dónde actuar primero ---------- */
// Regla visible, no un índice oculto: combina qué tan firme es la pérdida, si se acelera y qué tan grande es frente a lo que había.
export const PRIO = {
  alta: { n: 'Prioridad alta', c: '#8f3b18', d: 'Pérdida firme que empezó o se aceleró en los últimos diez años, o que superó el 10 % de lo que había.' },
  media: { n: 'Prioridad media', c: '#d07f52', d: 'Pérdida firme que sigue al mismo ritmo o más lento, o pérdida probable que empezó o se aceleró.' },
  vigilar: { n: 'Vigilar', c: '#f0cdb7', d: 'Pérdida probable, que conviene confirmar.' },
  sin: { n: 'Sin señal clara', c: '#e3e8e5', d: 'El cambio no se distingue del vaivén de los datos.' },
  sube: { n: 'Aumento', c: '#6f9fc2', d: 'El saldo de los últimos diez años es de aumento. Conviene saber si es recuperación natural.' },
  poco: { n: 'Muy poca área', c: '#c9ced1', d: 'Hay menos de 50 hectáreas: es muy poco para medirlo.' },
};
export function prioridad(t, q = '1') {
  const c = cambio(t, q, A, ULT); if (c.f === 'peq') return { k: 'poco', c }; const r = rumbo(t, q).k, sube = r === 'mas' || r === 'nueva';
  const k = c.f === 'nocon' ? 'sin' : c.d > 0 ? 'sube' : c.f === 'firme' ? (sube && (c.pct <= -1 || c.d <= -500)) || c.pct <= -10 ? 'alta' : 'media' : sube ? 'media' : 'vigilar';
  return { k, c, r };
}
export const porque = p => p.k === 'poco' || p.k === 'sin' ? PRIO[p.k].d : `${haS(p.c.d)} en diez años (${pctS(p.c.pct)}). ${{ mas: 'La pérdida se aceleró.', nueva: 'La pérdida es reciente.', igual: 'El ritmo no cambió.', menos: 'La pérdida perdió velocidad.', giro: 'Antes disminuía.', sube: 'Antes no disminuía.', nada: '' }[p.r]}`.trim();

/* ---------- código para comprobar las cifras ---------- */
// Resume las áreas de las cinco categorías en cuatro años. Si alguien cambia una cifra en un informe, la página muestra cuál era la correcta.
export const CLAVES = [0, ULT - 10, ULT - 5, ULT];
export function codigo(t) {
  const s = [t.id, ANIOS[ULT], ...CLAVES.flatMap(k => GR.map(g => Math.round(t.g[g][k])))].join('|'); let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let k = 0; k < s.length; k++) { const c = s.charCodeAt(k); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909);
  const n = 4294967296 * (2097151 & b) + (a >>> 0), L = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; let r = '', x = n; for (let k = 0; k < 6; k++) { r = L[x % 32] + r; x = Math.floor(x / 32); } return r;
}
