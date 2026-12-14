#!/bin/sh
# Batería completa de SENDERO (10/11/2026): todas las formas de entrar y los dos favoritos, para no romper lo que ya funciona.
# Uso: sh mensadef/pruebas/todas.sh   (tarda unos minutos). Falla si alguna pasada da errores o se para.
cd "$(dirname "$0")"
fallos=0
for v in "FINAL=1" "X=1" "RECORDADO=1 FINAL=1" "DISENO=nuevo" "DISENO=nuevo ADMIN=1 FINAL=1" "DISENO=pro" "DISENO=pro ADMIN=1 FINAL=1" "RECORDADO=otra" "SINPREF=1 FINAL=1" "PORTAL=1 FINAL=1" "PORTAL=1 FINAL=1 VENTANA=1" "PORTAL=1 FINAL=1 LENTO=1" "PORTAL=1 SESION=1 FINAL=1" "NOAUT=1 FINAL=1" "NOAUT=1 PORTAL=1 FINAL=1" "MINIMA=1 FINAL=1" "INICIO=sin FINAL=1" "CARGA_LENTA=1 FINAL=1" "RUB500=1 FINAL=1" "SINORG=1 FINAL=1" "XFO=1 FINAL=1" "NUEVA=1 FINAL=1" "DIAS=31 FINAL=1" "DIAS=31" "DIAS=27 FINAL=1" "CADUCIDAD=90 DIAS=31 FINAL=1" "CADUCIDAD=90 DIAS=86 FINAL=1" "CADUCIDAD=indefinida DIAS=400 FINAL=1"; do
  salida=$(env $v node bandejas.mjs 2>&1)
  if echo "$salida" | grep -q "errores: \[\]" && ! echo "$salida" | grep -q "Error"; then r=bien; else r=MAL; fallos=$((fallos+1)); fi
  echo "== $v: $r"
  echo "$salida" | grep -E "^comentarios nuevos|^referencia:|^imprimir:|^carga progresiva|^al abrir:|^acceso:|^VISTO|^estado:|visto con filtro|tecla V|leído al abrir|rúbrica:|bandera puesta|comentario:|al añadir a META|bajo el asunto|columna Firma|Sin bandera|agrupar:|plegar grupos|PUNTO|gestor por defecto|filtros: Tipo|sin células marcadas|responder en MENSADEF|o pasar o firmar|Tarea» junto al asunto|botón derecho|entrada automática|tras iniciar|^◆" | cut -c1-110 | sed 's/^/   /'
done
# Página de control de acceso en Colabora (original y protegida, ligero y verbose)
for v in "X=1" "VERBOSE=1" "PROTEGIDA=1" "PROTEGIDA=1 VERBOSE=1" "LIMITADO=1" "LIMITADO=1 PROTEGIDA=1 VERBOSE=1"; do
  salida=$(env $v node acceso.mjs 2>&1)
  if echo "$salida" | grep -q "errores: \[\]" && ! echo "$salida" | grep -q "Error"; then r=bien; else r=MAL; fallos=$((fallos+1)); fi
  echo "== acceso.mjs $v: $r"
  echo "$salida" | grep -E "Error|preparación:|tras aprobar|bloqueo →" | cut -c1-110 | sed 's/^/   /'
done
# Favorito «Firmar con SENDERO» con un Portafirmas simulado
salida=$(node firmar.mjs 2>&1)
if echo "$salida" | grep -q "errores: \[\]" && ! echo "$salida" | grep -q "Error"; then r=bien; else r=MAL; fallos=$((fallos+1)); fi
echo "== firmar.mjs: $r"
echo "$salida" | grep -E "^firmar:" | cut -c1-110 | sed 's/^/   /'
[ $fallos -eq 0 ] && echo "TODO BIEN" || { echo "$fallos PASADAS CON FALLOS"; exit 1; }
