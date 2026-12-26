#!/usr/bin/env python3
"""Prepara los límites municipales y departamentales del mapa.

Toma el archivo colombia.topo.json del paquete @john-guerra/geo-colombia 0.1.0
(licencia MIT), que simplifica el Marco Geoestadístico Nacional 2018 del DANE,
y deja solo el código y el nombre de cada unidad.

Uso:
    npm pack @john-guerra/geo-colombia@0.1.0 && tar xzf john-guerra-geo-colombia-0.1.0.tgz
    python preparar_limites.py package/data/colombia.topo.json ../datos/colombia.topo.json

Autor: Faiber Quintero Garzon. Licencia del código: MIT.
"""
import json, sys

entrada, salida = sys.argv[1:3]
t = json.load(open(entrada, encoding='utf-8'))
for objeto, codigo, nombre in (('MGN_ANM_DPTOS', 'DPTO_CCDGO', 'DPTO_CNMBR'), ('MGN_ANM_MPIOS', 'MPIO_CDPMP', 'MPIO_CNMBR')):
    for g in t['objects'][objeto]['geometries']:
        g['id'], g['properties'] = g['properties'][codigo], {'n': g['properties'][nombre]}
t['objects'] = {'dep': t['objects']['MGN_ANM_DPTOS'], 'mun': t['objects']['MGN_ANM_MPIOS']}
json.dump(t, open(salida, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print({k: len(o['geometries']) for k, o in t['objects'].items()})
