#!/bin/bash
# Entrega de una página de Colabora: cifra la copia y prueba en paralelo el original (ligero + verbose)
# y la copia cifrada (PROXY=1). Uso: entregar.sh <carpeta> [rapido|cifrar|todo]   (por defecto: todo)
#   rapido  → solo la simulación ligera del original (SOLO_LIGERO=1, si el proyecto la admite)
#   cifrar  → solo regenera la copia cifrada
#   todo    → cifra y lanza las dos simulaciones completas a la vez
set -u
cd "$(git rev-parse --show-toplevel)" || exit 2
P="${1:?Indica la carpeta del proyecto (meseins, incidentes, vsa…)}"; M="${2:-todo}"
declare -A VAR=([ceconseg]=CEC_HTML [cesion]=CES_HTML [colabora]=TAREAS_HTML [cuadrante]=CUAD_HTML [custodia]=CUS_HTML
  [incidentes]=INC_HTML [meseins]=MES_HTML [perdidas]=PER_HTML [permisos]=PERM_HTML [suigesur]=SG_HTML [vsa]=VSA_HTML [accesos]=ACC_HTML)
SIM="$P/pruebas/simulacion.mjs"; [ -f "$SIM" ] || { echo "No existe $SIM"; exit 2; }
OUT="${TMPDIR:-/tmp}/entrega-$P"; mkdir -p "$OUT"
resumen() { local f=$1; echo "── $(basename "$f" .txt): $(grep -c '✔' "$f") ✔ · $(grep -c '✘' "$f") ✘ · $(grep -E 'TODO BIEN|HAY FALLOS' "$f" | tail -1)"; grep '✘' "$f" | head -8 | cut -c1-300; grep -m3 -E 'Error|Timeout' "$f" | cut -c1-300; }
if [ "$M" = rapido ]; then SOLO_LIGERO=1 timeout 900 node "$SIM" > "$OUT/rapido.txt" 2>&1; resumen "$OUT/rapido.txt"; exit; fi
( cd "$P/proteger" && node proteger.mjs 2>&1 | tail -1 ) || exit 1
[ "$M" = cifrar ] && exit
HTML=$(ls "$P"/colabora/*.html | head -1); V=${VAR[$P]:-}
timeout 1700 node "$SIM" > "$OUT/original.txt" 2>&1 &
if [ -n "$V" ]; then env "$V=$HTML" PROXY=1 timeout 1700 node "$SIM" > "$OUT/cifrada.txt" 2>&1 & fi
wait
resumen "$OUT/original.txt"; [ -n "$V" ] && resumen "$OUT/cifrada.txt"
echo "Registros en $OUT"
