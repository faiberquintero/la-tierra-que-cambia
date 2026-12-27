// Páginas, controles y estado.
import { nombres, cargar, conTrans, conZonas, esZona, T, cto, MUN, DEP, ZONAS, TIPOS, listaDep, delDep, G, GR, CLASES, FIR, PLAN, ANIOS, ULT, COLECCION, AUTOR, VISOR, cambio, firmeza, serie, vaDe, parte, tasa, ha, haPar, haS, n0, n1, pctS, corto, esc, llano, mayus, signo } from './nucleo.js';
import * as C from './graficas.js';
import * as X from './textos.js';
import * as M from './mapas.js';
import * as I from './informe.js';
import * as TM from './tiempo.js';
import { hallazgos, prioridad, porque, PRIO, codigo, CLAVES } from './hallazgos.js';
import { conQR, fichaSVG } from './ficha.js';
import { responder, EJEMPLOS } from './preguntas.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const st = {
  t: 'CO', i: ULT - 10, j: ULT, n: 5, g: '1', modo: 'sencilla', a: 0, b: ULT, sel: '', tema: '4.3',
  mapa: { modo: 'prioridad', g: '1', i: 0, j: ULT, dc: '' },
  comp: ['D18', 'D50', 'D05', 'D27', 'D20'], temas: ['1', '3'], uni: 'pct', amb: 'mun', ord: { k: 1, d: 1 },
  inf: null, extra: false, q: 'N', red: 50, aut: 'alcaldia', tm: { a: 0, k: ULT },
};
const VISTAS = { inicio, territorio, preguntar, mapa, temas, comparar, decidir, informe, datos, acerca, verificar };
const conBarra = ['territorio', 'comparar', 'decidir', 'informe'], ALIAS = { ciclos: 'territorio' }; // #ciclos era una página aparte hasta la versión 2
const leerHash = () => { const m = location.hash.slice(1).match(/^([a-z]+)(?:-([A-Z0-9]+))?(?:\.([A-Z0-9]+))?$/), v = m && (ALIAS[m[1]] ?? m[1]); return VISTAS[v] ? { v, id: m[2], cod: m[3] } : { v: 'inicio' }; };
const vista = () => leerHash().v, tecnica = () => st.modo === 'tecnica';
function sinRed() { return !window.claude && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !/claude/.test(location.hostname); }
let descargas = !window.claude?.use; // fuera de Claude siempre se puede descargar

/* ---------- figuras ---------- */
let figs = new Map(), nf = 0;
function figura(f, clase = 'carta', ap = null) {
  if (!f) return '';
  const k = 'f' + ++nf; figs.set(k, f); const ley = f.mapa ? M.leyenda('cambio', f.gm ?? '1') : '', lienzo = `<div class="lienzo"></div>${ley}`;
  if (ap) return `<figure class="fig apa" data-fig="${k}"><div class="fig-cab"><div><p class="apa-n">${esc(ap.n)}</p><p class="apa-t">${esc(ap.tit)}</p></div><button type="button" class="png" data-png="${k}">Guardar imagen</button></div>${lienzo}${ap.nota ? `<figcaption class="apa-nota"><i>Nota.</i> ${esc(ap.nota)}</figcaption>` : ''}</figure>`;
  const dice = `<div class="dice"><b>Qué dice aquí</b>${esc(f.dice)}</div>`, lee = `<div><b>Qué muestra</b>${esc(f.que)}</div><div><b>Cómo leerla</b>${esc(f.como)}</div>`;
  const pie = tecnica() ? `<figcaption class="ex-g">${dice}<p class="nota-tec">${esc(f.tec)}</p></figcaption>` : innerWidth < 700 ? `<figcaption class="ex-m">${dice}<details class="leer"><summary>Cómo leer esta gráfica</summary>${lee}</details></figcaption>` : `<figcaption class="ex-g">${lee}${dice}</figcaption>`;
  return `<figure class="fig ${clase}" data-fig="${k}"><div class="fig-cab"><h3>${esc(f.tit)}</h3><button type="button" class="png" data-png="${k}">Guardar imagen</button></div>${lienzo}${pie}</figure>`;
}
const pintarFig = e => { const f = figs.get(e.dataset.fig), l = $('.lienzo', e); if (f && l && l.clientWidth > 160) l.innerHTML = f.svg(Math.round(Math.max(+e.dataset.min || 0, Math.min(l.clientWidth, 1200)))); };
const pintarFigs = (r = $('#vista')) => $$('[data-fig]', r).forEach(pintarFig);
let ancho = 0; new ResizeObserver(() => { const w = $('#vista').clientWidth; if (w !== ancho) { ancho = w; pintarFigs(); } }).observe($('#vista'));

/* ---------- piezas ---------- */
const op = (v, t, s) => `<option value="${esc(v)}"${String(v) === String(s) ? ' selected' : ''}>${esc(t)}</option>`;
const anios = (id, s, a = 0, b = ULT) => `<select id="${id}">${ANIOS.map((y, k) => k >= a && k <= b ? op(k, y, s) : '').join('')}</select>`;
const pastillas = (n, l, s) => l.map(([v, t]) => `<button type="button" class="pastilla" data-${n}="${v}" aria-pressed="${Array.isArray(s) ? s.includes(v) : String(v) === String(s)}">${t}</button>`).join('');
const grupos = (n, s, mas = []) => pastillas(n, [...GR, ...mas].map(g => [g, G[g].n]), s);
const opTemas = (s, vacio) => (vacio ? op('', vacio, '') : '') + `<optgroup label="Grupos">${[...GR, 'N', 'A'].map(g => op(g, G[g].n, s)).join('')}</optgroup>` + GR.map(g => `<optgroup label="${G[g].n}: clases">${Object.keys(CLASES).filter(q => q[0] === g).map(q => op(q, G[q].n + (G[q].beta && !/beta/.test(G[q].n) ? ' (beta)' : ''), s)).join('')}</optgroup>`).join('');
const selTema = (id, rot, s, vacio) => `<div><label for="${id}">${rot}</label><select id="${id}">${opTemas(s, vacio)}</select></div>`;
const guiaLuz = () => `<div class="guia-luz">${Object.entries(FIR).map(([k, f]) => `<div>${C.luzSVG(k, 1.35)}<div><b>${f.l}</b><span>${f.d}</span></div></div>`).join('')}</div>`;
const buscador = id => `<div class="caja-buscar"><label for="${id}">Busca tu municipio, departamento, cuenca o territorio indígena</label><input id="${id}" class="buscador" type="search" autocomplete="off" placeholder="Por ejemplo: Tumaco" role="combobox" aria-expanded="false" aria-controls="${id}-l"><ul id="${id}-l" class="sugerencias" role="listbox" hidden></ul></div>`;
const presets = () => [['5', 'Últimos 5 años'], ['10', 'Últimos 10 años'], ['t', `Desde ${ANIOS[0]}`]];
const cualPreset = (i, j) => j === ULT ? (i === 0 ? 't' : i === ULT - 5 ? '5' : i === ULT - 10 ? '10' : '') : '';
const dePreset = p => [p === 't' ? 0 : ULT - +p, ULT];
const periodo = (n, idi, idj, i, j) => `<div class="controles"><div><p class="rot">¿Qué periodo quieres ver?</p><div class="fichas-r">${pastillas(n, presets(), cualPreset(i, j))}</div></div><div><label for="${idi}">Desde</label>${anios(idi, i, 0, ULT - 1)}</div><div><label for="${idj}">Hasta</label>${anios(idj, j, 1)}</div></div>`;
const indice = l => `<nav class="indice" aria-label="En esta página">${l.filter(Boolean).map(([id, t]) => `<button type="button" data-baja-a="${id}">${t}</button>`).join('')}</nav>`;
const lista = l => `<ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>`;
const tarjRumbo = (t, g) => { const r = X.fraseRumbo(t, g); return `<div class="rumbo" style="--c:${r.r.c}"><b>${r.r.n}</b><span>${esc(G[g].n)}, ${ANIOS[r.B]}–${ANIOS[ULT]} frente a ${ANIOS[r.A]}–${ANIOS[r.B]}</span><p>${esc(r.txt)}</p></div>`; };
const elige = t => t.nivel === 'pais' ? '<p class="elige"><b>Estás viendo todo el país.</b> Busca arriba tu municipio, departamento, cuenca o territorio indígena para ver lo que pasa allí.</p>' : '';
const cargandoTr = t => t.tr ? '' : '<div class="carta">Cargando las transiciones…</div>';
const enlaza = s => esc(s).replace(/https?:\/\/[^\s<]+/g, u => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`);
const copiable = (id, tx) => `<div class="copiable"><p id="${id}">${enlaza(tx)}</p><button type="button" class="png" data-copia="${id}">Copiar</button></div>`;

/* ---------- INICIO ---------- */
const DEST = ['1.2', '2.7', '3.2', '4.3', '4.2', '5.3'];
function inicio() {
  const p = T('CO'), c = Object.fromEntries(GR.map(g => [g, cambio(p, g, 0, ULT)])), m = { modo: 'cambio', g: '1', i: 0, j: ULT };
  return `<section class="heroe"><div class="heroe-t"><h1>¿Cómo ha cambiado la tierra donde vives?</h1><p class="bajada">Cuarenta años de imágenes de satélite, contados municipio por municipio y explicados sin enredos.</p>${buscador('b-ini')}
      <div class="fichas-r"><span>Prueba con</span>${['18753', '52835', '50568', 'D44', 'CO'].map(T).filter(Boolean).map(t => `<button type="button" class="pastilla" data-ir="${t.id}">${esc(t.nivel === 'pais' ? 'Todo el país' : t.nombre)}</button>`).join('')}</div></div>
    <div class="heroe-m">${M.mapaPais(m, `Cambio en los bosques de Colombia, ${ANIOS[0]} a ${ANIOS[ULT]}`)}${M.leyenda('cambio', '1')}<p>Los bosques entre ${ANIOS[0]} y ${ANIOS[ULT]}. Toca un municipio para ver su historia.</p></div></section>
  <section class="banda"><h2>¿Tienes una pregunta?</h2>${cajaPregunta('q-ini')}<div class="fichas-r">${EJEMPLOS.slice(0, 3).map(q => `<button type="button" class="pastilla" data-di="${esc(q)}">${esc(q)}</button>`).join('')}</div></section>
  <section class="cifras">
    <div class="cifra" style="background:#1a6b43"><b>${haS(c[1].d)}</b><p>de bosque desde ${ANIOS[0]}. Colombia tiene hoy ${n1(Math.abs(c[1].pct))}\u00a0% menos bosque que entonces.</p></div>
    <div class="cifra" style="background:#a85f00"><b>${haS(c[3].d)}</b><p>de cultivos y pastos. Hoy ocupan ${n0(parte(p, '3', ULT))} de cada 100 hectáreas del país.</p></div>
    <div class="cifra" style="background:#13756a"><b>${haS(c[2].d)}</b><p>de otra vegetación natural: sabanas, páramos, humedales y arbustales.</p></div></section>
  <h2>Qué puedes hacer aquí</h2>
  <section class="pasos">${[['territorio', '#1a6b43', 'Conocer tu territorio', 'Lo que hay que saber, y el cambio año por año dentro del mapa.'], ['informe', '#cf5a78', 'Descargar los informes', 'Ficha de una página, comunidad, técnico, plan de desarrollo y verificación en campo.'], ['preguntar', '#e8930c', 'Hacer una pregunta', 'Escribe o habla como siempre. Te responde con las cifras.'], ['mapa', '#2f74c9', 'Saber dónde actuar primero', 'Todos los municipios del país, con su prioridad y su historia.'], ['temas', '#8a5a2b', 'Buscar por tema', 'Minería, palma, arroz, páramos, manglares, ciudades y más.'], ['comparar', '#41bda4', 'Comparar', 'Hasta diez territorios y varios temas a la vez, o todos juntos.'], ['decidir', '#7a5ab5', 'Usarlo para decidir', 'Metas, línea de base y borrador de derecho de petición.'], ['datos', '#0f3d2e', 'Entender los datos', 'El semáforo, las palabras difíciles y los límites.'], ['verificar', '#51665f', 'Comprobar un informe', 'Escribe el código del documento y mira las cifras originales.']].map(([h, k, t, d]) => `<a href="#${h}" style="--c:${k}"><h3>${t}</h3><span>${d}</span></a>`).join('')}</section>
  <h2>Seis cambios que vale la pena mirar</h2>
  <section class="minis">${DEST.map(q => { const x = cambio(p, q, 0, ULT); return `<button type="button" class="mini" data-tema="${q}" style="--c:${G[q].c}"><b>${G[q].n}</b>${C.chispa(serie(p, q), G[q].c)}<strong>${haS(x.d)}</strong><span>de ${ha(x.a)} a ${ha(x.b)} (${pctS(x.pct)})</span></button>`; }).join('')}</section>
  ${figura(X.figApiladas(p, 0, ULT))}
  <h2>Cada dato lleva su semáforo</h2><p>El semáforo dice qué tan seguro es el dato. No dice si el cambio es bueno o malo.</p>${guiaLuz()}
  ${sinRed() ? `<section class="carta texto"><h2>Úsalo sin internet</h2><p>Guarda el visor en este aparato y llévalo a la vereda. Funciona con todos los municipios, los informes y las preguntas. Son unos 3 megas de descarga, una sola vez.</p><div class="acciones"><button type="button" class="boton" data-red="1">Guardar en este aparato</button></div><p id="r-aviso" role="status"></p></section>` : ''}`;
}

/* ---------- MI TERRITORIO ---------- */
const CICLOS_N = [[1, 'Cada año'], [2, '2'], [3, '3'], [4, '4'], [5, '5 años'], [6, '6'], [7, '7'], [8, '8'], [9, '9'], [10, '10 años']];
const botonVoz = id => 'speechSynthesis' in window ? `<button type="button" class="boton claro" data-voz="${id}">Escuchar</button>` : '';
function territorio() {
  const t = T(st.t), { i, j, g, n } = st, q = X.figFlujo(t, i, j), tt = X.tablaTrans(t, i, j), tec = tecnica(), br = X.figBruto(t, '1'), mt = tec ? I.tablaMatriz(t, i, j) : null, P = prioridad(t), H = hallazgos(t), fina = g.includes('.');
  return `${elige(t)}<section class="cab"><div class="cab-t"><h1>${esc(t.nombre)}</h1><p class="bajada">${ha(t.total[ULT])} vistas desde el satélite. ${esc(X.composicion(t, ULT))}</p><div class="acciones"><button type="button" class="boton" data-rapida="pdf">Descargar la ficha</button><a class="boton oscuro" href="#informe">Todos los informes</a>${botonVoz('s-hz')}</div></div>
      <aside class="prio" style="--c:${PRIO[P.k].c}"><span>¿Dónde actuar primero?</span><b>${PRIO[P.k].n}</b><p>${esc(porque(P))}</p><button type="button" class="enlace" data-prio="1">Comparar con ${t.nivel === 'mun' && t.dc ? 'el resto del departamento' : 'otros lugares'} en el mapa</button></aside></section>
  ${indice([['s-pal', 'Lo que hay que saber'], ['s-his', 'Año por año'], ['s-cam', 'Qué cambió'], ['s-tra', 'Qué se convirtió en qué'], ['s-cla', 'Clase por clase'], ['s-lle', 'Para llevar']])}
  <section class="saber" id="s-pal"><h2>Lo que hay que saber</h2><div id="s-hz">${I.html([{ t: 'hz', l: H, tec, n: 3 }], () => '')}</div></section>
  <h2 id="s-his">El cambio, año por año</h2>
  <section class="carta texto"><div class="controles"><div><p class="rot">Qué cobertura quieres ver</p><div class="fichas-r">${grupos('g', g, ['N', 'A'])}</div></div>${selTema('c-g', 'O una clase específica', fina ? g : '', 'Elegir clase')}<div><label for="mq-a">Contar el cambio desde</label>${anios('mq-a', st.tm.a, 0, ULT - 1)}</div></div></section>
  ${TM.maquinaHTML(t, g, st.tm.a, st.tm.k)}
  <div class="acciones">${TM.TIPOVIDEO() ? '<button type="button" class="boton claro" data-video="1">Guardar como video</button>' : ''}<a class="boton claro" href="https://plataforma.mapbiomas.org/projects/mapbiomas/colombia" target="_blank" rel="noopener">Ver el mapa detallado en MapBiomas</a></div><p id="v-aviso" role="status" class="nota-tec" hidden></p>
  <section class="carta texto"><p class="rot"><b>Por ciclos: cada cuántos años quieres mirar</b></p><div class="fichas-r">${pastillas('n', CICLOS_N, n)}</div></section>
  ${figura(X.figCiclos(t, g, n))}
  ${n <= 2 ? '<p class="nota-tec">En ciclos tan cortos pesa mucho el vaivén de los datos. Si ves muchas barras rayadas, prueba con ciclos de 5 años o más.</p>' : ''}
  <details class="carta-d"${tec ? ' open' : ''}><summary>Todas las coberturas, ciclo por ciclo</summary><p>Hectáreas ganadas o perdidas en cada ciclo. Más color significa un cambio más rápido por año. En cursiva, lo que no es concluyente.</p>${I.tablaHTML(X.tablaCiclos(t, n))}<div class="acciones"><button type="button" class="boton claro" data-csv="ciclos">Descargar esta tabla (CSV)</button></div></details>
  ${figura(X.figApiladas(t, i, j))}${tec ? figura(X.figAcumulada(t)) : ''}
  <h2 id="s-cam">Qué hay y qué cambió, ${ANIOS[i]}–${ANIOS[j]}</h2>
  ${periodo('per', 'p-i', 'p-j', i, j)}
  ${tec ? `<section class="carta texto">${I.tablaHTML(I.tablaTec(t, i, j))}<p class="nota-tec">Δ: cambio neto. pp: puntos porcentuales del área mapeada. r: tasa anual de cambio (Puyravaud, 2003). |Δ|/σ: veces que el cambio supera el ruido interanual de la serie. La definición completa está en «Los datos».</p></section>${j - i >= 4 ? figura(X.figRango(t, i, j)) : ''}`
    : `<section class="tarjetas">${GR.map(k => { const c = cambio(t, k, i, j); return `<div class="tarj" style="--c:${G[k].c}"><h3>${G[k].n}</h3><div class="ahora">${ha(c.b)}</div><div class="est"><b>${haS(c.d)} <small>(${pctS(c.pct)})</small></b></div><div class="est dato">${C.luzSVG(c.f, 0.8)}<span>${FIR[c.f].l}</span></div><p class="ex">${G[k].ex}</p></div>`; }).join('')}</section>`}
  <h2 id="s-tra">Qué se convirtió en qué</h2>
  ${q ? figura(q) : t.tr ? `<div class="carta texto"><p>MapBiomas publica este dato solo para algunos periodos. En el que elegiste no está, o el cambio es muy pequeño.</p><div class="fichas-r">${pastillas('per', presets(), '')}</div></div>` : cargandoTr(t)}
  ${mt ? `<section class="carta texto"><h3>Matriz de transición, ${ANIOS[i]}–${ANIOS[j]} (ha)</h3>${I.tablaHTML(mt)}<p class="nota-tec">Filas: categoría inicial. Columnas: categoría final. La diagonal incluye la permanencia y los cambios entre clases de la misma categoría.</p></section>` : ''}
  ${tt ? `<details class="carta-d"${tec ? ' open' : ''}><summary>Los pasos más grandes, clase por clase</summary>${I.tablaHTML(tt)}</details>` : ''}
  ${br ? figura(br) : ''}
  <h2 id="s-cla">Clase por clase</h2>
  <section class="carta texto"><p>MapBiomas distingue más detalle dentro de cada grupo.${tec ? '' : ` La línea muestra la forma del cambio desde ${ANIOS[0]}, y el semáforo corresponde al periodo elegido.`}</p>${I.tablaHTML(tec ? I.tablaTec(t, i, j, Object.keys(t.s).filter(c => CLASES[c]).sort()) : X.tablaClases(t, i, j, true))}</section>
  <h2 id="s-lle">Para llevar al territorio</h2>
  <section class="carta texto"><h3>Preguntas para hacer</h3><ul>${X.preguntas(t, i, j).map(p => `<li>${esc(p)}</li>`).join('')}</ul><div class="acciones"><a class="boton" href="#informe">Descargar los informes</a><a class="boton claro" href="#decidir">Usarlo para decidir</a><a class="boton claro" href="#preguntar">Hacer otra pregunta</a><button type="button" class="boton claro" data-sumar="${t.id}">Agregar a la comparación</button></div></section>`;
}

/* ---------- PREGUNTAR ---------- */
let charla = [], pensando = false;
const micro = !window.claude && (window.SpeechRecognition || window.webkitSpeechRecognition);
const cajaPregunta = id => `<form class="preg" data-pregunta="${id}"><label for="${id}">Escribe tu pregunta</label><div><input type="text" id="${id}" maxlength="240" autocomplete="off" enterkeyhint="send" placeholder="¿Cuánto bosque perdió Antioquia en los últimos 10 años?">${micro ? '<button type="button" class="boton claro" data-micro="1">Hablar</button>' : ''}<button type="submit" class="boton">Preguntar</button></div></form>`;
function respuesta(R, k) {
  const v = R.p.map(p => `<p>${esc(p)}</p>`).join(''), ops = R.opciones?.length ? `<div class="fichas-r">${R.opciones.map(o => `<button type="button" class="pastilla" data-elige="${k}|${o.id}">${esc(o.t)}</button>`).join('')}</div>` : '';
  const acc = [R.ir && `<button type="button" class="boton claro" data-ir="${R.ir}">Ver ${R.ir === 'CO' ? 'todo el país' : 'este territorio'}</button>`, R.comp && `<button type="button" class="boton claro" data-llevar="${k}">Ver la comparación completa</button>`, R.tema && !R.ir && `<button type="button" class="boton claro" data-tema="${R.tema}">Ver este tema</button>`, R.mapa && `<button type="button" class="boton claro" data-pmapa="${R.mapa.dc}|${R.mapa.g}">Verlo en el mapa</button>`, R.decidir && '<a class="boton claro" href="#decidir">Ir a «Para decidir»</a>', R.datos && '<a class="boton claro" href="#datos">Cómo se mide la confianza</a>', R.enlace && `<a class="boton claro" href="${R.enlace}" target="_blank" rel="noopener">Ir al sitio</a>`, R.p.length && botonVoz('resp-' + k)].filter(Boolean).join('');
  return `<article class="carta resp"><h3>${esc(R.P.texto)}</h3>${R.ent?.length ? `<p class="ent"><span>Entendí:</span>${R.ent.map(e => `<b>${esc(e)}</b>`).join('')}${R.corr ? `<small>¿Quisiste decir ${esc(R.corr)}?</small>` : ''}</p>` : ''}<div class="resp-t" id="resp-${k}">${R.luz ? C.luzSVG(R.luz, 1.3) : ''}<div>${v}</div></div>${R.hz ? I.html([{ t: 'hz', l: R.hz }], () => '') : ''}${ops}${R.tablas.map(d => I.tablaHTML(d)).join('')}${R.figs.filter(Boolean).map(f => figura(f, '')).join('')}${R.notas?.length ? `<ul class="notas">${R.notas.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}${acc ? `<div class="acciones">${acc}</div>` : ''}${k === charla.length - 1 && R.seguir?.length ? `<div class="fichas-r"><span>Puedes seguir con</span>${R.seguir.map(s => `<button type="button" class="pastilla" data-di="${esc(s)}">${esc(s)}</button>`).join('')}</div>` : ''}</article>`;
}
function preguntar() {
  const t = T(st.t);
  return `<section class="cab-t"><h1>Pregúntale a los datos</h1><p class="bajada">Escribe como hablas. La respuesta sale de las cifras de los 1.102 municipios, y te dice qué entendió y qué tan seguro es el dato.</p></section>
  <section class="carta texto">${cajaPregunta('q-tx')}<p class="nota-tec">No es inteligencia artificial: reconoce el lugar, el tema y los años, y hace la cuenta con los datos. Por eso no inventa. Si no entiende, lo dice. ${t.nivel === 'pais' ? 'Para preguntar por «aquí» o «mi municipio», elige antes tu lugar en «Mi territorio».' : `«Aquí» o «mi municipio» es ${esc(cto(t))}.`}${micro ? ' Si usas el micrófono, tu navegador convierte la voz en texto y puede enviarla a su propio servicio.' : ''}</p>${charla.length ? '' : `<div class="fichas-r"><span>Prueba con</span>${EJEMPLOS.map(s => `<button type="button" class="pastilla" data-di="${esc(s)}">${esc(s)}</button>`).join('')}</div>`}</section>
  <h2 class="oculto">Respuestas</h2><div id="charla" aria-live="polite">${pensando ? '<p class="carta">Buscando en los datos…</p>' : ''}${charla.map((R, k) => respuesta(R, k)).reverse().join('')}</div>
  ${charla.length ? '<div><button type="button" class="boton claro" data-borra="1">Empezar de nuevo</button></div>' : ''}`;
}
async function preguntarA(s, fija = null) {
  s = s.trim(); if (!s || pensando) return; pensando = true; if (vista() !== 'preguntar') location.hash = 'preguntar'; else pintar();
  try { const R = await responder(s, charla.at(-1)?.ctx ?? null, st.t, fija); charla.push(R); if (charla.length > 12) charla.shift(); } catch (e) { console.error(e); aviso('No pude responder esa pregunta. Intenta escribirla de otra forma.'); }
  pensando = false; pintar(); const a = $('#charla .resp'); if (a && a.getBoundingClientRect().top > innerHeight * 0.6) a.scrollIntoView({ block: 'start' });
}

/* ---------- COMPROBAR UN INFORME ---------- */
let comprueba = '';
function verificar() {
  const { id, cod } = leerHash(), c = (comprueba || cod || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), todos = [T('CO'), ...DEP, ...MUN, ...ZONAS], porCod = c.length === 6 ? todos.find(t => codigo(t) === c) : null, t = porCod ?? (id && !comprueba ? T(id) : null), bien = !!porCod && (!id || comprueba || porCod.id === id);
  const caja = !c && !t ? '' : bien ? `<section class="carta texto veri si"><h2>El código coincide con los datos</h2><p>Corresponde a <b>${esc(t.nombre)}</b>, ${COLECCION.nombre} (${ANIOS[0]}–${ANIOS[ULT]}). Estas son las cifras originales. Compáralas con las del documento que tienes: si alguna es distinta, el documento fue modificado o tiene un error.</p>` : `<section class="carta texto veri no"><h2>El código no coincide</h2><p>Puede estar mal escrito, haber sido cambiado o venir de una versión con otra colección de datos.${t ? ` Estas son las cifras actuales de <b>${esc(t.nombre)}</b>.` : ZONAS.length ? '' : ' Las cuencas todavía se están cargando: espera un momento.'}</p>`;
  const tabla = t ? I.tablaHTML({ cab: ['Cobertura', ...CLAVES.map(k => `${ANIOS[k]} (ha)`)], filas: [...GR.map(g => [{ c: G[g].c, x: G[g].n }, ...CLAVES.map(k => n0(t.g[g][k]))]), ['Total', ...CLAVES.map(k => n0(t.total[k]))]] }) + `<div class="acciones"><button type="button" class="boton" data-ir="${t.id}">Ver todo este territorio</button></div>` : '';
  return `<section class="cab-t"><h1>Comprobar un informe</h1><p class="bajada">Todos los documentos de este visor llevan un código de seis letras y números. Sirve para ver las cifras originales.</p></section>
  <section class="carta texto"><form class="preg" data-verifica="1"><label for="v-cod">Código del documento</label><div><input type="text" id="v-cod" maxlength="8" autocomplete="off" autocapitalize="characters" value="${esc(c)}" placeholder="Por ejemplo: ${codigo(T('CO'))}"><button type="submit" class="boton">Comprobar</button></div></form><p class="nota-tec">El código resume las áreas de las cinco coberturas en ${CLAVES.map(k => ANIOS[k]).join(', ').replace(/, (\d+)$/, ' y $1')}. Comprueba las cifras, no los comentarios que alguien haya agregado al documento.</p></section>${caja}${tabla}${caja ? '</section>' : ''}`;
}

/* ---------- MAPA ---------- */
let zoom = null, reloj = null;
const NATUR = ['1', 'N', '2', '2.7', '2.1', '2.2', '1.2'];
function mapa() {
  const m = st.mapa; if (m.modo === 'prioridad' && !NATUR.includes(m.g)) m.g = '1'; if (m.modo === 'cambio' && m.j <= m.i) m.j = ULT;
  return `<section class="cab-t"><h1>El mapa de los cambios</h1><p class="bajada">Dónde conviene actuar primero, cuánto cambió y cuánto hay de cada cobertura, en todos los municipios.</p></section>
  <section class="carta texto"><div class="controles"><div><p class="rot">Qué quieres ver</p><div class="fichas-r">${pastillas('mm', [['prioridad', '¿Dónde actuar primero?'], ['cambio', 'Cuánto cambió'], ['hay', 'Cuánto hay']], m.modo)}</div></div><div><label for="m-dep">Acercar a</label><select id="m-dep">${op('', 'Todo el país', m.dc ?? '')}${DEP.map(d => op(d.dc, d.m, m.dc ?? '')).join('')}</select></div></div>
    ${m.modo === 'prioridad' ? `<div class="fichas-r">${pastillas('mg', NATUR.map(g => [g, G[g].n]), m.g)}</div><p>Combina tres cosas de los últimos diez años: qué tan firme es la pérdida, si empezó o se aceleró, y qué parte de lo que había se perdió. La regla es la misma para todo el país.</p>` : `<div class="fichas-r">${grupos('mg', m.g, ['N', 'A'])}</div>
    <div class="controles">${selTema('m-g', 'O una clase específica', m.g.includes('.') ? m.g : '', 'Elegir clase')}</div>${m.modo === 'cambio' ? periodo('mp', 'm-i', 'm-j', m.i, m.j) : ''}
    <div class="linea-t"><button type="button" class="boton oscuro" id="m-play">Ver pasar los años</button><input type="range" id="m-y" min="${m.modo === 'cambio' ? m.i + 1 : 0}" max="${ULT}" value="${m.j}" aria-label="Año"><output id="m-o">${ANIOS[m.j]}</output></div>${m.modo === 'cambio' ? `<p class="nota-tec">El color muestra el cambio acumulado desde ${ANIOS[m.i]} hasta el año que ves.</p>` : ''}`}</section>
  <h2 class="oculto">Resultado</h2><section class="mapa-v"><div class="marco" id="marco">${M.mapaPais(m, 'Mapa de municipios de Colombia')}<div class="zoom"><button type="button" data-z="1.6" aria-label="Acercar">+</button><button type="button" data-z=".625" aria-label="Alejar">−</button><button type="button" data-z="0" aria-label="Ver todo el país">⤢</button></div></div>
    <div class="texto" id="m-lado"></div></section><p class="nota-tec">${M.fuenteMapa} ${m.modo === 'prioridad' ? 'La prioridad es un criterio de este visor, no un índice oficial. Los cambios no concluyentes cuentan como cero; se llama aceleración a una diferencia superior al 25 % frente a los diez años anteriores.' : `${m.modo === 'cambio' ? 'Diferencia en puntos porcentuales' : 'Porcentaje'} sobre el área mapeada de cada municipio. Los cortes de color son fijos para todos los años.`} Los límites del mapa y los que usó MapBiomas pueden diferir.</p>`;
}
function ladoMapa() {
  const m = st.mapa, t = T(st.sel), V = x => serie(x, m.g), fina = m.g.includes('.') || m.g === '4' || m.g === '5', todos = MUN.filter(x => !x.ind && !x.resto && (!m.dc || x.dc === m.dc)), en = m.dc ? ` en ${T('D' + m.dc).m}` : '';
  const li = z => `<ol class="lista-m">${z.map(([x, v]) => `<li><button type="button" data-sel="${x.id}"><span>${esc(x.nombre)}</span><b>${v}</b></button></li>`).join('')}</ol>`;
  let ley, li2, dat = '';
  if (m.modo === 'prioridad') {
    const r = todos.map(x => [x, prioridad(x, m.g)]), k = {}; r.forEach(([, y]) => { k[y.k] = (k[y.k] ?? 0) + 1; }); ley = M.leyenda('prioridad', m.g, k);
    const de = (q, n) => r.filter(e => e[1].k === q).sort((a, b) => a[1].c.d - b[1].c.d).slice(0, n).map(([x, y]) => [x, haS(y.c.d)]), a = de('alta', 10), z = de('media', 5);
    li2 = (a.length ? `<h3>Prioridad alta${en}</h3>${li(a)}` : '') + (z.length ? `<h3 class="sep">Prioridad media${en}</h3>${li(z)}` : '') + (a.length || z.length ? `<p class="pie">Cambio en ${ANIOS[ULT - 10]}–${ANIOS[ULT]}. Se ordenan por hectáreas perdidas.</p>` : `<p>Ningún municipio${en} tiene prioridad alta o media.</p>`);
    if (t) { const y = prioridad(t, m.g); dat = `<p><b>${PRIO[y.k].n}.</b> ${esc(porque(y))}</p>`; }
  } else {
    const l = todos.filter(x => V(x)[m.i] + V(x)[m.j] >= (fina ? 20 : 100)), val = x => m.modo === 'hay' ? parte(x, m.g, m.j) : cambio(x, m.g, m.i, m.j).d, o = l.map(x => [x, val(x)]).sort((a, b) => a[1] - b[1]), f = z => z.map(([x, v]) => [x, m.modo === 'hay' ? (v < 10 ? n1(v) : n0(v)) + ' %' : haS(v)]);
    ley = M.leyenda(m.modo, m.g); const a = o.filter(q => q[1] < 0).slice(0, 5), b = o.filter(q => q[1] > 0).slice(-5).reverse();
    li2 = m.modo === 'hay' ? `<h3>Donde más hay${en}</h3>${li(f(o.slice(-6).reverse()))}` : (a.length ? `<h3>Donde más disminuyó${en}</h3>${li(f(a))}` : '') + (b.length ? `<h3 class="sep">Donde más aumentó${en}</h3>${li(f(b))}` : '');
    if (t) { const c = firmeza(t, m.g, m.i, m.j); dat = `<p>${esc(m.modo === 'hay' ? `En ${ANIOS[m.j]} había ${ha(V(t)[m.j])} de ${G[m.g].n.toLowerCase()}, ${n1(parte(t, m.g, m.j))} de cada 100 hectáreas.` : X.frase(t, m.g, m.i, m.j))}</p>${m.modo === 'cambio' ? `<div class="est">${C.luzSVG(c)}<b>${FIR[c].l}</b></div>` : ''}`; }
  }
  $('#m-lado').innerHTML = `<section class="carta">${ley}</section>${t ? `<section class="carta texto"><h3>${esc(t.nombre)}</h3>${dat}<div><button type="button" class="boton" data-ir="${t.id}">Ver toda su historia</button></div></section>` : ''}${li2 ? `<section class="carta">${li2}</section>` : ''}`;
}
function colorear() {
  const m = st.mapa, p = new Map(M.preparar().mun.map(e => [e.id, e]));
  $$('#marco path[data-m]').forEach(e => { e.setAttribute('fill', M.color(p.get(e.dataset.m).t, m)); e.classList.toggle('sel', e.dataset.m === st.sel); });
}
function armarMapa() {
  const s = d3.select('#marco svg'), z = $('#marco .zona');
  // La rueda del ratón baja la página; para acercar se usan los botones, el pellizco o Ctrl + rueda.
  zoom = d3.zoom().scaleExtent([1, 14]).translateExtent([[0, 0], [M.W, M.H]]).filter(e => e.type === 'wheel' ? e.ctrlKey : e.type.startsWith('touch') ? e.touches.length > 1 || d3.zoomTransform(s.node()).k > 1 : !e.button).on('zoom', e => { z.setAttribute('transform', e.transform); s.node().style.touchAction = e.transform.k > 1 ? 'none' : 'pan-y'; });
  s.call(zoom).on('dblclick.zoom', null); colorear(); ladoMapa(); if (st.mapa.dc) acercar(st.mapa.dc, 0);
}
function acercar(dc, ms = 600) {
  const s = d3.select('#marco svg'); if (!dc) return s.transition().duration(500).call(zoom.transform, d3.zoomIdentity);
  const d = dc === '88' ? { b: [[18, 30], [94, 130]] } : M.preparar().dep.find(e => e.id === dc), [[x0, y0], [x1, y1]] = d.b, k = Math.min(14, 0.88 / Math.max((x1 - x0) / M.W, (y1 - y0) / M.H));
  s.transition().duration(ms).call(zoom.transform, d3.zoomIdentity.translate(M.W / 2, M.H / 2).scale(k).translate(-(x0 + x1) / 2, -(y0 + y1) / 2));
}
const parar = () => { clearInterval(reloj); reloj = null; const b = $('#m-play') ?? $('#mq-play'); if (b) b.textContent = 'Ver pasar los años'; };

/* ---------- TEMAS ---------- */
const TEMAS = ['1.1', '1.2', '2.7', '2.1', '2.2', '3.2', '3.5', '3.3', '3.1', '4.3', '4.2', '4.6', '5.1', '5.2', '5.3'];
function temas() {
  const q = st.tema, p = T('CO'), { i, j } = st, mu = MUN.filter(x => !x.ind && !x.resto), top = f => mu.map(x => ({ id: x.id, n: cto(x), nt: x.nombre, v: f(x) })), hay = top(x => serie(x, q)[ULT]).filter(e => e.v >= 1).sort((a, b) => b.v - a.v), tot = serie(p, q)[ULT] || 1;
  hay.forEach((e, k) => { e.puesto = k + 1; e.det = `${ha(e.v)}, ${n1(e.v / tot * 100)} % del total del país`; }); const cam = top(x => cambio(x, q, i, j).d), sub = cam.filter(e => e.v > 0).sort((a, b) => b.v - a.v).slice(0, 8), baj = cam.filter(e => e.v < 0).sort((a, b) => a.v - b.v).slice(0, 8);
  sub.forEach((e, k) => { e.puesto = k + 1; }); baj.forEach((e, k) => { e.puesto = k + 1; });
  const dep = DEP.map(d => ({ id: d.id, n: d.m, v: serie(d, q)[ULT] })).filter(e => e.v >= 1).sort((a, b) => b.v - a.v).slice(0, 10); dep.forEach((e, k) => { e.puesto = k + 1; });
  const s5 = hay.slice(0, 5).reduce((s, e) => s + e.v, 0), esc1 = (f, tit, tono) => ({ svg: w => C.escalafon(f, '', w, tit, tono ? ha : haS, tono), W: 720 });
  const F = (id, tit, f, que, dice, tono) => ({ id, tit, ...esc1(f, tit, tono), que, como: 'Entre más larga la barra, más hectáreas. Toca o pasa el cursor para ver el detalle.', dice, tec: `${G[q].tec}. Incluye solo municipios; los territorios indígenas de Amazonas, Guainía y Vaupés se reportan aparte.` });
  return `<section class="cab-t"><h1>Temas</h1><p class="bajada">Una cobertura a la vez: cuánta hay en el país, dónde está y dónde cambia más.</p></section>
  <section class="carta texto"><div class="fichas-r">${pastillas('tema', TEMAS.map(k => [k, G[k].n]), q)}</div><div class="controles">${selTema('t-g', 'Todos los temas', q)}${periodo('per', 'p-i', 'p-j', i, j).replace('<div class="controles">', '').replace(/<\/div>$/, '')}</div></section>
  <section class="tema-t" style="--c:${G[q].c}"><h2>${G[q].n}</h2><p>${esc(G[q].ex)}</p>${G[q].beta ? '<p><b>Clase en prueba.</b> MapBiomas la marca como beta. Úsala solo como indicio.</p>' : ''}</section>
  ${figura(X.figTema(q, p, i, j))}
  <div class="dos">${hay.length ? figura(F('tema-donde', `Los municipios con más ${G[q].n.toLowerCase()} en ${ANIOS[ULT]}`, hay.slice(0, 10), 'Los diez municipios con más hectáreas de esta cobertura.', `Hay registro en ${n0(hay.length)} municipios. Los cinco primeros reúnen el ${n1(s5 / tot * 100)} % del total del país.`, G[q].c)) : ''}${dep.length ? figura(F('tema-departamentos', `Los departamentos con más ${G[q].n.toLowerCase()}`, dep, 'Los diez departamentos con más hectáreas.', `El primero es ${dep[0].n}, con ${ha(dep[0].v)}: el ${n1(dep[0].v / tot * 100)} % del total del país.`, G[q].c)) : ''}</div>
  <div class="dos">${sub.length ? figura(F('tema-sube', `Donde más aumentó, ${ANIOS[i]}–${ANIOS[j]}`, sub, 'Los municipios con mayor aumento en hectáreas.', `${sub[0].n} encabeza la lista, con ${haS(sub[0].v)}.`)) : ''}${baj.length ? figura(F('tema-baja', `Donde más disminuyó, ${ANIOS[i]}–${ANIOS[j]}`, baj, 'Los municipios con mayor disminución en hectáreas.', `${baj[0].n} encabeza la lista, con ${haS(baj[0].v)}.`)) : ''}</div>
  <section class="carta texto"><h3>Seguir con este tema</h3><div class="acciones"><button type="button" class="boton" data-tema-mapa="${q}">Verlo en el mapa</button><button type="button" class="boton claro" data-tema-comp="${q}">Compararlo entre territorios</button><button type="button" class="boton claro" data-csv="tema">Descargar todos los municipios (CSV)</button></div></section>`;
}

/* ---------- COMPARAR ---------- */
const PAL = ['#1a6b43', '#e8930c', '#2f74c9', '#cf5a78', '#41bda4', '#7a5ab5', '#8a5a2b', '#16302a', '#c23b34', '#7c8f1c'];
const figComp = q => { const l = st.comp.map(T).filter(Boolean), pct = st.uni === 'pct', nz = f => f.sort((a, b) => a.pct - b.pct);
  return { q, id: 'comparacion', tit: `${G[q].n}, ${pct ? 'de cada 100 hectáreas del territorio' : 'en hectáreas'}`, W: 760,
    svg: w => C.lineas(l.map((x, k) => ({ n: cto(x), c: PAL[k], v: pct ? serie(x, q).map((_, m) => parte(x, q, m)) : serie(x, q) })), w, { titulo: `Comparación de ${G[q].n.toLowerCase()}`, fmt: pct ? v => (v < 0 ? '−' : '') + n1(v).replace(',0', '') : corto, unidad: pct ? ' %' : ' ha', cero: true }),
    que: `Una línea por territorio, desde ${ANIOS[0]} hasta ${ANIOS[ULT]}.`, como: pct ? 'En porcentaje se pueden comparar municipios grandes con pequeños. Una línea que cae rápido es un cambio rápido.' : 'En hectáreas pesa el tamaño. Para comparar intensidad usa el porcentaje.',
    dice: (c => c.length > 1 ? `En ${ANIOS[st.i]}–${ANIOS[st.j]}, el cambio más bajo fue el de ${cto(c[0].t)} (${pctS(c[0].pct)}) y el más alto el de ${cto(c[c.length - 1].t)} (${pctS(c[c.length - 1].pct)}).` : 'Agrega al menos dos territorios con esta cobertura.')(nz(l.map(x => ({ t: x, ...cambio(x, q, st.i, st.j) })).filter(c => c.pct !== null))),
    tec: `${G[q].tec}. ${pct ? 'Porcentaje sobre el área mapeada de cada territorio.' : 'Hectáreas.'} El eje empieza en cero.` }; };
const AMB = t => ({ ...(t.dc ? { mun: [`Los municipios de ${T('D' + t.dc).m}`, () => delDep(t.dc)] } : {}), dep: ['Los departamentos', () => DEP], region: ['Las regiones', () => ZONAS.filter(z => z.tipo === 'region')], bioma: ['Los biomas', () => ZONAS.filter(z => z.tipo === 'bioma')], cuenca: ['Las cuencas', () => ZONAS.filter(z => z.tipo === 'cuenca')], todos: ['Todos los municipios del país', () => MUN.filter(m => !m.ind && !m.resto)] });
function tablaTodos() {
  const a = AMB(T(st.t)), k = a[st.amb] ? st.amb : Object.keys(a)[0], [tit, f] = a[k], { i, j } = st, qs = st.temas;
  const fs = f().map(t => [t, ...qs.flatMap(q => { const c = cambio(t, q, i, j); return [c, c]; })]), val = (r, k) => k === 0 ? r[0].m : k % 2 ? r[k].d : r[k].pct ?? -1e9, o = st.ord.k < 1 + qs.length * 2 ? st.ord : { k: 1, d: 1 };
  fs.sort((x, y) => { const p = val(x, o.k), q = val(y, o.k); return (typeof p === 'string' ? p.localeCompare(q, 'es') : p - q) * o.d; });
  return { tit, k, a, o, n: fs.length, d: { cab: ['Territorio', ...qs.flatMap(q => [`${G[q].n} (ha)`, `${G[q].n} (%)`])], filas: fs.map(r => [k === 'todos' ? r[0].nombre : r[0].m, ...qs.flatMap((q, m) => { const c = r[1 + m * 2]; return [{ calor: c.pp, x: haS(c.d).replace('\u00a0ha', ''), ff: c.f }, { calor: c.pct === null ? 0 : Math.max(-60, Math.min(60, c.pct)), x: pctS(c.pct), ff: c.f }]; })]), ids: fs.map(r => r[0].id) } };
}
function comparar() {
  const { uni, i, j } = st, l = st.comp.map(T).filter(Boolean), t = T(st.t), D = tablaTodos(), tope = 60, ver = st.todas || D.n <= tope ? D.n : 40;
  const cab = D.d.cab.map((c, k) => `<th scope="col"${k ? ' class="num"' : ''} aria-sort="${D.o.k === k ? (D.o.d > 0 ? 'ascending' : 'descending') : 'none'}"><button type="button" data-ord="${k}">${esc(c)}${D.o.k === k ? (D.o.d > 0 ? ' ▲' : ' ▼') : ''}</button></th>`).join('');
  return `<section class="cab-t"><h1>Comparar</h1><p class="bajada">Hasta diez territorios y seis temas a la vez. Pueden ser municipios, departamentos, cuencas, biomas o regiones.</p></section>
  <section class="carta texto"><div><p class="rot"><b>Territorios</b> (${l.length} de 10)</p><div class="fichas-r">${l.map((x, k) => `<button type="button" class="pastilla" data-quitar="${x.id}" style="border-color:${PAL[k]};border-width:2.5px" aria-label="Quitar ${esc(x.nombre)}">${esc(x.nombre)} ✕</button>`).join('')}<button type="button" class="boton" data-sumar="${t.id}"${l.length >= 10 || st.comp.includes(st.t) ? ' disabled' : ''}>Agregar ${esc(cto(t))}</button></div><div class="fichas-r chicas">${t.dc ? `<button type="button" class="pastilla" data-rap="5">Los que más perdieron bosque en ${esc(T('D' + t.dc).m)}</button>` : ''}<button type="button" class="pastilla" data-rap="r">Las seis regiones del país</button><button type="button" class="pastilla" data-rap="0">Quitar todos</button></div></div>
    <div><p class="rot"><b>Temas</b> (${st.temas.length} de 6)</p><div class="fichas-r">${pastillas('mt', [...GR, 'N', 'A', ...st.temas.filter(q => q.includes('.'))].map(q => [q, G[q].n + (q.includes('.') ? ' ✕' : '')]), st.temas)}</div><div class="controles">${selTema('k-g', 'Agregar una clase', '', 'Elegir clase')}<div><p class="rot">Gráficas</p><div class="fichas-r">${pastillas('uni', [['pct', 'En porcentaje'], ['ha', 'En hectáreas']], uni)}</div></div></div></div>
    ${periodo('per', 'p-i', 'p-j', i, j)}<div class="acciones"><button type="button" class="boton" data-inf="comparativo"${l.length < 2 ? ' disabled' : ''}>Crear informe comparativo</button><button type="button" class="boton claro" data-csv="comp"${l.length < 1 ? ' disabled' : ''}>Descargar comparación (CSV)</button></div></section>
  ${l.length ? `<h2>Lado a lado</h2>${figura(X.figPartes(l, ULT))}` : '<section class="carta"><p>Agrega territorios con el buscador de arriba.</p></section>'}
  ${l.length ? st.temas.map(q => `<h2>${G[q].n}</h2>${figura(figComp(q))}<section class="carta texto"><h3>Cambio ${ANIOS[i]}–${ANIOS[j]}</h3>${I.tablaHTML(I.tablaComp(l, q, i, j))}</section>`).join('') : ''}
  <h2>Todos a la vez</h2>
  <section class="carta texto"><div class="controles"><div><label for="k-amb">Qué lista quieres ver</label><select id="k-amb">${Object.entries(D.a).map(([k, [n]]) => op(k, n, D.k)).join('')}</select></div><button type="button" class="boton claro" data-csv="todos">Descargar la lista completa (CSV)</button></div><p>${D.tit}: ${D.n} en total. Cambio ${ANIOS[i]}–${ANIOS[j]} en los temas elegidos arriba. Toca el título de una columna para ordenar. En cursiva, lo que no es concluyente.</p>
    ${D.n ? I.tablaHTML({ ...D.d, filas: D.d.filas.slice(0, ver) }).replace(/<thead>.*?<\/thead>/s, `<thead><tr>${cab}</tr></thead>`) : '<p>Cargando…</p>'}${ver < D.n ? `<div><button type="button" class="boton claro" data-todas="1">Ver las ${D.n} filas</button></div>` : ''}</section>
  ${t.nivel !== 'pais' && X.lugar(t, st.temas[0] ?? '1', i, j).length > 3 ? `<h2>Tamaño e intensidad del cambio</h2><div class="dos">${figura(X.figLugar(t, st.temas[0] ?? '1', i, j))}${figura(X.figPuntos(t, st.temas[0] ?? '1', i, j))}</div>` : ''}`;
}

/* ---------- PARA DECIDIR ---------- */
function decidir() {
  const t = T(st.t), { q, red } = st, aut = X.autDe(t, st.aut), f = X.figMeta(t, q, red), dg = X.diagnostico(t);
  return `${elige(t)}<section class="cab-t"><h1>Para decidir</h1><p class="bajada">${esc(mayus(t.en))}. Convierte los datos en una línea de base, una meta y una solicitud de información.</p></section>
  <p class="nota-tec">En ${PLAN.ini} empiezan nuevos gobiernos municipales y departamentales (${PLAN.ini}–${PLAN.fin}). Los planes de desarrollo se presentan en los primeros cuatro meses, y necesitan un diagnóstico (Ley 152 de 1994).</p>
  ${indice([['d-dia', 'Diagnóstico'], ['d-gob', 'Por periodo de gobierno'], ['d-met', 'Poner una meta'], ['d-pet', 'Pedir información'], ['d-nor', 'Normas']])}
  <h2 id="d-dia">1. Diagnóstico listo para copiar</h2>
  ${['1', 'N'].map(g => serie(t, g)[ULT] >= 50 ? tarjRumbo(t, g) : '').join('')}
  <section class="carta texto"><p>Redacción formal para un plan de desarrollo, un plan de ordenamiento, un proyecto o una convocatoria.</p><blockquote id="d-tx">${dg.map(p => `<p>${esc(p)}</p>`).join('')}<p>Fuente: ${enlaza(X.cita())} Cálculos: ${enlaza(X.citaVisor())}</p></blockquote><div class="acciones"><button type="button" class="boton" data-copia="d-tx">Copiar el texto</button><button type="button" class="boton claro" data-inf="plan">Ver el insumo completo para el plan de desarrollo</button></div></section>
  <h2 id="d-gob">2. Línea de base por periodo de gobierno</h2>
  <div class="controles">${selTema('d-g', 'Qué cobertura', st.g)}</div>${figura(X.figGobierno(t, st.g))}
  <section class="carta texto">${I.tablaHTML(tecnica() ? I.tablaGob(t, st.g) : { cab: ['Periodo', 'Cambio en el periodo', 'Por año', 'Dato'], filas: X.filasGobierno(t, st.g).map(c => [c.et + (c.curso ? ` (hasta ${COLECCION.fin})` : ''), haS(c.d), haS(c.anual), { f: c.f }]) })}</section>
  <h2 id="d-met">3. Poner una meta para ${PLAN.ini}–${PLAN.fin}</h2>
  <section class="carta texto"><div><p class="rot"><b>Qué quieres cuidar</b></p><div class="fichas-r">${pastillas('q', [['N', 'Toda la vegetación natural'], ['1', 'Los bosques'], ['2', 'Otra vegetación natural']], q)}</div></div>
    ${f ? `<div class="linea-t"><label for="d-red">Reducir la pérdida</label><input type="range" id="d-red" min="10" max="100" step="10" value="${red}"><output id="d-o">${red} %</output></div>` : ''}</section>
  ${f ? `<section class="cifras"><div class="cifra" style="background:#8f3b18"><b>${haPar(f.m.igual, f.m.con)[0]}</b><p>habría en ${PLAN.fin} si el saldo sigue igual que en los últimos diez años.</p></div><div class="cifra" style="background:#22628f"><b>${haPar(f.m.igual, f.m.con)[1]}</b><p>habría si la pérdida se reduce ${red} % desde ${PLAN.ini}.</p></div><div class="cifra" style="background:#13756a"><b>${ha(f.m.evita)}</b><p>no se perderían en los cuatro años.</p></div></section>${figura(f)}<p class="nota-tec">Es una cuenta para conversar sobre metas, no un pronóstico. Supone que el ritmo de los últimos diez años sigue igual.</p>`
    : `<section class="carta"><p>${esc(X.frase(t, q, ULT - 10, ULT))} Como no hay una pérdida neta firme, no tiene sentido proyectar una reducción. La meta puede ser conservar lo que hay o bajar la pérdida bruta, que se ve en «Mi territorio».</p></section>`}
  <h2 id="d-pet">4. Pedir información</h2>
  <section class="carta texto"><p>Borrador de derecho de petición con los datos de este territorio. Descárgalo, complétalo y revísalo antes de radicarlo.</p><div class="controles"><div><label for="d-aut">A quién va dirigido</label><select id="d-aut">${X.autsDe(t).map(k => op(k, X.AUTORIDADES[k], aut)).join('')}</select></div></div><div class="acciones"><button type="button" class="boton" data-pet="docx">Descargar en Word</button><button type="button" class="boton claro" data-pet="copiar">Copiar el texto</button></div><p id="i-aviso" role="status"></p><details><summary>Ver el borrador</summary><div class="hoja peq">${I.html(X.peticion(t, aut), () => '')}</div></details><p class="nota-tec">Es una ayuda, no asesoría jurídica. Tus datos personales se escriben en el archivo descargado: esta página no los pide ni los guarda.</p></section>
  <h2 id="d-nor">5. Normas que dan contexto</h2><section class="carta texto"><p>Confirma la vigencia de cada norma antes de citarla.</p>${I.tablaHTML({ cab: ['Norma', 'Qué establece', 'Cómo se relaciona con estos datos'], filas: X.NORMAS, texto: true })}</section>`;
}

/* ---------- INFORME ---------- */
let bloques = [];
const tipoInf = () => st.inf ?? (tecnica() ? 'tecnico' : 'ficha');
const TARJ = [['ficha', 'Ficha de una página', 'Lo esencial en una hoja, con mapa y código para comprobarla. Se imprime o se comparte por celular.'], ['sencillo', 'Para la comunidad', 'Hallazgos primero, gráficas explicadas, preguntas para conversar y pasos para actuar.'], ['tecnico', 'Técnico', 'Estructura APA: métodos, indicadores, matrices, pruebas de solidez, recomendaciones, normas y serie completa.'], ['plan', 'Insumo para el plan de desarrollo', `Diagnóstico, problemas, línea base, metas ${PLAN.ini}–${PLAN.fin}, acciones y seguimiento, en Word para editar.`], ['campo', 'Verificación en campo', 'Formato para ir al sitio y anotar si el satélite acertó.'], ['comparativo', 'Comparativo', 'Varios territorios y temas, con las listas que elegiste en «Comparar».']];
function informe() {
  const t = T(st.t), k = tipoInf(), comp = k === 'comparativo', fi = k === 'ficha'; if (!window.qrcode) conQR().then(() => vista() === 'informe' && pintar()).catch(() => {});
  bloques = fi || comp && st.comp.length < 2 ? [] : I.armar(t, { tipo: k, n: st.n, extra: st.extra ? [st.a, st.b] : null, comp: st.comp, temas: st.temas, i: st.i, j: st.j, red: st.red, figs: comp ? st.temas.map(figComp) : [] });
  const hay = fi || bloques.length, movil = innerWidth < 700, cuerpo = fi ? `<div class="hoja ficha-v">${fichaSVG(t)}</div>` : `<article class="hoja ${k === 'sencillo' || k === 'campo' ? '' : 'formal'}">${I.html(bloques, (f, ap) => figura(f, '', ap))}</article>`;
  const comparte = fi && !window.claude && navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] });
  return `${elige(t)}<section class="cab-t"><h1>Informes</h1><p class="bajada">${esc(mayus(t.en))}. Seis documentos distintos, listos al instante. Elige uno, revísalo y descárgalo.</p></section>
  <section class="exped"><div><h2>El expediente completo</h2><p>Ficha, informe para la comunidad, informe técnico, insumo para el plan de desarrollo, formato de campo, borrador de derecho de petición y datos de los ${ANIOS.length} años, en un solo archivo.</p></div><button type="button" class="boton" data-baja="zip">Descargar todo (ZIP)</button></section>
  <section class="tipos" role="group" aria-label="Tipo de informe">${TARJ.map(([v, n, d]) => `<button type="button" data-inf="${v}" aria-pressed="${v === k}"><b>${n}</b><span>${d}</span></button>`).join('')}</section>
  <section class="carta texto">${comp ? `<p>Territorios: ${st.comp.map(T).filter(Boolean).map(cto).map(esc).join(', ') || 'ninguno'}. Temas: ${st.temas.map(q => G[q].n).join(', ')}. Periodo: ${ANIOS[st.i]}–${ANIOS[st.j]}. <a href="#comparar">Cambiar la selección</a></p>` : k === 'sencillo' || k === 'tecnico' ? `<div class="controles"><div><label for="i-n">Ciclos de</label><select id="i-n">${Array.from({ length: 10 }, (_, q) => op(q + 1, q ? `${q + 1} años` : '1 año', st.n)).join('')}</select></div><label class="casilla"><input type="checkbox" id="i-x"${st.extra ? ' checked' : ''}> Agregar otro periodo</label>${st.extra ? `<div><label for="i-a">Desde</label>${anios('i-a', st.a, 0, ULT - 1)}</div><div><label for="i-b">Hasta</label>${anios('i-b', st.b, 1)}</div>` : ''}</div>` : k === 'plan' ? `<div class="controles"><div><label for="i-r">Meta de ejemplo: reducir la pérdida</label><select id="i-r">${[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(q => op(q, `${q} %`, st.red)).join('')}</select></div></div>` : ''}
    ${hay ? `<div class="acciones"><button type="button" class="boton" data-baja="${k === 'plan' ? 'docx' : 'pdf'}">Descargar ${k === 'plan' ? 'Word' : 'PDF'}</button>${fi ? `<button type="button" class="boton oscuro" data-baja="png">Descargar imagen</button>${comparte ? '<button type="button" class="boton claro" data-comparte="1">Compartir</button>' : ''}` : `<button type="button" class="boton oscuro" data-baja="${k === 'plan' ? 'pdf' : 'docx'}">Descargar ${k === 'plan' ? 'PDF' : 'Word'}</button>`}<button type="button" class="boton claro" data-baja="csv">Descargar datos (CSV)</button>${fi ? '' : '<button type="button" class="boton claro" data-baja="copiar">Copiar el texto</button>'}</div><p id="i-aviso" role="status">${descargas === null ? 'Esta vista no permite descargar archivos. Puedes copiar el texto, o abrir la página con la cuenta de quien la creó.' : 'Todos los documentos llevan la fuente, la licencia, los datos de contacto y un código para <a href="#verificar">comprobar las cifras</a>.'}</p>` : '<p>Agrega al menos dos territorios en «Comparar».</p>'}</section>
  <h2 class="oculto">Contenido del informe</h2>${hay ? movil && !fi ? `<details class="carta-d" id="ver-inf"><summary>Ver el informe aquí</summary>${cuerpo}</details>` : cuerpo : ''}`;
}
const aTexto = b => b.map(x => x.t === 'hz' ? x.l.map((z, k) => `${k + 1}. ${z.tit}\n${z.txt}\nQué hacer: ${z.hacer}`).join('\n') : x.t === 'ver' ? `Código para comprobar las cifras: ${codigo(T(x.id))}` : x.t === 'fig' ? `${x.ap ? x.ap.n + '. ' : ''}${x.f.tit}\n${x.f.dice}` : x.t === 'ficha' ? x.f.map(r => r.join(': ')).join('\n') : x.t === 'lista' || x.t === 'refs' ? x.l.map(l => (x.t === 'refs' ? '' : '- ') + l).join('\n') : x.t === 'num' ? x.l.map((l, k) => `${k + 1}. ${l}`).join('\n') : x.t === 'tabla' ? (x.ap ? `${x.ap.n}. ${x.ap.tit}\n` : '') + [x.d.cab, ...x.d.filas].map(r => r.map(c => c?.f ? FIR[c.f].n : c?.neg ?? c?.x ?? c).join('\t')).join('\n') : x.s ? `${x.x}\n${x.s}` : x.x).join('\n\n');
async function copiar(s, dice = aviso) { try { await navigator.clipboard.writeText(s); dice('Texto copiado. Ya lo puedes pegar donde quieras.'); } catch { dice('El navegador no dejó copiar. Selecciona el texto y cópialo a mano.'); } }
async function bajar(ext, b, nombre, hacer) {
  const dice = s => { const a = $('#i-aviso'); if (a) a.textContent = s; else aviso(s); };
  if (ext === 'copiar') return copiar(aTexto(b), dice);
  const bs = $$('[data-baja],[data-pet],[data-csv]'); bs.forEach(x => { x.disabled = true; });
  try {
    dice('Preparando el archivo…'); await document.fonts?.ready;
    const d = await hacer(dice); dice('Confirma la descarga si el navegador te lo pide.'); await I.guardar(nombre, d); dice('Listo. El archivo quedó en tus descargas.');
  } catch (e) { console.warn(e); dice(errorBaja(e)); }
  bs.forEach(x => { x.disabled = false; });
}
const hacerDoc = ext => b => dice => (ext === 'pdf' ? I.pdf : I.word)(b, dice), hacerCsv = s => async () => new Blob([s], { type: 'text/csv' });
const errorBaja = e => ({ declined: 'La descarga se canceló. Puedes intentarlo otra vez.', rate_limited: 'Hay otra descarga esperando confirmación. Respóndela y vuelve a intentar.', unavailable: 'Esta vista no permite descargar. Usa «Copiar el texto».', host_unavailable: 'Esta aplicación no puede guardar archivos. Abre la página en un navegador.' }[e?.code] ?? `No se pudo crear el archivo (${e?.code ?? e?.message ?? 'error'}). Revisa la conexión e inténtalo de nuevo.`);
const aviso = s => { const a = $('#aviso'); a.textContent = s; a.hidden = false; clearTimeout(aviso.r); aviso.r = setTimeout(() => { a.hidden = true; }, 4500); };
function csvDe(k) {
  const t = T(st.t), l = st.comp.map(T).filter(Boolean), { i, j } = st, y = `${ANIOS[i]}-${ANIOS[j]}`;
  if (k === 'ciclos') return [I.archivo(t, `ciclos-${st.n}`, 'csv'), I.csvTabla(X.tablaCiclos(t, st.n), `${t.nombre}: cambio en hectáreas por ciclos de ${st.n} años`)];
  if (k === 'comp') return [`comparacion-${y}.csv`, I.csvTabla({ cab: ['Tema', ...I.tablaComp(l, st.temas[0], i, j).cab], filas: st.temas.flatMap(q => I.tablaComp(l, q, i, j).filas.map(f => [G[q].n, ...f])) }, `Comparación ${y}`)];
  if (k === 'tema') return [`${llano(G[st.tema].n).replace(/[^a-z0-9]+/g, '-')}-municipios.csv`, I.csvTabla({ cab: ['Municipio', 'Departamento', 'Código DANE', ...ANIOS], filas: MUN.filter(m => serie(m, st.tema).some(v => v > 0)).map(m => [m.m, m.d ?? '', m.ind || m.resto ? '' : m.id, ...serie(m, st.tema).map(v => String(+v.toFixed(1)).replace('.', ','))]) }, `${G[st.tema].n}: hectáreas por año`)];
  const D = tablaTodos(); return [`${llano(D.tit).replace(/[^a-z0-9]+/g, '-')}-${y}.csv`, I.csvTabla(D.d, `${D.tit}: cambio ${y}`)];
}

/* ---------- LOS DATOS ---------- */
function datos() {
  const t = T('CO'), ej = [[0, ULT], [ULT - 10, ULT], [ULT - 2, ULT - 1]];
  const mun = MUN.filter(m => !m.resto), pr = ej.map(([i, j]) => { let a = 0, n = 0; for (const m of mun) for (const g of GR) { const f = firmeza(m, g, i, j); if (f !== 'peq') { n++; if (f === 'firme') a++; } } return Math.round(a / n * 100); });
  return `<section class="cab-t"><h1>Los datos</h1><p class="bajada">Qué tan seguros son, qué significa cada palabra y qué hay que tener en cuenta.</p></section>
  ${indice([['l-sem', 'El semáforo'], ['l-pri', 'Hallazgos y prioridad'], ['l-por', 'Los porcentajes'], ['l-lim', 'Los límites'], ['l-pre', 'Preguntas'], ['l-glo', 'Las coberturas']])}
  <h2 id="l-sem">El semáforo</h2><p>El semáforo califica el dato, no el cambio: una luz verde junto a una pérdida de bosque no es una buena noticia, significa que la pérdida se midió con claridad.</p><p>Los datos de satélite tienen un vaivén: suben y bajan un poco cada año aunque en el terreno no pase nada, por las nubes, la luz o la época. El semáforo compara cada cambio con ese vaivén. También mira si el cambio se mantiene al mover un año las fechas.</p>${guiaLuz()}
  <section class="carta texto"><h3>Un ejemplo: el bosque ${esc(t.en)}</h3><p>El vaivén normal de esta serie es de unas ${n0(vaDe(t, '1'))} hectáreas. Mira cómo cambia la luz según el periodo:</p>${I.tablaHTML({ cab: ['Periodo', 'Cambio', 'Veces el vaivén', 'Dato'], filas: ej.map(([i, j]) => { const c = cambio(t, '1', i, j); return [`${ANIOS[i]}–${ANIOS[j]}`, haS(c.d), n1(Math.abs(c.d) / vaDe(t, '1')), { f: c.f }]; }) })}<p>En los municipios pasa algo parecido. De las series que se pueden medir por municipio, el ${pr[0]}\u00a0% tiene luz verde entre ${ANIOS[0]} y ${ANIOS[ULT]}, el ${pr[1]}\u00a0% en los últimos diez años y solo el ${pr[2]}\u00a0% entre ${ANIOS[ULT - 2]} y ${ANIOS[ULT - 1]}. <b>Entre más corto el periodo, menos seguro el dato.</b></p>
    <p class="nota-tec">El semáforo es un criterio de este visor, no de MapBiomas. Dice si un cambio se distingue del ruido, no si el mapa acertó. Un error que se repite todos los años, como confundir siempre un cafetal con sombra con bosque, también puede dar verde.</p></section>
  <section class="carta texto solo-tec"><h3>Definición técnica</h3><p>Vaivén (σ) = 1,4826 × mediana de |x<sub>t</sub> − media móvil centrada de cinco años|, calculada entre ${ANIOS[2]} y ${ANIOS[ULT - 2]}. Se usa la desviación absoluta mediana (Rousseeuw y Croux, 1993) para que un cambio real y brusco, como el llenado de un embalse, no se cuente como ruido.</p><p>Verde si |Δ| es de 3σ o más y de al menos 0,5 % del área inicial; amarillo entre 1,5σ y 3σ; rojo por debajo de 1,5σ; gris si el promedio de los dos años es menor de 50 ha. Si el signo se invierte en la prueba de años vecinos, el color baja un nivel. Un cambio de menos de cuatro años que termina en ${ANIOS[ULT]} llega, como máximo, a amarillo, porque el último mapa no pasa por el filtro de frecuencia. Bajo errores independientes y normales, 2,8σ equivale al 95 % de confianza para una diferencia entre dos años. Los filtros temporales de MapBiomas introducen autocorrelación, así que ese nivel es solo orientativo.</p><p>Tasa anual: r = ln(A₂ / A₁) / (t₂ − t₁) × 100 (Puyravaud, 2003).</p></section>
  <h2 id="l-pri">Cómo se eligen los hallazgos y la prioridad</h2><section class="carta texto"><p>«Lo que hay que saber» sale de reglas fijas, iguales para todos los territorios. Cada regla busca algo distinto: el cambio principal, si es reciente o se acelera, si un solo año explica buena parte de él, las coberturas delicadas como páramos, manglares y minas, y el movimiento que esconde el saldo. Se muestran los de más peso, según el tamaño, la solidez y la tendencia.</p>${I.tablaHTML({ cab: ['Prioridad', 'Qué significa', 'Municipios (bosque)'], filas: (k => Object.entries(PRIO).map(([q, x]) => [x.n, x.d, n0(k[q] ?? 0)]))(MUN.filter(m => !m.ind && !m.resto).reduce((a, m) => { const q = prioridad(m).k; a[q] = (a[q] ?? 0) + 1; return a; }, {})), texto: true })}<p>Se llama aceleración a una pérdida más de 25 % mayor que la de los diez años anteriores. Para llegar a prioridad alta por esa vía, la pérdida debe ser de al menos 1 % de lo que había o de 500 hectáreas. Son criterios de este visor para decidir qué revisar primero, no índices oficiales.</p></section>
  <h2 id="l-por">Los porcentajes, sin confusiones</h2><section class="carta texto"><p>Hay tres porcentajes distintos. Con el bosque ${esc(t.en)}, ${ANIOS[ULT - 10]}–${ANIOS[ULT]}, se ven así:</p>${(c => I.tablaHTML({ cab: ['Porcentaje', 'Ejemplo', 'Qué significa'], filas: [['Parte del territorio', `${n1(parte(t, '1', ULT))} %`, `De cada 100 hectáreas del país, ${n0(parte(t, '1', ULT))} son de bosque.`], ['Cambio frente al comienzo', pctS(c.pct), `De cada 100 hectáreas de bosque que había en ${ANIOS[ULT - 10]}, hoy hay ${n1(Math.abs(c.pct))} ${c.pct < 0 ? 'menos' : 'más'}.`], ['Puntos porcentuales', `${signo(c.pp)}${n1(c.pp)} puntos`, `La parte del país con bosque pasó de ${n1(parte(t, '1', ULT - 10))} % a ${n1(parte(t, '1', ULT))} %. Es el que usan los mapas.`]], texto: true }))(cambio(t, '1', ULT - 10, ULT))}<p>Un porcentaje grande sobre un área pequeña puede ser poca tierra. Por eso el visor muestra siempre las hectáreas al lado.</p></section>
  <h2 id="l-lim">Lo que hay que tener en cuenta</h2><div>${X.LIMITES.map(([a, b], k) => `<details${k < 2 ? ' open' : ''}><summary>${a}</summary><p>${b}</p></details>`).join('')}</div>
  <h2 id="l-pre">Preguntas frecuentes</h2><div>${[['¿De qué colección son los datos?', `De la ${COLECCION.nombre} de MapBiomas Colombia, que cubre ${ANIOS[0]}–${ANIOS[ULT]}. Todas las cifras del visor salen de ahí. La única referencia a otra colección es la evaluación de aciertos del mapa: la última que MapBiomas ha publicado se hizo sobre la Colección 2.`], ['¿Esto prueba quién taló o por qué?', 'No. El dato muestra que una cobertura cambió. No dice quién lo hizo, si tenía permiso ni la causa. Para eso hacen falta visitas, documentos y testimonios.'], ['¿Por qué el área no coincide con la oficial?', 'MapBiomas suma cuadros de 30 por 30 metros y usa su propia versión de los límites. Las diferencias suelen ser pequeñas. En la Amazonía y en zonas con límites en discusión pueden ser grandes.'], ['¿Por qué no coincide con las cifras oficiales de deforestación?', 'La cifra oficial la produce el Ideam con otro método y otra definición de bosque. Las dos sirven, pero no se deben mezclar en una misma cuenta.'], ['¿Qué pasa con los territorios indígenas?', 'La Colección 4 reporta por separado 25 territorios indígenas de Amazonas, Guainía y Vaupés. Búscalos por su nombre. En el mapa aparecen con trama gris porque los límites del DANE que usamos no los incluyen.'], ['¿Por qué lo perdido y lo ganado suman tanto?', `Porque el mapa también se equivoca, y cada error cuenta como un cambio de ida y otro de vuelta. En todo el país, la pérdida de bosque sumada año por año da más del doble que la que se ve al comparar solo ${ANIOS[0]} con ${ANIOS[ULT]}. Por eso el visor usa periodos de cinco años o más.`]].map(([a, b]) => `<details><summary>${a}</summary><p>${b}</p></details>`).join('')}</div>
  <h2 id="l-glo">Qué significa cada cobertura</h2><section class="glos">${GR.map(g => `<section${g === '2' || g === '3' ? ' class="osc"' : ''} style="--c:${G[g].c}"><header><h3>${G[g].n}</h3><small class="solo-tec">${G[g].tec}</small></header><dl>${Object.entries(CLASES).filter(([q]) => q[0] === g).map(([q, c]) => `<dt>${c[0]}<small class="solo-tec"> ID ${c[1]}, clase ${q}</small></dt><dd>${c[2]}</dd>`).join('')}</dl></section>`).join('')}</section>`;
}

/* ---------- ACERCA DE ---------- */
function acerca() {
  const t = T('CO'), i = ULT - 10, F = [X.figCuadritos(t, 0, ULT), X.figFlujo(t, i, ULT), X.figBruto(t, '1'), X.figCiclos(t, '1', 5), X.figDecadas(t, '1'), X.figApiladas(t, 0, ULT), X.figAcumulada(t), X.figRango(t, i, ULT), X.figLugar(t, '1', i, ULT), X.figPuntos(t, '1', i, ULT), X.figMeta(t, '1', 50)].filter(Boolean);
  const nm = MUN.filter(m => !m.ind && !m.resto).length, nz = k => ZONAS.filter(z => z.tipo === k).length || { cuenca: 315, bioma: 10, region: 6 }[k];
  return `<section class="cab-t"><h1>Acerca de este visor</h1><p class="bajada">Cómo funciona, hasta dónde llega, de dónde sale la información y cómo puedes reutilizarla.</p></section>
  ${indice([['a-fun', 'Cómo funciona'], ['a-alc', 'Alcance'], ['a-uso', 'Para qué sirve'], ['a-gra', 'Guía de gráficas'], ['a-lic', 'Uso y licencias'], ['a-ref', 'Referencias'], ['a-con', 'Autor y contacto']])}
  <h2 id="a-fun">Cómo funciona</h2>
  <ol class="camino">${[['Los satélites toman fotos', 'Los Landsat fotografían la Tierra desde hace décadas, en cuadros de 30 por 30 metros.'], ['MapBiomas clasifica cada cuadro', 'Un programa de computador decide si es bosque, pasto, agua u otra cobertura, año por año.'], ['Se suman las hectáreas', 'MapBiomas publica cuántas hay en cada municipio, departamento, cuenca, bioma y región.'], ['Este visor hace las cuentas', 'Compara años, mide qué tan seguro es cada cambio y busca lo particular de cada territorio con las mismas reglas.'], ['Tú recibes la explicación', 'En la página, en una respuesta o en seis documentos listos para usar.']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol>
  <div class="dos"><section class="carta texto si"><h3>Qué hace</h3>${lista(['Muestra cuánto hay de cada cobertura y cuánto cambió entre dos años cualesquiera.', 'Dice si un cambio es firme o si se confunde con el vaivén de los datos.', 'Separa lo que se perdió, lo que se ganó y en qué se convirtió.', 'Señala qué es lo más importante de cada territorio y dónde conviene actuar primero.', 'Muestra el cambio año por año dentro del mapa y lo guarda como video.', 'Responde preguntas escritas o habladas con las cifras.', 'Genera seis documentos, imágenes y tablas, con un código para comprobar las cifras.'])}</section><section class="carta texto no"><h3>Qué no hace</h3>${lista(['No dice quién causó un cambio ni si fue legal.', 'No muestra veredas, fincas ni predios.', 'No reemplaza la cartografía, las cifras ni los conceptos oficiales.', 'No mide la calidad del bosque, el agua o el suelo, solo su extensión.', 'No predice el futuro: la meta es una cuenta con el ritmo actual.', 'No pide ni guarda datos personales.'])}</section></div>
  <h2 id="a-alc">Alcance</h2>
  <section class="carta texto">${I.tablaHTML({ cab: ['Aspecto', 'Qué cubre'], texto: true, filas: [['Territorios', `El país, ${DEP.length} departamentos (incluye Bogotá, D. C.), ${n0(nm)} municipios, 25 territorios indígenas de Amazonas, Guainía y Vaupés, ${nz('cuenca')} cuencas de nivel 3, ${nz('bioma')} biomas y ${nz('region')} regiones biogeográficas.`], ['Años', `${ANIOS[0]} a ${ANIOS[ULT]}, uno por uno. Las transiciones se usan en periodos de cinco o más años.`], ['Temas', `Cinco grupos de cobertura y ${Object.keys(CLASES).length} clases. Las clases beta están en prueba.`], ['Escala', 'Adecuado desde el municipio hacia arriba. Para veredas y fincas, solo como referencia.'], ['Actualización', `${COLECCION.nombre}, publicada en ${COLECCION.publicada}. Cuando salga una nueva, reemplaza toda la serie.`], ['Mapas', 'Solo municipios y departamentos. Las cuencas, los biomas y las regiones tienen cifras, pero no límite dibujado.']] })}</section>
  <h2 id="a-uso">Para qué sirve y para qué no</h2><section class="carta texto">${I.tablaHTML({ cab: ['Uso', '¿Sirve?', 'Condición'], filas: X.USOS, texto: true })}</section>
  <h2 id="a-gra">Guía de las gráficas</h2><p>Un ejemplo de cada una con datos ${esc(t.en)}.</p>
  <section class="guia-g" tabindex="0" aria-label="Guía de gráficas">${F.map(f => { const k = 'f' + ++nf; figs.set(k, f); return `<article class="carta" data-fig="${k}" data-min="500"><h3>${esc(f.tit)}</h3><div class="lienzo"></div><p><b>Para qué sirve.</b> ${esc(f.que)}</p><p><b>Cómo leerla.</b> ${esc(f.como)}</p></article>`; }).join('')}</section>
  <h2 id="a-lic">Uso y licencias</h2>
  <section class="carta texto"><p><b>Cualquier persona o entidad puede usar el visor y sus informes</b>: una alcaldía, una junta, una universidad o un medio. No hay que pedir permiso ni pagar. Los informes se pueden imprimir, copiar, adaptar y publicar. El código y el diseño del visor tienen derechos reservados: están a la vista para que cualquiera compruebe los cálculos.</p>${I.tablaHTML({ cab: ['Qué', 'De quién es', 'Licencia', 'Qué puedes hacer y con qué condición'], filas: X.LICENCIAS, texto: true })}
    <h3>Las restricciones, dichas con claridad</h3>${lista(['Hay que citar a MapBiomas Colombia y a este visor. Es la única contraprestación.', 'Si adaptas el contenido, indica qué cambiaste y compártelo con la misma licencia.', 'No lo presentes como documento oficial de MapBiomas, la Fundación Gaia Amazonas, el DANE ni otra entidad. Este visor es independiente y ninguna de ellas lo avala.', 'No mezcles estas cifras con las de otra colección.', 'Se entrega sin garantía: quien toma una decisión con estos datos debe verificarlos.'])}</section>
  <section class="carta texto"><h3>Cómo citar</h3><p>El visor:</p>${copiable('cita-v', X.citaVisor())}<p>Los datos:</p>${copiable('cita-d', X.cita())}</section>
  <h2 id="a-ref">Referencias</h2><section class="carta"><ul class="refs">${X.referencias().map(r => `<li>${enlaza(r)}</li>`).join('')}</ul></section>
  <section class="carta texto"><h3>Con qué está hecho</h3><p>El código, los datos y el proceso para rehacerlos están a la vista para comprobarlos: <a href="${VISOR.codigo}" target="_blank" rel="noopener">ver en GitHub</a>.</p><p>D3 7.9 y TopoJSON (ISC), jsPDF, jsPDF-AutoTable, docx, JSZip y qrcode-generator (MIT). Letras: Bricolage Grotesque, Atkinson Hyperlegible y Noto Sans (SIL Open Font License).</p></section>
  <h2 id="a-con">Autor y contacto</h2>
  <section class="contacto"><div><h3>${AUTOR.nombre}</h3><p>Diseño, análisis y elaboración del visor. Escríbeme si encuentras un error, quieres proponer una mejora o necesitas usarlo en tu municipio, organización o proyecto.</p></div><dl><div><dt>Correo personal</dt><dd><a href="mailto:${AUTOR.personal}">${AUTOR.personal}</a></dd></div><div><dt>Correo académico</dt><dd><a href="mailto:${AUTOR.academico}">${AUTOR.academico}</a></dd></div><div><dt>WhatsApp</dt><dd><a href="https://wa.me/${AUTOR.wa}" target="_blank" rel="noopener">${AUTOR.whatsapp}</a></dd></div><div><dt>ORCID</dt><dd><a href="https://orcid.org/${AUTOR.orcid}" target="_blank" rel="noopener">${AUTOR.orcid}</a></dd></div>${AUTOR.perfiles.map(([n, u, x]) => `<div><dt>${n}</dt><dd><a href="${esc(u)}" target="_blank" rel="noopener">${x}</a></dd></div>`).join('')}</dl></section>
  <p class="pie">Versión ${VISOR.version}, diciembre de ${VISOR.anio}. Datos: ${COLECCION.nombre} (${ANIOS[0]}–${ANIOS[ULT]}).</p>`;
}

/* ---------- pintar y navegar ---------- */
let ultima = '', esperando = '';
function barra(t) {
  $('#s-dep').innerHTML = op('', 'Todo el país', t.dc ?? '') + DEP.map(d => op(d.dc, d.m, t.dc ?? '')).join('');
  $('#s-mun').innerHTML = t.dc ? op('', 'Todo el departamento', t.nivel === 'mun' ? t.id : '') + listaDep(t.dc).map(m => op(m.id, m.m, t.id)).join('') : op('', 'Elige un departamento', ''); $('#s-mun').disabled = !t.dc;
  $('#s-zona').innerHTML = ZONAS.length ? op('', 'Elegir', '') + ['region', 'bioma', 'cuenca'].map(k => `<optgroup label="${mayus(TIPOS[k].pl)}">${ZONAS.filter(z => z.tipo === k).map(z => op(z.id, z.m, t.id)).join('')}</optgroup>`).join('') : op('', 'Cargando…', ''); $('#s-zona').disabled = !ZONAS.length;
}
function pintar(arriba = false) {
  parar(); const { v, id } = leerHash(); if (id && id !== st.t) { if (T(id)) st.t = id; else if (esZona(id) && esperando !== id) { esperando = id; conZonas().then(() => { esperando = ''; pintar(arriba); }).catch(() => aviso('No cargaron las cuencas. Revisa la conexión.')); return; } }
  if (!T(st.t)) st.t = 'CO'; const t = T(st.t); figs = new Map(); nombres(tecnica());
  document.body.dataset.modo = st.modo; $$('.modo button').forEach(b => b.setAttribute('aria-pressed', b.dataset.modo === st.modo));
  $$('#nav a').forEach(a => { if (a.hash === '#' + v) { a.setAttribute('aria-current', 'page'); if ($('#nav').scrollWidth > $('#nav').clientWidth) $('#nav').scrollLeft = a.offsetLeft - 40; } else a.removeAttribute('aria-current'); });
  $('#barra').hidden = !conBarra.includes(v); barra(t);
  callar(); const y = scrollY, abiertas = $$('#vista details').map(d => d.open); $('#vista').innerHTML = VISTAS[v]();
  if (v === ultima && !arriba) $$('#vista details').forEach((d, k) => { if (abiertas[k] !== undefined && abiertas.length === $$('#vista details').length) d.open = abiertas[k]; });
  ancho = $('#vista').clientWidth; pintarFigs(); $$('#vista details').forEach(d => d.addEventListener('toggle', () => d.open && pintarFigs(d)));
  if (v === 'mapa') armarMapa(); if (v === 'territorio') TM.moverMaquina($('#vista'), t, st.g, st.tm.a, st.tm.k);
  if (/^#ciclos/.test(location.hash) && v === 'territorio') { const h = $('#s-his'); setTimeout(() => h?.scrollIntoView()); }
  if (v !== ultima || arriba) scrollTo(0, 0); else scrollTo(0, y);
  document.title = conBarra.includes(v) ? `${VISOR.nombre}${t.nivel === 'pais' ? '' : ': ' + cto(t)}` : VISOR.nombre;
  if (conBarra.includes(v)) try { history.replaceState(null, '', `#${v}-${t.id}`); } catch {}
  ultima = v; guardarEstado();
  const falta = v === 'acerca' ? T('CO') : conBarra.includes(v) ? t : null;
  if (falta && !falta.tr) conTrans(falta).then(() => { if (vista() === v && falta.tr) pintar(); }).catch(() => aviso('No cargaron las transiciones. Revisa la conexión y recarga la página.'));
}
const estado = () => ({ ...st, mapa: { ...st.mapa }, vista: vista() });
const guardarEstado = () => { try { localStorage.setItem('tierra-que-cambia-4', JSON.stringify(estado())); } catch {} };
function ir(id, h) { st.t = id; if (T(id).nivel === 'mun') st.sel = id; cerrar(); const v = h ?? (conBarra.includes(vista()) ? vista() : 'territorio'); if (vista() === v) { try { history.replaceState(null, '', `#${v}-${id}`); } catch {} pintar(true); } else location.hash = `${v}-${id}`; }
const irA = v => { if (vista() === v) pintar(true); else location.hash = v; };

/* ---------- buscador ---------- */
let sug = [], act = -1;
const cerrar = () => { $$('.sugerencias').forEach(u => { u.hidden = true; }); $$('.buscador').forEach(b => b.setAttribute('aria-expanded', 'false')); act = -1; };
const rotulo = t => t.nivel === 'mun' ? t.ind ? 'Territorio indígena' : t.resto ? 'Zona sin municipio' : 'Municipio, ' + esc(t.d) : t.nivel === 'dep' ? 'Departamento' : t.nivel === 'zona' ? TIPOS[t.tipo].n : 'País';
function buscar(b) {
  const q = llano(b.value.trim()), u = $('#' + b.id + '-l'); if (!q) return cerrar();
  const p = t => { const m = llano(t.m); return m === q ? 0 : m.startsWith(q) ? 1 : m.split(/[\s-]+/).some(w => w.startsWith(q)) ? 2 : m.includes(q) ? 3 : llano(t.nombre).startsWith(q) || (/^\d{4,5}$/.test(q) && t.id.startsWith(q)) ? 4 : 9; };
  sug = [T('CO'), ...DEP, ...MUN, ...ZONAS].map(t => [t, p(t)]).filter(e => e[1] < 9).sort((a, b) => a[1] - b[1] || (a[0].nivel === 'zona') - (b[0].nivel === 'zona') || a[0].m.localeCompare(b[0].m, 'es')).slice(0, 12).map(e => e[0]); act = sug.length ? 0 : -1;
  u.innerHTML = sug.length ? sug.map((t, k) => `<li role="option" data-ir="${t.id}" aria-selected="${k === 0}"><span>${esc(t.nivel === 'dep' ? t.nombre : t.m)}</span><small>${rotulo(t)}</small></li>`).join('') : '<li role="option" aria-selected="false">No encontramos ese nombre. Revisa la ortografía.</li>';
  u.hidden = false; b.setAttribute('aria-expanded', 'true');
}
document.addEventListener('input', e => {
  const t = e.target; if (t.matches('.buscador')) buscar(t);
  if (t.id === 'm-y') { parar(); st.mapa.j = +t.value; $('#m-o').textContent = ANIOS[st.mapa.j]; colorear(); }
  if (t.id === 'mq-y') { parar(); aAnio(+t.value); }
  if (t.id === 'd-red') $('#d-o').textContent = t.value + ' %';
});
document.addEventListener('keydown', e => {
  if (!e.target.matches?.('.buscador')) return;
  if (e.key === 'Escape') cerrar();
  if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && sug.length) { e.preventDefault(); act = (act + (e.key === 'ArrowDown' ? 1 : -1) + sug.length) % sug.length; $$('li', $('#' + e.target.id + '-l')).forEach((l, k) => { l.setAttribute('aria-selected', k === act); if (k === act) l.scrollIntoView({ block: 'nearest' }); }); }
  if (e.key === 'Enter' && sug[act]) { e.preventDefault(); const id = sug[act].id; e.target.value = ''; ir(id); }
});

/* ---------- controles ---------- */
const orden = (a, b, movio) => a < b ? [a, b] : movio === 'a' ? [a, Math.min(ULT, a + 1)] : [Math.max(0, b - 1), b];
const sumarTema = q => { if (q && !st.temas.includes(q)) { if (st.temas.length >= 6) return aviso('Puedes comparar hasta seis temas a la vez.'); st.temas.push(q); } };
document.addEventListener('change', e => {
  const { id, value: x } = e.target, v = +x;
  if (id === 's-dep') return ir(x ? 'D' + x : 'CO'); if (id === 's-mun') return ir(x || 'D' + T(st.t).dc); if (id === 's-zona') return x && ir(x);
  if (id === 'm-dep') { st.mapa.dc = x; guardarEstado(); acercar(x); return ladoMapa(); } if (id === 'm-y') return ladoMapa();
  if (id === 'p-i') [st.i, st.j] = orden(v, st.j, 'a'); else if (id === 'p-j') [st.i, st.j] = orden(st.i, v, 'b');
  else if (id === 'c-a' || id === 'i-a') [st.a, st.b] = orden(v, st.b, 'a'); else if (id === 'c-b' || id === 'i-b') [st.a, st.b] = orden(st.a, v, 'b');
  else if (id === 'm-i') [st.mapa.i, st.mapa.j] = orden(v, st.mapa.j, 'a'); else if (id === 'm-j') [st.mapa.i, st.mapa.j] = orden(st.mapa.i, v, 'b');
  else if (id === 'i-n') st.n = v; else if (id === 'i-x') st.extra = e.target.checked;
  else if (id === 'c-g' || id === 'd-g') st.g = x || st.g; else if (id === 'm-g') st.mapa.g = x || st.mapa.g; else if (id === 't-g') st.tema = x; else if (id === 'k-g') sumarTema(x);
  else if (id === 'k-amb') { st.amb = x; st.todas = false; } else if (id === 'd-aut') st.aut = x; else if (id === 'd-red' || id === 'i-r') st.red = v; else if (id === 'mq-a') { st.tm.a = v; } else return;
  pintar(); $('#' + id)?.focus({ preventScroll: true });
});
const CLIC = ['ir', 'per', 'g', 'n', 'mm', 'mg', 'mp', 'z', 'sel', 'uni', 'quitar', 'sumar', 'rap', 'mt', 'ord', 'todas', 'baja', 'bajaA', 'png', 'csv', 'pet', 'copia', 'inf', 'tema', 'temaMapa', 'temaComp', 'q', 'modo', 'anio', 'video', 'voz', 'rapida', 'prio', 'pmapa', 'di', 'elige', 'llevar', 'borra', 'micro', 'comparte', 'red'].map(k => `[data-${k.replace(/[A-Z]/g, c => '-' + c.toLowerCase())}]`).join(',') + ',#m-play,#mq-play,path[data-m]';
document.addEventListener('click', async e => {
  const b = e.target.closest(CLIC); if (!e.target.closest('.caja-buscar')) cerrar(); if (!b || b.tagName === 'BODY') return;
  const d = b.dataset, t = T(st.t);
  if (d.ir) return ir(d.ir);
  if (d.bajaA) { const h = $('#' + d.bajaA); h?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' }); return; }
  if (d.anio !== undefined) { parar(); return aAnio(+d.anio); }
  if (d.di) return preguntarA(d.di); if (d.elige) { const [k, id] = d.elige.split('|'), R = charla[+k]; return preguntarA(R.P.texto, id); }
  if (d.llevar) { const R = charla[+d.llevar].comp; st.comp = R.ids; st.temas = [R.q]; st.i = R.i; st.j = R.j; return irA('comparar'); }
  if (d.borra) { charla = []; return pintar(true); } if (d.micro) return escuchar(b); if (d.voz) return leer(b, d.voz); if (d.red) return guardarRed(b);
  if (d.pmapa) { const [dc, g] = d.pmapa.split('|'); st.mapa = { ...st.mapa, modo: 'prioridad', g, dc }; return irA('mapa'); }
  if (d.prio) { st.mapa = { ...st.mapa, modo: 'prioridad', g: '1', dc: t.dc ?? '' }; if (t.nivel === 'mun') st.sel = t.id; return irA('mapa'); }
  if (d.rapida) { b.disabled = true; try { await I.guardar(I.archivo(t, 'ficha', 'pdf'), await I.pdfFicha(t)); aviso('La ficha quedó en tus descargas.'); } catch (x) { console.warn(x); aviso(errorBaja(x)); } b.disabled = false; return; }
  if (d.comparte) { try { const im = await I.pngFicha(t); await navigator.share({ files: [new File([im], I.archivo(t, 'ficha', 'png'), { type: 'image/png' })], title: t.nombre, text: `Cómo cambió la tierra ${t.en}. ${VISOR.enlace}#territorio-${t.id}` }); } catch (x) { if (x.name !== 'AbortError') aviso('No se pudo compartir. Descarga la imagen y envíala.'); } return; }
  if (d.video) { const a = $('#v-aviso'), dice = q => { a.hidden = false; a.textContent = q; }; b.disabled = true; try { const v = await TM.grabar(t, st.g, st.tm.a, dice); await I.guardar(I.archivo(t, 'video', v.ext), v.datos); dice('Listo. El video quedó en tus descargas.'); } catch (x) { console.warn(x); dice(errorBaja(x)); } b.disabled = false; return; }
  if (d.baja) { const k = tipoInf(), pre = I.TIPOS_INF[k], nom = d.baja === 'zip' ? I.archivo(t, 'expediente', 'zip') : k === 'comparativo' ? `${pre}.${d.baja}` : I.archivo(t, d.baja === 'csv' ? 'datos' : pre, d.baja); if (d.baja === 'zip') return bajar('zip', null, nom, dice => I.expediente(t, dice)); if (k === 'ficha' && d.baja !== 'csv') return bajar(d.baja, null, nom, () => d.baja === 'png' ? I.pngFicha(t) : I.pdfFicha(t)); return bajar(d.baja, bloques, nom, d.baja === 'csv' ? hacerCsv(k === 'comparativo' ? csvDe('comp')[1] : I.csv(t)) : hacerDoc(d.baja)(bloques)); }
  if (d.pet) { const p = X.peticion(t, X.autDe(t, st.aut)); return bajar(d.pet, p, I.archivo(t, 'derecho-de-peticion', 'docx'), hacerDoc('docx')(p)); }
  if (d.csv) { const [n, s] = csvDe(d.csv); return bajar('csv', null, n, hacerCsv(s)); }
  if (d.copia) return copiar($('#' + d.copia).innerText);
  if (d.png) { const f = figs.get(d.png); b.disabled = true; try { const im = await I.aPNG(f.svg(f.W), f.W); await I.guardar(vista() === 'inicio' || vista() === 'temas' ? `${f.id}-colombia.png` : I.archivo(t, f.id, 'png'), await new Promise(r => im.lienzo.toBlob(r))); } catch (x) { aviso(errorBaja(x)); } b.disabled = false; return; }
  if (d.z !== undefined) { const s = d3.select('#marco svg'); return +d.z ? s.transition().duration(250).call(zoom.scaleBy, +d.z) : (st.mapa.dc = '', $('#m-dep').value = '', ladoMapa(), acercar('')); }
  if (d.m) { const x = T(d.m); if (!x) return aviso('Esta zona se consulta por territorio indígena. Búscala por su nombre.'); if (vista() !== 'mapa') return ir(d.m); st.sel = d.m; colorear(); ladoMapa(); return; }
  if (d.sel) { st.sel = d.sel; colorear(); ladoMapa(); const p = M.preparar().mun.find(q => q.id === d.sel); if (p) acercar(p.dc); return; }
  if (b.id === 'mq-play') { if (reloj) return parar(); b.textContent = 'Detener'; if (st.tm.k >= ULT) st.tm.k = st.tm.a; const paso = () => { aAnio(st.tm.k); if (st.tm.k >= ULT) parar(); else st.tm.k++; }; paso(); reloj = setInterval(paso, 380); return; }
  if (b.id === 'm-play') {
    if (reloj) { parar(); return ladoMapa(); }
    b.textContent = 'Detener'; if (st.mapa.j === ULT) st.mapa.j = st.mapa.modo === 'cambio' ? st.mapa.i + 1 : 0;
    const paso = () => { $('#m-y').value = st.mapa.j; $('#m-o').textContent = ANIOS[st.mapa.j]; colorear(); if (st.mapa.j >= ULT) { parar(); ladoMapa(); } else st.mapa.j++; }; paso(); reloj = setInterval(paso, 420); return;
  }
  if (d.temaMapa) { st.mapa = { ...st.mapa, g: d.temaMapa, modo: 'hay', j: ULT }; return irA('mapa'); }
  if (d.temaComp) { sumarTema(d.temaComp); return irA('comparar'); }
  if (d.tema) { st.tema = d.tema; if (vista() !== 'temas') return irA('temas'); }
  else if (d.inf) { st.inf = d.inf; if (vista() !== 'informe') return irA('informe'); }
  else if (d.per) [st.i, st.j] = dePreset(d.per); else if (d.g) st.g = d.g; else if (d.n) st.n = +d.n; else if (d.uni) st.uni = d.uni; else if (d.q) st.q = d.q;
  else if (d.mm) st.mapa.modo = d.mm; else if (d.mg) st.mapa.g = d.mg; else if (d.mp) [st.mapa.i, st.mapa.j] = dePreset(d.mp);
  else if (d.quitar) st.comp = st.comp.filter(x => x !== d.quitar);
  else if (d.sumar) { if (st.comp.includes(d.sumar)) aviso('Ya está en la comparación.'); else if (st.comp.length >= 10) aviso('Puedes comparar hasta diez territorios.'); else { st.comp.push(d.sumar); aviso(`${T(d.sumar).nombre} quedó en la comparación.`); } }
  else if (d.rap) st.comp = d.rap === '0' ? [] : d.rap === 'r' ? ZONAS.filter(z => z.tipo === 'region').map(z => z.id) : X.lugar(T('D' + t.dc), '1', st.i, st.j).slice(0, 8).map(x => x.id);
  else if (d.mt) { if (st.temas.includes(d.mt)) { if (st.temas.length > 1) st.temas = st.temas.filter(x => x !== d.mt); else aviso('Deja al menos un tema.'); } else sumarTema(d.mt); }
  else if (d.ord !== undefined) st.ord = { k: +d.ord, d: st.ord.k === +d.ord ? -st.ord.d : 1 }; else if (d.todas) st.todas = true;
  else if (d.modo) { st.modo = d.modo; st.inf = null; }
  const [k, x] = Object.entries(d)[0] ?? []; pintar(); $(`[data-${k.replace(/[A-Z]/g, c => '-' + c.toLowerCase())}="${x}"]`)?.focus({ preventScroll: true });
});
addEventListener('hashchange', () => pintar(true));

/* ---------- máquina del tiempo, voz y uso sin internet ---------- */
function aAnio(k) { st.tm.k = k; if (vista() === 'territorio') TM.moverMaquina($('#vista'), T(st.t), st.g, st.tm.a, k); }
document.addEventListener('submit', e => {
  const f = e.target; if (f.dataset.pregunta) { e.preventDefault(); const c = $('input', f), s = c.value; c.value = ''; preguntarA(s); }
  if (f.dataset.verifica) { e.preventDefault(); comprueba = $('#v-cod').value; pintar(); }
});
let boca = null; function callar() { if (boca) { speechSynthesis.cancel(); boca.textContent = 'Escuchar'; boca = null; } }
function leer(b, id) {
  if (boca === b) return callar(); callar(); const s = $('#' + id)?.innerText.replace(/−/g, 'menos ').replace(/\+(?=\d)/g, 'más ').replace(/\bha\b/g, 'hectáreas').replace(/%/g, 'por ciento').replace(/[«»]/g, '').replace(/\n+/g, '. ').replace(/\.\s*\./g, '.'); if (!s) return;
  const vs = speechSynthesis.getVoices(), v = ['es-CO', 'es-MX', 'es-US', 'es-419', 'es'].map(l => vs.find(x => x.lang.replace('_', '-').startsWith(l))).find(Boolean); boca = b; b.textContent = 'Detener';
  // Por frases: algunos navegadores cortan los textos largos.
  const fr = s.replace(/([.?!])\s+/g, '$1\n').split('\n').filter(q => q.trim()); fr.forEach((q, k) => { const u = new SpeechSynthesisUtterance(q.trim()); if (v) u.voice = v; u.lang = v?.lang ?? 'es-CO'; if (k === fr.length - 1) u.onend = () => { if (boca === b) callar(); }; speechSynthesis.speak(u); });
}
function escuchar(b) {
  const r = new micro(); r.lang = 'es-CO'; r.interimResults = false; b.disabled = true; b.textContent = 'Te escucho…'; const c = $('input', b.closest('form'));
  r.onresult = e => { c.value = e.results[0][0].transcript; b.closest('form').requestSubmit(); }; r.onerror = e => aviso(e.error === 'not-allowed' ? 'El navegador no dio permiso para usar el micrófono.' : 'No te escuché bien. Intenta otra vez o escribe la pregunta.'); r.onend = () => { b.disabled = false; b.textContent = 'Hablar'; }; r.start();
}
async function guardarRed(b) {
  const dice = s => { $('#r-aviso').textContent = s; }; b.disabled = true;
  try { const r = await navigator.serviceWorker.ready, c = new MessageChannel(); await new Promise((ok, no) => { c.port1.onmessage = e => e.data.error ? no(new Error(e.data.error)) : e.data.listo ? ok() : dice(`Guardando ${e.data.n} de ${e.data.de}…`); r.active.postMessage('guardar-todo', [c.port2]); }); dice('Listo. Ya puedes abrir esta dirección sin internet. También puedes agregarla a la pantalla de inicio desde el menú del navegador.'); }
  catch (e) { console.warn(e); dice('No se pudo guardar. Revisa la conexión e intenta otra vez.'); } b.disabled = false;
}
if (sinRed()) navigator.serviceWorker.register('sw.js').catch(e => console.warn('sin modo sin internet', e));

/* ---------- globo de ayuda ---------- */
const globo = $('#globo');
function mostrar(e) {
  const a = e.target.closest?.('[data-tip],path[data-m]'); if (!a) { globo.hidden = true; return; }
  if (a.dataset.m) { const m = vista() === 'mapa' ? st.mapa : vista() === 'inicio' ? { modo: 'cambio', g: '1', i: 0, j: ULT } : vista() === 'informe' ? { modo: 'cambio', g: '1', i: ULT - 10, j: ULT } : { modo: 'cambio', g: st.g, i: Math.min(st.tm.a, st.tm.k), j: Math.max(st.tm.a, st.tm.k) }; globo.innerHTML = M.tipMapa(M.preparar().mun.find(q => q.id === a.dataset.m), m); }
  else globo.innerHTML = a.dataset.tip;
  globo.hidden = false; const w = globo.offsetWidth, h = globo.offsetHeight;
  globo.style.left = Math.max(8, Math.min(innerWidth - w - 8, e.clientX + 16)) + 'px'; globo.style.top = (e.clientY + 18 + h > innerHeight ? Math.max(8, e.clientY - h - 14) : e.clientY + 18) + 'px';
}
document.addEventListener('pointermove', mostrar); document.addEventListener('pointerdown', mostrar); addEventListener('scroll', () => { globo.hidden = true; }, { passive: true });

/* ---------- arranque ---------- */
async function arrancar(previo) {
  try {
    await cargar();
    let s = previo && previo.t ? previo : null; if (!s) try { s = JSON.parse(localStorage.getItem('tierra-que-cambia-4')); } catch {}
    if (s && [s.t, ...(s.comp ?? [])].some(esZona)) await conZonas().catch(() => {});
    if (s && T(s.t)) { for (const k of Object.keys(st)) if (k in s) st[k] = s[k]; if (st.mapa.modo === 'rumbo') st.mapa.modo = 'prioridad'; st.tm = { a: st.tm?.a ?? 0, k: ULT }; if (!G[st.g]) st.g = '1'; for (const k of ['i', 'j', 'a', 'b']) st[k] = Math.max(0, Math.min(ULT, st[k])); st.comp = st.comp.filter(T); st.temas = st.temas.filter(q => G[q]); if (!st.temas.length) st.temas = ['1']; }
    pintar();
    window.claude?.hot?.snapshot?.(estado);
    conZonas().then(() => { barra(T(st.t)); if (['comparar', 'acerca', 'verificar'].includes(vista())) pintar(); }).catch(() => {});
    if (window.claude?.use) window.claude.use('downloads').then(d => { descargas = d ? true : null; if (!d && vista() === 'informe') pintar(); });
  } catch (e) { console.error(e); $('#vista').innerHTML = '<section class="carta texto"><h2>No se pudieron cargar los datos</h2><p>Revisa tu conexión y vuelve a abrir la página.</p></section>'; }
}
window.claude?.hot?.ready ? window.claude.hot.ready(arrancar) : arrancar(window.claude?.hot?.data);
