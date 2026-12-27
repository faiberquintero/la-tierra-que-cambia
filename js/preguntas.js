// Preguntas en español corriente. Aquí no hay inteligencia artificial generativa: se reconocen el lugar, el tema, los años
// y la intención, y la respuesta se calcula con los mismos datos y funciones del resto del visor. Si no entiende, lo dice.
import { T, MUN, DEP, ZONAS, TIPOS, G, GR, CLASES, FIR, ANIOS, ULT, COLECCION, PLAN, cto, delDep, cambio, serie, parte, vaDe, rango, conTrans, conZonas, hayTrans, ha, haS, n0, n1, pctS, llano, mayus } from './nucleo.js';
import * as X from './textos.js';
import { prioridad, PRIO, porque, hallazgos } from './hallazgos.js';

const y = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1];
const Y0 = ANIOS[0], Y1 = ANIOS[ULT], minus = s => s.charAt(0).toLowerCase() + s.slice(1);
const trozos = s => [...String(s).matchAll(/[\p{L}\d]+/gu)].map(m => ({ o: m[0], l: llano(m[0]) }));
const limpia = s => trozos(s).map(t => t.l).join(' ');

/* ---------- lugares ---------- */
// Nombres de municipio que también son palabras comunes: solo cuentan con mayúscula o después de «municipio de».
const COMUN = new Set('une paramo palmar prado plato toro toca honda hato cota mani pesca gama since turbo manta tena tasco peque paya vetas rosas silos andes soledad florida mesetas arboledas manzanares meta victoria planadas'.split(' ').concat(['la palma', 'la paz', 'el paso', 'el banco', 'la cumbre', 'la mesa', 'la sierra', 'la gloria', 'el retiro']));
const ALIAS = { bogota: ['D11'], valle: ['D76'], guajira: ['D44'], 'norte santander': ['D54'], cartagena: ['13001'], 'san andres islas': ['D88'], archipielago: ['D88'], 'el pais': ['CO'], 'todo el pais': ['CO'], 'nivel nacional': ['CO'], 'territorio nacional': ['CO'], 'san jose': ['95001'], chaira: ['18150'], 'cartagena del chaira': ['18150'], 'eje cafetero': ['D17', 'D63', 'D66'] };
const REG = [[/\bamazonia\b/, 'R01', 'B01'], [/\b(region andina|zona andina|cordilleras?|los andes|andina)\b/, 'R02', 'B02'], [/\b(costa caribe|region caribe|costa atlantica|caribe)\b/, 'R03', 'R03'], [/\b(orinoquia|llanos orientales|los llanos|orinoco)\b/, 'R04', 'B10'], [/\b(costa pacifica|region pacifica?|pacifico)\b/, 'R05', 'R05'], [/\bvalles interandinos\b/, 'R06', 'R06']];
let ind = null, nz = -1, largo = 1;
function indice() {
  if (ind && nz === ZONAS.length) return ind;
  ind = new Map(); nz = ZONAS.length; const pon = (n, id) => { if (!ind.has(n)) ind.set(n, []); if (!ind.get(n).includes(id)) ind.get(n).push(id); };
  DEP.forEach(d => pon(limpia(d.m), d.id)); MUN.forEach(m => { if (!m.resto) pon(limpia(m.m), m.id); }); pon('colombia', 'CO');
  for (const [k, v] of Object.entries(ALIAS)) if (v.every(T)) ind.set(k, k === 'san jose' ? [...v, ...(ind.get(k) ?? [])] : v);
  largo = Math.max(...[...ind.keys()].map(k => k.split(' ').length)); return ind;
}
const lev = (a, b, tope) => { if (Math.abs(a.length - b.length) > tope) return 99; let f = Array.from({ length: b.length + 1 }, (_, k) => k); for (let i = 1; i <= a.length; i++) { const g = [i]; for (let j = 1; j <= b.length; j++) g[j] = Math.min(f[j] + 1, g[j - 1] + 1, f[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); f = g; } return f[b.length]; };
// Palabras corrientes de una pregunta: no se intentan leer como nombres de lugar.
const VOC = new Set(`a al algo alguna alguno alta alto ahora antes anos ano aqui area areas asi aumentado aumento aumentaron aunque bajado bajo bien bosque bosques buena bueno cada cambio cambiado cambios cambiaron campo canchas cantidad cerca ciento cierto cinco clase clases comparacion compara comparar comunidad como con confiable confianza conservar convirtio creces crecido crecio creer creciendo cual cuales cualquier cuando cuanta cuantas cuanto cuantos cuatro cuenca cuencas cultivo cultivos dato datos de debe decada decadas decir deforestacion deforestaron deforesto deforestado del departamento departamentos desaparecido desaparecio desde despues diez diferencia dime disminuido disminuyo disminuyendo donde dos durante el ella ellos en entre era eran es esa ese eso esta estan estaba este esto exacto existe existen fecha forma fue fuera fueron futuro gano ganado ganaron general gente gobierno grande grandes ha haber habia habra hace hacia han hasta hay hecho hectarea hectareas hoy informacion inicio la las le lista lo los lugar lugares mal mas mayor mayoria mejor menor menos mi mia mio mis mucho mucha muestra muestrame municipio municipios muy nada ni no nos nueve numero o ocho ocupa ocupado otro otra otros para parte partes pasado paso pasando pasto pastos peor perdida perdido perdidas perdieron perdio pero periodo pero poco por porcentaje porque posible primer primero primeros puedo puesto pueden que queda quedan quien quienes quiero quince region regiones respecto respuesta rapido saber se sea segun seguro segura seis ser serie si siempre siete sigue sin sobre solo son su sube subido subio suelo sus tal tala talado tan tanto tenia tenian territorio territorios tiempo tiene tienen tierra tierras toda todas todo todos total tres tu ultima ultimas ultimo ultimos un una uno unos usted va vale van veinte veredas vereda ver verdad vez vida viene vivo vivimos y ya zona zonas cosa cosas cuentame hablame mundo pais resumen situacion tendencia ritmo tipo cobertura coberturas comparado frente actual actualmente actualidad promedio principio comienzo mitad plan planes desarrollo alcalde alcaldia gobernacion meta metas riesgo problema problemas causa causas razon manera proporcion relacion veces mes meses dia dias siglo punto puntos evolucion historia satelite mapa mapas grafica semaforo hectarias ectareas ganaderia ganado agua rio rios palma mineria minas arroz paramo paramos sabana sabanas manglar manglares selva monte montana arboles vegetacion natural naturales naturaleza pueblo pueblos ciudad ciudades cafe coca papa cana platano banano maiz cacao aguacate yuca humedal humedales cienaga cienagas laguna lagunas nevado nevados glaciar glaciares`.split(/\s+/));

function lugares(tk, txt, ranking) {
  const I = indice(), m = [], usado = tk.map(() => false), ante = (k, ...p) => p.includes(tk[k]?.l);
  const muniDe = k => (ante(k - 1, 'de', 'del') && ante(k - 2, 'municipio')) || ante(k - 1, 'municipio');
  for (let k = 0; k < tk.length; k++) {
    if (usado[k]) continue;
    for (let n = Math.min(largo, tk.length - k); n; n--) {
      const s = tk.slice(k, k + n).map(t => t.l).join(' '), ids = I.get(s); if (!ids) continue;
      const may = tk.slice(k, k + n).some((t, q) => k + q > 0 && t.l.length > 2 && /^\p{Lu}/u.test(t.o));
      if (COMUN.has(s) && !may && !muniDe(k)) { if (!(s === 'meta' && ante(k - 1, 'el', 'del'))) continue; }
      if (s === 'andes' && ante(k - 1, 'los')) continue;
      if (s === 'valle' && ante(k + n, 'de', 'del') && !ante(k + n + 1, 'cauca')) continue;
      m.push({ ids: [...ids], a: k, b: k + n, s, varios: s === 'eje cafetero' }); for (let q = k; q < k + n; q++) usado[q] = true; k += n - 1; break;
    }
  }
  // «Granada, Meta» o «San Pablo de Nariño»: el departamento que sigue al municipio dice cuál es.
  for (let q = 0; q < m.length - 1; q++) {
    const M = m[q], N = m[q + 1], dep = N.ids.find(i => i[0] === 'D'), hueco = tk.slice(M.b, N.a).map(t => t.l);
    if (!dep || hueco.length > 3 || hueco.some(h => !['de', 'del', 'en', 'el', 'la', 'departamento'].includes(h))) continue;
    const c = [...new Set(M.ids.concat(M.s === 'colombia' ? ['41206'] : []))].filter(i => T(i)?.nivel === 'mun' && T(i).dc === dep.slice(1));
    if (c.length) { M.ids = c; m.splice(q + 1, 1); }
  }
  for (const M of m) {
    if (M.varios) continue;
    if (M.s === 'colombia' && M.ids.includes('CO')) { M.ids = [muniDe(M.a) && !ranking ? '41206' : 'CO']; continue; }
    const d = M.ids.filter(i => i[0] === 'D'), u = M.ids.filter(i => T(i).nivel === 'mun' && !T(i).ind);
    if (d.length && M.ids.length > 1) M.ids = muniDe(M.a) && u.length ? u : d; else if (u.length && u.length < M.ids.length) M.ids = u;
  }
  const sin = tk.map((t, k) => usado[k] ? '_' : t.l), tx = ` ${sin.join(' ')} `;
  if (/\bcuencas?\b/.test(tx) && ZONAS.length && !ranking) {
    const k = tk.findIndex(t => t.l === 'cuenca'), r = tk.slice(k + 1).map(t => t.l), i0 = r.findIndex(w => !['de', 'del', 'la', 'el', 'los', 'rio', 'hidrografica'].includes(w));
    if (k >= 0 && i0 >= 0) for (let n = 4; n; n--) { const w = r.slice(i0, i0 + n); if (w.length < n) continue; const c = ZONAS.filter(z => z.tipo === 'cuenca' && w.every(x => limpia(z.m).split(' ').includes(x))); if (c.length) { const e = c.filter(z => [w.join(' '), 'rio ' + w.join(' ')].includes(limpia(z.m))); return { m: [{ ids: (e.length ? e : c.slice(0, 8)).map(z => z.id), s: w.join(' '), a: k, b: k + 1 + i0 + n }], usado: usado.map((u, q) => u || q >= k && q < k + 1 + i0 + n) }; } }
  }
  if (ZONAS.length) for (const [re, r, b] of REG) { const e = re.exec(txt); if (e) { const id = /\bbioma\b/.test(txt) ? b : r, a = txt.slice(0, e.index).trim().split(' ').filter(Boolean).length, n = e[0].split(' ').length; if (!usado.slice(a, a + n).some(Boolean) && T(id)) { m.push({ ids: [id], a, b: a + n, s: e[0] }); for (let q = a; q < a + n; q++) usado[q] = true; } } }
  if (/\b(aqui|mi (municipio|territorio|pueblo|region|departamento)|donde vivo|nuestro municipio)\b/.test(txt) && !m.length) m.push({ ids: ['*'], a: 0, b: 0, s: 'mi territorio' });
  m.sort((a, b) => a.a - b.a); const otros = m.filter(M => M.ids[0] !== 'CO'); if (otros.length && otros.length < m.length && !/\b(compar|frente|pais|nacional|versus|vs)\b/.test(txt)) return { m: otros, usado };
  return { m, usado };
}
// Nombre mal escrito o incompleto: se busca el más parecido entre los que siguen a «en», «de» o «municipio».
function parecido(tk, usado) {
  for (let k = 1; k < tk.length; k++) {
    if (usado[k] || VOC.has(tk[k].l) || /^\d+$/.test(tk[k].l) || tk[k].l.length < 4 || TEMAS.some(([re]) => re.test(` ${tk[k].l} `))) continue;
    let p = k - 1; while (p > 0 && ['el', 'la', 'los', 'las', 'san', 'santa', 'puerto', 'villa'].includes(tk[p].l)) p--;
    if (!['en', 'de', 'del', 'municipio', 'departamento', 'a', 'con', 'entre', 'y', 'perdio', 'gano', 'tiene', 'hay'].includes(tk[p].l)) continue;
    const mejor = [];
    for (let a = p + 1; a <= k; a++) for (let n = Math.min(4, tk.length - a); n >= k - a + 1; n--) {
      const s = tk.slice(a, a + n).map(t => t.l).join(' '), tope = s.length < 5 ? 0 : s.length < 8 ? 1 : s.length < 13 ? 2 : 3;
      for (const [nom, ids] of indice()) { const d = lev(s, nom, tope); if (d <= tope) mejor.push({ d: d / s.length, n, ids, nom, a, b: a + n }); }
    }
    if (mejor.length) { mejor.sort((x, z) => x.d - z.d || z.n - x.n); const M = mejor[0]; return { M: { ids: M.ids.filter(i => T(i).nivel !== 'mun' || !T(i).ind), a: M.a, b: M.b, s: M.nom, corr: true } }; }
    const s = tk[k].l, ini = [...indice()].filter(([nom]) => nom.split(' ').includes(s)).flatMap(e => e[1]).filter(i => !T(i).ind); if (ini.length && ini.length <= 8) return { M: { ids: [...new Set(ini)], a: k, b: k + 1, s } };
    if (/^\p{Lu}/u.test(tk[k].o) || ['en', 'municipio'].includes(tk[p].l)) return { falta: tk[k].o };
  }
  return {};
}

/* ---------- temas ---------- */
const OTRO = 'otro';
const TEMAS = [
  [/\bhumedal(es)? de(l)? paramos?\b/, '2.8'], [/\bbosques? inundab?(les?|dos?)\b/, '1.3'], [/\bmanglar(es)?\b/, '1.2'], [/\b(sub)?paramos?\b|\bfrailejon(es)?\b/, '2.7'], [/\b(humedal(es)?|cienagas?|pantanos?|turberas?)\b/, '2.1'], [/\bsabanas?\b/, '2.2'],
  [/\bpalmas?( de aceite| africana| aceitera)?\b|\bpalmeras?\b|\bpalmicultor\w*/, '3.2'], [/\barro(z|cer\w*)\b/, '3.5'], [/\b(bananos?|platanos?|bananer\w*|plataner\w*)\b/, '3.3'], [/\b(pinos?|eucaliptos?|plantacion(es)? forestal(es)?|teca)\b/, '3.1'],
  [/\bminer(ia|os?|as?)\b|\bminas?\b|\boro\b/, '4.3'], [/\b(ciudad(es)?|urban\w*|cascos? urbanos?|zonas? construidas?|pueblos?|construccion(es)?|infraestructura)\b/, '4.2'], [/\b(paneles|parques?|granjas?) solar(es)?\b|\benergia solar\b/, '4.6'], [/\b(playas?|dunas?|arenales)\b/, '4.1'],
  [/\b(nevados?|glaciar(es)?|nieves?|hielo)\b/, '5.3'], [/\b(piscicultura|piscicola|acuicultura|estanques?|truchas?|tilapias?|camaron(es)?)\b/, '5.2'],
  [/\b(vegetacion natural|naturaleza|coberturas? natural(es)?|areas? natural(es)?|ecosistemas?)\b/, 'N'], [/\b(area transformada|antropic[oa]s?)\b/, 'A'],
  [/\b(suelo desnudo|sin vegetacion)\b/, '4'], [/\b(aguas?|rios?|lagunas?|lagos?|embalses?|represas?|quebradas?)\b/, '5'],
  [/\b(deforest\w*|tala[rs]?|talad[oa]s?|talaron|talo|talan|desmont\w*)\b/, '1', 'def'], [/\b(bosques?|selvas?|montes?|montanas?|arbol(es)?|reforest\w*)\b/, '1'],
  [/\bcafe(tal(es)?|ter[oa]s?)?\b/, '3.4', 'cafe'], [/\b(coca|papa|cana|maiz|cacao|aguacates?|yuca|frijol|algodon|soya|sorgo|flores|hortalizas|frutales|citricos|tabaco|fique|cebolla|tomate|pina|mango|marihuana|cannabis)\b/, '3', 'cult'],
  [/\b(ganad\w*|vacas?|reses|potreros?|pasto(s)?|pastizal(es)?)\b/, '3', 'past'], [/\b(agricultura|agricolas?|agropecuari[oa]s?|cultivos?|sembrad[oa]s?|siembras?)\b/, '3'],
];
const NOTA = {
  def: 'Aquí la deforestación se mide como la pérdida neta de bosque. No es la cifra oficial: esa la produce el Ideam, con otro método.',
  cafe: 'MapBiomas no tiene una clase para el café. Casi siempre queda dentro de «mezcla de cultivos y pastos» y, si tiene mucha sombra, puede aparecer como bosque. No puedo decirte cuánto café hay; esto es lo más cercano.',
  cult: 'MapBiomas no separa ese cultivo. Lo más cercano es el grupo completo de cultivos y pastos.',
  past: 'MapBiomas no separa bien los potreros de los cultivos en todo el país, así que van juntos en un solo grupo.',
};
function temasDe(tx) {
  const r = []; let s = tx;
  for (const [re, q, nota] of TEMAS) { const g = new RegExp(re, 'g'); let e; while ((e = g.exec(s))) { r.push({ q, nota, p: e.index, w: e[0] }); s = s.slice(0, e.index) + '#'.repeat(e[0].length) + s.slice(e.index + e[0].length); } }
  r.sort((a, b) => a.p - b.p); return r.filter((x, k) => r.findIndex(z => z.q === x.q) === k);
}

/* ---------- años ---------- */
const NUM = { un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, doce: 12, quince: 15, veinte: 20, 'veinticinco': 25, treinta: 30, cuarenta: 40 };
const num = s => /^\d+$/.test(s ?? '') ? +s : NUM[s];
function anios(tx) {
  const Y = [...tx.matchAll(/\b(1[89]\d\d|20\d\d|21\d\d)\b/g)].map(m => ({ y: +m[1], p: m.index })), N = '(\\d+|' + Object.keys(NUM).join('|') + ')', r = {}; let e;
  const cab = v => Math.max(0, Math.min(ULT, v - Y0));
  const fuera = Y.filter(v => v.y < Y0 || v.y > Y1).map(v => v.y); if (fuera.length) r.fuera = fuera;
  if (Y.length >= 2) { const a = Math.min(...Y.map(v => v.y)), b = Math.max(...Y.map(v => v.y)); if (a !== b) return { ...r, i: cab(a), j: cab(b) }; }
  if (Y.length) {
    const v = Y[0], ant = tx.slice(0, v.p).trim().split(' ').slice(-3).join(' ');
    if (/\b(desde|a partir de|despues de|desde el|desde el ano)$/.test(ant)) return { ...r, i: cab(v.y), j: ULT };
    if (/\b(hasta|antes de|hasta el)$/.test(ant)) return { ...r, i: 0, j: cab(v.y) };
    return { ...r, uno: cab(v.y) };
  }
  if ((e = new RegExp(`\\bultim[oa]s? ${N} (anos|decadas?)\\b`).exec(tx)) || (e = new RegExp(`\\b(?:hace|en) ${N} (anos|decadas?)\\b`).exec(tx))) { const n = num(e[1]) * (e[2][0] === 'd' ? 10 : 1); return { ...r, i: Math.max(0, ULT - n), j: ULT, corto: n > ULT ? n : undefined }; }
  if (/\bultimo ano\b/.test(tx)) return { ...r, i: ULT - 1, j: ULT }; if (/\bultimo quinquenio\b/.test(tx)) return { ...r, i: ULT - 5, j: ULT };
  if (/\bultima decada\b|\bultimos anos\b|\brecient/.test(tx)) return { ...r, i: ULT - 10, j: ULT };
  if (/\b(toda la serie|desde siempre|desde el (principio|comienzo|inicio)|historic\w*|toda la historia|en total)\b/.test(tx)) return { ...r, i: 0, j: ULT };
  return r;
}

/* ---------- intención ---------- */
const PIERDE = /\b(perdi\w*|perdid\w*|pierd\w*|disminu\w*|baj(o|aron|ado|a|an|ando)|reduc\w*|redujo|redujeron|desaparec\w*|deforest\w*|tala\w*|acab\w*|menguo|encog\w*)\b/, GANA = /\b(gan(o|aron|ado|a|an|ando)|aument\w*|crec\w*|sub(io|ieron|ido|e|en|iendo)|expand\w*|recuper\w*|avanz\w*|increment\w*)\b/, CAMBIA = /\b(cambi\w*|vari\w*|transform\w*|paso|pasado|evolucion\w*)\b/;
const FUERA = [
  [/\b(incendios?|fuegos?|quemas?|quemad[oa]s?)\b/, 'Este visor no tiene datos de incendios. MapBiomas tiene un módulo aparte para eso, MapBiomas Fuego, en su plataforma.', 'https://plataforma.mapbiomas.org/projects/mapbiomas/colombia'],
  [/\b(calidad del agua|potable|contamina\w*|acueductos?|caudal(es)?)\b/, 'Estos datos solo miden cuánta superficie de agua se ve desde el satélite. No dicen nada sobre su calidad, su caudal ni su uso. Pregunta por eso a la autoridad ambiental de tu región o al Ideam.'],
  [/\b(clima|lluvias?|temperatura|sequias?|inundacion(es)?)\b/, 'Este visor no tiene datos del clima. Los produce el Ideam.', 'https://www.ideam.gov.co'],
  [/\b(poblacion|habitantes|personas viven|pobreza|censo)\b/, 'Este visor no tiene datos de población. Los produce el DANE.', 'https://www.dane.gov.co'],
  [/\b(animales|fauna|especies|jaguar(es)?|aves|biodiversidad)\b/, 'Este visor no tiene datos de animales ni de especies. Puedes buscarlos en el SiB Colombia.', 'https://biodiversidad.co'],
  [/\b(carbono|emisiones|co2)\b/, 'Este visor no calcula carbono ni emisiones.'],
  [/\b(precios?|cuesta|vale la hectarea|avaluo|cosecha|toneladas|rendimiento)\b/, 'Estos datos miden el área, no precios ni producción.'],
  [/\b(alcalde|alcaldesa|gobernador|gobernadora|presidente|concejal|elecciones|partido)\b/, 'Este visor no evalúa personas ni gobiernos. Puedes ver el cambio por periodo de gobierno en «Para decidir», pero esos datos no muestran quién causó un cambio.'],
];
const GLOS = [
  [/\b(vaiven|ruido)\b/, 'El vaivén', 'Es la variación normal de los datos: suben y bajan un poco cada año aunque en el terreno no pase nada, por las nubes, la luz o la época. El visor compara cada cambio con ese vaivén.'],
  [/\b(semaforo|solid[oa]|solidez|indicativo|luz verde|luz amarilla|luz roja|no concluyente|firme)\b/, 'El semáforo', `Dice qué tan seguro es un dato, no si el cambio es bueno o malo. Verde: ${minus(FIR.firme.d)} Amarillo: ${minus(FIR.cuidado.d)} Rojo: ${minus(FIR.nocon.d)}`],
  [/\bhectareas?\b/, 'Una hectárea', 'Es un cuadro de 100 por 100 metros: 10.000 metros cuadrados. Una cancha de fútbol mide cerca de 0,7 hectáreas.'],
  [/\bmap ?biomas\b/, 'MapBiomas', `Es una red de organizaciones que clasifica imágenes de satélite para saber qué cubre la tierra cada año. En Colombia la lidera la Fundación Gaia Amazonas. Este visor usa su ${COLECCION.nombre}, pero no es un producto oficial de MapBiomas.`],
  [/\b(mosaico|mezcla de cultivos)\b/, 'La mezcla de cultivos y pastos', CLASES['3.4'][2]],
  [/\b(transicion(es)?)\b/, 'Una transición', 'Es el área que pasó de una cobertura a otra entre dos años. Por ejemplo, de bosque a cultivos y pastos.'],
  [/\b(puntos porcentuales|punto porcentual)\b/, 'Un punto porcentual', 'Es la diferencia entre dos porcentajes. Si el bosque pasa de 40 % a 38 % del municipio, bajó 2 puntos porcentuales.'],
  [/\b(deforestacion)\b/, 'La deforestación', 'Es la conversión de bosque en otra cobertura por acción humana. Este visor muestra la pérdida neta de bosque, que no dice la causa. La cifra oficial la produce el Ideam.'],
];
function intencion(tx, a, tm) {
  if (/\b(prioridad(es)?|prioritari[oa]s?|priorizar|actuar|urgentes?|urgencia|por donde (empezar|empiezo))\b/.test(tx)) return 'prioridad';
  const h = re => re.test(tx), sup = h(/\b(mas|menos|mayor(es)?|menor(es)?|peor(es)?|mejor(es)?|encabeza\w*|primer[oa]s?)\b/), donde = h(/\b(municipios?|departamentos?|cuencas?|regiones|region|biomas?|lugar(es)?|sitios?|partes?|zonas?)\b/);
  if (h(/\bcuant[oa]s (municipios|departamentos|cuencas)\b/)) return 'contar';
  if (h(/\b(que|cual) (puesto|lugar|posicion)\b.*\b(ocupa|tiene|esta|queda)\b|\ben que (puesto|posicion)\b/)) return 'puesto';
  if (sup && (h(/\b(que|cual|cuales|top|lista|cuales son)\b/) && donde || h(/\bdonde\b/) || h(/\b(municipios?|departamentos?|cuencas?|regiones|lugares) (con|que|donde)\b/) || h(/\btop\b/))) return 'ranking';
  if (h(/\b(que|cuales) (municipios?|departamentos?|cuencas?|regiones)\b/) && (h(PIERDE) || h(GANA) || h(CAMBIA))) return 'ranking';
  if (h(/\bdonde (hay|esta|estan|queda|quedan|existe\w*|se (concentra|encuentra|perdio|taló)\w*|perdio|gano|crecio|aumento|disminuyo|(se )?(crece|aumenta|disminuye|baja|sube|acaba|pierde|reduce))\b/) && tm.length) return 'ranking';
  if (h(/\b(por que|porque|quien|quienes|causas?|causo|culpa\w*|responsables?|culpables?|razon|debe a|legal(es)?|ilegal(es)?|permisos?)\b/)) return 'causa';
  if (a.fuera?.some(v => v > Y1) || h(/\b(habra|quedara\w*|futuro|proyecci\w*|pronostic\w*|predic\w*|va a (pasar|quedar|haber|ser)|cuando se (acab|termin|pierd)\w*|seguira|en \w+ anos mas|dentro de)\b/)) return 'futuro';
  if (h(/\b(que (es|son|significan?|quiere decir)|definicion|define|explicame)\b/) && !h(/\bque es lo que\b/) && !h(PIERDE) && (GLOS.some(g => g[0].test(tx)) || tm.length)) return 'definir';
  if (h(/\b(en que se (convirti|transform)\w*|se (convirti|transform)\w*|convertid\w*|reemplaz\w*|pas(o|aron) (de|a ser|del)|que habia antes|de donde (salio|viene)|a costa de)\b/)) return 'transicion';
  if (h(/\b(mas rapido|mas lento|aceler\w*|fren\w*|tendencia|ritmo|empeor\w*|mejorando|sigue (bajando|perdiendo|subiendo|creciendo|aumentando|disminuyendo)|va (bien|mal)|velocidad)\b/)) return 'rumbo';
  if (h(/\b(confiables?|confianza|confiar|segur[oa]s?|cierto|verdad|creer|exact\w*|precis\w*|certeza|error(es)?|fiables?|valid[oa]s?)\b/)) return 'confianza';
  if (!tm.length && h(/\b(que|cual|como|resumen|cuenta\w*|hablame|informacion|dime|muestra\w*|situacion|historia)\b/)) return 'resumen';
  if (h(PIERDE) || h(GANA) || h(CAMBIA)) return 'cambio';
  if (h(/\b(hay|habia|tiene\w*|tenia\w*|queda\w*|existe\w*|ocupa\w*|cubre\w*|cuant[oa]s?|que tanto|que (parte|porcentaje)|area|extension)\b/)) return 'hay';
  return tm.length ? 'cambio' : 'resumen';
}

/* ---------- interpretar ---------- */
export function interpretar(texto, ctx = null, aca = 'CO', fija = null) {
  const tk = trozos(texto), txt = tk.map(t => t.l).join(' '), P = { texto, notas: [], temas: [] };
  if (!tk.length) return { ...P, k: 'vacia' };
  if (/^(hola|buen[oa]s( (dias|tardes|noches))?|ayuda|gracias|como funciona( esto)?|que puedo preguntar(te)?|que sabes( hacer)?)$/.test(txt)) return { ...P, k: 'ayuda' };
  const rk = /\b(mas|menos|mayor|menor)\b/.test(txt) && /\b(que|cual|cuales|donde|top)\b/.test(txt), a = anios(` ${txt} `);
  let { m, usado } = lugares(tk, txt, rk && !/\bcuenca (del?|la)\b/.test(txt)); const mio = m.find(M => M.ids[0] === '*'); if (mio && aca === 'CO') return { ...P, k: 'cual' }; if (mio) mio.ids = [aca];
  if (fija) for (const M of m) if (M.ids.includes(fija) || M.s === 'colombia' && fija === '41206') M.ids = [fija];
  const tx = ` ${tk.map((t, k) => usado[k] ? '_' : t.l).join(' ')} `, tm = temasDe(tx); let k = intencion(tx, a, tm), sigue = /^y\b/.test(txt);
  if (!m.length) { const p = parecido(tk, usado); if (p.M) { m = [p.M]; if (fija && p.M.ids.includes(fija)) p.M.ids = [fija]; } else if (p.falta) P.falta = p.falta; }
  P.temas = tm.slice(0, 3); P.q = tm[0]?.q; if (tm[0]?.nota) P.notas.push(NOTA[tm[0].nota]);
  const f = FUERA.find(e => e[0].test(txt)); if (f && !(k === 'causa' && tm.length) && !(tm.length && /inundab/.test(txt))) return { ...P, k: 'fuera', f };
  if (/\b(veredas?|fincas?|predios?|corregimientos?|barrios?|lote|parcelas?|inspeccion)\b/.test(tx) && !/\bmuestra/.test(tx)) { P.vereda = true; }
  const amb = m.find(M => M.ids.length > 1 && !M.varios); if (amb && !P.vereda) return { ...P, k: 'elegir', ids: amb.ids, amb };
  P.ts = m.flatMap(M => M.ids); if (m.some(M => M.corr)) P.corr = m.find(M => M.corr).ids[0];
  if (P.falta && !P.ts.length && !P.vereda && k !== 'definir') return { ...P, k: 'falta' };
  if (/\b(pais|nacional|nacionalmente)\b/.test(tx) && !P.ts.length && !/\b(regiones|departamentos|municipios) del pais\b/.test(tx)) P.ts = ['CO'];
  // Lo que falte se toma de la pregunta anterior: «¿y en Pitalito?», «¿y desde 1985?», «¿es confiable?».
  if (ctx) {
    if (!P.ts.length && !['ranking', 'contar', 'prioridad'].includes(k)) { P.ts = ctx.ts ?? []; P.hered = true; }
    if (!P.ts.length && sigue) P.ts = ctx.ts ?? [];
    if (!P.q && ctx.q && (sigue || ['confianza', 'causa', 'futuro', 'rumbo', 'transicion', 'cambio', 'hay', 'ranking', 'puesto', 'contar'].includes(k))) { P.q = ctx.q; P.temas = [{ q: ctx.q }]; }
    if (sigue && ['resumen', 'hay', 'cambio'].includes(k) && ctx.k && !(PIERDE.test(tx) || GANA.test(tx)) && !(tm.length && k === 'hay' && /\bhay\b/.test(tx))) { if (!(ctx.k === 'resumen' && P.q)) k = ctx.k; else k = 'cambio'; P.dir = ctx.dir; P.uni = ctx.uni; }
    if (a.i === undefined && a.uno === undefined && ctx.i !== undefined && (sigue || ['confianza', 'causa'].includes(k) || !tm.length && !m.length)) { a.i = ctx.i; a.j = ctx.j; }
  }
  if (k === 'resumen' && P.q) k = 'cambio';
  if (a.fuera?.length && (a.i !== undefined && a.i === a.j || a.uno !== undefined) && !a.fuera.some(v => v > Y1)) return { ...P, k: 'sinanios' };
  P.k = k; P.dir ??= PIERDE.test(tx) && GANA.test(tx) ? 0 : PIERDE.test(tx) ? -1 : GANA.test(tx) ? 1 : 0; P.pct = /\b(porcentaje|proporcion|por ciento|porcentual|en relacion)\b/.test(tx) || /%/.test(texto);
  P.menos = /\b(menos|menor(es)?)\b/.test(tx); if (['ranking', 'puesto', 'contar'].includes(k) && !P.uni) P.uni = /\bdepartamentos?\b/.test(tx) && !/\bmunicipios?\b/.test(tx) ? 'dep' : /\bcuencas?\b/.test(tx) ? 'cuenca' : /\bregion(es)?\b/.test(tx) ? 'region' : /\bbiomas?\b/.test(tx) ? 'bioma' : 'mun';
  const e = /\b(?:los|las|top) (\d+|\w+) (?:primeros |primeras )?(?:municipios|departamentos|cuencas|lugares|que|con|mas)/.exec(tx) ?? /\btop (\d+)/.exec(tx); P.n = Math.max(1, Math.min(20, num(e?.[1]) || 5));
  if (a.fuera) P.fuera = a.fuera; if (a.corto) P.notas.push(`La serie empieza en ${Y0}, así que uso todos los años disponibles.`);
  if (a.uno !== undefined) { P.uno = a.uno; if (['cambio', 'ranking', 'transicion', 'contar', 'puesto', 'confianza', 'causa'].includes(k) && !(k === 'ranking' && !P.dir && !CAMBIA.test(tx))) { if (a.uno > 0) { P.i = a.uno - 1; P.j = a.uno; } else { P.i = 0; P.j = ULT; } } }
  else { P.i = a.i; P.j = a.j; }
  if (P.i === undefined) { P.i = ULT - 10; P.j = ULT; P.def = true; } if (P.i === P.j) { P.i = Math.max(0, P.j - 1); if (P.j === 0) P.j = 1; }
  if (!P.ts.length) P.ts = ['CO']; P.cam = CAMBIA.test(tx);
  if (P.ts.length > 1 && ['cambio', 'hay', 'resumen', 'confianza', 'rumbo', 'ranking'].includes(k)) P.k = 'comparar';
  if (['cambio', 'hay', 'ranking', 'puesto', 'contar', 'rumbo', 'confianza', 'futuro', 'comparar', 'causa', 'transicion', 'prioridad'].includes(P.k) && !P.q) { P.q = '1'; P.temas = [{ q: '1' }]; P.sup = true; }
  return P;
}

/* ---------- responder ---------- */
const nT = q => G[q].n, de = q => q === '1' ? 'bosque' : q === '5' ? 'agua' : minus(G[q].n), per = P => X.per(P.i, P.j), uno1 = q => G[q].pl;
const nc = t => t.nivel === 'dep' ? t.m : cto(t);
const etq = t => t.nivel === 'pais' ? 'todo el país' : t.nombre;
const LUZ = c => c.f;
function gente(t, uni) { return uni === 'dep' ? DEP : ['cuenca', 'region', 'bioma'].includes(uni) ? ZONAS.filter(z => z.tipo === uni) : t.dc ? delDep(t.dc) : MUN.filter(m => !m.ind && !m.resto); }
const NU = { mun: ['municipio', 'municipios'], dep: ['departamento', 'departamentos'], cuenca: ['cuenca', 'cuencas'], region: ['región', 'regiones'], bioma: ['bioma', 'biomas'] };
const enD = (t, uni) => uni !== 'mun' || t.nivel === 'pais' || !t.dc ? 'en el país' : t.dc === '11' ? 'en Bogotá' : `en ${T('D' + t.dc).nombre.replace('Departamento de ', '')}`;
const EJ = ['¿Cuánto bosque perdió Antioquia en los últimos 10 años?', '¿Qué municipios del Caquetá perdieron más bosque?', '¿Cuánta minería hay en el Chocó?', '¿En qué se convirtió el bosque de San Vicente del Caguán?', 'Compara Tumaco con Quibdó', '¿Dónde creció más la palma desde 2015?', '¿Cuánto páramo tiene Boyacá?', '¿Qué es la mezcla de cultivos y pastos?'];
export const EJEMPLOS = EJ;

export async function responder(texto, ctx = null, aca = 'CO', fija = null) {
  if (fija && /^[HBR]\d/.test(fija) || /cuenca|bioma|regi[oó]n|amazon[ií]a|andin|andes|caribe|orinoqu|orinoco|llanos|pac[ií]fic|costa/i.test(texto) || ctx?.ts?.some(i => T(i)?.nivel === 'zona')) await conZonas().catch(() => {});
  const P = interpretar(texto, ctx, aca, fija), R = { P, p: [], ent: [], seguir: [], tablas: [], figs: [] };
  const t = P.ts?.length ? T(P.ts[0]) : null, { q, i, j } = P;
  const lista = ids => ids.map(id => ({ id, t: T(id).nivel === 'zona' ? `${TIPOS[T(id).tipo].n} ${T(id).m}` : T(id).nombre }));
  if (P.k === 'vacia') { R.p.push('Escribe una pregunta. Por ejemplo, elige una de las de abajo.'); R.seguir = EJ.slice(0, 4); return R; }
  if (P.k === 'ayuda') { R.p.push('Pregunta por un lugar, una cobertura y unos años. Puedo decirte cuánto hay, cuánto cambió, dónde cambió más, en qué se convirtió y qué tan seguro es el dato.'); R.seguir = EJ.slice(0, 6); return R; }
  if (P.k === 'fuera') { R.p.push(P.f[1]); if (P.f[2]) R.enlace = P.f[2]; R.p.push('Sí puedo decirte cuánto cambiaron los bosques, los cultivos, el agua, las minas y otras coberturas.'); R.seguir = EJ.slice(0, 3); return R; }
  if (P.k === 'cual') { R.p.push('Todavía no has elegido un lugar. Escribe el nombre de tu municipio o departamento en la pregunta, o búscalo en «Mi territorio».'); R.sin = true; R.seguir = EJ.slice(0, 3); return R; }
  if (P.k === 'elegir') { R.p.push(`Hay varios lugares con ese nombre. ¿Cuál quieres ver?`); R.opciones = lista(P.ids).map(o => ({ ...o, a: P.amb })); return R; }
  if (P.k === 'sinanios') { R.p.push(`No hay datos de esos años. La serie de MapBiomas empieza en ${Y0} y llega hasta ${Y1}.`); R.sin = true; R.seguir = P.ts?.length ? [`¿Cuánto cambió el bosque ${T(P.ts[0]).en} desde ${Y0}?`] : EJ.slice(0, 2); return R; }
  if (P.k === 'falta') { R.p.push(`No encontré un lugar llamado «${P.falta}». Revisa cómo se escribe, o búscalo con su departamento.`); R.sin = true; R.seguir = EJ.slice(0, 3); return R; }
  if (P.vereda) { R.p.push('Estos datos llegan hasta el municipio. No puedo separar una vereda, un corregimiento ni una finca.'); if (P.ts.length && P.ts[0] !== 'CO') R.p.push(`Esto es lo que pasa en todo el municipio o departamento.`); else { R.sin = true; R.seguir = ['¿Cuánto bosque perdió Puerto Gaitán?', '¿Qué ha cambiado en Nariño?']; return R; } }
  if (P.k === 'definir') {
    const g = GLOS.find(e => e[0].test(limpia(texto))); if (g && !(P.temas[0]?.q?.includes('.') && !/mezcla|mosaico/.test(limpia(texto)))) { R.titulo = g[1]; R.p.push(g[2]); }
    else { R.titulo = nT(q); R.p.push(`${G[q].ex}${q.includes('.') ? '' : ` Es uno de los grupos en que MapBiomas reparte la tierra.`}`); const c = T('CO'); R.p.push(`En ${Y1} había ${ha(serie(c, q)[ULT])} en el país.`); R.p.push(...P.notas); R.seguir = [`¿Dónde hay más ${de(q)}?`, `¿Cuánto ha cambiado ${G[q].a} desde ${Y0}?`]; R.tema = q; }
    return R;
  }
  if (P.corr) R.corr = T(P.corr).nombre;
  if (P.sup && P.k !== 'resumen' && P.k !== 'prioridad') P.notas.push('Como no nombraste una cobertura, usé el bosque.');
  if (P.fuera && P.k !== 'futuro') P.notas.unshift(`Los datos van de ${Y0} a ${Y1}. Ajusté los años que pediste a ese rango.`);
  R.ent = [P.k === 'resumen' ? 'Resumen' : nT(q), ...(P.ts.length > 1 ? [y(P.ts.map(x => nc(T(x))))] : [mayus(P.k === 'ranking' && P.uni !== 'mun' ? 'todo el país' : etq(P.k === 'ranking' && t.dc ? T('D' + t.dc) : t))]), P.k === 'hay' || (P.k === 'ranking' && !P.dir && !P.cam) ? String(ANIOS[P.uno ?? ULT]) : P.k === 'futuro' ? 'Hacia adelante' : P.k === 'rumbo' ? `${ANIOS[ULT - 20]}–${Y1}` : `${ANIOS[i]}–${ANIOS[j]}`];
  const beta = q && G[q].beta ? ['MapBiomas marca esta clase como «en prueba» (beta). Úsala solo como indicio.'] : [], verTodo = () => { R.ir = t.id; };
  const c = t && q ? cambio(t, q, i, j) : null;
  const siguientes = () => { const o = q === '1' ? '3' : '1'; R.seguir = [...(P.k !== 'confianza' && c?.f !== 'peq' ? ['¿Ese dato es confiable?'] : []), ...(t.nivel === 'pais' ? [`¿Qué departamentos ${c?.d < 0 ? 'perdieron' : 'ganaron'} más ${de(q)}?`] : [`¿Y en todo el país?`]), ...(['1', '2', '3'].includes(q) && t.nivel !== 'pais' ? [`¿En qué se convirtió ${G[q].a.replace('los bosques', 'el bosque')}?`] : []), i !== 0 ? `¿Y desde ${Y0}?` : '¿Y en los últimos 10 años?', `¿Y ${G[o].a}?`].slice(0, 4); };

  if (P.k === 'prioridad') {
    if (!['1', '2', 'N', '2.7', '2.1', '2.2', '1.2', '2.8'].includes(q)) { P.q = '1'; } const g = P.q ?? '1', uno = t.nivel === 'mun' && !/\b(municipios|departamentos)\b/.test(limpia(texto));
    R.ent[0] = `Prioridad: ${nT(g).toLowerCase()}`; R.ent[2] = `${ANIOS[ULT - 10]}–${Y1}`;
    if (uno || t.nivel === 'zona') { const p = prioridad(t, g); R.p.push(`${mayus(cto(t))}: ${PRIO[p.k].n.toLowerCase()}. ${porque(p)}`); R.luz = p.c.f; verTodo(); R.seguir = [t.dc ? `¿Dónde hay que actuar primero en ${T('D' + t.dc).m}?` : '¿Qué departamentos tienen prioridad alta?', '¿Ese dato es confiable?']; }
    else {
      const uni = t.nivel === 'pais' && !/\bmunicipios?\b/.test(limpia(texto)) ? 'dep' : 'mun', L = uni === 'dep' ? DEP : gente(t, 'mun'), l = L.map(x => ({ t: x, p: prioridad(x, g) })), a = l.filter(e => e.p.k === 'alta').sort((u, v) => u.p.c.d - v.p.c.d), nom = x => uni === 'dep' ? x.m : t.nivel === 'pais' ? x.nombre : cto(x);
      R.p.push(a.length ? `${a.length > 1 ? '' : 'Solo '}${a.length} de ${L.length} ${NU[uni][1]} ${enD(t, uni)} ${a.length > 1 ? 'tienen prioridad alta. Los que más hectáreas perdieron son' : 'tiene prioridad alta:'} ${y(a.slice(0, 4).map(e => `${nom(e.t)} (${haS(e.p.c.d)})`))}.` : `Ningún ${NU[uni][0]} ${enD(t, uni)} tiene prioridad alta.`);
      if (a.length) R.tablas.push({ cab: ['Lugar', 'Cambio', '%', 'Dato'], filas: a.slice(0, 10).map((e, k3) => [`${k3 + 1}. ${nom(e.t)}`, haS(e.p.c.d), pctS(e.p.c.pct), { f: e.p.c.f }]) });
      R.lugares = a.slice(0, 5).map(e => ({ id: e.t.id, t: nom(e.t) })); R.mapa = { dc: t.dc ?? '', g }; R.seguir = [uni === 'dep' ? '¿Qué municipios tienen prioridad alta?' : `¿Qué municipios perdieron más bosque${t.dc ? ' en ' + t.m : ''}?`];
    }
    P.notas.push('Prioridad alta: pérdida firme que empezó o se aceleró en los últimos diez años, o que superó el 10 % de lo que había. Es un criterio de este visor.');
  }
  if (P.k === 'resumen') { R.p.push(X.composicion(t, ULT)); R.hz = hallazgos(t, 4); verTodo(); R.seguir = [`¿Cuánto cambió el bosque?`, '¿Dónde se perdió más bosque?', '¿El bosque se pierde más rápido que antes?', ...(i ? [`¿Y desde ${Y0}?`] : [])]; }
  if (P.k === 'cambio') {
    let s = X.frase(t, q, i, j); if (P.dir < 0 && c.d > 0 && c.f !== 'nocon' && c.f !== 'peq') s = 'En el saldo no hubo pérdida, sino aumento. ' + s; if (P.dir > 0 && c.d < 0 && c.f !== 'nocon' && c.f !== 'peq') s = 'En el saldo no hubo aumento, sino pérdida. ' + s;
    R.p.push(s); R.luz = LUZ(c); if (c.f !== 'peq') R.figs.push(X.figTema(q, t, i, j)); if (P.uno !== undefined) P.notas.push(P.uno ? `Comparé el mapa de ${ANIOS[i]} con el de ${ANIOS[j]}. En un solo año pesa mucho el vaivén de los datos.` : `La serie empieza en ${Y0}: no hay un año anterior para comparar.`);
    if (P.dir && ['1', '2', '3'].includes(q) && c.f !== 'peq') { await conTrans(t).catch(() => {}); const m = hayTrans(t, i, j); if (m) { let p = 0, n = 0; for (const [k2, x] of Object.entries(m)) if (k2[0] !== k2[1]) { if (k2[0] === q) p += x; if (k2[1] === q) n += x; } if (p >= 50 || n >= 50) R.p.push(`Ese es el saldo. En el mismo periodo se perdieron ${ha(p)} y se ganaron ${ha(n)} en otros sitios.`); } }
    if (P.def && !P.hered) P.notas.push(`Como no dijiste los años, usé los últimos diez.`); verTodo(); siguientes();
  }
  if (P.k === 'hay') {
    const k2 = P.uno ?? (P.def ? ULT : j), v = serie(t, q)[k2], pt = parte(t, q, k2);
    R.p.push(v < 0.5 ? `MapBiomas no registra ${de(q)} ${t.en} en ${ANIOS[k2]}.` : `En ${ANIOS[k2]} había ${ha(v)} de ${G[q].n.toLowerCase()} ${t.en}. ${pt >= 1 ? `Es el ${n1(pt)} % ${t.nivel === 'pais' ? 'del país' : t.nivel === 'mun' && !t.ind && !t.resto ? 'del municipio' : t.nivel === 'dep' ? 'del departamento' : 'de ese territorio'}.` : 'Es menos del 1 % del territorio.'}`);
    if (v >= 0.5 && v < 50) R.p.push('Es un área muy pequeña para medirla bien desde un satélite.');
    if (v >= 50 && k2 === ULT) { const d = cambio(t, q, ULT - 10, ULT); R.p.push(`Frente a ${ANIOS[ULT - 10]}: ${haS(d.d)} (${pctS(d.pct)}).`); R.luz = LUZ(d); R.figs.push(X.figTema(q, t, 0, ULT)); }
    verTodo(); R.seguir = [t.nivel === 'pais' ? `¿Dónde hay más ${de(q)}?` : `¿Dónde hay más ${de(q)} en el país?`, `¿Cuánto cambió ${G[q].a.replace('los bosques', 'el bosque')} desde ${Y0}?`, ...(t.nivel !== 'pais' ? ['¿Y en todo el país?'] : [])];
  }
  if (P.k === 'confianza') {
    R.p.push(FIR[c.f].l + '. ' + FIR[c.f].d); if (c.f !== 'peq') { const g = rango(t, q, i, j); R.p.push(`${mayus(G[q].a)} ${t.en}: ${haS(c.d)} ${per(P)}. El vaivén normal de esta serie es de unas ${n0(vaDe(t, q))} hectáreas, así que el cambio equivale a ${n1(Math.abs(c.d) / Math.max(vaDe(t, q), 0.5))} veces ese vaivén.${g ? ` Al mover un año las fechas, el resultado conserva el sentido en ${g.igual} de ${g.n} cuentas, entre ${haS(g.min)} y ${haS(g.max)}.` : ''}`); if (g) R.figs.push(X.figRango(t, i, j)); }
    R.p.push('Que sea firme significa que el cambio se distingue del vaivén. No prueba que el mapa haya acertado: eso se confirma en el terreno.'); R.luz = LUZ(c); R.datos = true; R.seguir = ['¿Qué es el semáforo?', '¿Por qué cambió?', i ? `¿Y desde ${Y0}?` : '¿Y en los últimos 10 años?'];
  }
  if (P.k === 'causa') {
    R.p.push('Los datos no dicen quién causó un cambio, por qué ocurrió ni si fue legal. Solo muestran qué había antes y qué hay ahora.'); if (q === '4.3') R.p.push('La clase de minería tampoco separa la legal, la artesanal y la ilegal.');
    await conTrans(t).catch(() => {}); const m = hayTrans(t, i, j) ?? {}, r = ['1', '2', '3', '4', '5'].includes(q) ? Object.entries(m).filter(([k2]) => k2[0] === q && k2[1] !== q).sort((a, b) => b[1] - a[1])[0] : null;
    if (r && r[1] >= 50) R.p.push(`Lo que sí se ve: ${per(P)}, ${ha(r[1])} pasaron de ${G[q].n.toLowerCase()} a ${G[r[0][1]].n.toLowerCase()} ${t.en}.`); else if (c.f !== 'peq') R.p.push(X.frase(t, q, i, j));
    R.p.push('Para conocer la causa hacen falta visitas, documentos y testimonios. En «Para decidir» hay un borrador de derecho de petición.'); if (r) { const f = X.figFlujo(t, i, j); if (f) R.figs.push(f); } verTodo(); R.decidir = true; R.seguir = ['¿Ese dato es confiable?', `¿En qué se convirtió ${G[q].a.replace('los bosques', 'el bosque')}?`];
  }
  if (P.k === 'transicion') {
    await conTrans(t).catch(() => {}); let I = i, J = j, m = hayTrans(t, I, J); if (!m) { I = ULT - 10; J = ULT; m = hayTrans(t, I, J); if (m) P.notas.push(`MapBiomas publica este dato solo para algunos periodos. Usé ${ANIOS[I]}–${ANIOS[J]}.`); }
    const g = q[0] === 'N' || q[0] === 'A' ? '1' : q[0], llega = /\b(reemplaz\w*|que habia antes|de donde|a costa de)\b/.test(limpia(texto)) || g === '4' || g === '3' && P.temas.length < 2 && !/\bpaso|convirti/.test(limpia(texto)), otra = P.temas[1]?.q?.[0];
    if (!m) R.p.push(`MapBiomas no publica las transiciones ${t.en} para ese periodo.`);
    else {
      const l = Object.entries(m).filter(([k2]) => k2[0] !== k2[1] && k2[llega ? 1 : 0] === g).sort((a, b) => b[1] - a[1]), tot = l.reduce((s, e) => s + e[1], 0);
      if (otra && otra !== g && /[1-5]/.test(otra)) R.p.push(`${mayus(X.per(I, J))}, ${ha(m[g + otra] ?? 0)} pasaron de ${G[g].n.toLowerCase()} a ${G[otra].n.toLowerCase()} ${t.en}. En el sentido contrario fueron ${ha(m[otra + g] ?? 0)}.`);
      else if (tot < 50) R.p.push(`${mayus(X.per(I, J))} casi no hubo cambios de este tipo ${t.en}: menos de 50 hectáreas.`);
      else R.p.push(`${mayus(X.per(I, J))}, ${ha(tot)} ${llega ? `pasaron a ser ${G[g].n.toLowerCase()}` : `dejaron de ser ${G[g].n.toLowerCase()}`} ${t.en}. ${llega ? 'Antes eran' : 'Hoy son'} ${y(l.filter(e => e[1] >= 0.01 * tot).slice(0, 3).map(([k2, x]) => `${G[k2[llega ? 0 : 1]].n.toLowerCase()} (${ha(x)})`))}.`);
      if (q.includes('.')) P.notas.push(`El detalle se da por grupos. «${nT(q)}» hace parte de ${G[g].n.toLowerCase()}.`);
      R.p.push('Esta cuenta suma cambios reales y errores del mapa, así que sirve para ver hacia dónde va la tierra, no como medida exacta.'); const f = X.figFlujo(t, I, J); if (f) R.figs.push(f); R.ent[2] = `${ANIOS[I]}–${ANIOS[J]}`;
    }
    verTodo(); R.seguir = [`¿Cuánto cambió ${G[g].a.replace('los bosques', 'el bosque')}?`, '¿Por qué cambió?', ...(t.nivel !== 'pais' ? ['¿Y en todo el país?'] : [])];
  }
  if (P.k === 'rumbo') { const r = X.fraseRumbo(t, q); R.p.push(r.txt); if (['nada'].includes(r.k)) R.p.push('El cambio de los últimos diez años no se distingue del vaivén normal de los datos.'); R.luz = LUZ(r.ahora); R.figs.push(X.figCiclos(t, q, 10)); verTodo(); R.seguir = ['¿Ese dato es confiable?', `¿Y desde ${Y0}?`, ...(t.nivel !== 'pais' ? ['¿Y en todo el país?'] : [])]; }
  if (P.k === 'futuro') {
    const a = P.fuera?.find(v => v > Y1) ?? PLAN.fin, d = cambio(t, q, ULT - 10, ULT); R.ent[2] = `Hasta ${a}`; R.p.push('Nadie puede saberlo con estos datos, y este visor no hace pronósticos.');
    if (a > 2050) R.p.push('Además, ese año está demasiado lejos para hacer siquiera una cuenta sencilla.');
    else if (d.f === 'nocon' || d.f === 'peq') R.p.push(`El cambio de los últimos diez años no es concluyente, así que tampoco conviene proyectarlo.`);
    else R.p.push(`Solo como cuenta: si el ritmo de ${ANIOS[ULT - 10]}–${Y1} siguiera igual (${haS(d.anual)} por año), en ${a} habría unas ${ha(Math.max(0, d.b + d.anual * (a - Y1)))} de ${G[q].n.toLowerCase()} ${t.en}. En ${Y1} había ${ha(d.b)}.`);
    R.p.push(`En «Para decidir» puedes calcular una meta para ${PLAN.ini}–${PLAN.fin}.`); R.decidir = true; R.luz = LUZ(d); verTodo(); R.seguir = ['¿Se pierde más rápido que antes?', '¿Ese dato es confiable?'];
  }
  if (P.k === 'comparar') {
    const l = P.ts.map(T).slice(0, 10); R.comp = { ids: l.map(x => x.id), q, i, j }; const cs = l.map(x => ({ t: x, ...cambio(x, q, i, j), pt: parte(x, q, ULT) }));
    if (P.k0 === 'hay' || (!P.dir && !P.cam && /\b(tiene|hay)\b/.test(limpia(texto)))) { const o = [...cs].sort((a, b) => b.b - a.b); R.p.push(`${mayus(nc(o[0].t))} tiene más ${de(q)}: ${ha(o[0].b)}, el ${n1(o[0].pt)} % de su territorio. ${o.slice(1).map(e => `${mayus(nc(e.t))} tiene ${ha(e.b)}, el ${n1(e.pt)} %.`).join(' ')}`); }
    else { R.p.push(cs.map(e => `${mayus(nc(e.t))}: ${haS(e.d)} de ${de(q)} (${pctS(e.pct)}).`).join(' ')); const ok = cs.filter(e => e.pct !== null && (e.f === 'firme' || e.f === 'cuidado')).sort((a, b) => a.pct - b.pct); if (ok.length > 1) R.p.push(`En proporción, el cambio más bajo fue el de ${nc(ok[0].t)} y el más alto el de ${nc(ok[ok.length - 1].t)}.`); else R.p.push('Al menos uno de los cambios no es concluyente, así que no conviene ordenarlos.'); }
    R.seguir = [q === '1' ? '¿Y los cultivos y pastos?' : '¿Y los bosques?', i ? `¿Y desde ${Y0}?` : '¿Y en los últimos 10 años?'];
  }
  if (['ranking', 'puesto', 'contar'].includes(P.k)) {
    if (P.uni !== 'mun' && P.uni !== 'dep') await conZonas().catch(() => {});
    const amb = P.uni !== 'mun' ? T('CO') : P.k === 'puesto' && !/\b(pais|nacional)\b/.test(limpia(texto)) && t.dc ? T('D' + t.dc) : t.dc && P.k !== 'puesto' ? T('D' + t.dc) : T('CO'), L = gente(amb, P.uni), [n1u, nu] = NU[P.uni], lug = enD(amb, P.uni), k2 = P.uno ?? ULT, camb = P.dir !== 0 || P.cam || P.k === 'contar';
    if (P.k === 'contar') {
      const cs = L.map(x => cambio(x, q, i, j)), si = s => cs.filter(e => Math.sign(e.d) === s && (e.f === 'firme' || e.f === 'cuidado')).length, a = si(-1), b = si(1), r = cs.length - a - b;
      R.p.push(`${mayus(per(P))}, de ${n0(cs.length)} ${nu} ${lug}: ${a} perdieron ${de(q)}, ${b} ganaron y en ${r} no se puede afirmar un cambio.`); R.ent[1] = mayus(lug.replace('en ', '')); R.seguir = [`¿Qué ${nu} perdieron más ${de(q)}?`, `¿Y desde ${Y0}?`];
    } else if (P.k === 'puesto') {
      const o = L.map(x => [x, P.dir ? cambio(x, q, i, j).d * P.dir : serie(x, q)[k2]]).sort((a, b) => b[1] - a[1]), p = o.findIndex(e => e[0].id === t.id); if (p < 0) R.p.push('Para darte un puesto necesito un municipio, un departamento o una cuenca.'); else R.p.push(`${mayus(cto(t))} ocupa el puesto ${p + 1} de ${o.length} ${nu} ${lug} ${P.dir ? `en ${P.dir < 0 ? 'pérdida' : 'aumento'} de ${de(q)} ${per(P)}` : `en área de ${de(q)} en ${ANIOS[k2]}`}: ${P.dir ? haS(o[p][1] * P.dir) : ha(o[p][1])}.`); verTodo(); R.seguir = [`¿Qué ${nu} ${P.dir < 0 ? 'perdieron más' : P.dir > 0 ? 'ganaron más' : 'tienen más'} ${de(q)}?`];
    } else {
      const min = P.pct ? 500 : 0; let o, val;
      if (camb) { const s = P.dir || -1; o = L.map(x => ({ t: x, ...cambio(x, q, i, j) })).filter(e => Math.sign(e.d) === s && Math.round(e.d) !== 0 && e.a >= min && e.f !== 'peq'); val = e => P.pct ? e.pct : e.d; o.sort((a, b) => (Math.abs(val(b)) - Math.abs(val(a))) * (P.menos ? -1 : 1)); }
      else { o = L.map(x => ({ t: x, v: serie(x, q)[k2], pt: parte(x, q, k2) })).filter(e => e.v >= 1); val = e => P.pct ? e.pt : e.v; o.sort((a, b) => (val(b) - val(a)) * (P.menos ? -1 : 1)); }
      R.ent[1] = mayus(lug.replace(/^en (el )?/, ''));
      if (!o.length) R.p.push(camb ? `${mayus(per(P))}, ningún ${n1u} ${lug} tuvo ${P.dir > 0 ? 'un aumento' : 'una pérdida'} medible de ${de(q)}.` : `MapBiomas no registra ${de(q)} ${lug} en ${ANIOS[k2]}.`);
      else {
        const s = o.slice(0, P.n), f = e => camb ? (P.pct ? `${pctS(e.pct)}, ${haS(e.d)}` : `${haS(e.d)}`) : P.pct ? `${n1(e.pt)} %` : ha(e.v), nom = e => P.uni === 'mun' && amb.nivel === 'pais' ? e.t.nombre : P.uni === 'mun' ? cto(e.t) : e.t.m;
        R.p.push(`${camb ? mayus(per(P)) + ', e' : 'E'}l ${n1u}`.replace(/l (cuenca|región)/, 'n la $1').replace(/^(.*)en la (cuenca|región)/, '$1la $2') + ` ${camb ? `que ${P.menos ? 'menos' : 'más'} ${de(q)} ${P.dir > 0 ? 'ganó' : 'perdió'}` : `con ${P.menos ? 'menos' : 'más'} ${de(q)}${P.pct ? ' en proporción a su tamaño' : ''}`} ${lug} ${camb ? 'fue' : `en ${ANIOS[k2]} es`} ${nom(s[0])} (${f(s[0])}).${s.length > 1 ? ` Le ${s.length > 2 ? 'siguen' : 'sigue'} ${y(s.slice(1, 4).map(e => `${nom(e)} (${f(e)})`))}.` : ''}`);
        R.tablas.push(camb ? { cab: ['Lugar', 'Cambio', '%', 'Dato'], filas: s.map((e, k3) => [`${k3 + 1}. ${nom(e)}`, haS(e.d), pctS(e.pct), { f: e.f }]) } : { cab: ['Lugar', `Área en ${ANIOS[k2]}`, 'Parte del territorio'], filas: s.map((e, k3) => [`${k3 + 1}. ${nom(e)}`, ha(e.v), `${n1(e.pt)} %`]) });
        if (camb && s.some(e => e.f === 'nocon')) P.notas.push('Los que tienen luz roja no se distinguen del vaivén de los datos: no los uses para afirmar una pérdida o un aumento.'); if (P.pct && camb) P.notas.push(`Solo se cuentan los lugares que tenían al menos ${n0(min)} hectáreas.`);
        R.lugares = s.slice(0, 5).map(e => ({ id: e.t.id, t: nom(e) })); if (P.uni === 'mun' && !camb) P.notas.push('Solo se comparan municipios. Los territorios indígenas de Amazonas, Guainía y Vaupés se reportan aparte.');
        R.seguir = [camb ? `¿Dónde hay más ${de(q)}${amb.dc ? ` en ${amb.m}` : ''}?` : `¿Dónde se perdió más ${de(q)}${amb.dc ? ` en ${amb.m}` : ''}?`, ...(P.uni === 'mun' && amb.nivel === 'pais' ? [`¿Qué departamentos ${camb ? P.dir > 0 ? 'ganaron' : 'perdieron' : 'tienen'} más ${de(q)}?`] : []), ...(camb && i ? [`¿Y desde ${Y0}?`] : [])]; R.tema = q;
      }
    }
    if (P.def && camb) P.notas.push('Como no dijiste los años, usé los últimos diez.');
  }
  if (/\bcolombia\b/.test(limpia(texto)) && P.ts[0] === 'CO' && P.ts.length === 1 && !['ranking', 'contar'].includes(P.k)) { P.notas.push('«Colombia» es el país. También hay un municipio con ese nombre, en Huila.'); R.opciones = [{ id: '41206', t: 'Ver Colombia (Huila)' }]; }
  P.notas.push(...beta); R.notas = [...new Set(P.notas)]; R.ctx = { ts: P.ts, q: P.q, i: P.i, j: P.j, k: P.k, dir: P.dir, uni: P.uni };
  return R;
}
