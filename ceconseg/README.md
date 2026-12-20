# Operadores CECONSEG · IGE

> Proyecto independiente. Etiqueta: `[CECONSEG]`. Sustituye al formulario InfoPath «ceconseg.xsn» de SUIGESUR (lista
> «Operadores CSEG» de `/et/SUIGESUR/colaborativo/SEGURIDAD`) y lo eleva a IGE (25/11/2026). Hecho con la misma metodología
> y la misma infraestructura que [Incidentes](../incidentes/).

Cada unidad con operadores CECONSEG envía su parte: nº de operadores que entran de servicio (y de tropa), HPS sin
solicitar / en trámite / concedida / denegada (y las que caducan en 6 meses), certificados de instrucción de seguridad sin
cursar / ejecutados y compromisos de confidencialidad firmados. **Todo lo que no esté completo se justifica** (motivos, fechas
previstas, si prestan servicio operadores sin HPS y medidas adoptadas). Lo valoran su SUIGE, DIACU e IGE.

## Archivos

- `ceconseg.html`: el original legible (el que se edita).
- `colabora/ceconseg.html`: **la copia que se sube a Colabora** (cifrada entera, autoría y bloqueo de dominio). Se genera
  con `cd ceconseg/proteger && npm install && node proteger.mjs`.
- `img/`: escudo y USO OFICIAL de los correos (los mismos que Incidentes; si ya están junto a la página de Incidentes, no hace falta subirlos otra vez).
- `pruebas/simulacion.mjs`: prueba completa contra un SharePoint simulado, en ligero y *verbose*
  (`node ceconseg/pruebas/simulacion.mjs`; `CEC_HTML=ceconseg/colabora/ceconseg.html PROXY=1` para la copia protegida).

## Decisiones del usuario (25/11/2026)

| Tema | Decisión |
|---|---|
| Sitio | IGE: `/et/jige/colaborativo` (como Incidentes) |
| Unidades | Cadena de mando M1N › M2N › M3N en cascada, las mismas listas que Incidentes; la SUIGE sale del mando de 2.º nivel |
| Circuito | Unidad → SUIGE → DIACU → IGE, **igual que Incidentes**: la SUIGE valora (BIEN / REGULAR / MAL + observaciones) e informa a DIACU o lo devuelve a la unidad; DIACU valora e informa a IGE (o lo devuelve a la SUIGE); si DIACU no lo eleva en 2 días hábiles, la SUIGE puede elevarlo a IGE; IGE hace la valoración final y cierra (puede reabrir) |
| Periodicidad | **Abierta**: mensual, bimestral, trimestral (la de partida), cuatrimestral, semestral o anual, elegida en Ajustes; un solo parte ordinario por unidad y periodo + extraordinario (si cambia más del 15 % de los operadores, con su mes) |
| Justificación | El desglose de HPS (sin solicitar + en trámite + concedida + denegada) y el de certificados (sin cursar + ejecutados) tiene que sumar el nº de operadores. Si hay operadores sin HPS concedida, certificados sin cursar o compromisos sin firmar, no se envía sin los motivos, las fechas previstas, si prestan servicio sin HPS y, en ese caso o con HPS denegadas, las medidas adoptadas |
| Control | Las unidades obligadas se marcan en Ajustes; «Control de entregas» dice quién falta en el periodo y permite recordárselo |
| Acceso | Solicitud común («SOLICITUDES ACCESO APLICACIONES», aplicación CECONSEG) y grupo propio `CECONSEG_UNIDADES`; SEGURIDAD_SUIGE… y SEGURIDAD_IGE como en Incidentes |
| Histórico | No se importan los partes de «Operadores CSEG» |

## Puesta en marcha

1. Sube `colabora/ceconseg.html` a la biblioteca del sitio de IGE donde está la de Incidentes y ábrela con Control total.
2. La primera vez sale **«Preparar la aplicación»**: crea la lista **CECONSEG OPERADORES** con sus 40 columnas, que se ponen en la vista de la lista.
   Si se preparó con una versión anterior, en Ajustes › Preparación sale «le faltan … columnas · Crearlas» (en las dos listas): pulsarlo.
3. En **Ajustes**: elige la periodicidad del parte (trimestral si no se toca); crea la lista **CECONSEG UNIDADES** y marca las unidades obligadas (de M3N, agrupadas por mando de
   2.º nivel); los responsables de cada SUIGE salen de Incidentes; crea **CECONSEG RESPONSABLES** solo si en alguna SUIGE lo lleva otra persona.
4. En **Accesos**: crea el grupo `CECONSEG_UNIDADES`, «Permitir que cualquiera solicite acceso» y da a la lista de partes
   el permiso para guardar a las unidades (como en Incidentes).
5. «Enviarme un correo de prueba» y, en la tabla de responsables, «✉ Probar».

## Listas

- `CECONSEG OPERADORES` (la crea la página): `ESTADO`, `MANDO1N/2N/3N` (número en M1N–M3N), `NOMBRE1N/NOMBRE2N/NOMBRE3N` (nombres; no se llaman MN1… porque SharePoint guarda los nombres con forma de celda de Excel como «_x004d_N1» y no se encuentran), `SUIGES`,
  `ANIO`, `TRIMESTRE` (código del periodo: M01–M12, B1–B6, T1–T4, C1–C3, S1–S2 o A), `TIPODETRAMITE` (la periodicidad o
  EXTRAORDINARIO), `MESCORRESPONDIENTE`, `ResponsableDeLaInformacion` (persona), `ResponsableDelParte`, `NUMEROOPERADORES`,
  `OPERADORESTROPA`, `HPSSINCURSAR`, `HPSENTRAMITE`, `HPSEJECUTADA`, `HPSDENEGADA`, `HPSCADUCA`, `CERTSINCURSAR`, `CERTEJECUTADO`,
  `COMPROMISOCONF`, `SIRVENSINHPS` (SI/NO), `MOTIVOSHPS`, `FECHAPREVISTAHPS`, `MOTIVOSCERT`, `FECHAPREVISTACERT`, `MOTIVOSCOMP`,
  `MEDIDASUNIDAD`, `OBSUNIDAD`, `VALORACIONSUIGE/DIACU/IGE`, `OBSSUIGE/DIACU/IGE`,
  `ObservacionesDelExpediente` (historial, con el resultado de cada correo) y `ModificadoPorTEXTO`. La periodicidad se guarda en la
  descripción de esta lista (línea «Configuración CECONSEG: {…}»).
- `CECONSEG UNIDADES`: solo la marca de qué unidades de **M3N** están obligadas (no es otra lista de unidades): `Title` (unidad), `M3N` (nº del elemento en M3N), `M2N`, `NOMBRE2N`, `SUIGES`, `Activa`.
- `CECONSEG RESPONSABLES`: responsables de los avisos por escalón (como en Incidentes). **Si un escalón no tiene responsables
  aquí, se usan los de `INCIDENTES RESPONSABLES`** (mismo sitio; en Ajustes salen marcados «de Incidentes»). Los grupos
  `SEGURIDAD_SUIGE…` y `SEGURIDAD_IGE` son los mismos que en Incidentes.
- Se leen `M1N`, `M2N` y `M3N` del sitio (las de Incidentes) y la lista común de solicitudes.

Estados: `BORRADOR` · `DEVUELTO A LA UNIDAD` · `REMITIDO A SUIGE` · `REMITIDO A DIACU` · `REMITIDO A IGE` · `CERRADO`.

## Pantallas

- **Partes registrados**: tu papel, lo que espera tu acción, partes en tramitación, unidades con el parte del trimestre
  anterior enviado, el circuito con sus recuentos y los últimos partes.
- **Pendiente de valoración**: por papel (mis borradores y devueltos, SUIGE, DIACU, IGE), los más antiguos primero.
- **Control de entregas**: unidades obligadas de tu SUIGE (todas, si eres de IGE) con su parte del periodo y «✉ Recordar».
- **Búsqueda y consulta**: busca en todos los campos, filtros, CSV e impresión de la relación.
- **Estadísticas**: por SUIGE (último parte enviado de cada unidad en el periodo): operadores, HPS (con denegadas y las que
  caducan) y su % de concedidas sobre los operadores, certificados, compromisos, unidades con operadores sin HPS de servicio,
  valoraciones y gráficos de barras. «📑 Informe detallado de este periodo» lleva al informe con el mismo periodo.
- **Informe detallado** (como el de Incidentes): año, periodo, SUIGE y «Agrupar por» (SUIGE, mando de 2.º nivel, unidad,
  periodo, año, valoración SUIGE o IGE) y apartados a elegir: resumen con indicadores, comparativa por grupo (con barra de la
  situación de las HPS), evolución por periodos, gráficos de HPS / certificados / compromisos / valoraciones, unidades con
  menor % de HPS concedida, huecos y justificación, obligadas sin parte, relación de unidades y detalle de cada parte (con el
  historial si se marca). Lo que se ve es lo que se imprime: «🖨 Imprimir informe / PDF» (A4 apaisado, cabecera oficial) y
  «📊 Excel del informe (CSV)» con los grupos y todos los partes.
- **Ficha**: datos, «Situación para el analista» (huecos: cuántos operadores sin HPS y por qué, certificados, compromisos,
  HPS que caducan, si sirven sin HPS) con la justificación de la unidad, pasos del circuito, valoraciones, historial, adjuntos,
  acciones de cada papel e impresión. Las tarjetas marcan «⚠ Sirven sin HPS» o «⚠ n a revisar», y los avisos por correo lo incluyen.
- En el formulario, la cadena de mando solo ofrece las unidades obligadas (y sus mandos) si hay alguna marcada en Ajustes.
- El formulario no deja enviar si el desglose no cuadra o falta la justificación (solo pide la que hace falta), ni un segundo
  parte ordinario de la misma unidad y periodo.

## Pasar a histórico (26/11/2026)

En **Ajustes** (Control total), «🗄️ Pasar a histórico»: elegir año y meses (por la fecha de alta), «Ver qué entra»,
«Exportar» (ZIP con el Excel de todas las columnas, el historial y los datos personales, los adjuntos y `REGISTRO.txt`),
«Informe del periodo» para el PDF que se remite a IGE y «Borrar lo exportado» (escribiendo «BORRAR <año>»; va a la papelera
de reciclaje de Colabora). Por defecto solo los expedientes cerrados; la casilla «Incluir también los abiertos» es para
empezar de cero.

## Unidad de cada usuario (01/12/2026, versión 2026-12-01 · 1)

Funciona igual que en Cesión, con la lista común del sitio «USUARIOS UNIDADES», que se activa en Accesos. Quien solo es de
unidad:

- da partes **solo en sus unidades**, siempre dentro de las obligadas;
- **ve todo lo de ellas**;
- **sin unidad asignada no puede dar partes**.

Las unidades se asignan en Accesos o al aprobar la solicitud de acceso.

**La unidad viene en la solicitud** (02/12/2026, versión 2026-12-02 · 1): quien pide acceso elige «Mando de 2.º nivel › Unidad»
de M3N y la solicitud guarda también el número de la unidad (columna `UNIDADESM3N` de la lista común de solicitudes, que se
crea sola al abrir Accesos con Control total). Al aprobar, su unidad sale ya marcada: se comprueba, se cambia o se añaden
otras (Ctrl + clic) y se aprueba. Las solicitudes antiguas, sin número, proponen la unidad por su nombre.

Si a quien pide acceso le salen vacíos «Mando de 2.º nivel» y «Unidad», es que Colabora no le deja leer M1N, M2N y M3N
(aún no tiene permiso en el sitio). En **Accesos › Preparación** sale «✕ Quien solicita acceso no puede leer…» con el botón
**«Permitir que cualquiera lea las unidades»**: da «Leer» a los usuarios del dominio en esas tres listas y conserva sus
permisos. Mientras tanto, el formulario le avisa y le deja escribir la unidad a mano.

**Tabla «Unidad de cada usuario»** (03/12/2026, versión 2026-12-03 · 1): la lista «USUARIOS UNIDADES» es común a todas las
aplicaciones, pero la tabla de cada una solo muestra a quien tiene acceso a ella (su grupo de unidades). Con la casilla «Ver
también…» salen los que tienen unidad por otras aplicaciones, marcados «sin acceso a esta aplicación». Tener unidad no da acceso:
el acceso lo da el grupo de cada aplicación.

**Añadir una unidad** (03/12/2026, versión 2026-12-03 · 2): en Accesos › Preparación, «＋ Añadir una unidad». Se elige el mando
de 2.º nivel y se escribe el nombre, y la unidad se crea en la lista M3N con su M2N y su M1N. Sale en todas las aplicaciones del
sitio. No deja repetir una unidad que ya exista en ese mando. Si Colabora no da permiso, se hace en SharePoint: lista M3N › Nuevo.

**04/12/2026 (versión 2026-12-04 · 2):**
- **Aviso de las solicitudes de acceso:** en el sitio de IGE, Colabora no deja enviar correos desde la página a los usuarios
  normales. Si el aviso no sale, se abre **Outlook solo** con el aviso al administrador ya escrito y quien solicita solo pulsa
  «Enviar» (queda también el botón).
- **Pantalla a todo el ancho del monitor**, como META.
- **Primera pestaña agrupada en vez de una lista** (como en MESEINS): por mes (el más reciente, abierto), unidad (BAE), SUIGE,
  situación y, donde hay datos, provincia o tipo, con filtro por año. Cada grupo muestra total, abiertos, borradores y terminados.

**Cadena de mando del formulario (15/12/2026, versión 2026-12-15 · 1), como en Incidentes:**
- **Mando de primer nivel:** se elige libremente, porque hay unidades de otros mandos de primer nivel.
- **Mando de segundo nivel:** solo la cadena de seguridad de las instalaciones (SECOORCEN, SUIGESUR, SUIGEPIR, SUIGENOR,
  SUIGECAN o JIGE). Debajo, un texto explica que es el del área de responsabilidad de la BAE, aunque su primer nivel no sea IGE.
- **Unidad:** una de ese mando.
- Si la lista M2N no tiene ninguno reconocible, se ofrecen todos.

## 2026-12-20 · 1: diseño «sala de control» (como MESEINS)

Solo cambia el aspecto; la lógica y las listas son las mismas.
- Rótulos, navegación y cifras en Barlow Semi Condensed (licencia SIL Open Font License), incrustada en el HTML.
- La navegación pasa a una barra compacta; rojo, ámbar y verde quedan solo para estados.
- Franja de situación con cifras grandes; tarjetas planas sin degradados; tablas con cifras alineadas.
- Encabezados sin mayúsculas forzadas; foco visible con el teclado y respeto a «reducir movimiento».
