// Informes: cada uno es una lista de bloques con las mismas salidas (página, PDF, Word). El sencillo y el técnico son documentos distintos.
import { conNombres, G, GR, ANIOS, ULT, CLASES, FIR, COLECCION, AUTOR, VISOR, TIPOS, RUMBOS, PLAN, T, cto, cambio, ciclos, parte, serie, tasa, brutas, delDep, hayTrans, ha, haS, n0, n1, pctS, esc, mayus, signo, llano, vaDe } from './nucleo.js';
import * as X from './textos.js';
import { luzSVG } from './graficas.js';

const fecha = () => new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
const tipoDe = t => t.nivel === 'pais' ? 'País' : t.nivel === 'dep' ? 'Departamento' : t.nivel === 'zona' ? TIPOS[t.tipo].n + (t.tipo === 'cuenca' ? ' hidrográfica (nivel 3)' : t.tipo === 'region' ? ' biogeográfica' : '') : t.ind ? 'Territorio indígena' : t.resto ? 'Zona sin municipio' : 'Municipio';
const conDepto = t => t.nivel !== 'pais' && t.nivel !== 'zona' && !t.ind && !t.resto && delDep(t.dc).length > 3;
export const contacto = () => [['Autor y responsable', AUTOR.nombre], ['Correo personal', AUTOR.personal], ['Correo académico', AUTOR.academico], ['WhatsApp', AUTOR.whatsapp], ['ORCID', `https://orcid.org/${AUTOR.orcid}`]];
export const TIPOS_INF = { sencillo: 'Para la comunidad', tecnico: 'Técnico', comparativo: 'Comparativo' };
// El técnico usa los nombres de la leyenda de MapBiomas; los otros dos, los nombres sencillos. Cada gráfica recuerda con cuáles se dibuja.
export function armar(t, o = {}) {
  const k = o.tipo ?? 'sencillo', tec = k === 'tecnico', b = conNombres(tec, () => ({ sencillo, tecnico, comparativo }[k])(t, { n: 5, extra: null, comp: [], temas: ['1', '3'], ...o }));
  for (const x of b) if (x.t === 'fig') { const f = x.f; x.f = { ...f, svg: w => conNombres(tec, () => f.svg(w)) }; }
  return b;
}

/* ---------- 1. Para la comunidad: corto, sin fórmulas, con preguntas y pasos ---------- */
function sencillo(t, { n, extra }) {
  const b = [], mas = (...x) => b.push(...x), i = ULT - 10, fig = q => q && mas({ t: 'fig', f: q }), h = x => mas({ t: 'h', x }), p = x => mas({ t: 'p', x });
  mas({ t: 'titulo', x: `Así ha cambiado la tierra ${t.en}`, s: `Informe para la comunidad · ${ANIOS[0]} a ${ANIOS[ULT]}` });
  mas({ t: 'ficha', f: [['Lugar', t.nombre], ['Tamaño', `${ha(t.total[ULT])} vistas desde el satélite`], ['Fecha del informe', fecha()]] });
  h('Lo más importante'); X.resumen(t, i, ULT).forEach(p);
  mas({ t: 'nota', x: 'El semáforo dice qué tan seguro es el dato, no si el cambio es bueno o malo. Verde: dato firme. Amarillo: tomarlo con cuidado. Rojo: no alcanza para afirmar un cambio. Gris: área muy pequeña para medirla bien.' });
  h('En los últimos cinco años'); X.resumen(t, ULT - 5, ULT).slice(1).forEach(p); mas({ t: 'tabla', d: X.tablaCambios(t, ULT - 5, ULT) });
  h('Qué hay hoy'); fig(X.figCuadritos(t, i, ULT));
  h('Qué cambió en los últimos diez años'); fig(X.figBalance(t, i, ULT)); fig(X.figFlujo(t, i, ULT));
  if (extra) { h(X.nomPer(...extra)); X.resumen(t, ...extra).slice(1).forEach(p); fig(X.figBalance(t, ...extra)); }
  h('Cuarenta años en una mirada'); fig(X.figAcumulada(t)); mas({ t: 'tabla', d: X.tablaCambios(t, 0, ULT) });
  if (Math.max(...t.g[1]) >= 50) { h('¿El bosque va mejor o peor que antes?'); p(X.fraseRumbo(t, '1').txt); fig(X.figCiclos(t, '1', n)); }
  if (conDepto(t)) { h(t.nivel === 'mun' ? `Su lugar en ${t.d}` : `Los municipios de ${t.d}`); fig(X.figMapa(t, '1', i, ULT)); }
  h('Preguntas para conversar en la vereda, la junta o el concejo'); mas({ t: 'lista', l: X.preguntas(t, i, ULT) });
  h('Qué puedes hacer con este informe'); mas({ t: 'num', l: ['Llévalo a una reunión y compara lo que dice con lo que la gente ha visto.', 'Ubica en un mapa las zonas donde creen que ocurrió el cambio y toma fotos con fecha.', 'Pide información a la alcaldía o a la autoridad ambiental. En la página «Para decidir» del visor hay un borrador de derecho de petición con estos datos.', 'Participa cuando se discutan el plan de desarrollo y el plan de ordenamiento.', 'Si necesitas sustentar un proyecto o una convocatoria, descarga el informe técnico.'] });
  h('Lo que hay que tener en cuenta'); mas({ t: 'lista', l: X.LIMITES.filter((_, k) => [0, 1, 3, 6].includes(k)).map(([a, c]) => `${a} ${c}`) });
  h('Palabras que usamos'); mas({ t: 'lista', l: GR.map(g => `${G[g].n}: ${G[g].ex.charAt(0).toLowerCase() + G[g].ex.slice(1)}`) });
  h('De dónde sale la información'); p(X.cita()); p(`Este informe se puede copiar, imprimir y compartir. Solo hay que citar la fuente y el visor (licencia ${VISOR.licencia}).`);
  h('Contacto'); mas({ t: 'ficha', f: contacto().slice(0, 4) }); p(`Hecho con el visor «${VISOR.nombre}»: ${VISOR.enlace}`);
  return b;
}

/* ---------- piezas del informe técnico ---------- */
const sg = v => Math.round(v) === 0 ? '0' : signo(v) + n0(v), d1 = v => v === null || !isFinite(v) ? '—' : (Math.abs(v) < 0.05 ? '0,0' : signo(v) + n1(v)), d2 = v => v === null || !isFinite(v) ? '—' : signo(+v.toFixed(2)) + Math.abs(v).toFixed(2).replace('.', ',');
const nom = q => q.includes('.') ? `${q} ${G[q].n}` : G[q].tec, raz = (t, q, c) => c.f === 'peq' ? '—' : n1(Math.abs(c.d) / Math.max(vaDe(t, q), 0.5));
export const tablaTec = (t, i, j, qs = [...GR, 'N', 'A']) => ({
  cab: ['Cobertura', `${ANIOS[i]} (ha)`, `${ANIOS[j]} (ha)`, 'Δ (ha)', 'Δ (%)', 'Δ (pp)', 'r (% anual)', '|Δ|/σ', 'Solidez'],
  filas: qs.map(q => cambio(t, q, i, j)).filter(c => c.a >= 0.5 || c.b >= 0.5).map(c => [{ c: G[c.q].c, x: c.q === 'N' ? 'Vegetación natural (1 + 2)' : c.q === 'A' ? 'Área antrópica (nivel 0)' : nom(c.q) }, n0(c.a), n0(c.b), sg(c.d), d1(c.pct), d1(c.pp), d2(tasa(c.a, c.b, j - i)), raz(t, c.q, c), { f: c.f, tec: 1 }]),
});
export function tablaMatriz(t, i, j) {
  const m = hayTrans(t, i, j); if (!m) return null; const v = (a, b) => m[a + b] ?? 0, s = l => l.reduce((x, y) => x + y, 0);
  const cor = { 1: 'Boscosa', 2: 'No boscosa', 3: 'Agropecuaria', 4: 'Sin vegetación', 5: 'Agua' };
  return { cab: [`De ${ANIOS[i]} \\ a ${ANIOS[j]}`, ...GR.map(g => cor[g]), `Total ${ANIOS[i]}`], filas: [...GR.map(a => [{ c: G[a].c, x: G[a].tec }, ...GR.map(b => a === b ? { neg: n0(v(a, b)) } : n0(v(a, b))), n0(s(GR.map(b => v(a, b))))]), [`Total ${ANIOS[j]}`, ...GR.map(b => n0(s(GR.map(a => v(a, b))))), n0(s(GR.flatMap(a => GR.map(b => v(a, b)))))]] };
}
export const tablaBruta = f => ({ cab: ['Periodo', 'Pérdida bruta (ha)', 'Ganancia bruta (ha)', 'Saldo (ha)', 'Pérdida por año (ha)', 'Ganancia / pérdida'], filas: [...f.map(e => [`${ANIOS[e.i]}–${ANIOS[e.j]}`, n0(e.pierde), n0(e.gana), sg(e.neto), n0(e.pierde / (e.j - e.i)), e.pierde ? n1(e.gana / e.pierde * 100) + ' %' : '—'])] });
export const tablaGob = (t, g) => ({ cab: ['Periodo', 'Años comparados', 'Δ (ha)', 'Δ (ha por año)', 'r (% anual)', 'Solidez'], filas: X.filasGobierno(t, g).map(c => [c.et + (c.curso ? ' (en curso)' : ''), `${ANIOS[c.i]}–${ANIOS[c.j]}`, sg(c.d), sg(c.anual), d2(tasa(c.a, c.b, c.j - c.i)), { f: c.f, tec: 1 }]) });
export const tablaRango = (t, i, j) => ({ cab: ['Cobertura', 'Δ (ha)', 'Mínimo (ha)', 'Máximo (ha)', 'Mismo signo'], filas: X.filasRango(t, i, j).map(e => [{ c: e.c, x: G[e.q].tec }, sg(e.d), sg(e.min), sg(e.max), `${e.igual} de ${e.k}`]) });
export const tablaSerie = t => ({ cab: ['Año', ...GR.map(g => ({ 1: 'Boscosa', 2: 'No boscosa', 3: 'Agropecuaria', 4: 'Sin vegetación', 5: 'Agua' }[g])), 'Total'], filas: ANIOS.map((a, k) => [String(a), ...GR.map(g => n0(t.g[g][k])), n0(t.total[k])]) });

/* ---------- 2. Técnico: estructura APA, redacción impersonal, métodos, tablas completas y referencias ---------- */
function tecnico(t, { n, extra }) {
  const b = [], mas = (...x) => b.push(...x), i = ULT - 10, p = x => mas({ t: 'p', x }), li = l => mas({ t: 'lista', l });
  let kh = 0, k2 = 0, kt = 0, kf = 0;
  const h = x => { kh++; k2 = 0; mas({ t: 'h', x: `${kh}. ${x}` }); }, h2 = x => mas({ t: 'h2', x: `${kh}.${++k2} ${x}` });
  const tab = (d, tit, nota) => { if (d?.filas?.length) mas({ t: 'tabla', d, ap: { n: `Tabla ${++kt}`, tit, nota } }); return kt; }, fig = (f, nota) => { if (f) mas({ t: 'fig', f, ap: { n: `Figura ${++kf}`, tit: f.tit, nota: nota ?? f.tec } }); return kf; };
  const c10 = cambio(t, '1', i, ULT), c40 = cambio(t, '1', 0, ULT), c5 = cambio(t, '1', ULT - 5, ULT), a10 = cambio(t, '3', i, ULT), a40 = cambio(t, '3', 0, ULT), N40 = cambio(t, 'N', 0, ULT), R = X.fraseRumbo(t, '1'), m10 = hayTrans(t, i, ULT), m40 = hayTrans(t, 0, ULT), fb = brutas(t, '1'), sb = q => FIR[q.f].t.toLowerCase(), nr = x => d2(tasa(x.a, x.b, x.j)), hayB = c40.a >= 50 || c40.b >= 50;
  const T1 = (c, y) => `${haS(c.d)} (${pctS(c.pct)}; r = ${d2(tasa(c.a, c.b, y))} % anual; dato ${sb(c)})`;
  mas({ t: 'titulo', x: `Cambios en la cobertura y el uso del suelo ${t.en}, ${ANIOS[0]}–${ANIOS[ULT]}`, s: 'Informe técnico', sobrio: true });
  mas({ t: 'ficha', f: [['Unidad de análisis', t.nombre], ['Tipo de unidad', tipoDe(t)], ...(t.nivel === 'mun' && !t.ind && !t.resto ? [['Código DANE', t.id]] : []), ['Área mapeada', ha(t.total[ULT])], ['Fuente de los datos', `MapBiomas Colombia, ${COLECCION.nombre} (${ANIOS[0]}–${ANIOS[ULT]})`], ['Elaboración', `${AUTOR.nombre}, visor «${VISOR.nombre}», versión ${VISOR.version}`], ['Fecha de generación', fecha()]] });

  mas({ t: 'h', x: 'Resumen' });
  p(`Se analizó la serie anual de cobertura y uso del suelo ${t.en} con los datos de MapBiomas Colombia, ${COLECCION.nombre}, para ${ANIOS[0]}–${ANIOS[ULT]}. ${hayB ? `En ${ANIOS[ULT]} la formación boscosa ocupó ${ha(c10.b)}, el ${n1(parte(t, '1', ULT))} % del área mapeada. Su variación neta fue de ${T1(c10, 10)} en los últimos diez años y de ${T1(c40, ULT)} en todo el periodo. ` : 'La formación boscosa no alcanza las 50 ha en la unidad. '}El área agropecuaria varió ${T1(a10, 10)} en los últimos diez años. ${m40 && (m40['13'] ?? 0) >= 50 ? `Entre los años extremos, ${ha(m40['13'])} pasaron de formación boscosa a uso agropecuario y ${ha(m40['31'] ?? 0)} registraron el paso contrario. ` : ''}Los resultados son indicativos, no identifican causas ni responsables y requieren verificación con información oficial y de campo.`);
  p(`Palabras clave: cobertura del suelo, uso del suelo, deforestación, MapBiomas, ordenamiento territorial, ${cto(t)}.`);

  h('Introducción');
  p('Los planes de desarrollo y de ordenamiento territorial requieren un diagnóstico del estado de los recursos naturales (Ley 152 de 1994; Ley 388 de 1997). Las series anuales derivadas de imágenes de satélite permiten construir esa línea de base con un método uniforme para todo el país y durante cuatro décadas.');
  p(`El objetivo de este informe es describir la magnitud, el ritmo y la solidez de los cambios de cobertura ${t.en} entre ${ANIOS[0]} y ${ANIOS[ULT]}, con énfasis en los últimos cinco y diez años. El alcance es descriptivo: no se evalúan causas, responsabilidades ni la gestión de ninguna administración.`);

  h('Datos y métodos');
  h2('Fuente'); p(`Se usaron las tablas de áreas y de transiciones de ${COLECCION.nombre} de MapBiomas Colombia (Fundación Gaia Amazonas, 2026), obtenidas por clasificación automática de imágenes Landsat con resolución de 30 m. La leyenda tiene 28 clases observadas agrupadas en cinco categorías de nivel 1. Se excluyó la clase «No observado».`);
  h2('Indicadores');
  tab({ cab: ['Indicador', 'Cálculo', 'Lectura'], filas: [['Δ (ha)', 'A₂ − A₁', 'Cambio neto entre dos años'], ['Δ (%)', '(A₂ − A₁) / A₁ × 100', 'Cambio frente al área inicial'], ['Δ (pp)', '(A₂ / total₂ − A₁ / total₁) × 100', 'Puntos porcentuales del área mapeada'], ['r (% anual)', 'ln(A₂ / A₁) / (t₂ − t₁) × 100', 'Tasa anual (Puyravaud, 2003)'], ['σ (ha)', '1,4826 × mediana de |xₜ − media móvil de 5 años|', 'Ruido interanual de la serie (Rousseeuw y Croux, 1993)'], ['|Δ| / σ', 'Cociente', 'Cuántas veces supera el cambio al ruido']], texto: true }, 'Indicadores calculados', 'A₁ y A₂ son las áreas en el año inicial (t₁) y final (t₂).');
  h2('Solidez del dato'); p('Cada cambio se clasificó con un criterio propio, que no es de MapBiomas. Sólido: |Δ| de 3σ o más y de al menos 0,5 % del área inicial. Indicativo: |Δ| entre 1,5σ y 3σ. No concluyente: |Δ| < 1,5σ. No evaluable: promedio de los dos años menor de 50 ha. Si el signo se invierte en la prueba de años vecinos, la categoría baja un nivel. Un cambio de menos de cuatro años que termina en el último mapa se clasifica, como máximo, en indicativo. El criterio separa el cambio del ruido de la propia serie; no mide la exactitud del mapa ni detecta errores sistemáticos.');
  h2('Prueba de años vecinos'); p('El cambio se recalculó corriendo un año el inicio y el final del periodo, hasta nueve combinaciones (seis cuando el periodo termina en el último año disponible), y se llevó a la duración original. El rango obtenido muestra cuánto depende el resultado de los años elegidos. No es un intervalo de confianza.');
  h2('Rumbo'); p(`Se comparó el saldo de ${ANIOS[ULT - 10]}–${ANIOS[ULT]} con el de ${ANIOS[ULT - 20]}–${ANIOS[ULT - 10]}. Los cambios no concluyentes se trataron como cero. Se consideró aceleración o desaceleración una diferencia superior al 25 %.`);

  h('Resultados');
  h2(`Estado en ${ANIOS[ULT]}`); X.diagnostico(t).slice(0, 1).forEach(p);
  fig(X.figApiladas(t, 0, ULT));
  h2('Cambio neto');
  tab(tablaTec(t, ULT - 5, ULT), `Cambio neto por categoría, ${ANIOS[ULT - 5]}–${ANIOS[ULT]}`, 'r: tasa anual de cambio. σ: ruido interanual. pp: puntos porcentuales.');
  tab(tablaTec(t, i, ULT), `Cambio neto por categoría, ${ANIOS[i]}–${ANIOS[ULT]}`);
  tab(tablaTec(t, 0, ULT), `Cambio neto por categoría, ${ANIOS[0]}–${ANIOS[ULT]}`);
  if (extra) tab(tablaTec(t, ...extra), `Cambio neto por categoría, ${ANIOS[extra[0]]}–${ANIOS[extra[1]]}`);
  fig(X.figAcumulada(t));
  h2('Prueba de años vecinos'); const fr = X.figRango(t, i, ULT); if (fr) p(fr.dice); fig(fr); tab(tablaRango(t, i, ULT), `Cambio neto y rango al mover los años extremos, ${ANIOS[i]}–${ANIOS[ULT]}`, 'Mismo signo: pruebas que conservan el sentido del cambio original.');
  h2('Transiciones');
  if (m10) { tab(tablaMatriz(t, i, ULT), `Matriz de transición, ${ANIOS[i]}–${ANIOS[ULT]} (ha)`, 'La diagonal incluye la permanencia y los cambios entre clases de la misma categoría.'); fig(X.figFlujo(t, i, ULT)); }
  if (m40) tab(tablaMatriz(t, 0, ULT), `Matriz de transición, ${ANIOS[0]}–${ANIOS[ULT]} (ha)`, 'Compara solo los dos años extremos; no recoge los pasos intermedios.');
  tab(X.tablaTrans(t, 0, ULT), `Principales transiciones entre clases, ${ANIOS[0]}–${ANIOS[ULT]}`);
  if (fb && hayB) { h2('Pérdida y ganancia brutas de formación boscosa'); const f = X.figBruto(t, '1'); if (f) p(f.dice); fig(f); tab(tablaBruta(fb), 'Pérdida y ganancia brutas de formación boscosa por quinquenio', 'Suma de las transiciones desde y hacia la categoría. Los errores de clasificación aumentan ambas columnas.'); }
  h2(`Cambio por ciclos de ${n === 1 ? 'un año' : n + ' años'}`); if (hayB) fig(X.figCiclos(t, '1', n)); if (n > 1) tab(X.tablaCiclos(t, n), `Cambio neto por ciclo de ${n} años (ha)`, 'Cambio total de cada ciclo.' + (ciclos(n)[0].parcial ? ' * Ciclo incompleto.' : ''));
  if (hayB) { h2('Periodos de gobierno local'); p('El corte por periodos sirve para construir líneas de base y hacer seguimiento. No permite atribuir los cambios a una administración.'); tab(tablaGob(t, '1'), 'Cambio neto de formación boscosa por periodo de alcaldes y gobernadores', 'Cada periodo va del mapa del año anterior a la posesión al mapa del último año. Periodos ordinarios según el Acto Legislativo 02 de 2002.');
    h2('Rumbo de la formación boscosa'); p(R.txt); }
  if (conDepto(t) && hayB) { h2(`Contexto en ${t.d}`); const f = X.figLugar(t, '1', i, ULT); p(f.dice); fig(f); fig(X.figMapa(t, '1', i, ULT)); }
  else if (t.nivel === 'zona' && hayB) { h2(`Contexto entre ${TIPOS[t.tipo].los}`); const f = X.figLugar(t, '1', i, ULT); p(f.dice); fig(f); }
  h2('Detalle por clase'); tab(tablaTec(t, i, ULT, Object.keys(t.s).filter(q => CLASES[q]).sort()), `Cambio neto por clase de la leyenda, ${ANIOS[i]}–${ANIOS[ULT]}`, 'Las clases 3.3, 3.6 y 3.7 están marcadas por MapBiomas como beta.');

  h('Discusión');
  if (hayB) p(c10.f === 'nocon' ? `La variación de la formación boscosa en ${ANIOS[i]}–${ANIOS[ULT]} no supera el ruido interanual de la serie. Con estos datos no se puede afirmar que haya aumentado o disminuido.` : `La formación boscosa registró una ${c10.d < 0 ? 'reducción' : 'expansión'} neta en ${ANIOS[i]}–${ANIOS[ULT]}, con un dato ${sb(c10)}. ${fr?.f.find(e => e.q === '1') ? (e => e.igual === e.k ? 'El sentido del cambio se mantiene en todas las combinaciones de años vecinos.' : `El sentido del cambio se mantiene en ${e.igual} de ${e.k} combinaciones de años vecinos, por lo que conviene cautela.`)(fr.f.find(e => e.q === '1')) : ''}`);
  if (fb && hayB) { const P = fb.slice(-2).reduce((s, e) => s + e.pierde, 0), Q = fb.slice(-2).reduce((s, e) => s + e.gana, 0); if (P + Q >= 50) p(`El saldo neto oculta parte de la dinámica: en los dos últimos quinquenios se perdieron ${ha(P)} y se ganaron ${ha(Q)}. Una ganancia alta puede deberse a regeneración, a plantaciones o a confusión entre bosque y mosaico agropecuario, que MapBiomas reporta como error frecuente.`); }
  p(`El área agropecuaria ${a10.f === 'nocon' ? 'no muestra un cambio que supere el ruido interanual en los últimos diez años' : `${a10.d > 0 ? 'aumentó' : 'disminuyó'} ${ha(Math.abs(a10.d))} en los últimos diez años`}. La clase «mosaico de agricultura o pasto» reúne potreros, cultivos y tierras en descanso, y el café no se distingue por separado. Por eso no es posible atribuir el cambio a un cultivo específico.`);

  h('Limitaciones y usos admisibles');
  li(X.LIMITES.map(([a, c]) => `${a} ${c}`));
  tab({ cab: ['Uso', '¿Es adecuado?', 'Condición'], filas: X.USOS, texto: true, an: [58, 24, 92] }, 'Usos admisibles de este informe');

  h('Marco normativo de referencia');
  p('La tabla relaciona las normas que dan contexto al uso de esta información. No constituye concepto jurídico, y la vigencia de cada norma debe confirmarse antes de citarla.');
  tab({ cab: ['Norma', 'Qué establece', 'Relación con este informe'], filas: X.NORMAS, texto: true, an: [50, 70, 54] }, 'Normas relacionadas');

  h('Conclusiones');
  li([hayB ? `Entre ${ANIOS[0]} y ${ANIOS[ULT]} la formación boscosa varió ${haS(c40.d)} (${pctS(c40.pct)}) y el área agropecuaria ${haS(a40.d)} (${pctS(a40.pct)}).` : `Entre ${ANIOS[0]} y ${ANIOS[ULT]} el área agropecuaria varió ${haS(a40.d)} (${pctS(a40.pct)}).`,
    `La vegetación natural en conjunto varió ${haS(N40.d)} (${pctS(N40.pct)}), con un dato ${sb(N40)}.`,
    ...(hayB ? [`En los últimos cinco años la variación de la formación boscosa fue de ${haS(c5.d)}, con un dato ${sb(c5)}. Frente a los diez años anteriores, el área de formación boscosa ${R.r.v}.`] : []),
    'Antes de usar las cifras para tomar decisiones se recomienda contrastarlas con la información de la autoridad ambiental y verificar en campo las zonas de mayor cambio.']);

  h('Licencia, reutilización y contacto');
  p(`Este informe y sus gráficas se entregan con licencia ${VISOR.licencia}: se pueden copiar, imprimir, adaptar y distribuir, incluso con fines comerciales, si se cita la fuente, se indican los cambios y se comparte con la misma licencia. Los datos de MapBiomas Colombia son públicos, abiertos y gratuitos, sujetos a citación. No es un documento oficial de MapBiomas, del DANE ni de ninguna autoridad.`);
  p(`Cómo citar este informe: ${AUTOR.cita} (${VISOR.anio}). Cambios en la cobertura y el uso del suelo ${t.en}, ${ANIOS[0]}–${ANIOS[ULT]} [Informe técnico generado con el visor ${VISOR.nombre}]. ${VISOR.enlace}`);
  mas({ t: 'ficha', f: contacto() });
  mas({ t: 'h', x: 'Referencias' }, { t: 'refs', l: X.referencias() });
  mas({ t: 'h', x: 'Anexo A. Serie anual por categoría', hoja: true }); tab(tablaSerie(t), `Área anual por categoría, ${ANIOS[0]}–${ANIOS[ULT]} (ha)`, 'Áreas redondeadas a la hectárea. Para 1992–1995 MapBiomas completó los vacíos con el año anterior.');
  return b;
}

/* ---------- 3. Comparativo: varios territorios y varios temas a la vez ---------- */
export const tablaComp = (l, q, i, j) => ({ cab: ['Territorio', `${ANIOS[i]} (ha)`, `${ANIOS[j]} (ha)`, 'Cambio (ha)', 'Cambio (%)', '% del territorio', 'Tasa anual (%)', 'Dato'], filas: l.map(t => { const c = cambio(t, q, i, j); return [cto(t), n0(c.a), n0(c.b), sg(c.d), d1(c.pct), n1(parte(t, q, j)), d2(tasa(c.a, c.b, j - i)), { f: c.f }]; }) });
function comparativo(t, { comp, temas, i = ULT - 10, j = ULT, figs = [] }) {
  const b = [], mas = (...x) => b.push(...x), l = comp.map(T).filter(Boolean), p = x => mas({ t: 'p', x }); let kt = 0, kf = 0, kh = 0; const h = x => mas({ t: 'h', x: `${++kh}. ${x}` });
  mas({ t: 'titulo', x: `Comparación de cobertura y uso del suelo entre ${l.length} territorios`, s: `Informe comparativo, ${ANIOS[i]}–${ANIOS[j]}`, sobrio: true });
  mas({ t: 'ficha', f: [['Territorios', l.map(cto).join('; ')], ['Temas', temas.map(q => G[q].n).join('; ')], ['Periodo comparado', `${ANIOS[i]}–${ANIOS[j]}`], ['Fuente', `MapBiomas Colombia, ${COLECCION.nombre}`], ['Elaboración', `${AUTOR.nombre}, visor «${VISOR.nombre}»`], ['Fecha', fecha()]] });
  h('Reparto actual de coberturas'); mas({ t: 'fig', f: X.figPartes(l, j), ap: { n: `Figura ${++kf}`, tit: `Reparto de coberturas en ${ANIOS[j]}`, nota: 'Porcentaje sobre el área mapeada de cada territorio.' } });
  for (const q of temas) {
    h(G[q].n); const cs = l.map(x => ({ t: x, ...cambio(x, q, i, j) })), ok = cs.filter(c => c.pct !== null && (c.f === 'firme' || c.f === 'cuidado')).sort((a, c) => a.pct - c.pct);
    if (ok.length > 1) p(`En términos relativos, el cambio más bajo fue el de ${cto(ok[0].t)} (${pctS(ok[0].pct)}) y el más alto el de ${cto(ok[ok.length - 1].t)} (${pctS(ok[ok.length - 1].pct)}). Se consideran solo los datos firmes o para tomar con cuidado.`);
    else p('No hay suficientes datos firmes para ordenar los territorios en este tema.');
    const f = figs.find(e => e.q === q); if (f) mas({ t: 'fig', f, ap: { n: `Figura ${++kf}`, tit: f.tit, nota: f.tec } });
    mas({ t: 'tabla', d: tablaComp(l, q, i, j), ap: { n: `Tabla ${++kt}`, tit: `${G[q].n}: comparación ${ANIOS[i]}–${ANIOS[j]}`, nota: 'Tasa anual según Puyravaud (2003). La última columna indica si el cambio se distingue del ruido de cada serie.' } });
  }
  h('Límites de la comparación'); mas({ t: 'lista', l: ['Un territorio grande puede cambiar más hectáreas solo por su tamaño: conviene comparar porcentajes y tasas.', 'La exactitud del mapa varía entre regiones. En la última evaluación publicada, sobre la Colección 2, fue menor en el Caribe y la Orinoquía.', 'Los territorios pueden traslaparse, por ejemplo una cuenca y un municipio. Sus áreas no se deben sumar.', 'La comparación describe cambios; no explica sus causas ni califica la gestión de nadie.'] });
  h('Fuente, licencia y contacto'); p(X.cita()); p(`Se puede reutilizar con licencia ${VISOR.licencia}, citando la fuente y el visor: ${X.citaVisor()}`); mas({ t: 'ficha', f: contacto() });
  mas({ t: 'h', x: 'Referencias' }, { t: 'refs', l: [X.cita(), X.referencias().find(r => r.startsWith('Puyravaud'))] });
  return b;
}

/* ---------- salida en la página ---------- */
const celda = (c, k) => {
  if (c === null || c === undefined) return '<td></td>';
  if (typeof c !== 'object') return `<td${k ? ' class="num"' : ''}>${esc(c)}</td>`;
  if (c.f) return `<td class="fir">${luzSVG(c.f, 0.72)}<span>${c.tec ? FIR[c.f].t : FIR[c.f].n}</span></td>`;
  if ('neg' in c) return `<td class="num"><b>${esc(c.neg)}</b></td>`;
  if (c.sp) return `<td class="num">${c.sp}</td>`;
  if ('calor' in c) return `<td class="num calor" style="--k:${c.k ?? 0};--c:${c.calor < 0 ? '180,83,42' : '43,111,158'}"${c.ff === 'nocon' || c.ff === 'peq' ? ' data-flojo title="No concluyente"' : ''}>${esc(c.x)}</td>`;
  return `<td><i class="pun" style="background:${c.c}"></i>${esc(c.x)}${c.q ? `<small class="solo-tec"> ${esc(CLASES[c.q] ? 'ID ' + CLASES[c.q][1] : '')}</small>` : ''}</td>`;
};
export function tablaHTML(d) {
  // Intensidad del color por columna
  const n = d.cab.length;
  for (let k = 0; k < n; k++) { const cs = d.filas.map(f => f[k]).filter(c => c && typeof c === 'object' && 'calor' in c); const m = Math.max(...cs.map(c => Math.abs(c.calor)), 1e-9); cs.forEach(c => { c.k = c.ff === 'peq' ? 0 : +(Math.abs(c.calor) / m * 0.55).toFixed(2); }); }
  return `<div class="tabla${d.texto ? ' larga' : ''}" tabindex="0" role="group" aria-label="Tabla: desliza para ver más"><table><thead><tr>${d.cab.map((c, k) => { const q = d.filas[0]?.[k]; return `<th scope="col"${k && !d.texto && !q?.f && !q?.c ? ' class="num"' : ''}>${esc(c)}</th>`; }).join('')}</tr></thead><tbody>${d.filas.map(f => `<tr>${f.map((c, k) => d.texto ? `<td>${esc(c)}</td>` : celda(c, k)).join('')}</tr>`).join('')}</tbody></table>${d.pie ? `<p class="pie">${esc(d.pie)}</p>` : ''}</div>`;
}
const br = x => esc(x).replace(/\n/g, '<br>').replace(/_{8,}/g, '<span class="raya"></span>');
export const apa = (a, cuerpo) => `<div class="apa"><p class="apa-n">${esc(a.n)}</p><p class="apa-t">${esc(a.tit)}</p>${cuerpo}${a.nota ? `<p class="apa-nota"><i>Nota.</i> ${esc(a.nota)}</p>` : ''}</div>`;
export function html(b, figura) {
  return b.map(x => ({
    titulo: () => `<header class="inf-t${x.sobrio ? ' sobrio' : ''}"><h2>${esc(x.x)}</h2><p>${esc(x.s)}</p></header>`,
    ficha: () => `<dl class="ficha">${x.f.map(([a, c]) => `<div><dt>${esc(a)}</dt><dd>${esc(c)}</dd></div>`).join('')}</dl>`,
    h: () => `<h3>${esc(x.x)}</h3>`, h2: () => `<h4>${esc(x.x)}</h4>`, p: () => `<p>${br(x.x)}</p>`, nota: () => `<p class="nota">${esc(x.x)}</p>`,
    lista: () => `<ul>${x.l.map(l => `<li>${esc(l)}</li>`).join('')}</ul>`, num: () => `<ol>${x.l.map(l => `<li>${esc(l)}</li>`).join('')}</ol>`, refs: () => `<ul class="refs">${x.l.map(l => `<li>${esc(l)}</li>`).join('')}</ul>`,
    tabla: () => x.ap ? apa(x.ap, tablaHTML(x.d)) : tablaHTML(x.d), fig: () => figura(x.f, x.ap),
  }[x.t]())).join('');
}

/* ---------- guardar archivos ---------- */
export async function guardar(nombre, datos) {
  if (window.claude?.use) {
    const d = await window.claude.use('downloads');
    if (!d) throw { code: 'unavailable' };
    await d.save({ filename: nombre, data: datos });
    return;
  }
  // Fuera de Claude (por ejemplo, en un sitio web propio) se usa la descarga normal del navegador.
  const a = document.createElement('a'); a.href = URL.createObjectURL(datos instanceof Blob ? datos : new Blob([datos])); a.download = nombre;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export const archivo = (t, s, e) => `${s}-${llano(t.nivel === 'pais' ? 'colombia-pais' : t.nivel === 'zona' ? t.nombre : t.nivel === 'dep' ? 'departamento-' + t.d : t.m + (t.ind || t.resto ? '' : '-' + t.d)).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70)}.${e}`;
const cargarJS = u => new Promise((s, n) => { if (document.querySelector(`script[src="${u}"]`)?.dataset.ok) return s(); const e = document.createElement('script'); e.src = u; e.onload = () => { e.dataset.ok = 1; s(); }; e.onerror = () => n(new Error('No cargó ' + u)); document.head.append(e); });

export async function aPNG(svg, w, k = 2) {
  const im = new Image(), m = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/), W = +m[1], H = +m[2];
  const s = svg.replace(/ data-tip="[^"]*"/g, '').replace(/<rect class="col"[^>]*\/>/g, '').replace(/^<svg /, /^<svg[^>]* width=/.test(svg) ? '<svg ' : `<svg width="${W}" height="${H}" `);
  await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); });
  const c = document.createElement('canvas'); c.width = W * k; c.height = H * k;
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
  return { url: c.toDataURL('image/png'), W, H, lienzo: c };
}
const plano = c => c && typeof c === 'object' ? (c.f ? (c.tec ? FIR[c.f].t : FIR[c.f].n) : c.neg ?? c.x) : String(c ?? '');
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

/* ---------- PDF ---------- */
const NPM = 'https://cdn.jsdelivr.net/npm/';
export async function pdf(b, avance = () => {}) {
  await cargarJS(NPM + 'jspdf@2.5.2/dist/jspdf.umd.min.js');
  await cargarJS(NPM + 'jspdf-autotable@3.8.4/dist/jspdf.plugin.autotable.min.js');
  const d = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true }), M = 18, A = 210 - 2 * M, PIE = 279;
  // Tipografía con símbolos (Δ, σ, −, subíndices): Noto Sans recortada, licencia SIL OFL. Si no carga, se usan las letras estándar del PDF.
  let FN = 'helvetica';
  try { const l = await (await fetch('datos/letras.json')).json(); for (const [k, v] of Object.entries(l)) { d.addFileToVFS(`noto-${k}.ttf`, v); d.addFont(`noto-${k}.ttf`, 'Noto', k); } FN = 'Noto'; } catch { /* sigue con helvetica */ }
  const base = s => String(s).replace(/[\u202f\u00a0]/g, ' ').replace(/≥/g, '>=').replace(/→/g, 'a');
  const L = s => FN === 'Noto' ? base(s) : base(s).replace(/−/g, '-').replace(/Δ/g, 'Dif.').replace(/σ/g, 's').replace(/₁/g, '1').replace(/₂/g, '2').replace(/ₜ/g, 't');
  let y = M; const salto = h => { if (y + h > PIE) { d.addPage(); y = M; } };
  const par = (s, { t = 10.5, c = '#2a3d37', b = false, x = M, a = A, tras = 2.6, i = 1.42 } = {}) => {
    d.setFont(FN, b ? 'bold' : 'normal'); d.setFontSize(t); const al = t * 0.3528 * i;
    for (const l of d.splitTextToSize(L(s), a)) { salto(al); d.setFont(FN, b ? 'bold' : 'normal'); d.setFontSize(t); d.setTextColor(c); d.text(l, x, y + t * 0.3); y += al; } y += tras;
  };
  const figs = b.filter(x => x.t === 'fig').length; let nf = 0;
  // Primero se dibujan las gráficas para saber cuánto miden y no dejar títulos solos al final de una página.
  const im = new Map();
  for (const x of b) if (x.t === 'fig') {
    avance(`Dibujando la gráfica ${++nf} de ${figs}`); await new Promise(r => setTimeout(r));
    const g = x.f, q = await aPNG(g.svg(g.W), g.W), al = Math.min(A * q.H / q.W, { flujo: 68, balance: 56 }[g.id] ?? 71), an = al * q.W / q.H;
    d.setFontSize(9.8); const tx = (x.ap ? [x.ap.nota ?? ''] : [g.que, g.como, g.dice]).reduce((n, l) => n + d.splitTextToSize(L(l) + ' Qué muestra. ', A).length, 0) * 4.9 + 6;
    im.set(x, { url: q.url, an, al, tot: (x.ap ? 14 : 8) + al + 3 + tx + (g.mapa ? 6 : 0) });
  }
  const altoTabla = x => (x.ap ? 24 : 9) + x.d.filas.length * (x.d.texto ? 13 : 7.2);
  for (const [k, x] of b.entries()) {
    if (x.t === 'titulo' && x.sobrio) {
      d.setTextColor('#111111'); d.setFont(FN, 'normal'); d.setFontSize(10.5); d.text(L(x.s), M, 24); d.setFont(FN, 'bold'); d.setFontSize(17); const l = d.splitTextToSize(L(x.x), A); d.text(l, M, 33); y = 33 + l.length * 7.2; d.setDrawColor('#111111'); d.setLineWidth(0.4); d.line(M, y, 210 - M, y); y += 7;
    } else if (x.t === 'titulo') {
      d.setFillColor('#0f3d2e'); d.rect(0, 0, 210, 46, 'F');
      ['#1a6b43', '#41bda4', '#e8930c', '#cf5a78', '#2f74c9'].forEach((c, i) => { d.setFillColor(c); d.rect(i * 42, 46, 42, 2.2, 'F'); });
      d.setTextColor('#ffffff'); d.setFont(FN, 'bold'); d.setFontSize(20); const l = d.splitTextToSize(L(x.x), A); d.text(l, M, l.length > 1 ? 19 : 24);
      d.setFont(FN, 'normal'); d.setFontSize(11.5); d.text(L(x.s), M, l.length > 1 ? 19 + l.length * 8 : 34); y = 58;
    } else if (x.t === 'ficha') {
      salto(x.f.length * 7);
      d.autoTable({ startY: y, margin: { left: M, right: M }, body: x.f.map(r => r.map(L)), theme: 'plain', styles: { font: FN, fontSize: 9.6, cellPadding: 1.2, textColor: '#2a3d37' }, columnStyles: { 0: { fontStyle: 'bold', cellWidth: 52 } } }); y = d.lastAutoTable.finalY + 5;
    } else if (x.t === 'h') { const z = b[k + 1]; if (x.hoja) { d.addPage(); y = M; } salto(16 + (z?.t === 'fig' ? im.get(z).tot : z?.t === 'tabla' ? Math.min(altoTabla(z), 120) : 26)); y += 3; par(x.x, { t: 15, b: true, c: '#0f3d2e', tras: 2.4, i: 1.25 }); }
    else if (x.t === 'h2') { const z = b[k + 1]; salto(12 + (z?.t === 'fig' ? im.get(z).tot : z?.t === 'tabla' ? Math.min(altoTabla(z), 120) : 18)); y += 1.5; par(x.x, { t: 12, b: true, c: '#111111', tras: 1.8, i: 1.25 }); }
    else if (x.t === 'p') par(x.x);
    else if (x.t === 'num') x.l.forEach((l, q) => { salto(8); d.setFont(FN, 'bold'); d.setFontSize(10.5); d.setTextColor('#2a3d37'); d.text(`${q + 1}.`, M, y + 3.15); par(l, { x: M + 7, a: A - 7, tras: 1.8 }); });
    else if (x.t === 'refs') { d.setFont(FN, 'normal'); d.setFontSize(9.6); for (const q of x.l) { const ls = [], w = L(q).split(' '); let c = ''; for (const o of w) { const m = c ? c + ' ' + o : o; if (d.getTextWidth(m) > A - (ls.length ? 9 : 0) && c) { ls.push(c); c = o; } else c = m; } ls.push(c); salto(Math.min(ls.length, 3) * 4.7); ls.forEach((o, z) => { salto(4.7); d.setFont(FN, 'normal'); d.setFontSize(9.6); d.setTextColor('#2a3d37'); d.text(o, M + (z ? 9 : 0), y + 3); y += 4.7; }); y += 2; } }
    else if (x.t === 'nota') { const n = d.setFontSize(10).splitTextToSize(L(x.x), A - 10).length, al = n * 5 + 7; salto(al); d.setFillColor('#fff4d6'); d.roundedRect(M, y, A, al, 2, 2, 'F'); y += 4; par(x.x, { t: 10, x: M + 5, a: A - 10, tras: 5 }); }
    else if (x.t === 'lista') x.l.forEach(l => { salto(8); d.setFillColor('#1f8a55'); d.circle(M + 1.4, y + 1.9, 0.9, 'F'); par(l, { x: M + 6, a: A - 6, tras: 1.8 }); });
    else if (x.t === 'tabla') {
      salto(altoTabla(x) < 120 ? altoTabla(x) : 40);
      if (x.ap) { par(x.ap.n, { t: 10, b: true, c: '#111111', tras: 0.4 }); d.setFont(FN, 'italic'); d.setFontSize(10); d.setTextColor('#111111'); d.splitTextToSize(L(x.ap.tit), A).forEach(l => { d.text(l, M, y + 3); y += 4.9; }); y += 1; }
      d.autoTable({
        startY: y, margin: { left: M, right: M, bottom: 18 }, rowPageBreak: 'avoid', head: [x.d.cab.map(L)], body: x.d.filas.map(f => f.map(c => L(plano(c)))), theme: x.ap ? 'plain' : 'striped', ...(x.ap ? { tableLineWidth: 0 } : {}),
        styles: { font: FN, fontSize: x.d.cab.length > 6 ? 7.4 : x.d.texto ? 8.6 : 9, cellPadding: x.d.filas.length > 30 ? 0.95 : x.d.texto ? 1.25 : 1.7, textColor: '#2a3d37' }, headStyles: x.ap ? { fillColor: false, textColor: '#111111', fontStyle: 'bold', lineWidth: { top: 0.35, bottom: 0.25 }, lineColor: '#111111' } : { fillColor: '#0f3d2e', textColor: '#ffffff' }, alternateRowStyles: x.ap ? {} : { fillColor: '#f2f7f5' }, ...(x.d.an ? { columnStyles: Object.fromEntries(x.d.an.map((w, k) => [k, { cellWidth: w }])) } : {}),
        didParseCell: q => { const c = q.section === 'body' ? x.d.filas[q.row.index]?.[q.column.index] : null; const c0 = x.d.filas[0]?.[q.column.index]; if (q.column.index > 0 && !x.d.texto && !c0?.f && !c0?.c) q.cell.styles.halign = 'right'; if (c?.f) { q.cell.styles.cellPadding = { left: 6, top: 1.7, bottom: 1.7, right: 1 }; } },
        didDrawCell: q => { const c = q.section === 'body' ? x.d.filas[q.row.index]?.[q.column.index] : null; if (c?.f) { d.setFillColor(FIR[c.f].c); d.circle(q.cell.x + 3.2, q.cell.y + q.cell.height / 2, 1.35, 'F'); } },
      }); y = d.lastAutoTable.finalY; if (x.ap) { d.setDrawColor('#111111'); d.setLineWidth(0.35); d.line(M, y, 210 - M, y); } y += 3; if (x.ap?.nota) par(`Nota. ${x.ap.nota}`, { t: 8.8, c: '#333333', tras: 1 }); if (x.d.pie && !x.ap) par(x.d.pie, { t: 8.5, c: '#5b706a' }); y += 3;
    } else if (x.t === 'fig') {
      const g = x.f, { url, an, al, tot } = im.get(x);
      salto(tot);
      if (x.ap) { par(x.ap.n, { t: 10, b: true, c: '#111111', tras: 0.4 }); d.setFont(FN, 'italic'); d.setFontSize(10); d.setTextColor('#111111'); d.splitTextToSize(L(x.ap.tit), A).forEach(l => { d.text(l, M, y + 3); y += 4.9; }); y += 1.5; } else par(g.tit, { t: 12, b: true, c: '#17342c', tras: 1.6 });
      d.addImage(url, 'PNG', M + (A - an) / 2, y, an, al, undefined, 'FAST'); y += al + 3;
      if (g.mapa) { par('Color según el cambio de cada 100 hectáreas del municipio: naranja, disminuyó; azul, aumentó; gris claro, casi igual.', { t: 9, c: '#5b706a' }); }
      if (x.ap) { if (x.ap.nota) par(`Nota. ${x.ap.nota}`, { t: 8.8, c: '#333333', tras: 5 }); continue; }
      par(`Qué muestra. ${g.que}`, { t: 9.6, tras: 1 }); par(`Cómo leerla. ${g.como}`, { t: 9.6, tras: 1 }); par(`Qué dice aquí. ${g.dice}`, { t: 10.2, b: true, c: '#0f3d2e', tras: 5 });
    }
  }
  const N = d.getNumberOfPages(); for (let i = 1; i <= N; i++) { d.setPage(i); d.setFont(FN, 'normal'); d.setFontSize(8.5); d.setTextColor('#5b706a'); d.text(L(`${AUTOR.nombre} · Visor «${VISOR.nombre}» · Datos: MapBiomas Colombia, ${COLECCION.nombre}`), M, 289); d.text(`${i} de ${N}`, 210 - M, 289, { align: 'right' }); }
  return d.output('blob');
}

/* ---------- Word ---------- */
export async function word(b, avance = () => {}) {
  await cargarJS(NPM + 'docx@8.5.0/build/index.umd.js');
  const D = window.docx, hijos = [], sin = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' }, raya = { style: D.BorderStyle.SINGLE, size: 4, color: 'D5DFDB' }, negra = { style: D.BorderStyle.SINGLE, size: 6, color: '111111' };
  const P = (x, o = {}) => new D.Paragraph({ children: [].concat(x).map(r => typeof r === 'string' ? new D.TextRun(r) : new D.TextRun(r)), spacing: { after: 130, line: 290 }, ...o });
  const figs = b.filter(x => x.t === 'fig').length; let nf = 0, nn = 0;
  const rot = a => [new D.Paragraph({ keepNext: true, spacing: { before: 160, after: 20 }, children: [new D.TextRun({ text: a.n, bold: true, color: '111111' })] }), new D.Paragraph({ keepNext: true, spacing: { after: 80 }, children: [new D.TextRun({ text: a.tit, italics: true, color: '111111' })] })], pieN = a => a.nota ? [new D.Paragraph({ spacing: { before: 60, after: 200 }, children: [new D.TextRun({ text: 'Nota. ', italics: true, size: 18 }), new D.TextRun({ text: a.nota, size: 18 })] })] : [P('')];
  for (const x of b) {
    if (x.t === 'titulo') hijos.push(...(x.sobrio ? [P({ text: x.s, color: '333333', size: 22 }, { spacing: { after: 60 } })] : []), new D.Paragraph({ children: [new D.TextRun({ text: x.x, bold: true, size: x.sobrio ? 34 : 44, color: x.sobrio ? '111111' : '0F3D2E' })], heading: D.HeadingLevel.TITLE, spacing: { after: x.sobrio ? 200 : 80 } }), ...(x.sobrio ? [] : [P({ text: x.s, color: '5B706A', size: 24 })]));
    else if (x.t === 'ficha') hijos.push(new D.Table({ width: { size: 100, type: D.WidthType.PERCENTAGE }, borders: { top: raya, bottom: raya, left: sin, right: sin, insideVertical: sin, insideHorizontal: raya }, columnWidths: [3000, 6600], rows: x.f.map(r => new D.TableRow({ children: r.map((c, k) => new D.TableCell({ width: { size: k ? 6600 : 3000, type: D.WidthType.DXA }, margins: { top: 50, bottom: 50, left: 60, right: 60 }, children: [new D.Paragraph({ children: [new D.TextRun({ text: c, bold: !k })] })] })) })) }), P(''));
    else if (x.t === 'h') hijos.push(new D.Paragraph({ text: x.x, heading: D.HeadingLevel.HEADING_1, keepNext: true, pageBreakBefore: !!x.hoja }));
    else if (x.t === 'h2') hijos.push(new D.Paragraph({ text: x.x, heading: D.HeadingLevel.HEADING_2, keepNext: true }));
    else if (x.t === 'p') { const l = x.x.split('\n'); hijos.push(new D.Paragraph({ children: l.map((z, k) => new D.TextRun({ text: z, break: k ? 1 : undefined })), spacing: { after: 130, line: 290 } })); }
    else if (x.t === 'num') { ++nn; x.l.forEach(l => hijos.push(new D.Paragraph({ text: l, numbering: { reference: 'lista', level: 0, instance: nn }, spacing: { after: 80 } }))); }
    else if (x.t === 'refs') x.l.forEach(l => hijos.push(new D.Paragraph({ children: [new D.TextRun(l)], indent: { left: 720, hanging: 720 }, spacing: { after: 120, line: 290 } })));
    else if (x.t === 'nota') hijos.push(P(x.x, { shading: { type: D.ShadingType.CLEAR, fill: 'FFF4D6', color: 'auto' }, spacing: { before: 80, after: 160, line: 290 } }));
    else if (x.t === 'lista') x.l.forEach(l => hijos.push(new D.Paragraph({ text: l, bullet: { level: 0 }, spacing: { after: 80 } })));
    else if (x.t === 'tabla') {
      const n = x.d.cab.length, an = [Math.round(9600 * (n > 7 ? 0.22 : n > 5 ? 0.25 : 0.32))]; for (let k = 1; k < n; k++) an.push(Math.floor((9600 - an[0]) / (n - 1))); if (x.d.an) x.d.an.forEach((w, k) => { an[k] = Math.round(w / 174 * 9600); });
      const junta = x.d.filas.length < 14, cel = (c, k, cab) => new D.TableCell({ width: { size: an[k], type: D.WidthType.DXA }, margins: { top: 50, bottom: 50, left: 70, right: 70 }, shading: cab && !x.ap ? { type: D.ShadingType.CLEAR, fill: '0F3D2E', color: 'auto' } : undefined, ...(cab && x.ap ? { borders: { top: negra, bottom: negra } } : {}),
        children: [new D.Paragraph({ keepNext: junta, alignment: k && !x.d.texto && !x.d.filas[0]?.[k]?.f && !x.d.filas[0]?.[k]?.c ? D.AlignmentType.RIGHT : D.AlignmentType.LEFT, children: [...(c?.f ? [new D.TextRun({ text: '● ', color: FIR[c.f].c.slice(1), size: 18 })] : []), new D.TextRun({ text: plano(c), bold: cab, color: cab ? (x.ap ? '111111' : 'FFFFFF') : undefined, size: n > 6 ? 15 : 18 })] })] });
      if (x.ap) hijos.push(...rot(x.ap));
      hijos.push(new D.Table({ width: { size: 9600, type: D.WidthType.DXA }, columnWidths: an, borders: x.ap ? { top: negra, bottom: negra, left: sin, right: sin, insideVertical: sin, insideHorizontal: sin } : { top: raya, bottom: raya, left: sin, right: sin, insideVertical: sin, insideHorizontal: raya }, rows: [new D.TableRow({ tableHeader: true, children: x.d.cab.map((c, k) => cel(String(c), k, true)) }), ...x.d.filas.map(f => new D.TableRow({ cantSplit: true, children: f.map((c, k) => cel(c, k)) }))] }), ...(x.ap ? pieN(x.ap) : [P(x.d.pie ? { text: x.d.pie, size: 17, color: '5B706A' } : '')]));
    } else if (x.t === 'fig') {
      avance(`Dibujando la gráfica ${++nf} de ${figs}`); await new Promise(r => setTimeout(r));
      const g = x.f, im = await aPNG(g.svg(g.W), g.W), an = g.mapa ? 440 : 620, bin = Uint8Array.from(atob(im.url.split(',')[1]), c => c.charCodeAt(0));
      hijos.push(...(x.ap ? rot(x.ap) : [new D.Paragraph({ text: g.tit, heading: D.HeadingLevel.HEADING_2, keepNext: true })]), new D.Paragraph({ alignment: D.AlignmentType.CENTER, keepNext: true, spacing: { after: 100 }, children: [new D.ImageRun({ data: bin, transformation: { width: an, height: Math.round(an * im.H / im.W) }, altText: { name: g.id, title: g.tit, description: `${g.que} ${g.dice}` } })] }));
      if (g.mapa) hijos.push(P({ text: 'Color según el cambio de cada 100 hectáreas del municipio: naranja, disminuyó; azul, aumentó; gris claro, casi igual.', size: 18, color: '5B706A' }));
      if (x.ap) { hijos.push(...pieN(x.ap)); continue; }
      hijos.push(P([{ text: 'Qué muestra. ', bold: true }, g.que], { spacing: { after: 50, line: 270 } }), P([{ text: 'Cómo leerla. ', bold: true }, g.como], { spacing: { after: 50, line: 270 } }), P([{ text: 'Qué dice aquí. ', bold: true }, { text: g.dice, bold: true, color: '0F3D2E' }]));
    }
  }
  const estilo = (size, before, after) => ({ run: { size, bold: true, color: '0F3D2E', font: 'Calibri' }, paragraph: { spacing: { before, after } } });
  const doc = new D.Document({ creator: b[0].sinPie ? VISOR.nombre : AUTOR.nombre, title: b[0].x, styles: { default: { document: { run: { font: 'Calibri', size: 22, color: '2A3D37' } }, title: estilo(44, 0, 80), heading1: estilo(30, 320, 120), heading2: estilo(24, 220, 90) } },
    numbering: { config: [{ reference: 'lista', levels: [{ level: 0, format: D.LevelFormat.DECIMAL, text: '%1.', alignment: D.AlignmentType.START, style: { paragraph: { indent: { left: 460, hanging: 460 } } } }] }] },
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1100, bottom: 1000, left: 1150, right: 1150 } } }, footers: { default: new D.Footer({ children: [new D.Paragraph({ alignment: D.AlignmentType.CENTER, children: [new D.TextRun({ text: b[0].sinPie ? 'Página ' : `${AUTOR.nombre} · Visor «${VISOR.nombre}» · Datos: MapBiomas Colombia, ${COLECCION.nombre} · Página `, size: 16, color: '5B706A' }), new D.TextRun({ children: [D.PageNumber.CURRENT], size: 16, color: '5B706A' })] })] }) }, children: hijos }] });
  return D.Packer.toBlob(doc);
}

/* ---------- CSV ---------- */
export function csv(t) {
  const q = s => /[";\n]/.test(s) ? `"${String(s).replace(/"/g, '""')}"` : s, num = v => String(v).replace('.', ',');
  const f = [['territorio', 'codigo', 'nivel', 'codigo_clase', 'nombre_sencillo', 'grupo', 'vaiven_ha', `semaforo_${ANIOS[ULT - 5]}_${ANIOS[ULT]}`, `semaforo_${ANIOS[ULT - 10]}_${ANIOS[ULT]}`, `semaforo_${ANIOS[0]}_${ANIOS[ULT]}`, ...ANIOS]];
  const una = (k, n, g, v, niv) => f.push([t.nombre, t.id, niv, k, n, g, num(+vaDe(t, k).toFixed(1)), ...[ULT - 5, ULT - 10, 0].map(i => FIR[cambio(t, k, i, ULT).f].n), ...v.map(x => num(+x.toFixed(1)))]);
  for (const g of GR) if (t.g[g].some(v => v > 0)) una(g, G[g].n, G[g].n, t.g[g], 'grupo');
  for (const k of Object.keys(t.s).sort()) if (CLASES[k]) una(k, CLASES[k][0], G[k[0]].n, t.s[k], 'clase');
  return '\ufeff' + f.map(r => r.map(q).join(';')).join('\r\n');
}
// Cualquier tabla de la página como CSV, con la fuente en la última línea
export function csvTabla(d, titulo = '') {
  const q = s => { s = String(s ?? '').replace(/\u00a0/g, ' '); return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return '\ufeff' + [...(titulo ? [[titulo]] : []), d.cab, ...d.filas.map(f => f.map(plano)), [], [X.cita()], [`Visor: ${X.citaVisor()}`]].map(r => r.map(q).join(';')).join('\r\n');
}
