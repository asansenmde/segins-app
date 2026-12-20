# [PERDIDAS] Pérdida de documentación

Página de una sola pieza (`perdidas.html`) para la lista **«PERDIDA DOCUMENTACION»** del sitio de Colabora
`/et/jige/colaborativo` (el mismo de Incidentes y VSA). Sustituye al formulario InfoPath `perdida_de_documentacion.xsn`.

- **Se sube a Colabora:** `colabora/perdidas.html` (copia protegida: ofuscada, solo funciona en `*.mdef.es`).
  Regenerarla tras cada cambio: `cd perdidas/proteger && npm install && node proteger.mjs`. La ofuscación usa una semilla
  fija (20261027): con la elegida al azar, la copia del 27/10 · 2 llegaba a Edge con el programa anulado y se veía el código
  como texto. Si una copia nueva vuelve a hacerlo, regenerarla con otra semilla (`SEMILLA=123 node proteger.mjs`).
- **Original legible:** `perdidas.html` (es el que se edita).
- © 2026 Cte. Alfredo Sánchez Sender.

## Formulario (el del InfoPath)

Mismos apartados, textos y reglas que la vista «VISTA PRINCIPAL» del `.xsn`:

1. **Datos personales del usuario**: persona del directorio (`Usuario`), apellidos y nombre (`Denunciante`, se copia al
   elegir a la persona, como hacía el InfoPath), NIF (`DNI`, se comprueba la letra; admite NIE) y empleo (`Empleo`).
2. **Lugar donde se extravió**: provincia (lista `PROVINCIAS`).
3. **Unidad a la que pertenece**: mando de 1.er nivel › 2.º nivel › unidad de destino (listas `M1N` › `M2N` › `M3N`, en
   cascada; número en `MANDO1N–3N` y nombre en `MN1–MN3`). La SUIGE sale del mando de 2.º nivel (MADOC → SUIGESUR).
4. **Denuncia**: tramitada en FCS (SI/NO), ¿hubo testigos?, nº de denuncia, fecha y hora de la denuncia
   (`FechaNotificacion`, «antes de las 24 h»), fecha de la pérdida y modo del extravío.
5. **¿Se ha incluido en la BD NT 08_22? (obligatorio)** (`NT08_22`): sin contestar no se puede remitir (regla del InfoPath).
6. **Tipo de documento perdido** (varios) y «Escriba otros documentos» (`OTRO`) si se marca OTRA DOCUMENTACIÓN; `TipoDoc`
   guarda la lista en texto, como el InfoPath.
7. **Circunstancias y detalles** (`Comentario`), **responsable de la unidad que valida** y adjuntos (fotografía, denuncia).

«Guardar borrador» lo puede usar quien la da de alta; **«Remitir INFORMACIÓN» solo el responsable** («Gestor identificado
correctamente»), con confirmación. `REGISTRODEACTIVIDAD` se rellena como en el InfoPath («… por: nombre A las fecha. En
Estado: …»).

## Circuito (decidido por el usuario el 27/10/2026)

BORRADOR › **Remitir** (REMITIDO A M1, aviso a la SUIGE de la unidad) › la **SUIGE revisa**: marca las acciones adoptadas
(la vista «RESPONSABLES DE SEG» del InfoPath), escribe su revisión y la pasa a **EN SEGUIMIENTO** (aviso a IGE) o la
**devuelve a la unidad** › **IGE cierra** (EXP CERRADO; también puede cerrar las que siguen en la SUIGE) y puede reabrir.
Mientras está abierta, el responsable puede «Actualizar información» (se avisa a la SUIGE). En el InfoPath el responsable
cerraba el expediente; aquí cierra IGE. Valores antiguos: ENVIADO = remitida, CERRADO = cerrada, RECHAZADO = devuelta.

Cada trámite se confirma en una caja dentro de la ficha, se guarda sin pisar cambios de otros, se avisa por correo (envío
robusto, como Permisos) y la ficha se cierra con el resultado arriba en la página. Lo que falle después de guardar sale como
aviso, nunca como «No se pudo guardar».

## Columnas que añade la página

La lista no tenía historial ni revisión. En **Ajustes** (Control total) se crean: `ObservacionesDelExpediente` (historial,
nota), `VALORACIONSUIGES` (nota) y `ValoradoPorSUIGE` (sí/no). Mientras falten, la página avisa y no deja tramitar.

## Quién ve qué

- **Acceso**: el **mismo de Incidentes** (grupo `INCIDENTES_UNIDADES`, grupos `SEGURIDAD_*` y lista común «SOLICITUDES ACCESO
  APLICACIONES» con `Aplicacion = INCIDENTES`): quien notifica incidentes notifica pérdidas, y las solicitudes se resuelven desde
  la pestaña «Accesos» de cualquiera de las dos páginas. Aviso de cada solicitud a asansen@et.mde.es.
- **Notificaciones**: IGE (`SEGURIDAD_IGE`) todas; cada SUIGE, las de sus unidades; el resto, las que dio de alta o de las
  que es responsable.
- **Datos personales** (persona, nombre y NIF del usuario): solo se leen al abrir la ficha, y solo para quien la dio de
  alta, el responsable, su SUIGE e IGE. No se piden en los listados ni salen en estadísticas ni correos (en informes, relaciones y CSV sí: véase abajo).
- **Informes y relaciones con quién perdió la documentación** (petición del usuario, 26/11/2026): la relación y el detalle del
  informe detallado, la relación impresa y los CSV llevan apellidos y nombre, NIF y empleo, además de dónde se perdió (provincia
  y circunstancias), la unidad y los documentos. Se piden al servidor solo para esas notificaciones y solo de las que el usuario
  ya puede ver en la ficha (la unidad, su SUIGE e IGE); para el resto sale «(reservado)». Los listados siguen sin descargarlos.
- **Buscar por nombre o NIF** (versión 2026-11-05 · 1): al escribir en «Buscar» (3 letras o más) la página pregunta a
  Colabora qué notificaciones tienen ese texto en `Denunciante` o `DNI` y solo recibe sus números; salen las que la persona
  ya ve y en las que tramita. El NIF se puede escribir con guion o espacios y en minúscula. Las tildes cuentan: «PEREZ» no
  encuentra «PÉREZ».

## Documentos adjuntos

En la ficha, apartado **«Documentos adjuntos»** (versión 2026-11-05 · 2) con cada archivo para abrirlo o descargarlo
(`items(n)/AttachmentFiles`). Como pueden llevar la denuncia o datos personales, solo los ve quien tramita (como el NIF);
la ficha impresa lleva sus nombres. Se añaden desde el formulario (borrador o «Actualizar información»).

## Eliminar un registro (05/11/2026)

En la ficha, panel rojo **«Eliminar el registro»**, solo para quien tiene permiso de eliminar elementos en la lista
(`EffectiveBasePermissions`, bit `DeleteListItems`); a los demás no les sale. Pide confirmación dentro de la ficha y
lo manda a la **papelera de reciclaje** de Colabora (`items(n)/recycle()`), desde donde se puede restaurar. Ojo: con el
nivel «Colaborar» Colabora deja eliminar a todos los miembros; para que solo eliminen algunos, darles a los demás un
nivel de permiso sin «Eliminar elementos». Prueba: escenario «eliminar» de la simulación.

## Pestañas

Pérdidas notificadas (panel y circuito), Pendiente de revisión y tramitación, Búsqueda y consulta (filtros por fase,
documento, modo, SUIGE y fechas; agrupar; relación impresa y CSV), Estadísticas, Informes (agrupar por documento, modo,
SUIGE, provincia, unidad, año, trimestre, mes o situación; apartados a elegir; imprimir y CSV), y para Control total
Accesos y Ajustes.

## Pruebas

`node perdidas/pruebas/simulacion.mjs` (SharePoint simulado, formato ligero y *verbose*: unidad, SUIGE, IGE, sin acceso,
correo denegado y columnas que faltan; comprueba también que los listados no piden datos personales). Con
`PER_HTML=perdidas/colabora/perdidas.html` prueba la copia protegida.

## Pasar a histórico (26/11/2026)

En **Ajustes** (Control total), «🗄️ Pasar a histórico»: elegir año y meses (por la fecha de alta), «Ver qué entra»,
«Exportar» (ZIP con el Excel de todas las columnas, el historial y los datos personales, los adjuntos y `REGISTRO.txt`),
«Informe del periodo» para el PDF que se remite a IGE y «Borrar lo exportado» (escribiendo «BORRAR <año>»; va a la papelera
de reciclaje de Colabora). Por defecto solo los expedientes cerrados; la casilla «Incluir también los abiertos» es para
empezar de cero.

## Responsables de los avisos por escalón (01/12/2026, versión 2026-12-01 · 1)

Como en Incidentes, CECONSEG y Cesión, cada escalón (SUIGE, DIACU, IGE) avisa a su grupo y a sus **responsables fijos**:

- los de la lista propia de la aplicación («PERDIDAS RESPONSABLES», se crea en Ajustes solo si hace falta);
- si un escalón no tiene responsables propios, los de Incidentes.

Desde Ajustes se pueden editar y hay un botón para enviar una prueba a cada escalón. La lista sale también en «Listas de la
aplicación» para ocultarla.

## Unidad de cada usuario (01/12/2026, versión 2026-12-01 · 2)

Hay una lista común del sitio, **«USUARIOS UNIDADES»**, con cada persona y su unidad o unidades de M3N. Es la misma para
Incidentes, VSA, Pérdidas, CECONSEG, Cesión y MESEINS. Se activa en **Accesos › Preparación › «Activar: crear la lista»**.
Desde ese momento, quien solo es de unidad (sin papel de SUIGE, DIACU, IGE ni gestor):

- da de alta **solo en sus unidades**: el formulario solo las ofrece y, si tiene una, la deja elegida;
- **ve todo lo de sus unidades**, lo haya dado de alta quien sea, además de lo que ya veía;
- **sin unidad asignada no puede dar de alta**.

Las unidades se asignan en **Accesos › Unidad de cada usuario** o al **aprobar** la solicitud de acceso. Mientras la lista no
exista, todo sigue como antes. En esta lista MANDO3N es de texto, así que el filtro va entre comillas; si Colabora no
admite el filtro, el respaldo también tiene en cuenta la unidad.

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
