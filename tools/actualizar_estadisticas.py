#!/usr/bin/env python3
"""Actualiza data/estadisticas.json de forma ACUMULADA.

Uso:
  python3 tools/actualizar_estadisticas.py ventana.json [--modo sumar|maximo]

ventana.json es la respuesta de la API de Hostinger
(metrics/request-counts?groupBy=country&timeFrameHours=6).
 - sumar  (por defecto): suma los conteos de la ventana a los acumulados.
 - maximo: toma el mayor entre el acumulado y la ventana (para sembrar).
También actualiza las cifras de respaldo (FALLBACK) de index.html
e informa de países que no están en el mapa (GEO).
"""
import json, re, sys, datetime

ventana_path = sys.argv[1]
modo = sys.argv[3] if len(sys.argv) > 3 and sys.argv[2] == '--modo' else 'sumar'

datos = json.load(open('data/estadisticas.json', encoding='utf-8'))
acum = {c: n for c, n in datos['paises']}
# Visitas anteriores al 12-dic-2026 (antes del conteo por país), indicadas por David.
PREVIAS = int(datos.get('previas', 0))
nuevos = {x['value'].lower(): int(x['count']) for x in json.load(open(ventana_path, encoding='utf-8'))['data']}

for c, n in nuevos.items():
    acum[c] = acum.get(c, 0) + n if modo == 'sumar' else max(acum.get(c, 0), n)

paises = sorted(([c, n] for c, n in acum.items() if n > 0), key=lambda p: -p[1])
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=13)))
salida = {
    'actualizado': ahora.isoformat(timespec='seconds'),
    'fuente': 'Hostinger Analytics · solicitudes por país (acumulado, se actualiza cada 6 horas)',
    'previas': PREVIAS,
    'total': sum(n for _, n in paises) + PREVIAS,
    'paises': paises,
}
js = json.dumps(salida, ensure_ascii=False, separators=(',', ':'))
open('data/estadisticas.json', 'w', encoding='utf-8').write(js)

html = open('index.html', encoding='utf-8').read()
html = re.sub(r'var FALLBACK=\{.*?\};', lambda m: 'var FALLBACK=' + js + ';', html, count=1, flags=re.S)
open('index.html', 'w', encoding='utf-8').write(html)

geo = {g[0] for g in json.loads(re.search(r'var GEO=(\[\[.*?\]\]);', html, re.S).group(1))}
faltan = [c for c, _ in paises if c not in geo]
print(f"total={salida['total']} previas={PREVIAS} paises={len(paises)} sumado_en_esta_ventana={sum(nuevos.values())}")
print('FALTAN_EN_MAPA=' + ','.join(faltan) if faltan else 'FALTAN_EN_MAPA=ninguno')
