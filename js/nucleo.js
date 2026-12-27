// Núcleo: datos, territorios, cuentas y formato. Todo lo demás del visor parte de aquí.

// Para pasar a otra colección: cambiar estos valores y los archivos de la carpeta datos/.
export const COLECCION = {
  nombre: 'Colección 4', ini: 1985, fin: 2025, publicada: 2026,
  datos: 'datos/municipios.json', trans: 'datos/transiciones.json', mapa: 'datos/colombia.topo.json',
  zonas: 'datos/zonas.json', transZonas: 'datos/transiciones-zonas.json',
};
// Autoría y contacto. Se usan en «Acerca de» y en los informes. El pie de página se cambia en index.html.
export const AUTOR = {
  nombre: 'Faiber Quintero Garzon', cita: 'Quintero Garzon, F.',
  personal: 'faquingar18@gmail.com', academico: 'fquinteroga@unadvirtual.edu.co',
  whatsapp: '+57 320 297 9629', wa: '573202979629', orcid: '0009-0009-9304-8954',
  perfiles: [
    ['LinkedIn', 'https://www.linkedin.com/in/faiber-quintero-garzon-46a350180', 'faiber-quintero-garzon'],
    ['CvLAC (Minciencias)', 'https://scienti.minciencias.gov.co/cvlac/visualizador/generarCurriculoCv.do?cod_rh=0002077504', 'Hoja de vida'],
    ['Google Académico', 'https://scholar.google.com/citations?user=Al1AtO4AAAAJ&hl=es', 'Publicaciones'],
    ['GitHub', 'https://github.com/faiberquintero', 'Código del visor'],
  ],
};
export const VISOR = {
  nombre: 'La tierra que cambia', sub: 'Visor de cobertura y uso del suelo de Colombia', version: '3.0', anio: 2026, licencia: 'CC BY-SA 4.0',
  // Dirección pública del visor y de su código. En otro sitio propio se usa la dirección real de la página.
  codigo: 'https://github.com/faiberquintero/la-tierra-que-cambia',
  enlace: window.claude || !/^https?:/.test(location.protocol) || /claude/.test(location.hostname) ? 'https://faiberquintero.github.io/la-tierra-que-cambia/' : location.origin + location.pathname.replace(/index\.html$/, ''),
};
export const ANIOS = Array.from({ length: COLECCION.fin - COLECCION.ini + 1 }, (_, i) => COLECCION.ini + i);
export const ULT = ANIOS.length - 1;
export const iDe = anio => anio - COLECCION.ini;

export const GR = ['1', '2', '3', '4', '5'];
export const G = {
  1: { n: 'Bosques', a: 'los bosques', pl: true, c: '#1a6b43', tec: 'Formación boscosa',
       ex: 'Selvas, bosques de montaña, bosques que se inundan y manglares.' },
  2: { n: 'Otra vegetación natural', a: 'la otra vegetación natural', pl: false, c: '#41bda4', tec: 'Formación natural no boscosa',
       ex: 'Páramos, sabanas, humedales, arbustales y rocas con vegetación.' },
  3: { n: 'Cultivos y pastos', a: 'los cultivos y pastos', pl: true, c: '#e8930c', tec: 'Área agropecuaria',
       ex: 'Potreros, cultivos, palma, banano y plantaciones para madera.' },
  4: { n: 'Suelo sin vegetación', a: 'el suelo sin vegetación', pl: false, c: '#cf5a78', tec: 'Área sin vegetación',
       ex: 'Pueblos y ciudades, minas, playas, arenales y suelo desnudo.' },
  5: { n: 'Agua', a: 'el agua', pl: false, c: '#2f74c9', tec: 'Cuerpo de agua',
       ex: 'Ríos, lagunas, embalses, ciénagas, estanques y nevados.' },
};
export const SUBE = '#2b6f9e', BAJA = '#b4532a', NEUTRO = '#c9ced1';

// Glosario: definiciones resumidas de los documentos metodológicos (ATBD) de MapBiomas Colombia.
export const CLASES = {
  '1.1': ['Bosque', 3, 'Árboles de más de 5 metros con copas casi continuas. Incluye bosque andino, seco y de ribera, y rastrojo alto ya avanzado.'],
  '1.2': ['Manglar', 5, 'Bosque de costa, siempre verde, que crece en suelos fangosos bajo la influencia de las mareas.'],
  '1.3': ['Bosque inundable', 6, 'Bosque junto a ríos y ciénagas que pasa parte del año bajo el agua.'],
  '1.4': ['Vegetación leñosa sobre arena', 49, 'Matorrales secos sobre suelos arenosos, sobre todo en La Guajira.'],
  '2.1': ['Vegetación natural inundable sin bosque', 11, 'Humedales, turberas y plantas de zonas pantanosas.'],
  '2.2': ['Sabana y herbazal', 12, 'Pastos naturales con pocos árboles, como las sabanas de los Llanos.'],
  '2.3': ['Planicie salina de marea', 32, 'Terrenos costeros planos donde se acumula sal al evaporarse el agua de mar.'],
  '2.4': ['Afloramiento rocoso', 29, 'Roca expuesta con poca o ninguna vegetación, por lo general en laderas fuertes.'],
  '2.5': ['Vegetación baja sobre arena', 50, 'Hierbas y plantas bajas de zonas muy secas, sobre todo en La Guajira.'],
  '2.6': ['Otra vegetación natural baja', 13, 'Arbustos y herbazales naturales por debajo de los 2.900 metros de altitud.'],
  '2.7': ['Páramo y arbustal andino', 81, 'Herbazales y arbustales naturales de los Andes por encima de los 2.900 metros.'],
  '2.8': ['Humedal de páramo', 82, 'Vegetación de zonas encharcadas de los Andes por encima de los 2.900 metros.'],
  '3.1': ['Plantación forestal', 9, 'Árboles sembrados para madera, en hileras y de la misma edad, como pino y eucalipto.'],
  '3.2': ['Palma de aceite', 35, 'Cultivo industrial de palma en parcelas grandes y regulares.'],
  '3.3': ['Plátano y banano', 74, 'Cultivo intensivo de banano y plátano. MapBiomas la marca como clase en prueba (beta).'],
  '3.4': ['Mezcla de cultivos y pastos', 21, 'Potreros, cultivos y tierras en descanso que no se pudieron separar. El café no tiene clase propia y suele quedar aquí.'],
  '3.5': ['Arroz', 40, 'Lotes de arroz.'],
  '3.6': ['Cultivos', 18, 'Otros cultivos. Clase en prueba (beta): solo aparece en algunas zonas del sur y el oriente.'],
  '3.7': ['Pastos', 15, 'Potreros. Clase en prueba (beta): aparece sobre todo en Caquetá, Meta, Guaviare y Putumayo.'],
  '4.1': ['Playas, dunas y arenales', 23, 'Suelos de arena o piedra en costas y orillas de río, con muy poca vegetación.'],
  '4.2': ['Pueblos y ciudades', 24, 'Zonas construidas: cascos urbanos, vías e instalaciones.'],
  '4.3': ['Minería', 30, 'Minas a cielo abierto y de río. No distingue si son legales, artesanales o ilegales.'],
  '4.4': ['Suelo desnudo natural', 68, 'Terreno sin vegetación por causas naturales: derrumbes, erosión o desierto.'],
  '4.5': ['Otro suelo sin vegetación', 25, 'Suelo descubierto por acción humana: quemas, obras o tierra en preparación.'],
  '4.6': ['Parques solares', 75, 'Terrenos ocupados por instalaciones de energía solar.'],
  '5.1': ['Ríos, lagunas y embalses', 33, 'Agua visible en la superficie, natural o represada.'],
  '5.2': ['Estanques de peces', 31, 'Piscinas artificiales para criar peces o camarones.'],
  '5.3': ['Nevados', 34, 'Hielo y nieve permanentes en las cumbres más altas.'],
};

// Agregados y clases: así cualquier gráfica, tabla o mapa puede pedir un grupo ('1'), un agregado ('N') o una clase ('4.3').
G.N = { n: 'Vegetación natural', a: 'la vegetación natural', pl: false, c: '#1f7a5c', tec: 'Formación boscosa y formación natural no boscosa', ex: 'Bosques más otra vegetación natural.' };
G.A = { n: 'Área transformada', a: 'el área transformada', pl: false, c: '#b0720a', tec: 'Nivel 0 de MapBiomas: Antrópico', ex: 'Cultivos, pastos, plantaciones, ciudades, minas y otras áreas creadas por la gente.' };
for (const [q, c] of Object.entries(CLASES)) G[q] = { n: c[0], a: `el área de ${c[0].charAt(0).toLowerCase() + c[0].slice(1)}`, pl: false, c: G[q[0]].c, tec: `Clase ${q} (ID ${c[1]})`, ex: c[2], beta: /beta/.test(c[2]) };
// Dos juegos de nombres: el sencillo para la comunidad y el de la leyenda de MapBiomas para la lectura técnica.
export let TEC = false;
const NOM = { 1: ['Formación boscosa', 'la formación boscosa', 'Boscosa'], 2: ['Formación natural no boscosa', 'la formación natural no boscosa', 'Nat. no boscosa'], 3: ['Área agropecuaria', 'el área agropecuaria', 'Agropecuaria'], 4: ['Área sin vegetación', 'el área sin vegetación', 'Sin vegetación'], 5: ['Cuerpo de agua', 'el cuerpo de agua', 'Agua'], A: ['Área antrópica', 'el área antrópica', 'Antrópica'] };
const OFI = { '1.1': 'Bosque', '1.2': 'Manglar', '1.3': 'Bosque inundable', '1.4': 'Vegetación leñosa sobre arena', '2.1': 'Formación natural no forestal inundable', '2.2': 'Formación herbácea', '2.3': 'Planicie de marea hipersalina', '2.4': 'Afloramiento rocoso', '2.5': 'Vegetación herbácea sobre arena', '2.6': 'Otra formación natural no forestal', '2.7': 'Herbazales o arbustales andinos', '2.8': 'Herbazales o arbustales andinos inundables', '3.1': 'Plantaciones forestales', '3.2': 'Palma aceitera', '3.3': 'Plátano y banano', '3.4': 'Mosaico de agricultura o pasto', '3.5': 'Arroz', '3.6': 'Agricultura (beta)', '3.7': 'Pastos (beta)', '4.1': 'Playas, dunas y bancos de arena', '4.2': 'Infraestructura urbana', '4.3': 'Minería', '4.4': 'Otra área natural sin vegetación', '4.5': 'Otra área sin vegetación', '4.6': 'Parques solares', '5.1': 'Río, lago u océano', '5.2': 'Acuicultura', '5.3': 'Glaciar y nival' };
const COR = { 1: 'Bosques', 2: 'Otra veg. natural', 3: 'Cultivos y pastos', 4: 'Sin vegetación', 5: 'Agua', N: 'Veg. natural', A: 'Transformada' };
const SEN = Object.fromEntries(Object.keys(COR).map(g => [g, [G[g].n, G[g].a, COR[g], G[g].pl]]));
export function nombres(tec) {
  TEC = tec; for (const g of Object.keys(COR)) { const [n, a, c] = tec && NOM[g] ? NOM[g] : SEN[g]; Object.assign(G[g], { n, a, cor: c, pl: tec ? false : SEN[g][3] }); }
  for (const [q, c] of Object.entries(CLASES)) { c.s ??= c[0]; c[0] = tec ? OFI[q] : c.s; G[q].n = c[0]; G[q].a = `el área de ${c[0].charAt(0).toLowerCase() + c[0].slice(1)}`; }
  for (const f of Object.values(FIR)) { f.s ??= [f.n, f.l]; [f.n, f.l] = tec ? [f.t, f.t === 'No evaluable' ? 'No evaluable (menos de 50 ha)' : `Cambio ${f.t.toLowerCase()}`] : f.s; }
}
export const conNombres = (tec, fn) => { const a = TEC; nombres(tec); try { return fn(); } finally { nombres(a); } };
export const ANTROPICAS = ['3.1', '3.2', '3.3', '3.4', '3.5', '3.6', '3.7', '4.2', '4.3', '4.5', '4.6', '5.2'];

/* ---------- formato ---------- */
const nf0 = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
// es-CO deja «1234» sin punto en algunos navegadores: se fuerza el separador.
const miles = n => nf0.format(n).replace(/^(\d)(\d{3})$/, '$1.$2');
export const n0 = v => miles(Math.round(Math.abs(v)));
export const n1 = v => nf1.format(Math.abs(v));
export const ha = v => Math.abs(v) >= 1e6 ? `${nf1.format(Math.abs(v) / 1e6)} millones de\u00a0ha` : `${n0(v)}\u00a0ha`;
// Dos áreas grandes que se ven iguales al redondear se escriben completas.
export const haPar = (a, b) => ha(a) === ha(b) && Math.round(a) !== Math.round(b) ? [`${n0(a)}\u00a0ha`, `${n0(b)}\u00a0ha`] : [ha(a), ha(b)];
export const signo = v => (v > 0 ? '+' : v < 0 ? '−' : '');
export const haS = v => Math.round(v) === 0 ? '0\u00a0ha' : signo(v) + ha(v);
export const corto = v => {
  const a = Math.abs(v), s = v < 0 ? '−' : '';
  if (a >= 1e6) return s + nf1.format(a / 1e6).replace(',0', '') + ' M';
  if (a >= 1e4) return s + nf0.format(a / 1e3) + ' mil';
  return s + miles(Math.round(a));
};
export const pctS = v => v === null || !isFinite(v) ? '—' : v >= 1000 ? `se multiplicó por\u00a0${n0(v / 100 + 1)}` : `${signo(+v.toFixed(1))}${n1(v)}\u00a0%`;
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const llano = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const mayus = s => s.charAt(0).toUpperCase() + s.slice(1);
// Cancha de 105 × 68 m = 0,714 ha
export const canchas = v => {
  const c = Math.abs(v) / 0.714;
  if (c < 10) return n0(c);
  const p = 10 ** Math.max(0, Math.floor(Math.log10(c)) - 1);
  const r = Math.round(c / p) * p;
  return r >= 1e6 ? `${nf1.format(r / 1e6).replace(',0', '')} millones de` : miles(r);
};

/* ---------- datos y territorios ---------- */
export let MUN = [], DEP = [], ZONAS = [], TOPO = null;
const porId = new Map();
const cero = () => new Array(ANIOS.length).fill(0);
const suma = (a, b) => { for (let i = 0; i < b.length; i++) a[i] += b[i]; return a; };

function completar(t) {
  t.g = {};
  for (const g of GR) t.g[g] = cero();
  for (const [q, v] of Object.entries(t.s)) if (t.g[q[0]]) suma(t.g[q[0]], v);
  t.total = cero();
  for (const g of GR) suma(t.total, t.g[g]);
  t.g.N = suma([...t.g[1]], t.g[2]); // vegetación natural: bosques + otra vegetación natural
  t.g.A = cero(); for (const q of ANTROPICAS) if (t.s[q]) suma(t.g.A, t.s[q]);
  t.va = {};
  return t;
}

// Nombres que en el archivo de MapBiomas vienen recortados o con un error de escritura; aquí se usan los del DANE.
const NOMBRES = { '05148': 'El Carmen de Viboral', '05674': 'San Vicente Ferrer', '05697': 'El Santuario', 13600: 'Río Viejo', 15407: 'Villa de Leyva', 18410: 'La Montañita', 19418: 'López de Micay', 19548: 'Piendamó', 20045: 'Becerril', 23586: 'Purísima de la Concepción', 27050: 'Atrato', 27245: 'El Carmen de Atrato', 52224: 'Cuaspud Carlosama', 52258: 'El Tablón de Gómez', 52699: 'Santacruz', 68235: 'El Carmen de Chucurí', 86573: 'Puerto Leguízamo' };
export async function cargar() {
  const [filas, topo] = await Promise.all([COLECCION.datos, COLECCION.mapa].map(traer));
  TOPO = topo;
  for (const r of filas) {
    r.m = NOMBRES[r.c] ?? r.m; const nivel = r.c === 'CO' ? 'pais' : r.c[0] === 'D' ? 'dep' : 'mun', bog = r.c === 'D11';
    const t = { id: r.c, nivel, m: r.m, d: r.d, dc: r.dc, s: r.s, ind: r.x === 'ti', resto: r.x === 'z' };
    if (nivel === 'pais') { t.nombre = 'Colombia, el país'; t.en = 'en Colombia, el país'; }
    else if (nivel === 'dep') { t.nombre = bog ? 'Bogotá, D. C.' : `Departamento de ${r.d}`; t.en = bog ? 'en Bogotá, D. C.' : `en el departamento de ${r.d}`; }
    else if (r.x) { t.nombre = r.m; t.en = t.ind ? `en el ${r.m}` : `en ${r.m}`; }
    else { t.nombre = `${r.m} (${r.d})`; t.en = `en ${r.m} (${r.d})`; }
    completar(t); porId.set(t.id, t);
    if (nivel === 'dep') DEP.push(t); else if (nivel === 'mun') MUN.push(t);
  }
  DEP.sort((a, b) => a.m.localeCompare(b.m, 'es'));
}
// Cuencas, biomas y regiones: se cargan después de la primera pantalla.
export const TIPOS = {
  cuenca: { n: 'Cuenca', pl: 'cuencas', art: 'la', del: 'de la cuenca', uno: 'una cuenca', los: 'las cuencas', en: m => `en la cuenca ${m}` },
  bioma: { n: 'Bioma', pl: 'biomas', art: 'el', del: 'del bioma', uno: 'un bioma', los: 'los biomas', en: m => `en el bioma ${m}` },
  region: { n: 'Región', pl: 'regiones', art: 'la', del: 'de la región', uno: 'una región', los: 'las regiones', en: m => `en la región ${m}` },
};
let zo = null;
export const conZonas = () => zo ??= traer(COLECCION.zonas).then(l => {
  for (const r of l) { const k = TIPOS[r.z], t = { id: r.c, nivel: 'zona', tipo: r.z, m: r.m, d: null, dc: null, s: r.s, nombre: `${k.n} ${r.m}`, en: k.en(r.m) }; completar(t); porId.set(t.id, t); ZONAS.push(t); }
  ZONAS.sort((a, b) => a.m.localeCompare(b.m, 'es'));
}).catch(e => { zo = null; throw e; });
export const esZona = id => /^[HBR]\d/.test(id ?? '');
const traer = u => fetch(u).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });
// Transiciones: se cargan solo cuando hacen falta, porque pesan más que el resto.
const tr = {};
export const conTrans = t => { const u = t.nivel === 'zona' ? COLECCION.transZonas : COLECCION.trans; return tr[u] ??= traer(u).then(l => { for (const x of l) { const q = porId.get(x.c); if (q) q.tr = x; } }).catch(e => { delete tr[u]; throw e; }); };
export const hayTrans = (t, i, j) => t.tr?.g?.[`${ANIOS[i]}_${ANIOS[j]}`] ?? null;
export const detTrans = (t, i, j) => t.tr?.k?.[`${ANIOS[i]}_${ANIOS[j]}`] ?? null;
export const T = id => porId.get(id);
// Nombre corto; el municipio de Colombia (Huila) conserva el departamento para no confundirse con el país.
export const cto = t => t.nivel !== 'mun' ? t.nombre : t.m === 'Colombia' ? t.nombre : t.m;
// Solo municipios: los territorios indígenas pueden cruzar departamentos y no entran en las clasificaciones.
export const delDep = dc => MUN.filter(m => m.dc === dc && !m.ind && !m.resto).sort((a, b) => a.m.localeCompare(b.m, 'es'));

export const listaDep = dc => MUN.filter(m => m.dc === dc).sort((a, b) => (a.ind || a.resto || 0) - (b.ind || b.resto || 0) || a.m.localeCompare(b.m, 'es'));

/* ---------- cuentas ---------- */
const mediana = a => { const b = [...a].sort((x, y) => x - y), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; };
// Vaivén: cuánto se aparta normalmente un año de su promedio de cinco años (MAD escalada).
export function vaiven(v) {
  const r = [];
  for (let i = 2; i < v.length - 2; i++) r.push(Math.abs(v[i] - (v[i - 2] + v[i - 1] + v[i] + v[i + 1] + v[i + 2]) / 5));
  return 1.4826 * mediana(r);
}
export const serie = (t, q) => q.includes('.') ? (t.s[q] ?? cero()) : t.g[q];
export const vaDe = (t, q) => t.va[q] ??= vaiven(serie(t, q));
export const FIR = {
  firme:   { n: 'Firme', l: 'Dato firme', t: 'Sólido', c: '#1f8a55', luz: 0, d: 'El cambio es claramente mayor que el vaivén normal de los datos y se mantiene al mover un año las fechas.' },
  cuidado: { n: 'Con cuidado', l: 'Dato para tomar con cuidado', t: 'Indicativo', c: '#c98a00', luz: 1, d: 'El cambio supera el vaivén por poco, se invierte al mover un año las fechas o es muy reciente. Conviene confirmarlo.' },
  nocon:   { n: 'No concluyente', l: 'Dato no concluyente', t: 'No concluyente', c: '#c23b34', luz: 2, d: 'El cambio cabe dentro del vaivén normal, o apenas lo supera y se invierte al mover un año las fechas. No alcanza para afirmar que algo cambió.' },
  peq:     { n: 'Muy pequeño', l: 'Área muy pequeña', t: 'No evaluable', c: '#7d888e', luz: 3, d: 'Hay menos de 50 hectáreas. Es muy poco para medirlo bien desde un satélite.' },
};
export function firmeza(t, q, i, j) {
  const v = serie(t, q);
  if ((v[i] + v[j]) / 2 < 50) return 'peq';
  const d = Math.abs(v[j] - v[i]), r = d / Math.max(vaDe(t, q), 0.5);
  // Un cambio menor al 0,5 % de la cobertura nunca llega a verde, aunque la serie sea muy estable.
  const f = r >= 3 && d >= 0.005 * v[i] ? 'firme' : r >= 1.5 ? 'cuidado' : 'nocon';
  if (f === 'nocon') return f;
  // El último mapa pasa por menos filtros: un cambio corto que termina ahí nunca llega a verde.
  if (j - i < 4) return j === ULT ? 'cuidado' : f;
  // Prueba de años vecinos: si el cambio se invierte al mover un año las fechas, baja un nivel.
  const g = rango(t, q, i, j);
  return g.igual === g.n ? f : f === 'firme' ? 'cuidado' : 'nocon';
}
export function cambio(t, q, i, j) {
  const v = serie(t, q), a = v[i], b = v[j], d = b - a;
  return { q, a, b, d, pct: a >= 1 ? d / a * 100 : null, anual: d / (j - i), f: firmeza(t, q, i, j),
           pp: t.total[i] && t.total[j] ? b / t.total[j] * 100 - a / t.total[i] * 100 : 0 };
}
// Tasa anual de cambio con la ley del interés compuesto (Puyravaud, 2003), en % por año.
export const tasa = (a, b, n) => a >= 1 && b >= 1 ? Math.log(b / a) / n * 100 : null;
// Prueba de años vecinos: el cambio se recalcula corriendo un año el inicio y el final (hasta 9 combinaciones)
// y se lleva a la duración del periodo original. Si todas dan parecido, la conclusión no depende de los años elegidos.
export function rango(t, q, i, j) {
  if (j - i < 4) return null; const v = serie(t, q), r = [];
  for (const a of [i - 1, i, i + 1]) for (const b of [j - 1, j, j + 1]) if (a >= 0 && b <= ULT) r.push((v[b] - v[a]) * (j - i) / (b - a));
  const d = v[j] - v[i]; return { min: Math.min(...r), max: Math.max(...r), n: r.length, igual: r.filter(x => Math.sign(x) === Math.sign(d)).length };
}
// Rumbo: compara los últimos diez años con los diez anteriores. Los cambios que no superan el vaivén cuentan como cero.
export const RUMBOS = {
  mas:   { n: 'Disminuye más que antes', v: 'disminuye más que antes', c: '#8f3b18', o: 1, d: 'Ya venía bajando y ahora baja más rápido.' },
  nueva: { n: 'Empezó a disminuir', v: 'empezó a disminuir', c: '#7b4a86', o: 1.5, d: 'En los diez años anteriores no bajaba de forma clara, y ahora sí.' },
  igual: { n: 'Disminuye al mismo ritmo', v: 'disminuye al mismo ritmo', c: '#c9764f', o: 2, d: 'Baja casi igual que en los diez años anteriores.' },
  menos: { n: 'Disminuye menos que antes', v: 'disminuye menos que antes', c: '#ecc3ac', o: 3, d: 'Venía bajando y perdió velocidad o se detuvo.' },
  nada:  { n: 'Sin cambio claro', v: 'no muestra un cambio claro', c: '#e3e8e5', o: 4, d: 'El cambio reciente no supera el vaivén normal de los datos.' },
  giro:  { n: 'Pasó de disminuir a aumentar', v: 'pasó de disminuir a aumentar', c: '#7fb3d3', o: 5, d: 'Bajaba en los diez años anteriores y ahora sube.' },
  sube:  { n: 'Aumenta', v: 'aumenta', c: '#22628f', o: 6, d: 'Sube, y antes no venía bajando.' },
};
export function rumbo(t, q) {
  const A = ULT - 20, B = ULT - 10, x = cambio(t, q, A, B), y = cambio(t, q, B, ULT), s = c => c.f === 'firme' || c.f === 'cuidado' ? Math.sign(c.d) : 0, a = s(x), b = s(y);
  const k = b < 0 ? (a < 0 ? (y.d < 1.25 * x.d ? 'mas' : y.d > 0.75 * x.d ? 'menos' : 'igual') : 'nueva') : b > 0 ? (a < 0 ? 'giro' : 'sube') : a < 0 ? 'menos' : 'nada';
  return { k, antes: x, ahora: y, A, B };
}
// Periodos ordinarios de alcaldes y gobernadores. Cada uno va del mapa del año anterior a la posesión al del último año de gobierno.
export const GOBIERNOS = [[1995, 1997], [1998, 2000], [2001, 2003], [2004, 2007], [2008, 2011], [2012, 2015], [2016, 2019], [2020, 2023], [2024, 2027]]
  .map(([a, b]) => ({ a, b, i: iDe(a - 1), j: Math.min(iDe(b), ULT), curso: b > COLECCION.fin })).filter(p => p.j > p.i);
export const QUINQ = Array.from({ length: Math.floor(ULT / 5) }, (_, k) => [k * 5, k * 5 + 5]);
// Pérdida y ganancia brutas de un grupo en cada quinquenio (solo grupos '1' a '5'), según las transiciones de MapBiomas.
export function brutas(t, g) {
  if (!t.tr) return null;
  return QUINQ.map(([i, j]) => { const m = hayTrans(t, i, j) ?? {}; let p = 0, n = 0; for (const [k, x] of Object.entries(m)) if (k[0] !== k[1]) { if (k[0] === g) p += x; if (k[1] === g) n += x; } return { i, j, pierde: p, gana: n, neto: n - p }; });
}
// Meta: si el saldo de los últimos diez años siguiera igual, y si la pérdida se redujera r % en 2028–2031.
export const PLAN = { ini: 2028, fin: 2031 };
export function meta(t, q, red) {
  const c = cambio(t, q, ULT - 10, ULT), rg = rango(t, q, ULT - 10, ULT), hoy = c.b, a = c.anual, n0_ = PLAN.ini - 1 - COLECCION.fin, n = PLAN.fin - PLAN.ini + 1;
  const base = hoy + a * n0_, igual = base + a * n, con = base + a * (1 - red / 100) * n;
  return { c, rg, hoy, a, base, igual, con, evita: con - igual, n, aMin: rg.min / 10, aMax: rg.max / 10 };
}
export const parte = (t, q, i) => t.total[i] ? serie(t, q)[i] / t.total[i] * 100 : 0;

// Ciclos de n años contados hacia atrás desde el último año. El primero puede quedar incompleto.
export function ciclos(n) {
  const c = [];
  for (let j = ULT; j > 0; j -= n) { const i = Math.max(0, j - n); c.unshift({ i, j, parcial: j - i < n }); }
  return c;
}
// Reparto entero que siempre suma 100 (restos mayores)
export function cien(t, i) {
  const p = GR.map(g => ({ g, v: parte(t, g, i) })), r = p.map(x => ({ g: x.g, n: Math.floor(x.v), r: x.v % 1, v: x.v }));
  let f = 100 - r.reduce((s, x) => s + x.n, 0);
  [...r].sort((a, b) => b.r - a.r).slice(0, Math.max(0, f)).forEach(x => x.n++);
  return r;
}
nombres(false);
