#!/usr/bin/env python3
"""Prepara los datos del visor «La tierra que cambia».

Lee las dos tablas de estadísticas de MapBiomas Colombia, Colección 4, y escribe
los archivos JSON que usa la página.

Uso:
    pip install pandas python-calamine
    python preparar_datos.py COBERTURA.xlsx TRANSICIONES.xlsx SALIDA/ [--comparar DATOS/]

Con --comparar se contrastan los archivos recién creados con los de otra carpeta,
por ejemplo ../datos, y se informa la mayor diferencia.

Autor: Faiber Quintero Garzon. Licencia del código: MIT.
Datos: Fundación Gaia Amazonas, MapBiomas Colombia. Se citan según sus términos de uso.
"""
import argparse, json, re, sys, unicodedata
from pathlib import Path
import pandas as pd

ANIOS = [str(a) for a in range(1985, 2026)]
QUINQUENIOS = [f'{a}_{a + 5}' for a in range(1985, 2025, 5)]
PERIODOS = QUINQUENIOS + ['2015_2025', '2014_2024', '1985_2025']   # matriz por categoría
DETALLE = ['1985_2025', '2015_2025', '2020_2025']                  # matriz por clase
CUENCA = ['unidad-hidrografica-nivel3', 'unidad-hidrografica-nivel2']
REGIONES = {'Amazonia': 'Amazonía', 'Andes': 'Andes', 'Caribe': 'Caribe', 'Orinoquia': 'Orinoquía',
            'Pacifico': 'Pacífico', 'Valles Interandinos': 'Valles interandinos'}
AQUI = Path(__file__).resolve().parent


def clase(t):
    """'3.4. Mosaico de agricultura o pasto' -> '3.4'"""
    m = re.match(r'\s*(\d(?:\.\d)?)', str(t))
    return m.group(1) if m else 'X'


def norma(t):
    return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', str(t).lower()).encode('ascii', 'ignore').decode())


def redondeo(x):
    """Un decimal por debajo de 10 ha; entero desde ahí."""
    return 0 if x <= 0 else (round(float(x), 1) if x < 10 else int(round(float(x))))


def leer(libro, hoja, columnas, numericas):
    d = libro.parse(hoja)
    d = d[d['pais'].notna()].copy()
    d.columns = [str(c) for c in d.columns]
    for c in columnas:
        d[c] = d[c].fillna('').astype(str).str.strip()
    d[numericas] = d[numericas].apply(pd.to_numeric, errors='coerce').fillna(0.0)
    return d


def cobertura(libro, hoja, columnas):
    d = leer(libro, hoja, columnas, ANIOS)
    d['q'] = d['class_level_2'].map(clase)
    d = d[~d.q.str[0].isin(['6', 'X'])]                             # se excluye «No observado»
    sumas = d.groupby(columnas + ['q'], sort=True)[ANIOS].sum()
    salida = {}
    for llave, fila in zip(sumas.index, sumas.to_numpy()):
        serie = [redondeo(x) for x in fila]
        if any(serie):
            salida.setdefault(llave[:-1], {})[llave[-1]] = serie
    return salida


def transiciones(libro, hoja, columnas):
    per = ['p' + p for p in PERIODOS]
    d = leer(libro, hoja, columnas, per)
    d['a'], d['b'] = d['class_level_2_from'].map(clase), d['class_level_2_to'].map(clase)
    d = d[~d.a.str[0].isin(['6', 'X']) & ~d.b.str[0].isin(['6', 'X'])]
    d['ab'] = d.a.str[0] + d.b.str[0]
    grupos, detalle = {}, {}
    s = d.groupby(columnas + ['ab'])[per].sum()
    for llave, fila in zip(s.index, s.to_numpy()):
        t = grupos.setdefault(llave[:-1], {p: {} for p in PERIODOS})
        for p, v in zip(PERIODOS, fila):
            if v >= 0.05:
                t[p][llave[-1]] = redondeo(v)
    pd_ = ['p' + p for p in DETALLE]
    s = d[d.a != d.b].groupby(columnas + ['a', 'b'])[pd_].sum()
    for llave, fila in zip(s.index, s.to_numpy()):
        t = detalle.setdefault(llave[:-2], {p: [] for p in DETALLE})
        for p, v in zip(DETALLE, fila):
            if v >= 1:
                t[p].append((llave[-2], llave[-1], v))
    for t in detalle.values():
        for p in DETALLE:
            t[p] = [[a, b, redondeo(v)] for a, b, v in sorted(t[p], key=lambda e: -e[2])[:8]]
    return {k: {'g': grupos[k], 'k': detalle.get(k, {p: [] for p in DETALLE})} for k in grupos}


def nombre_cuenca(n):
    n = re.sub(r'\s*\(md\)', ' (margen derecha)', n)
    n = re.sub(r'\s*\(mi\)', ' (margen izquierda)', n)
    return re.sub(r'\s+', ' ', n).strip()


def escribir(ruta, filas):
    ruta.write_text('[\n' + ',\n'.join(json.dumps(f, ensure_ascii=False, separators=(',', ':')) for f in filas) + '\n]\n', encoding='utf-8')
    print(f'{ruta.name}: {len(filas)} unidades, {ruta.stat().st_size / 1e6:.1f} MB')


def comparar(nueva, vieja):
    """Contrasta valor por valor dos carpetas de datos."""
    total, fallas = 0, 0
    for n in ('municipios', 'zonas', 'transiciones', 'transiciones-zonas'):
        a = {x['c']: x for x in json.loads((nueva / f'{n}.json').read_text(encoding='utf-8'))}
        b = {x['c']: x for x in json.loads((vieja / f'{n}.json').read_text(encoding='utf-8'))}
        mayor, cuenta, ausentes = 0.0, 0, len(set(a) ^ set(b))
        for c in set(a) & set(b):
            if a[c].get('m') != b[c].get('m'):
                ausentes += 1
            if 's' in a[c]:
                for q in set(a[c]['s']) | set(b[c]['s']):
                    for x, y in zip(a[c]['s'].get(q, [0] * 41), b[c]['s'].get(q, [0] * 41)):
                        cuenta += 1; mayor = max(mayor, abs(x - y))
            else:
                for p in set(a[c]['g']) | set(b[c]['g']):
                    x, y = a[c]['g'].get(p, {}), b[c]['g'].get(p, {})
                    for t in set(x) | set(y):
                        cuenta += 1; mayor = max(mayor, abs(x.get(t, 0) - y.get(t, 0)))
                for p in DETALLE:
                    for x, y in zip(a[c]['k'].get(p, []), b[c]['k'].get(p, [])):
                        cuenta += 1; mayor = max(mayor, abs(x[2] - y[2]))
        total += cuenta; fallas += ausentes + (mayor > 1)
        print(f'  {n}: {cuenta} valores, diferencia máxima {mayor:.2f} ha, unidades distintas {ausentes}')
    print('  total contrastado:', total, '->', 'coinciden' if not fallas else 'REVISAR')
    return fallas


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('cobertura'); ap.add_argument('transiciones'); ap.add_argument('salida')
    ap.add_argument('--comparar')
    o = ap.parse_args()
    out = Path(o.salida); out.mkdir(parents=True, exist_ok=True)
    cob, tra = pd.ExcelFile(o.cobertura, engine='calamine'), pd.ExcelFile(o.transiciones, engine='calamine')

    # Cruce entre los nombres de MapBiomas y los códigos DANE, revisado por nombre y por área.
    cruce = pd.read_csv(AQUI / 'cruce_territorios.csv', dtype=str, keep_default_na=False)
    muni = {(r.departamento_mapbiomas, r.municipio_mapbiomas): r for r in cruce.itertuples() if r.nivel == 'municipio'}
    dep = {r.departamento_mapbiomas: r for r in cruce.itertuples() if r.nivel == 'departamento'}

    # 1. País, departamentos y municipios
    pais = cobertura(cob, 'COBERTURA_PAIS', ['pais'])
    filas = [{'c': 'CO', 'm': 'Todo el país', 's': pais[('Colombia',)]}]
    s = cobertura(cob, 'COBERTURA_DEPARTAMENTO', ['departamento'])
    filas += sorted(({'c': dep[k[0]].id, 'd': dep[k[0]].nombre, 'dc': dep[k[0]].codigo_departamento, 'm': dep[k[0]].nombre, 's': v}
                     for k, v in s.items() if k[0] in dep), key=lambda r: norma(r['d']))
    s = cobertura(cob, 'COBERTURA_MUNICIPIO', ['departamento', 'municipio'])
    sin = [k for k in s if k not in muni]
    if sin:
        sys.exit(f'Hay territorios que no están en cruce_territorios.csv: {sin}')
    mm = []
    for k, v in s.items():
        r = muni[k]
        x = {'c': r.id, 'd': r.departamento, 'dc': r.codigo_departamento, 'm': r.nombre}
        if r.tipo:
            x['x'] = r.tipo
        mm.append({**x, 's': v})
    filas += sorted(mm, key=lambda r: (norma(r['d']), r['c'][0] == 'T', norma(r['m'])))
    escribir(out / 'municipios.json', filas)

    # 2. Transiciones de país, departamentos y municipios
    t = [{'c': 'CO', **v} for k, v in transiciones(tra, 'TRANS_PAIS', ['pais']).items() if k[0] == 'Colombia']
    t += [{'c': dep[k[0]].id, **v} for k, v in transiciones(tra, 'TRANS_DEPARTAMENTO', ['departamento']).items() if k[0] in dep]
    t += [{'c': muni[k].id, **v} for k, v in transiciones(tra, 'TRANS_MUNICIPIO', ['departamento', 'municipio']).items()]
    escribir(out / 'transiciones.json', t)

    # 3. Cuencas (nivel 3), biomas y regiones biogeográficas
    cu, bi = cobertura(cob, 'COBERTURA_CUENCAS', CUENCA), cobertura(cob, 'COBERTURA_BIOMA', ['bioma'])
    re_ = cobertura(cob, 'COBERTURA_REGION_BIOGEOGRAFICA', ['regiones-biogeograficas'])
    nombres = [k[0] for k in cu]; ids, z = {}, []
    for i, (k, v) in enumerate(sorted(cu.items()), 1):
        ids[('c',) + k] = c = f'H{i:03d}'
        z.append({'c': c, 'z': 'cuenca', 'm': nombre_cuenca(k[0]) + (f' ({k[1]})' if nombres.count(k[0]) > 1 else ''), 's': v})
    for i, (k, v) in enumerate(sorted(bi.items()), 1):
        ids[('b',) + k] = c = f'B{i:02d}'
        z.append({'c': c, 'z': 'bioma', 'm': k[0], 's': v})
    for i, (k, v) in enumerate(sorted((k, v) for k, v in re_.items() if k[0] in REGIONES), 1):
        ids[('r',) + k] = c = f'R{i:02d}'
        z.append({'c': c, 'z': 'region', 'm': REGIONES[k[0]], 's': v})
    escribir(out / 'zonas.json', z)
    t = []
    for letra, hoja, col in (('c', 'TRANS_CUENCAS', CUENCA), ('b', 'TRANS_BIOMA', ['bioma']), ('r', 'TRANS_REGION_BIOGEOGRAFICA', ['regiones-biogeograficas'])):
        t += [{'c': ids[(letra,) + k], **v} for k, v in transiciones(tra, hoja, col).items() if (letra,) + k in ids]
    escribir(out / 'transiciones-zonas.json', t)

    if o.comparar:
        print('Contraste con', o.comparar)
        sys.exit(1 if comparar(out, Path(o.comparar)) else 0)


if __name__ == '__main__':
    main()
