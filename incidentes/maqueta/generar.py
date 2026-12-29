#!/usr/bin/env python3
# Genera la MAQUETA de Incidentes (solo lectura) que lee las unidades nuevas de SUIGESUR:
#   ../maqueta/incidentes-maqueta.html  (original legible)  →  cifrar con: node ../proteger/proteger.mjs maqueta
# Sirve para comprobar, con los partes reales, que las listas UNIDADES_M1N / M2N / M3N de /et/SUIGESUR/colaborativo
# encajan con los números que ya guardan los partes y USUARIOS UNIDADES, sin tocar nada: no guarda ni envía correos.
# Uso: python3 incidentes/maqueta/generar.py   (desde la raíz del repositorio)
# © 2026 Cte. Alfredo Sánchez Sender. Todos los derechos reservados.
import sys, os
base = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(base, '..', 'incidentes.html'), encoding='utf-8').read()
def r(a, b):
    global s
    if s.count(a) != 1: sys.exit('No encuentro (o hay más de uno): ' + a[:90])
    s = s.replace(a, b)

# 1. Incidentes ya lee las unidades de SUIGESUR (30/12/2026); la maqueta añade la comprobación con todas las unidades
r("""  function cargarAux() {""", """  // ---------- MAQUETA: comprobación de los partes con las unidades de SUIGESUR (también las de baja) ----------
  function comprobarMaqueta() {
    var leer = function (n) { return todas(location.origin + UNI_SITIO + "/_api/web/lists/getbytitle('" + encodeURIComponent(n) + "')/items?$top=5000&$select=Id,Title,IDAPP,ACTIVA").catch(function () { return []; }); };
    return Promise.all([cargarAux(), leer(UNI_L[2])]).then(function (r) {
      var A = r[0], porApp = {};
      r[1].forEach(function (x) { porApp[Number(x.IDAPP) || 100000 + x.Id] = x; });
      var conUni = items.filter(function (t) { return t.mandoIds && t.mandoIds[2]; });
      var sinUni = conUni.filter(function (t) { return !porApp[t.mandoIds[2]]; });
      var deBaja = conUni.filter(function (t) { var x = porApp[t.mandoIds[2]]; return x && String(x.ACTIVA || 'SI').toUpperCase() === 'NO'; });
      var cambian = conUni.filter(function (t) { var x = porApp[t.mandoIds[2]]; return x && t.cadena && t.cadena[2] && sinTildes(x.Title) !== sinTildes(t.cadena[2]); });
      var el = $('#maqueta'); if (!el) return;
      el.innerHTML = '<b>MAQUETA · solo lectura</b> · unidades de ' + esc(UNI_SITIO) + (uniFuente === 'SUIGESUR' ? '' : ' <span class="txt-bad">(no se pudieron leer: usa las de IGE)</span>') + ': ' + A.m1.length + ' mandos de 1.er nivel, ' + A.m2.length + ' de 2.º y ' + A.m3.length + ' unidades activas.' +
        '<br>Partes con unidad: <b>' + conUni.length + '</b> · la encuentran: <b>' + (conUni.length - sinUni.length) + '</b>' +
        (sinUni.length ? ' · <span class="txt-bad">NO la encuentran: ' + sinUni.length + ' (nº ' + esc(sinUni.slice(0, 15).map(function (t) { return t.id; }).join(', ')) + (sinUni.length > 15 ? '…' : '') + ')</span>' : '') +
        (deBaja.length ? ' · apuntan a una unidad de baja: ' + deBaja.length : '') + (cambian.length ? ' · con el nombre corregido en la lista nueva: ' + cambian.length : '') +
        '<br><span class="small">Aquí no se guarda nada ni se envían correos: sirve para comprobar que las listas nuevas encajan antes de pasar las aplicaciones a ellas.</span>';
    });
  }
  function cargarAux() {""")
# 2. Solo lectura: nada se escribe ni se envía
r("""  function enviarSP(url, cuerpo, sinPermiso, extra) {""", """  function enviarSP(url, cuerpo, sinPermiso, extra) {
    if (!/\\/_api\\/contextinfo/.test(url)) return Promise.reject(new Error('MAQUETA: es solo de lectura, no se guarda nada ni se envían correos'));""")
# 3. Banda de la maqueta y comprobación al cargar
r("""  cargar().then(function () { if (esAdmin && cargadoEn) cargarAccesos().then(render); });""",
"""  cargar().then(function () { if (cargadoEn) comprobarMaqueta(); });""")
r("""<nav class="tabs" id="tabs"></nav>""", """<div id="maqueta" class="aviso" style="border-left:6px solid #b8962e">MAQUETA · solo lectura · comprobando las unidades nuevas…</div>
  <nav class="tabs" id="tabs"></nav>""")
r("""<h1>INCIDENTES DE SEGURIDAD EN INSTALACIONES · IGE</h1>""", """<h1>MAQUETA · INCIDENTES DE SEGURIDAD · UNIDADES NUEVAS</h1>""")
s = s.replace("var VERSION = '", "var VERSION = 'MAQUETA ", 1)
os.makedirs(base, exist_ok=True)
open(os.path.join(base, 'incidentes-maqueta.html'), 'w', encoding='utf-8').write(s)
print('Maqueta generada: incidentes/maqueta/incidentes-maqueta.html')
