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

# 1. Las unidades salen de las listas nuevas, con el número que usan las aplicaciones (IDAPP)
r("""    return Promise.all([leer(pref.sitio, AUX.m1, 'Id,Title'), leer(pref.sitio, AUX.m2, 'Id,Title,ID_M1NId'), leer(pref.sitio, AUX.m3, 'Id,Title,M1NId,M2NId'),""",
"""    var pUni = leerUnidadesNuevas();
    return Promise.all([pUni.then(function (u) { return u[0]; }), pUni.then(function (u) { return u[1]; }), pUni.then(function (u) { return u[2]; }),""")
r("""  function cargarAux() {""", """  // ---------- MAQUETA (29/12/2026): unidades de las listas nuevas de SUIGESUR ----------
  var UNI_SITIO = '/et/SUIGESUR/colaborativo', UNI_L = ['UNIDADES_M1N', 'UNIDADES_M2N', 'UNIDADES_M3N'], uniTodas = null, uniErr = '';
  function leerUnidadesNuevas() {
    var leer = function (n, sel) { return todas(location.origin + UNI_SITIO + "/_api/web/lists/getbytitle('" + encodeURIComponent(n) + "')/items?$top=5000&$select=" + sel).catch(function (e) { uniErr += n + ': ' + (e.message || e) + ' · '; return []; }); };
    return Promise.all([leer(UNI_L[0], 'Id,Title,IDAPP,ACTIVA'), leer(UNI_L[1], 'Id,Title,IDAPP,PADREAPP,ACTIVA'), leer(UNI_L[2], 'Id,Title,IDAPP,PADREAPP,M1APP,ACTIVA,FUSIONADAEN')]).then(function (r) {
      var app = function (x) { return Number(x.IDAPP) || 100000 + x.Id; }, act = function (x) { return String(x.ACTIVA || 'SI').toUpperCase() !== 'NO'; };
      uniTodas = r;
      // En el formulario solo salen las activas; las de baja siguen sirviendo para reconocer los partes antiguos
      return [r[0].filter(act).map(function (x) { return { Id: app(x), Title: x.Title }; }),
        r[1].filter(act).map(function (x) { return { Id: app(x), Title: x.Title, ID_M1NId: Number(x.PADREAPP) || null }; }),
        r[2].filter(act).map(function (x) { return { Id: app(x), Title: x.Title, M1NId: Number(x.M1APP) || null, M2NId: Number(x.PADREAPP) || null }; })];
    });
  }
  // Comprobación: ¿cada parte y cada usuario con unidad encuentran su unidad en las listas nuevas?
  function comprobarMaqueta() {
    return cargarAux().then(function (A) {
      var todas3 = (uniTodas && uniTodas[2]) || [], porApp = {};
      todas3.forEach(function (x) { porApp[Number(x.IDAPP) || 100000 + x.Id] = x; });
      var conUni = items.filter(function (t) { return t.mandoIds && t.mandoIds[2]; });
      var sinUni = conUni.filter(function (t) { return !porApp[t.mandoIds[2]]; });
      var deBaja = conUni.filter(function (t) { var x = porApp[t.mandoIds[2]]; return x && String(x.ACTIVA || 'SI').toUpperCase() === 'NO'; });
      var cambian = conUni.filter(function (t) { var x = porApp[t.mandoIds[2]]; return x && t.cadena && t.cadena[2] && sinTildes(x.Title) !== sinTildes(t.cadena[2]); });
      var el = $('#maqueta'); if (!el) return;
      el.innerHTML = '<b>MAQUETA · solo lectura</b> · unidades de ' + esc(UNI_SITIO) + ': ' + A.m1.length + ' mandos de 1.er nivel, ' + A.m2.length + ' de 2.º y ' + A.m3.length + ' unidades activas.' +
        (uniErr ? ' <span class="txt-bad">No se pudieron leer: ' + esc(uniErr) + '</span>' : '') +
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
