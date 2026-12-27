// Informes: cada uno es una lista de bloques con las mismas salidas (página, PDF, Word). El sencillo y el técnico son documentos distintos.
import { conNombres, G, GR, ANIOS, ULT, CLASES, FIR, COLECCION, AUTOR, VISOR, TIPOS, PLAN, T, cto, cambio, ciclos, parte, tasa, brutas, meta, delDep, hayTrans, conTrans, ha, haS, n0, n1, pctS, esc, mayus, signo, llano, vaDe } from './nucleo.js';
import * as X from './textos.js';
import { luzSVG } from './graficas.js';
import { hallazgos, prioridad, porque, PRIO, codigo } from './hallazgos.js';
import { conQR, qr, qrSVG, enlaceVer, fichaSVG, fichaPDF } from './ficha.js';

const fecha = () => new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
const tipoDe = t => t.nivel === 'pais' ? 'País' : t.nivel === 'dep' ? 'Departamento' : t.nivel === 'zona' ? TIPOS[t.tipo].n + (t.tipo === 'cuenca' ? ' hidrográfica (nivel 3)' : t.tipo === 'region' ? ' biogeográfica' : '') : t.ind ? 'Territorio indígena' : t.resto ? 'Zona sin municipio' : 'Municipio';
const conDepto = t => t.nivel !== 'pais' && t.nivel !== 'zona' && !t.ind && !t.resto && delDep(t.dc).length > 3;
export const contacto = () => [['Autor y responsable', AUTOR.nombre], ['Correo personal', AUTOR.personal], ['Correo académico', AUTOR.academico], ['WhatsApp', AUTOR.whatsapp], ['ORCID', `https://orcid.org/${AUTOR.orcid}`]];
export const TIPOS_INF = { ficha: 'ficha', sencillo: 'informe', tecnico: 'informe-tecnico', plan: 'insumo-plan-de-desarrollo', campo: 'verificacion-en-campo', comparativo: 'informe-comparativo' };
// El técnico y el insumo para el plan usan los nombres de la leyenda de MapBiomas; los demás, los nombres sencillos. Cada gráfica recuerda con cuáles se dibuja.
export function armar(t, o = {}) {
  const k = o.tipo ?? 'sencillo', tec = k === 'tecnico' || k === 'plan', b = conNombres(tec, () => ({ sencillo, tecnico, plan: planDes, campo, comparativo }[k])(t, { n: 5, extra: null, comp: [], temas: ['1', '3'], ...o }));
  for (const x of b) if (x.t === 'fig') { const f = x.f; x.f = { ...f, svg: w => conNombres(tec, () => f.svg(w)) }; }
  return b;
}

/* ---------- 1. Para la comunidad: corto, sin fórmulas, con hallazgos, preguntas y pasos ---------- */
function sencillo(t, { n, extra }) {
  const b = [], mas = (...x) => b.push(...x), i = ULT - 10, fig = q => q && mas({ t: 'fig', f: q }), h = x => mas({ t: 'h', x }), p = x => mas({ t: 'p', x }), hayB = Math.max(...t.g[1]) >= 50;
  mas({ t: 'titulo', x: `Así ha cambiado la tierra ${t.en}`, s: `Informe para la comunidad · ${ANIOS[0]} a ${ANIOS[ULT]}` });
  mas({ t: 'ficha', f: [['Lugar', t.nombre], ['Tamaño', `${ha(t.total[ULT])} vistas desde el satélite`], ['Fecha del informe', fecha()]] });
  h('Lo que hay que saber'); mas({ t: 'hz', l: hallazgos(t) });
  mas({ t: 'nota', x: 'El semáforo dice qué tan seguro es el dato, no si el cambio es bueno o malo. Verde: dato firme. Amarillo: tomarlo con cuidado. Rojo: no alcanza para afirmar un cambio. Gris: área muy pequeña para medirla bien.' });
  h('Qué había antes y qué hay hoy'); fig(X.figCuadritos(t, 0, ULT));
  h('Los últimos diez años, en cifras'); mas({ t: 'tabla', d: X.tablaCambios(t, i, ULT) }); fig(X.figFlujo(t, i, ULT));
  if (extra) { h(X.nomPer(...extra)); X.resumen(t, ...extra).slice(1).forEach(p); mas({ t: 'tabla', d: X.tablaCambios(t, ...extra) }); }
  if (hayB) { h('El bosque, época por época'); fig(X.figCiclos(t, '1', n)); fig(X.figDecadas(t, '1')); }
  h('Preguntas para conversar en la vereda, la junta o el concejo'); mas({ t: 'lista', l: X.preguntas(t, i, ULT) });
  h('Qué puedes hacer con este informe'); mas({ t: 'num', l: ['Llévalo a una reunión y compara lo que dice con lo que la gente ha visto.', 'Usa el formato de verificación en campo para revisar los sitios donde creen que ocurrió el cambio.', 'Pide información a la alcaldía o a la autoridad ambiental. El visor trae un borrador de derecho de petición con estos datos.', 'Lleva el «Insumo para el plan de desarrollo» cuando se discutan las metas de los próximos cuatro años.', 'Si necesitas sustentar un proyecto o una convocatoria, descarga el informe técnico.'] });
  h('Lo que hay que tener en cuenta'); mas({ t: 'lista', l: X.LIMITES.filter((_, k) => [0, 1, 3].includes(k)).map(([a, c]) => `${a} ${c}`) });
  h('Palabras que usamos'); mas({ t: 'lista', l: GR.map(g => `${G[g].n}: ${G[g].ex.charAt(0).toLowerCase() + G[g].ex.slice(1)}`) });
  h('De dónde sale la información'); p(X.cita()); p(`Este informe se puede copiar, imprimir y compartir. Solo hay que citar la fuente y el visor (licencia ${VISOR.licencia}).`);
  mas({ t: 'ver', id: t.id }, { t: 'ficha', f: contacto().slice(0, 4) });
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
  const c10 = cambio(t, '1', i, ULT), c40 = cambio(t, '1', 0, ULT), c5 = cambio(t, '1', ULT - 5, ULT), a10 = cambio(t, '3', i, ULT), a40 = cambio(t, '3', 0, ULT), N40 = cambio(t, 'N', 0, ULT), R = X.fraseRumbo(t, '1'), m10 = hayTrans(t, i, ULT), m40 = hayTrans(t, 0, ULT), fb = brutas(t, '1'), sb = q => FIR[q.f].t.toLowerCase(), nr = x => d2(tasa(x.a, x.b, x.j)), hayB = c40.a >= 50 || c40.b >= 50, H = hallazgos(t), Pr = prioridad(t);
  const T1 = (c, y) => `${haS(c.d)} (${pctS(c.pct)}; r = ${d2(tasa(c.a, c.b, y))} % anual; dato ${sb(c)})`;
  mas({ t: 'titulo', x: `Cambios en la cobertura y el uso del suelo ${t.en}, ${ANIOS[0]}–${ANIOS[ULT]}`, s: 'Informe técnico', sobrio: true });
  mas({ t: 'ficha', f: [['Unidad de análisis', t.nombre], ['Tipo de unidad', tipoDe(t)], ...(t.nivel === 'mun' && !t.ind && !t.resto ? [['Código DANE', t.id]] : []), ['Área mapeada', ha(t.total[ULT])], ['Fuente de los datos', `MapBiomas Colombia, ${COLECCION.nombre} (${ANIOS[0]}–${ANIOS[ULT]})`], ['Elaboración', `${AUTOR.nombre}, visor «${VISOR.nombre}», versión ${VISOR.version}`], ['Fecha de generación', fecha()]] });

  mas({ t: 'h', x: 'Resumen' });
  p(`Se analizó la serie anual de cobertura y uso del suelo ${t.en} con los datos de MapBiomas Colombia, ${COLECCION.nombre}, para ${ANIOS[0]}–${ANIOS[ULT]}. ${hayB ? `En ${ANIOS[ULT]} la formación boscosa ocupó ${ha(c10.b)}, el ${n1(parte(t, '1', ULT))} % del área mapeada. Su variación neta fue de ${T1(c10, 10)} en los últimos diez años y de ${T1(c40, ULT)} en todo el periodo. ` : 'La formación boscosa no alcanza las 50 ha en la unidad. '}El área agropecuaria varió ${T1(a10, 10)} en los últimos diez años. ${m40 && (m40['13'] ?? 0) >= 50 ? `Entre los años extremos, ${ha(m40['13'])} pasaron de formación boscosa a uso agropecuario y ${ha(m40['31'] ?? 0)} registraron el paso contrario. ` : ''}Los resultados son indicativos, no identifican causas ni responsables y requieren verificación con información oficial y de campo.`);
  p(`Palabras clave: cobertura del suelo, uso del suelo, deforestación, MapBiomas, ordenamiento territorial, ${cto(t).replace(/\.$/, '')}.`);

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

  h2('Hallazgos y prioridad'); p('Los hallazgos salen de reglas fijas, iguales para todos los territorios. El orden combina tamaño del cambio, solidez, tendencia, concentración en un solo año e importancia de la cobertura. La prioridad de actuación combina la solidez de la pérdida, su aceleración y su magnitud frente a lo que había. Son ayudas para decidir qué revisar primero, no índices oficiales.');

  h('Resultados');
  h2('Hallazgos principales'); mas({ t: 'hz', l: H, tec: 1 });
  h2(`Estado en ${ANIOS[ULT]}`); X.diagnostico(t).slice(0, 1).forEach(p); tab(tablaInd(indicadores(t)), `Indicadores con corte a ${ANIOS[ULT]}`, 'La solidez se refiere al cambio de los últimos diez años.');
  fig(X.figApiladas(t, 0, ULT));
  h2('Cambio neto');
  tab(tablaTec(t, ULT - 5, ULT), `Cambio neto por categoría, ${ANIOS[ULT - 5]}–${ANIOS[ULT]}`, 'r: tasa anual de cambio. σ: ruido interanual. pp: puntos porcentuales.');
  tab(tablaTec(t, i, ULT), `Cambio neto por categoría, ${ANIOS[i]}–${ANIOS[ULT]}`);
  tab(tablaTec(t, 0, ULT), `Cambio neto por categoría, ${ANIOS[0]}–${ANIOS[ULT]}`);
  if (extra) tab(tablaTec(t, ...extra), `Cambio neto por categoría, ${ANIOS[extra[0]]}–${ANIOS[extra[1]]}`);
  fig(X.figAcumulada(t));
  h2('Prueba de años vecinos'); const fr = X.figRango(t, i, ULT); if (fr) p(fr.dice); tab(tablaRango(t, i, ULT), `Cambio neto y rango al mover los años extremos, ${ANIOS[i]}–${ANIOS[ULT]}`, 'Mismo signo: pruebas que conservan el sentido del cambio original.');
  h2('Transiciones');
  if (m10) { tab(tablaMatriz(t, i, ULT), `Matriz de transición, ${ANIOS[i]}–${ANIOS[ULT]} (ha)`, 'La diagonal incluye la permanencia y los cambios entre clases de la misma categoría.'); fig(X.figFlujo(t, i, ULT)); }
  if (m40) tab(tablaMatriz(t, 0, ULT), `Matriz de transición, ${ANIOS[0]}–${ANIOS[ULT]} (ha)`, 'Compara solo los dos años extremos; no recoge los pasos intermedios.');
  tab(X.tablaTrans(t, 0, ULT), `Principales transiciones entre clases, ${ANIOS[0]}–${ANIOS[ULT]}`);
  if (fb && hayB) { h2('Pérdida y ganancia brutas de formación boscosa'); const f = X.figBruto(t, '1'); if (f) p(f.dice); fig(f); tab(tablaBruta(fb), 'Pérdida y ganancia brutas de formación boscosa por quinquenio', 'Suma de las transiciones desde y hacia la categoría. Los errores de clasificación aumentan ambas columnas.'); }
  h2(`Cambio por ciclos de ${n === 1 ? 'un año' : n + ' años'}`); if (hayB) fig(X.figCiclos(t, '1', n)); if (n > 1) tab(X.tablaCiclos(t, n), `Cambio neto por ciclo de ${n} años (ha)`, 'Cambio total de cada ciclo.' + (ciclos(n)[0].parcial ? ' * Ciclo incompleto.' : ''));
  if (hayB) { h2('Periodos de gobierno local'); p('El corte por periodos sirve para construir líneas de base y hacer seguimiento. No permite atribuir los cambios a una administración.'); tab(tablaGob(t, '1'), 'Cambio neto de formación boscosa por periodo de alcaldes y gobernadores', 'Cada periodo va del mapa del año anterior a la posesión al mapa del último año. Periodos ordinarios según el Acto Legislativo 02 de 2002.');
    h2('Rumbo de la formación boscosa'); p(R.txt); h2('Prioridad de actuación'); p(`${PRIO[Pr.k].n}. ${porque(Pr)}${porque(Pr) === PRIO[Pr.k].d ? '' : ' ' + PRIO[Pr.k].d}`); }
  const fd = hayB && X.figDecadas(t, '1'); if (fd) { h2('El cambio en el mapa, década por década'); fig(fd); }
  if (conDepto(t) && hayB) { h2(`Contexto en ${t.d}`); const f = X.figLugar(t, '1', i, ULT); p(f.dice); fig(f); }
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

  const nc = GR.map(g => cambio(t, g, i, ULT)).filter(c => c.f === 'nocon').map(c => G[c.q].tec.toLowerCase());
  h('Conclusiones');
  li([hayB ? `Entre ${ANIOS[0]} y ${ANIOS[ULT]} la formación boscosa varió ${haS(c40.d)} (${pctS(c40.pct)}) y el área agropecuaria ${haS(a40.d)} (${pctS(a40.pct)}).` : `Entre ${ANIOS[0]} y ${ANIOS[ULT]} el área agropecuaria varió ${haS(a40.d)} (${pctS(a40.pct)}).`,
    `La vegetación natural en conjunto varió ${haS(N40.d)} (${pctS(N40.pct)}), con un dato ${sb(N40)}.`,
    ...(hayB ? [`En los últimos cinco años la variación de la formación boscosa fue de ${haS(c5.d)}, con un dato ${sb(c5)}. Frente a los diez años anteriores, el área de formación boscosa ${R.r.v}.`] : []),
    ...H.filter(x => /^(raro|rumbo|c\d|ultimo|mueve|poca)/.test(x.k)).slice(0, 3).map(x => `${x.tit}. ${x.txt}`),
    ...(nc.length ? [`Con estos datos no se puede afirmar un cambio en ${nc.join(', ')} durante los últimos diez años.`] : [])]);
  h('Recomendaciones'); mas({ t: 'num', l: [...new Set(H.map(x => x.hacer)), 'Contrastar las cifras con la información de la autoridad ambiental y verificar en campo las zonas de mayor cambio. El visor entrega un formato para hacerlo.', 'Repetir el análisis cuando MapBiomas publique una colección nueva, calculando otra vez toda la serie.'] });

  h('Licencia, reutilización y contacto');
  p(`Este informe y sus gráficas se entregan con licencia ${VISOR.licencia}: se pueden copiar, imprimir, adaptar y distribuir si se cita la fuente, se indican los cambios y se comparte con la misma licencia. Para un uso comercial de los datos conviene confirmar antes con MapBiomas Colombia. Los datos de MapBiomas Colombia son públicos, abiertos y gratuitos, sujetos a citación. No es un documento oficial de MapBiomas, del DANE ni de ninguna autoridad.`);
  p(`Cómo citar este informe: ${AUTOR.cita} (${VISOR.anio}). Cambios en la cobertura y el uso del suelo ${t.en}, ${ANIOS[0]}–${ANIOS[ULT]} [Informe técnico generado con el visor ${VISOR.nombre}]. ${VISOR.enlace}`);
  mas({ t: 'ver', id: t.id }, { t: 'ficha', f: contacto() });
  mas({ t: 'h', x: 'Referencias' }, { t: 'refs', l: X.referencias() });
  mas({ t: 'h', x: 'Anexo A. Serie anual por categoría', hoja: true }); tab(tablaSerie(t), `Área anual por categoría, ${ANIOS[0]}–${ANIOS[ULT]} (ha)`, 'Áreas redondeadas a la hectárea. Para 1992–1995 MapBiomas completó los vacíos con el año anterior.');
  return b;
}

/* ---------- indicadores: los mismos en el informe técnico y en el insumo para el plan ---------- */
export function indicadores(t) {
  const r = [], i = ULT - 10, c1 = cambio(t, '1', i, ULT), fb = brutas(t, '1'), u = fb?.[fb.length - 1], pon = (k, n, v, un, f, formula, sen) => r.push({ k, n, v, un, f, formula, sen });
  const area = (q, n, sen) => { const c = cambio(t, q, i, ULT); if (c.b >= 50) pon(q, n, n0(c.b), 'ha', c.f, `Suma del área clasificada como ${q.includes('.') ? CLASES[q][0].toLowerCase() : G[q].tec.toLowerCase()} en el año.`, sen); };
  area('1', 'Área de formación boscosa', 'Mantener o aumentar'); if (c1.b >= 50) pon('p1', 'Parte del territorio con formación boscosa', n1(parte(t, '1', ULT)), '% del área mapeada', c1.f, 'Área de formación boscosa / área mapeada × 100.', 'Mantener o aumentar');
  area('N', 'Área de vegetación natural (boscosa y no boscosa)', 'Mantener o aumentar');
  if (c1.f !== 'peq') pon('d1', `Cambio neto anual de formación boscosa, ${ANIOS[i]}–${ANIOS[ULT]}`, sg(c1.anual), 'ha por año', c1.f, `(Área en ${ANIOS[ULT]} − área en ${ANIOS[i]}) / 10.`, 'Llevar a cero o más');
  if (u && u.pierde >= 50) pon('b1', `Pérdida bruta anual de formación boscosa, ${ANIOS[u.i]}–${ANIOS[u.j]}`, n0(u.pierde / (u.j - u.i)), 'ha por año', null, 'Suma de las transiciones desde formación boscosa hacia otras categorías / 5.', 'Disminuir');
  for (const [q, n, s] of [['2.7', 'Área de páramo y arbustal andino', 'Mantener'], ['2.8', 'Área de humedal de páramo', 'Mantener'], ['2.1', 'Área de vegetación natural inundable', 'Mantener'], ['1.2', 'Área de manglar', 'Mantener o aumentar'], ['5.3', 'Área de glaciar y nieve', 'Solo seguimiento'], ['4.3', 'Área de minería', 'Seguimiento con la autoridad minera'], ['4.2', 'Área de infraestructura urbana', 'Según el plan de ordenamiento']]) if (t.s[q]) area(q, n, s);
  return r;
}
const tablaInd = l => ({ cab: ['Indicador', `Valor ${ANIOS[ULT]}`, 'Unidad', 'Solidez del cambio a 10 años', 'Sentido esperado'], filas: l.map(x => [x.n, x.v, x.un, x.f ? FIR[x.f].t : 'Referencia', x.sen]), texto: true, an: [66, 24, 26, 28, 30] });
const tablaHitos = (t, ks = [0, 10, 20, 30, 40].filter(k => k <= ULT)) => ({ cab: ['Categoría', ...ks.map(k => `${ANIOS[k]} (ha)`), `${ANIOS[ULT]} (%)`], filas: GR.filter(g => Math.max(...t.g[g]) >= 0.5).map(g => [{ c: G[g].c, x: G[g].tec }, ...ks.map(k => n0(t.g[g][k])), n1(parte(t, g, ULT))]) });

/* ---------- 3. Insumo para el plan de desarrollo: diagnóstico, línea base, metas y seguimiento ---------- */
const ACC = {
  nat1: [['Control y vigilancia concertados en las zonas con pérdida de bosque', 'Alcaldía o gobernación, con la autoridad ambiental', 'Presupuesto propio y convenios'], ['Compra, mantenimiento o pago por servicios ambientales en áreas que abastecen acueductos', 'Alcaldía o gobernación', 'Mínimo 1 % de los ingresos corrientes de libre destinación (Ley 99 de 1993, art. 111)']],
  nat2: [['Identificar y proteger la vegetación natural no boscosa que disminuye', 'Alcaldía o gobernación, con la autoridad ambiental', 'Presupuesto propio y convenios']],
  'c4.3': [['Verificar títulos, licencias y formalización en las zonas donde creció la minería', 'Agencia Nacional de Minería, autoridad ambiental y alcaldía', 'Gestión interinstitucional']], 'c4.2': [['Contrastar el crecimiento urbano con el suelo de expansión y las zonas de riesgo', 'Oficina de planeación', 'Revisión del plan de ordenamiento']],
  'c2.7': [['Articular acciones con el plan de manejo del páramo', 'Autoridad ambiental y comunidades de páramo', 'Convenios (Ley 1930 de 2018)']], 'c2.8': [['Articular acciones con el plan de manejo del páramo', 'Autoridad ambiental y comunidades de páramo', 'Convenios (Ley 1930 de 2018)']], 'c2.1': [['Delimitar y recuperar humedales', 'Autoridad ambiental', 'Convenios']], 'c1.2': [['Restaurar y vigilar manglares con las comunidades costeras', 'Autoridad ambiental', 'Convenios']],
  'c3.2': [['Acordar criterios ambientales para la expansión del cultivo', 'Alcaldía, gremio y productores', 'Gestión interinstitucional']], 'c3.1': [['Revisar la ubicación de las plantaciones y su relación con las rondas hídricas', 'Autoridad ambiental y productores', 'Gestión interinstitucional']], poca: [['Inventariar y conectar los parches de vegetación natural que quedan', 'Alcaldía, autoridad ambiental y dueños de predios', 'Convenios e incentivos']], mucha: [['Acuerdos de conservación con las comunidades que cuidan la vegetación natural', 'Alcaldía o gobernación, autoridad ambiental y comunidades', 'Convenios e incentivos']],
};
function planDes(t, { red = 50 }) {
  const b = [], mas = (...x) => b.push(...x), p = x => mas({ t: 'p', x }), i = ULT - 10, gob = t.nivel === 'dep' || t.nivel === 'mun' && !t.ind && !t.resto, H = hallazgos(t, 6); let kh = 0, kt = 0, kf = 0;
  const h = x => mas({ t: 'h', x: `${++kh}. ${x}` }), tab = (d, tit, nota) => d?.filas?.length && mas({ t: 'tabla', d, ap: { n: `Tabla ${++kt}`, tit, nota } }), fig = (f, nota) => f && mas({ t: 'fig', f, ap: { n: `Figura ${++kf}`, tit: f.tit, nota: nota ?? f.tec } });
  const q = [['1'], ['N'], ['2']].map(([g]) => [g, X.figMeta(t, g, red)]).find(e => e[1]), I = indicadores(t), nomDoc = gob ? `Insumo para el plan de desarrollo ${PLAN.ini}–${PLAN.fin}` : t.tipo === 'cuenca' ? 'Insumo para la planeación de la cuenca' : 'Insumo para la planeación del territorio';
  mas({ t: 'titulo', x: `Cobertura y uso del suelo ${t.en}: diagnóstico, línea base y metas`, s: nomDoc, sobrio: true });
  mas({ t: 'ficha', f: [['Territorio', t.nombre], ...(gob && t.nivel === 'mun' ? [['Código DANE', t.id]] : []), ['Área mapeada', ha(t.total[ULT])], ['Fuente', `MapBiomas Colombia, ${COLECCION.nombre} (${ANIOS[0]}–${ANIOS[ULT]})`], ['Elaboración', `${AUTOR.nombre}, visor «${VISOR.nombre}», versión ${VISOR.version}`], ['Fecha', fecha()], ['Equipo que lo revisa y completa', '________________________________']] });
  mas({ t: 'nota', x: 'Es un borrador técnico para completar. Aporta la parte de cobertura del suelo: no reemplaza el diagnóstico participativo, los datos oficiales ni la verificación en campo.' });
  h('Cómo usar este documento');
  p('Está pensado para equipos de planeación, consejos territoriales de planeación, concejos, asambleas, juntas y organizaciones. Los textos y las tablas se pueden copiar y ajustar en el documento oficial, citando la fuente.');
  if (gob) p(`La Ley 152 de 1994 fija los tiempos. El proyecto de plan se presenta al Consejo Territorial de Planeación dentro de los dos meses siguientes a la posesión (artículo 39) y al concejo o la asamblea dentro de los primeros cuatro meses del periodo (artículo 40). Para el periodo ${PLAN.ini}–${PLAN.fin}, conviene tener lista esta información antes de enero de ${PLAN.ini}.`);
  h('Diagnóstico'); X.diagnostico(t).slice(0, 3).forEach(p); tab(tablaHitos(t), `Área por categoría, ${ANIOS[0]}–${ANIOS[ULT]}`, 'Porcentaje sobre el área mapeada.');
  fig(X.figDecadas(t, '1') ?? X.figApiladas(t, 0, ULT));
  h('Problemas y oportunidades identificados'); p('La lista sale de aplicar las mismas reglas a todos los territorios del país. El orden combina el tamaño del cambio, su solidez y su tendencia. Debe ajustarse con el conocimiento local.');
  tab({ cab: ['Hallazgo', 'Evidencia', 'Solidez', 'Verificación previa'], filas: H.map(x => [x.tit, x.txt, x.f ? FIR[x.f].t : 'Descriptivo', x.hacer]), texto: true, an: [36, 74, 22, 42] }, 'Hallazgos por orden de importancia', 'Solidez: criterio del visor que compara el cambio con el ruido interanual de la serie.');
  h('Línea base e indicadores'); if (I.length) tab(tablaInd(I), `Línea base con corte a ${ANIOS[ULT]}`); else p('Ninguna cobertura natural alcanza las 50 hectáreas, así que no se proponen indicadores.');
  h(`Metas a ${PLAN.fin}`);
  if (q) {
    const [g, f] = q, m = f.m; p(`${f.dice} El porcentaje de reducción es un ejemplo para la discusión: la meta debe definirse según los recursos y los acuerdos disponibles.`);
    tab({ cab: ['Escenario', `Área en ${PLAN.fin} (ha)`, `Cambio frente a ${ANIOS[ULT]} (ha)`, `Pérdida evitada ${PLAN.ini}–${PLAN.fin} (ha)`], filas: [['Sin cambios en el ritmo', n0(m.igual), sg(m.igual - m.hoy), '0'], ...[25, 50, 75, 100].map(r => { const z = meta(t, g, r); return [`Reducir la pérdida ${r} %`, n0(z.con), sg(z.con - z.hoy), n0(z.evita)]; })] }, `Escenarios de meta para ${G[g].tec.toLowerCase()}`, `Cuenta lineal con el saldo de ${ANIOS[i]}–${ANIOS[ULT]} (${sg(m.a)} ha por año). No es un pronóstico.`); fig(f);
  } else p(`${X.frase(t, '1', i, ULT)} Como no hay una pérdida neta que supere el ruido de la serie, no se proyecta una reducción. La meta puede plantearse como conservación de la línea base o como reducción de la pérdida bruta.`);
  h('Acciones para discutir'); const A = [], ya = new Set(); for (const x of H) if (!/Aumentó/.test(x.tit) || !x.k.startsWith('nat')) for (const a of ACC[x.k] ?? []) if (!ya.has(a[0])) { ya.add(a[0]); A.push([a[0], x.tit, a[1], a[2]]); }
  A.push(['Verificar en campo las zonas de mayor cambio', 'Confirmar los hallazgos antes de fijar metas', 'Oficina de planeación, juntas y organizaciones', 'Presupuesto propio'], ['Publicar cada año los indicadores de este documento', 'Seguimiento y rendición de cuentas', 'Oficina de planeación', 'Sin costo adicional: los datos son abiertos']);
  tab({ cab: ['Acción', 'Responde a', 'Posible responsable', 'Posible fuente de recursos'], filas: A, texto: true, an: [58, 42, 38, 36] }, 'Acciones sugeridas', 'Son ideas para la discusión pública. No sustituyen los estudios previos ni la concertación con las comunidades.');
  h('Seguimiento'); if (q) { const m = q[1].m, an = Array.from({ length: PLAN.fin - PLAN.ini + 2 }, (_, k) => PLAN.ini - 1 + k); tab({ cab: ['Año', 'Área si el ritmo sigue igual (ha)', `Área con la meta de ${red} % (ha)`, 'Área observada (ha)', 'Colección y fecha de consulta'], filas: an.map((a, k) => [String(a), n0(m.base + m.a * k), n0(m.base + m.a * (1 - red / 100) * k), '', '']) }, `Matriz de seguimiento, ${G[q[0]].tec.toLowerCase()}`, 'Las dos últimas columnas se llenan cuando MapBiomas publique cada año.'); }
  p('Cada colección nueva de MapBiomas rehace toda la serie. Para hacer seguimiento hay que volver a calcular la línea base con la misma colección que se use para el año observado. No se deben comparar cifras de colecciones distintas.');
  if (I.length) h('Fichas de los indicadores'); I.slice(0, 4).forEach(x => tab({ cab: ['Campo', 'Contenido'], filas: [['Nombre', x.n], ['Unidad de medida', x.un], ['Fórmula', x.formula], [`Línea base ${ANIOS[ULT]}`, x.v], [`Meta ${PLAN.fin}`, q && x.k === q[0] ? `${n0(q[1].m.con)} (con una reducción de la pérdida de ${red} %)` : '____________'], ['Fuente', `MapBiomas Colombia, ${COLECCION.nombre}`], ['Frecuencia', 'Anual, cuando se publica una colección nueva'], ['Responsable', '____________'], ['Limitación principal', 'Es una estimación satelital de 30 m. Debe acompañarse de verificación en campo.']], texto: true, an: [46, 128] }, `Ficha: ${x.n.charAt(0).toLowerCase() + x.n.slice(1)}`));
  h('Relación con los Objetivos de Desarrollo Sostenible'); tab({ cab: ['Objetivo', 'Relación con los indicadores'], filas: [['ODS 15. Vida de ecosistemas terrestres (metas 15.1 y 15.2)', 'Área y parte del territorio con formación boscosa y vegetación natural.'], ['ODS 6. Agua limpia y saneamiento (meta 6.6)', 'Área de humedales, vegetación inundable y cuerpos de agua.'], ['ODS 13. Acción por el clima (meta 13.2)', 'Incorporación de metas de conservación de coberturas en la planeación.'], ['ODS 11. Ciudades y comunidades sostenibles (meta 11.3)', 'Seguimiento al crecimiento del área urbana.']], texto: true, an: [74, 100] }, 'Correspondencia con los ODS');
  h('Información que falta por reunir'); tab({ cab: ['Información', 'Dónde pedirla', 'Estado'], filas: [['Cifra oficial de deforestación y alertas tempranas', 'Ideam, Sistema de Monitoreo de Bosques y Carbono', ''], ['Determinantes ambientales, planes de cuenca y permisos de aprovechamiento', 'Autoridad ambiental regional', ''], ['Áreas protegidas', 'Registro Único Nacional de Áreas Protegidas (Parques Nacionales)', ''], ['Áreas que abastecen acueductos urbanos y veredales', 'Prestadores, acueductos comunitarios y autoridad ambiental', ''], ['Títulos y solicitudes mineras', 'Agencia Nacional de Minería', ''], ['Frontera agrícola y aptitud del suelo', 'Unidad de Planificación Rural Agropecuaria (UPRA)', ''], ['Conocimiento de las veredas sobre dónde y por qué cambió la tierra', 'Juntas, organizaciones y comunidades étnicas', '']], texto: true, an: [70, 78, 26] }, 'Lista de control');
  h('Límites de los datos'); mas({ t: 'lista', l: X.LIMITES.filter((_, k) => [0, 1, 3, 5, 6].includes(k)).map(([a, c]) => `${a} ${c}`) });
  h('Licencia y contacto'); p(`Este documento se puede copiar, adaptar y publicar con licencia ${VISOR.licencia}, citando la fuente y el visor. No es un documento oficial de MapBiomas, del DANE ni de ninguna autoridad.`); mas({ t: 'ver', id: t.id }, { t: 'ficha', f: contacto() });
  const R = X.referencias(); mas({ t: 'h', x: 'Referencias' }, { t: 'refs', l: R.filter(r => /Ley 152|Ley 1930|Ley 2320|Fundación Gaia|Departamento Administrativo|Términos de uso/.test(r)) });
  return b;
}

/* ---------- 4. Formato de verificación en campo ---------- */
function campo(t) {
  const b = [], mas = (...x) => b.push(...x), h = x => mas({ t: 'h', x }), p = x => mas({ t: 'p', x }), ray = '______________________', OP = '( ) Bosque     ( ) Rastrojo     ( ) Cafetal o cacaotal con sombra     ( ) Potrero\n( ) Cultivo     ( ) Plantación de madera     ( ) Páramo o humedal\n( ) Casas o vías     ( ) Mina     ( ) Agua     ( ) Otro: ____________';
  mas({ t: 'titulo', x: 'Formato de verificación en campo', s: `${t.nombre} · Para confirmar en el terreno lo que muestra el satélite` });
  mas({ t: 'ficha', f: [['Quién lo diligencia', ray], ['Organización o junta', ray], ['Veredas o sectores', ray], ['Fecha del recorrido', ray]] });
  h('Qué hay que confirmar'); mas({ t: 'hz', l: hallazgos(t, 3) });
  h('Antes de salir'); mas({ t: 'num', l: ['Busca tu zona en la plataforma de MapBiomas (https://plataforma.mapbiomas.org) y compara dos años. Allí el mapa se ve en cuadros de 30 por 30 metros.', 'Elige al menos cuatro puntos: tres donde el mapa muestre un cambio y uno donde no. Anota sus coordenadas.', 'Pide permiso para entrar a cada predio. Ve con otra persona y avisa a alguien por dónde vas a estar.', 'No vayas si hay riesgo. No interrogues ni confrontes a nadie. Esta visita es para mirar la cobertura del suelo, no para buscar responsables.', 'Lleva el celular con el GPS activado, este formato, lápiz y agua.'] });
  h('Registro de puntos'); for (let k = 1; k <= 4; k++) mas({ t: 'tabla', d: { cab: [`Punto ${k}`, 'Anota aquí'], filas: [['Vereda o sector', ''], ['Coordenadas (latitud, longitud)', ''], ['Qué muestra el mapa', 'Año ______: ____________________     Año ______: ____________________'], ['Qué se ve hoy', OP], ['Desde cuándo está así, según la gente', ''], ['Fotos (norte, sur, oriente, occidente)', ''], ['¿Coincide con el mapa?', '( ) Sí     ( ) No     ( ) En parte. ¿Por qué? ______________________________']], texto: true, forma: true, an: [52, 122] } });
  h('Resumen del recorrido'); mas({ t: 'tabla', d: { cab: ['Punto', 'Vereda', 'Lo que dice el mapa', 'Lo que se vio', '¿Coincide?'], filas: Array.from({ length: 6 }, (_, k) => [String(k + 1), '', '', '', '']), texto: true, forma: true, an: [16, 38, 48, 48, 24] } });
  p('Puntos que coinciden: ______ de ______. Este recorrido no es un muestreo estadístico: sirve para confirmar o corregir lo que se ve en unos sitios, no para calcular la exactitud del mapa.');
  h('Qué hacer después'); mas({ t: 'lista', l: ['Si el mapa acertó, usa los datos con más confianza y adjunta este formato a tu solicitud o proyecto.', 'Si el mapa se equivocó, escríbelo en tu documento. También se puede informar a MapBiomas Colombia: mapbiomas.colombia@gmail.com.', 'No anotes nombres, documentos ni datos de personas sin su permiso. No publiques fotos en las que se reconozca a alguien o a su casa si no lo autorizó.'] });
  mas({ t: 'ver', id: t.id }, { t: 'p', x: `${AUTOR.nombre} · ${AUTOR.personal} · WhatsApp ${AUTOR.whatsapp}` });
  return b;
}

/* ---------- 5. Comparativo: varios territorios y varios temas a la vez ---------- */
export const tablaComp = (l, q, i, j) => ({ cab: ['Territorio', `${ANIOS[i]} (ha)`, `${ANIOS[j]} (ha)`, 'Cambio (ha)', 'Cambio (%)', '% del territorio', 'Tasa anual (%)', 'Dato'], filas: l.map(t => { const c = cambio(t, q, i, j); return [cto(t), n0(c.a), n0(c.b), sg(c.d), d1(c.pct), n1(parte(t, q, j)), d2(tasa(c.a, c.b, j - i)), { f: c.f }]; }) });
function comparativo(t, { comp, temas, i = ULT - 10, j = ULT, figs = [] }) {
  const b = [], mas = (...x) => b.push(...x), l = comp.map(T).filter(Boolean), p = x => mas({ t: 'p', x }); let kt = 0, kf = 0, kh = 0; const h = x => mas({ t: 'h', x: `${++kh}. ${x}` });
  mas({ t: 'titulo', x: `Comparación de cobertura y uso del suelo entre ${l.length} territorios`, s: `Informe comparativo, ${ANIOS[i]}–${ANIOS[j]}`, sobrio: true });
  mas({ t: 'ficha', f: [['Territorios', l.map(cto).join('; ')], ['Temas', temas.map(q => G[q].n).join('; ')], ['Periodo comparado', `${ANIOS[i]}–${ANIOS[j]}`], ['Fuente', `MapBiomas Colombia, ${COLECCION.nombre}`], ['Elaboración', `${AUTOR.nombre}, visor «${VISOR.nombre}»`], ['Fecha', fecha()]] });
  h('Resumen por territorio'); mas({ t: 'tabla', d: { cab: ['Territorio', 'Prioridad para el bosque', 'Hallazgo principal', 'Evidencia'], filas: l.map(x => { const z = hallazgos(x, 1)[0]; return [cto(x), PRIO[prioridad(x).k].n, z.tit, z.txt]; }), texto: true, an: [32, 28, 40, 74] }, ap: { n: `Tabla ${++kt}`, tit: 'Lo más importante de cada territorio', nota: 'Las mismas reglas para todos. La prioridad combina la solidez de la pérdida, su aceleración y su magnitud.' } });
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
  return `<div class="tabla${d.texto ? ' larga' : ''}${d.forma ? ' forma' : ''}" tabindex="0" role="group" aria-label="Tabla: desliza para ver más"><table><thead><tr>${d.cab.map((c, k) => { const q = d.filas[0]?.[k]; return `<th scope="col"${k && !d.texto && !q?.f && !q?.c ? ' class="num"' : ''}>${esc(c)}</th>`; }).join('')}</tr></thead><tbody>${d.filas.map(f => `<tr>${f.map((c, k) => d.texto ? `<td>${br(c)}</td>` : celda(c, k)).join('')}</tr>`).join('')}</tbody></table>${d.pie ? `<p class="pie">${esc(d.pie)}</p>` : ''}</div>`;
}
const rotF = (x, z) => x.tec ? z.f === 'peq' ? 'No evaluable' : `Cambio ${FIR[z.f].t.toLowerCase()}` : FIR[z.f].l; // etiqueta de solidez según el registro del documento
const br = x => esc(x).replace(/\n/g, '<br>').replace(/_{8,}/g, '<span class="raya"></span>');
export const apa = (a, cuerpo) => `<div class="apa"><p class="apa-n">${esc(a.n)}</p><p class="apa-t">${esc(a.tit)}</p>${cuerpo}${a.nota ? `<p class="apa-nota"><i>Nota.</i> ${esc(a.nota)}</p>` : ''}</div>`;
export function html(b, figura) {
  return b.map(x => ({
    titulo: () => `<header class="inf-t${x.sobrio ? ' sobrio' : ''}"><h2>${esc(x.x)}</h2><p>${esc(x.s)}</p></header>`,
    ficha: () => `<dl class="ficha">${x.f.map(([a, c]) => `<div><dt>${esc(a)}</dt><dd>${esc(c)}</dd></div>`).join('')}</dl>`,
    h: () => `<h3>${esc(x.x)}</h3>`, h2: () => `<h4>${esc(x.x)}</h4>`, p: () => `<p>${br(x.x)}</p>`, nota: () => `<p class="nota">${esc(x.x)}</p>`,
    lista: () => `<ul>${x.l.map(l => `<li>${esc(l)}</li>`).join('')}</ul>`, num: () => `<ol>${x.l.map(l => `<li>${esc(l)}</li>`).join('')}</ol>`, refs: () => `<ul class="refs">${x.l.map(l => `<li>${esc(l)}</li>`).join('')}</ul>`,
hz: () => `<ol class="hz${x.tec ? ' tec' : ''}">${x.l.map(z => `<li><h${x.n ?? 4}>${esc(z.tit)}</h${x.n ?? 4}>${z.f ? `<span class="est dato">${luzSVG(z.f, 0.7)}<span>${rotF(x, z)}</span></span>` : ''}<p>${esc(z.txt)}</p><p class="hacer"><b>${x.tec ? 'Recomendación' : 'Qué hacer'}.</b> ${esc(z.hacer)}</p></li>`).join('')}</ol>`,
    ver: () => { const t = T(x.id), u = enlaceVer(t); return `<div class="ver"><div class="qr" data-qr="${esc(u)}">${window.qrcode ? qrSVG(u) : ''}</div><div><b>Comprueba estas cifras. Código ${codigo(t)}</b><p>Escanea el cuadro con la cámara del celular o escribe el código en ${esc(VISOR.enlace)}#verificar. Verás las cifras originales de este territorio para compararlas con el documento.</p></div></div>`; },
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
let letras = null;
async function nuevoPDF() {
  await cargarJS(NPM + 'jspdf@2.5.2/dist/jspdf.umd.min.js');
  await cargarJS(NPM + 'jspdf-autotable@3.8.4/dist/jspdf.plugin.autotable.min.js');
  const d = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true });
  // Tipografía con símbolos (Δ, σ, −, subíndices): Noto Sans recortada, licencia SIL OFL. Si no carga, se usan las letras estándar del PDF.
  let FN = 'helvetica';
  try { const l = letras ??= await (await fetch('datos/letras.json')).json(); for (const [k, v] of Object.entries(l)) { d.addFileToVFS(`noto-${k}.ttf`, v); d.addFont(`noto-${k}.ttf`, 'Noto', k); } FN = 'Noto'; } catch { /* sigue con helvetica */ }
  const base = s => String(s).replace(/[\u202f\u00a0]/g, FN === 'Noto' ? '\u00a0' : ' ').replace(/≥/g, '>=').replace(/→/g, 'a');
  const L = s => FN === 'Noto' ? base(s) : base(s).replace(/−/g, '-').replace(/Δ/g, 'Dif.').replace(/σ/g, 's').replace(/₁/g, '1').replace(/₂/g, '2').replace(/ₜ/g, 't');
  return { d, FN, L };
}
export async function pdfFicha(t) { await conQR().catch(() => {}); const { d, FN, L } = await nuevoPDF(); d.setProperties({ title: `Ficha: ${t.nombre}`, author: AUTOR.nombre }); await fichaPDF(t, d, FN, L, aPNG); return d.output('blob'); }
export async function pngFicha(t) { await conQR().catch(() => {}); const { lienzo } = await aPNG(fichaSVG(t), 0, 2); return new Promise(r => lienzo.toBlob(r)); }
export async function pdf(b, avance = () => {}) {
  if (b.some(x => x.t === 'ver')) await conQR().catch(() => {});
  const { d, FN, L } = await nuevoPDF(), M = 18, A = 210 - 2 * M, PIE = 279; d.setProperties({ title: b[0].x, author: b[0].sinPie ? '' : AUTOR.nombre });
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
  const cabeTabla = x => x.d.texto && !x.d.forma ? Math.min(altoTabla(x), 52) : Math.min(altoTabla(x), 120), altoTabla = x => (x.ap ? 24 : 9) + x.d.filas.length * (x.d.forma ? 11 : x.d.texto ? 13 : 7.2);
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
    } else if (x.t === 'h') { const z = b[k + 1]; if (x.hoja) { d.addPage(); y = M; } salto(16 + (z?.t === 'fig' ? im.get(z).tot : z?.t === 'tabla' ? cabeTabla(z) : z?.t === 'hz' ? 40 : z?.t === 'h2' ? (b[k + 2]?.t === 'hz' ? 52 : 34) : 26)); y += 3; par(x.x, { t: 15, b: true, c: '#0f3d2e', tras: 2.4, i: 1.25 }); }
    else if (x.t === 'h2') { const z = b[k + 1]; salto(12 + (z?.t === 'fig' ? im.get(z).tot : z?.t === 'tabla' ? cabeTabla(z) : z?.t === 'hz' ? 40 : 18)); y += 1.5; par(x.x, { t: 12, b: true, c: '#111111', tras: 1.8, i: 1.25 }); }
    else if (x.t === 'p') par(x.x);
    else if (x.t === 'hz') x.l.forEach((z, q) => {
      const a = A - 11, med = (s, n) => { d.setFont(FN, 'normal'); d.setFontSize(n); return d.splitTextToSize(L(s), a).length; }, acc = `${x.tec ? 'Recomendación' : 'Qué hacer'}. ${z.hacer}`;
      salto(7 + (z.f ? 5 : 0) + med(z.txt, 10.5) * 5.3 + med(acc, 10) * 5.1 + 5);
      if (x.tec) { d.setFont(FN, 'bold'); d.setFontSize(11); d.setTextColor('#111111'); d.text(`${q + 1}.`, M + 1, y + 3.4); } else { d.setFillColor('#ffc53d'); d.circle(M + 3.6, y + 3, 3.6, 'F'); d.setFont(FN, 'bold'); d.setFontSize(10.5); d.setTextColor('#2b2100'); d.text(String(q + 1), M + 3.6, y + 4.3, { align: 'center' }); }
      par(z.tit, { t: 11.8, b: true, c: '#17342c', x: M + 11, a, tras: 0.6, i: 1.25 });
      if (z.f) { d.setFillColor(FIR[z.f].c); d.circle(M + 12.4, y + 1.7, 1.3, 'F'); par(rotF(x, z), { t: 9, c: '#51665f', x: M + 15.6, a: a - 5, tras: 0.6, i: 1.3 }); }
      par(z.txt, { x: M + 11, a, tras: 0.6 }); par(acc, { t: 10, b: true, c: '#1a5c86', x: M + 11, a, tras: 4.4 });
    });
    else if (x.t === 'ver') {
      const t = T(x.id), u = enlaceVer(t), { n, l } = qr(u), w = 27, q = w / (n + 4); salto(37); d.setFillColor('#eef5f1'); d.roundedRect(M, y, A, 33, 2.5, 2.5, 'F'); d.setFillColor('#ffffff'); d.rect(M + 3, y + 3, w, w, 'F'); d.setFillColor('#111111'); for (const [c, f] of l) d.rect(M + 3 + (c + 2) * q, y + 3 + (f + 2) * q, q + 0.02, q + 0.02, 'F'); d.link(M + 3, y + 3, w, w, { url: u });
      const y0 = y; y += 5; par(`Comprueba estas cifras. Código ${codigo(t)}`, { t: 11.5, b: true, c: '#0f3d2e', x: M + 35, a: A - 40, tras: 1 }); par(`Escanea el cuadro con la cámara del celular o escribe el código en ${VISOR.enlace}#verificar. Verás las cifras originales de este territorio para compararlas con el documento.`, { t: 9.6, x: M + 35, a: A - 40, tras: 0 }); y = y0 + 38;
    }
    else if (x.t === 'num') x.l.forEach((l, q) => { salto(8); d.setFont(FN, 'bold'); d.setFontSize(10.5); d.setTextColor('#2a3d37'); d.text(`${q + 1}.`, M, y + 3.15); par(l, { x: M + 7, a: A - 7, tras: 1.8 }); });
    else if (x.t === 'refs') { d.setFont(FN, 'normal'); d.setFontSize(9.6); for (const q of x.l) { const ls = [], w = L(q).split(' '); let c = ''; for (const o of w) { const m = c ? c + ' ' + o : o; if (d.getTextWidth(m) > A - (ls.length ? 9 : 0) && c) { ls.push(c); c = o; } else c = m; } ls.push(c); salto(Math.min(ls.length, 3) * 4.7); ls.forEach((o, z) => { salto(4.7); d.setFont(FN, 'normal'); d.setFontSize(9.6); d.setTextColor('#2a3d37'); d.text(o, M + (z ? 9 : 0), y + 3); y += 4.7; }); y += 2; } }
    else if (x.t === 'nota') { const n = d.setFontSize(10).splitTextToSize(L(x.x), A - 10).length, al = n * 5 + 7; salto(al); d.setFillColor('#fff4d6'); d.roundedRect(M, y, A, al, 2, 2, 'F'); y += 4; par(x.x, { t: 10, x: M + 5, a: A - 10, tras: 5 }); }
    else if (x.t === 'lista') x.l.forEach(l => { salto(8); d.setFillColor('#1f8a55'); d.circle(M + 1.4, y + 1.9, 0.9, 'F'); par(l, { x: M + 6, a: A - 6, tras: 1.8 }); });
    else if (x.t === 'tabla') {
      salto(altoTabla(x) < 120 ? cabeTabla(x) : 40);
      if (x.ap) { par(x.ap.n, { t: 10, b: true, c: '#111111', tras: 0.4 }); d.setFont(FN, 'italic'); d.setFontSize(10); d.setTextColor('#111111'); d.splitTextToSize(L(x.ap.tit), A).forEach(l => { d.text(l, M, y + 3); y += 4.9; }); y += 1; }
      d.autoTable({
        startY: y, margin: { left: M, right: M, bottom: 18 }, rowPageBreak: 'avoid', head: [x.d.cab.map(L)], body: x.d.filas.map(f => f.map(c => L(plano(c)))), theme: x.ap || x.d.forma ? 'plain' : 'striped', ...(x.ap ? { tableLineWidth: 0 } : {}),
        styles: { font: FN, fontSize: x.d.cab.length > 6 ? 7.4 : x.d.texto ? 8.6 : 9, cellPadding: x.d.filas.length > 30 ? 0.95 : x.d.forma ? 2 : x.d.texto ? 1.25 : 1.7, textColor: '#2a3d37', ...(x.d.forma ? { minCellHeight: 9.5, lineWidth: 0.2, lineColor: '#8fa69c', valign: 'middle' } : {}) }, headStyles: x.ap ? { fillColor: false, textColor: '#111111', fontStyle: 'bold', lineWidth: { top: 0.35, bottom: 0.25 }, lineColor: '#111111' } : { fillColor: '#0f3d2e', textColor: '#ffffff' }, alternateRowStyles: x.ap || x.d.forma ? {} : { fillColor: '#f2f7f5' }, ...(x.d.an ? { columnStyles: Object.fromEntries(x.d.an.map((w, k) => [k, { cellWidth: w }])) } : {}),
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
  if (b.some(x => x.t === 'ver')) await conQR().catch(() => {});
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
    else if (x.t === 'hz') x.l.forEach((z, k) => hijos.push(new D.Paragraph({ keepNext: true, spacing: { before: 140, after: 40 }, children: [new D.TextRun({ text: `${k + 1}. ${z.tit}`, bold: true, size: 24, color: x.tec ? '111111' : '17342C' })] }), ...(z.f ? [new D.Paragraph({ keepNext: true, spacing: { after: 40 }, children: [new D.TextRun({ text: '● ', color: FIR[z.f].c.slice(1), size: 18 }), new D.TextRun({ text: rotF(x, z), size: 19, color: '51665F' })] })] : []), P(z.txt, { keepNext: true, spacing: { after: 50, line: 280 } }), P([{ text: `${x.tec ? 'Recomendación' : 'Qué hacer'}. `, bold: true, color: '1A5C86' }, { text: z.hacer, color: '1A5C86' }])));
    else if (x.t === 'ver') { const t = T(x.id), im = await aPNG(qrSVG(enlaceVer(t), 220), 0, 2), bin = Uint8Array.from(atob(im.url.split(',')[1]), c => c.charCodeAt(0)); hijos.push(new D.Table({ width: { size: 9600, type: D.WidthType.DXA }, columnWidths: [1900, 7700], borders: { top: raya, bottom: raya, left: sin, right: sin, insideVertical: sin, insideHorizontal: sin }, rows: [new D.TableRow({ cantSplit: true, children: [new D.TableCell({ width: { size: 1900, type: D.WidthType.DXA }, margins: { top: 90, bottom: 90, left: 60, right: 60 }, children: [new D.Paragraph({ children: [new D.ImageRun({ data: bin, transformation: { width: 104, height: 104 }, altText: { name: 'qr', title: 'Código QR', description: `Abre ${enlaceVer(t)}` } })] })] }), new D.TableCell({ width: { size: 7700, type: D.WidthType.DXA }, verticalAlign: D.VerticalAlign.CENTER, margins: { top: 90, bottom: 90, left: 120, right: 60 }, children: [P([{ text: `Comprueba estas cifras. Código ${codigo(t)}`, bold: true, color: '0F3D2E' }], { spacing: { after: 60 } }), P([{ text: `Escanea el cuadro con la cámara del celular o escribe el código en ${VISOR.enlace}#verificar. Verás las cifras originales de este territorio para compararlas con el documento.`, size: 20 }], { spacing: { after: 0 } })] })] })] }), P('')); }
    else if (x.t === 'num') { ++nn; x.l.forEach(l => hijos.push(new D.Paragraph({ text: l, numbering: { reference: 'lista', level: 0, instance: nn }, spacing: { after: 80 } }))); }
    else if (x.t === 'refs') x.l.forEach(l => hijos.push(new D.Paragraph({ children: [new D.TextRun(l)], indent: { left: 720, hanging: 720 }, spacing: { after: 120, line: 290 } })));
    else if (x.t === 'nota') hijos.push(P(x.x, { shading: { type: D.ShadingType.CLEAR, fill: 'FFF4D6', color: 'auto' }, spacing: { before: 80, after: 160, line: 290 } }));
    else if (x.t === 'lista') x.l.forEach(l => hijos.push(new D.Paragraph({ text: l, bullet: { level: 0 }, spacing: { after: 80 } })));
    else if (x.t === 'tabla') {
      const n = x.d.cab.length, an = [Math.round(9600 * (n > 7 ? 0.22 : n > 5 ? 0.25 : 0.32))]; for (let k = 1; k < n; k++) an.push(Math.floor((9600 - an[0]) / (n - 1))); if (x.d.an) x.d.an.forEach((w, k) => { an[k] = Math.round(w / 174 * 9600); });
      const junta = x.d.filas.length < 14, cel = (c, k, cab) => new D.TableCell({ width: { size: an[k], type: D.WidthType.DXA }, margins: { top: 50, bottom: 50, left: 70, right: 70 }, shading: cab && !x.ap ? { type: D.ShadingType.CLEAR, fill: '0F3D2E', color: 'auto' } : undefined, ...(cab && x.ap ? { borders: { top: negra, bottom: negra } } : {}),
        children: [new D.Paragraph({ keepNext: junta, alignment: k && !x.d.texto && !x.d.filas[0]?.[k]?.f && !x.d.filas[0]?.[k]?.c ? D.AlignmentType.RIGHT : D.AlignmentType.LEFT, children: [...(c?.f ? [new D.TextRun({ text: '● ', color: FIR[c.f].c.slice(1), size: 18 })] : []), ...plano(c).split('\n').map((s, z) => new D.TextRun({ text: s, break: z ? 1 : undefined, bold: cab, color: cab ? (x.ap ? '111111' : 'FFFFFF') : undefined, size: n > 6 ? 15 : 18 }))] })] });
      if (x.ap) hijos.push(...rot(x.ap));
      hijos.push(new D.Table({ width: { size: 9600, type: D.WidthType.DXA }, columnWidths: an, borders: x.ap ? { top: negra, bottom: negra, left: sin, right: sin, insideVertical: sin, insideHorizontal: sin } : { top: raya, bottom: raya, left: sin, right: sin, insideVertical: x.d.forma ? raya : sin, insideHorizontal: raya }, rows: [new D.TableRow({ tableHeader: true, children: x.d.cab.map((c, k) => cel(String(c), k, true)) }), ...x.d.filas.map(f => new D.TableRow({ cantSplit: true, ...(x.d.forma ? { height: { value: 540, rule: D.HeightRule.ATLEAST } } : {}), children: f.map((c, k) => cel(c, k)) }))] }), ...(x.ap ? pieN(x.ap) : [P(x.d.pie ? { text: x.d.pie, size: 17, color: '5B706A' } : '')]));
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

/* ---------- expediente completo: todos los documentos del territorio en un solo archivo ---------- */
export async function expediente(t, avance = () => {}) {
  await cargarJS(NPM + 'jszip@3.10.1/dist/jszip.min.js'); await conTrans(t).catch(() => {});
  const z = new window.JSZip(), pon = async (n, e, nom, f) => { avance(`${n} de 8: ${nom}`); await new Promise(r => setTimeout(r)); z.file(`${n}-${e}`, await f()); };
  await pon(1, archivo(t, 'ficha', 'pdf'), 'ficha de una página', () => pdfFicha(t)); await pon(2, archivo(t, 'ficha-para-compartir', 'png'), 'ficha en imagen', () => pngFicha(t));
  await pon(3, archivo(t, 'informe-para-la-comunidad', 'pdf'), 'informe para la comunidad', () => pdf(armar(t))); await pon(4, archivo(t, 'informe-tecnico', 'pdf'), 'informe técnico', () => pdf(armar(t, { tipo: 'tecnico' })));
  await pon(5, archivo(t, 'insumo-plan-de-desarrollo', 'docx'), 'insumo para el plan de desarrollo', () => word(armar(t, { tipo: 'plan' }))); await pon(6, archivo(t, 'verificacion-en-campo', 'pdf'), 'formato de verificación en campo', () => pdf(armar(t, { tipo: 'campo' })));
  await pon(7, archivo(t, 'derecho-de-peticion', 'docx'), 'borrador de derecho de petición', () => word(X.peticion(t, t.nivel === 'dep' ? 'gobernacion' : t.nivel === 'mun' ? 'alcaldia' : 'car'))); await pon(8, archivo(t, 'datos', 'csv'), 'datos', async () => csv(t));
  z.file('LEEME.txt', `\ufeffEXPEDIENTE DEL TERRITORIO: ${t.nombre}\r\nGenerado el ${fecha()} con el visor «${VISOR.nombre}», versión ${VISOR.version}.\r\n${VISOR.enlace}\r\n\r\n1. Ficha de una página, para imprimir.\r\n2. La misma ficha en imagen, para compartir por celular.\r\n3. Informe para la comunidad.\r\n4. Informe técnico.\r\n5. Insumo para el plan de desarrollo, editable.\r\n6. Formato de verificación en campo.\r\n7. Borrador de derecho de petición, para completar.\r\n8. Datos de los ${ANIOS.length} años (CSV, se abre en Excel).\r\n\r\nCódigo para comprobar las cifras: ${codigo(t)}\r\n${enlaceVer(t)}\r\n\r\nLos datos son indicativos. No muestran causas ni responsables y no reemplazan una visita ni un concepto oficial.\r\n\r\nFuente: ${X.cita()}\r\nVisor: ${X.citaVisor()}\r\nLicencia de los documentos: ${VISOR.licencia}.\r\n`);
  avance('Guardando el archivo'); return z.generateAsync({ type: 'blob', compression: 'DEFLATE' });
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
