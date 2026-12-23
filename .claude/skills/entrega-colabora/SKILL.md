---
name: entrega-colabora
description: Trabajo rápido en las páginas de Colabora de este repositorio (MESEINS, Incidentes, VSA, Pérdidas, CECONSEG, Cesión, Cuadrante, Custodia, Permisos, SUIGESUR, Tareas Colabora). Usar al empezar cualquier cambio en una de ellas: cómo localizar el código en el HTML grande sin leerlo entero, cómo editar sin romper, y la entrega completa (copia cifrada, simulación ligera + verbose + PROXY=1 en paralelo, README, PENDIENTES, commit, push, envío).
---

# Entrega rápida en Colabora

Las reglas de fondo están en `CLAUDE.md` y `SHAREPOINT.md`; esto es el **cómo hacerlo rápido** sin repetir errores.

## 1. Orientarse en segundos (no leer el HTML entero)

Cada página es un único `.html` de 10.000+ líneas. Nunca se lee entero: se busca y se lee solo el trozo.

- Versión: `grep -n "var VERSION = '" <p>/<p>.html`
- Permisos y fases: `grep -n "var p[A-Z][A-Za-z]* = function" <p>/<p>.html` (pUnidad, pSuigeVal, pNSuige…)
- Estados: `grep -n "var ES = \|var NES = \|FASE_TXT\|NFASE_TXT"`
- Columnas: `grep -n "var COLUMNAS\|var COLS_"` (añadir columna = entrada en la lista + mapeo en `aParte`/`aNec`/`aMov` + `necItem` si aplica)
- Correos: `grep -n "function avisoDe\|function avisoNec"` (plantillas `clave: { a:, cc:, unidad:, asunto:, intro: }`)
- Acciones de la ficha: `grep -n "data-acc=\"\|a === '"` (partes) · `data-nacc` (necesidades)
- Clics: un único `document.addEventListener('click'…)` por módulo; añadir el `data-…` nuevo junto a los parecidos.
- Menú: `GRUPOS_VISTA` (bloques y pestañas) y el filtro de `vistas` en `render()`.
- Configuración para todos: `cfg` en la descripción de la lista (`[CONFIG …]{json}[/CONFIG]`); guardar siempre con `Object.assign({}, cfg, cambios)`.
- Leer un trozo: `sed -n 'A,Bp' fichero | cut -c1-300` (las líneas son larguísimas: cortar siempre).

## 2. Editar sin romper

- Cambios de varias piezas: un script Python en el scratchpad con `r(viejo, nuevo)` que **comprueba que el texto aparece exactamente una vez** y aborta si no (así no se escribe nada a medias). Escribirlo con la herramienta Write, no con heredoc dentro de Bash (el filtro de seguridad bloquea heredocs complejos).
- Comprobar sintaxis al momento:
  `node -e "const s=require('fs').readFileSync('<p>/<p>.html','utf8');for(const b of s.match(/<script>([\s\S]*?)<\/script>/g))new Function(b.slice(8,-9));console.log('ok')"`
- Variables `var` usadas al cargar no pueden declararse más abajo (regla 7 de CLAUDE.md). Funciones llamadas en tiempo de ejecución sí.
- Subir `VERSION` (`AAAA-MM-DD · n`) en cada entrega.

## 3. Probar: rápido primero, completo después, todo en paralelo

Script: `.claude/skills/entrega-colabora/entregar.sh <carpeta> [rapido|cifrar|todo]`

1. `entregar.sh meseins rapido` → simulación ligera (2-3 min). Iterar aquí hasta «TODO BIEN».
2. `entregar.sh meseins` (con `run_in_background`) → cifra la copia y lanza **a la vez** el original (ligero + verbose) y la copia cifrada con `PROXY=1`. Resume ✔/✘ y los primeros fallos.
3. Mientras corre: README, PENDIENTES y commit (no esperar parado). Avisar al usuario en una línea.

Depurar un fallo de la simulación:
- El mensaje del `ok()` se corta: imprimir solo los campos que importan (`JSON.stringify([a.X, a.Y])`).
- `TimeoutError waiting for locator` → el elemento no está: imprimir `await p.textContent('#vista')` o `#estadoCarga` justo antes.
- `tab()` ya cambia de bloque del menú; una pestaña oculta para ese usuario no existe en el DOM (comprobar con `p.$`, no con `tab`).
- `locator('tr', { hasText })…first()` coge la **primera** tabla que lo contenga: cuidado al añadir tablas nuevas encima.
- Datos de prueba que cambias a mano en `L` (lista simulada) → restaurarlos al terminar el bloque.

## 4. Entregar (siempre, sin que lo pida)

1. Simulación ligera + verbose + copia cifrada `PROXY=1`, todas en «TODO BIEN» (decir cuántas comprobaciones).
2. `README.md` del proyecto: sección `## AAAA-MM-DD · n: …` breve.
3. `PENDIENTES.md` (raíz): línea nueva arriba con **Pendiente del usuario** (subir la copia, «Crearlas» si hay columnas nuevas…).
4. Commit con prefijo del proyecto (`MESEINS: …`) y las líneas de autoría; `git push -u origin <rama>`.
5. `SendUserFile` con `<p>/colabora/<p>.html` (la copia cifrada que se sube).
6. Respuesta breve en español: qué cambia, qué tiene que hacer él, y una pregunta solo si hace falta.

## 5. Lo que ya se aprendió (no repetir)

- Copiar de otra app: `grep -i` el nombre de la app de origen.
- Columnas nuevas con `Options: 24` y «Crearlas» solo añade las que faltan.
- Correo a la **cuenta** de cada persona (`aCuentas`), envío robusto.
- Niveles de permiso propios (p. ej. «Colaborar sin eliminar») tienen `RoleTypeKind` 0: comprobarlos por **nombre**.
- El administrador (Control total) debe ver todo (`verTodo` incluye `esAdmin`).
- Tocar solo la carpeta del proyecto que diga el usuario; si sale algo de otra app, preguntar.
