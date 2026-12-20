# [VSA] Cuestionario de calidad VSA (Colabora, sitio JIGE)

Página para la lista **«CUESTIONARIO DE CALIDAD VSA»** (`Lists/PARTES VSA`) del sitio `/et/jige/colaborativo`:
seguimiento del Acuerdo Marco VS-VSA (servicio de vigilantes de seguridad con y sin armas en las BAE). Reproduce el
formulario InfoPath `cuestionario_vsa.xsn` (se analizó la plantilla; no se copia al repositorio) y añade, como en
Incidentes, el circuito con avisos, la consulta, las estadísticas y los informes.

Se sube a una biblioteca de Colabora junto con `img/vsa-minisdef.png` e `img/vsa-uso-oficial.png` (sin la carpeta
`img`, al lado de la página: los usan los correos).

- **Avisos por correo con envío robusto** (versión 2026-10-22 · 1, como Permisos; receta «Envío robusto» de `SHAREPOINT.md`): si
  Colabora rechaza una dirección («destinatario válido»), el aviso se reenvía uno a uno, por la cuenta de la persona y,
  si tiene una cuenta antigua sin buzón, a su otra cuenta con su mismo nombre. Quien tramita ve a quién llegó y a quién
  no, y cada aviso queda anotado en «Observaciones» (historial del cuestionario). La solicitud de acceso avisa si el correo a los responsables no ha salido. En *Ajustes*, «Correo de prueba».

## Formulario de la BAE («＋ Nuevo cuestionario»)

| Sección | Campos (columna) |
|---|---|
| Cabecera | Año (`A_x00f1_o`), estado del informe; instrucciones y pautas de valoración de la plantilla |
| Novedades | ¿Hay novedad? (`NOVEDADES`, obligatorio) |
| BAE evaluada | Mando de 1.er nivel (siempre IGE, bloqueado) › 2.º nivel › BAE en cascada (listas `M1N` › `M2N` › `M3N`; número en `MANDO1N–3N`, nombre en `M1N–M3N`, SUIGE en `suige`) · Empresa que realiza el servicio (`EMPRESA0`) |
| Responsable que firma | Responsable de la BAE (`ResponsableDeLaInformacion`; «Gestor identificado correctamente») · Personal que puede visualizar (`PersonalVisibilidad`, varias personas) |
| Cuestionario | Las **24 preguntas** de la plantilla (1–15 cumplimiento del PPT/PCAP; 16–24 grado de satisfacción), cada una con puntuación `RESP_n` (las columnas de la 9, 14 y 17 se llaman `RES_9`, `RES_14`, `RES_17`) y observación `OBS_n`; resumen en vivo con la media y las mejorables · Adjuntos |

- **Guardar borrador** (`ESTADO` = BORRADOR) cuantas veces haga falta.
- **Enviar formulario** (`ESTADO` = ENVIADO): solo el responsable de la BAE. Exige novedades, BAE, empresa y las 24
  puntuaciones («0 No Observado» si el servicio no se ha prestado). Si hay «Mejorable» o «Muy mejorable» sin
  observación, pregunta antes de enviar. `Title` = fecha del envío.

## Circuito

| Fase | Quién | Qué guarda |
|---|---|---|
| BORRADOR | responsable de la BAE | formulario |
| ENVIADO (pendiente de la SUIGE) | Negociado de Seguridad de la SUIGE (`SEGURIDAD_<SUIGE>`) | valoración obligatoria y: «Enviar valoración a DIACU» (`VALORACIONSUIGE` = ELEVADO A DIACU) o «INFORMAR A IGE» con conocimiento de DIACU (`VALORACIONSUIGE` = ELEVADO A IGE); `NegSeg` = quien valora. «Devolver a la BAE con observaciones» (BORRADOR) o «Rechazar con observaciones» (RECHAZADO) |
| ELEVADO A DIACU | DIACU (`SEGURIDAD_IGE`) | valoración opcional e «INFORMAR A IGE» (`VALORACIONSUIGE` = ELEVADO A IGE), o devolver a la SUIGE |
| ELEVADO A IGE | IGE (`SEGURIDAD_IGE`) | valoración obligatoria y cierre (`ESTADO` = CERRADO) |
| CERRADO / RECHAZADO | IGE o quien administra la lista | reabrir con motivo (vuelve a la SUIGE) |

Mismo procedimiento que Incidentes. La opción «ELEVADO A IGE» no existe en la plantilla: la página la añade a la columna
de elección `VALORACIONSUIGE` la primera vez que se usa (si quien la usa puede cambiar la lista; si no, que la añada el
administrador). «EN CURSO» queda solo para cuestionarios antiguos, reabiertos o devueltos por DIACU (vuelven a la SUIGE).

Las valoraciones y anotaciones se añaden con fecha y nombre a `Observaciones` (en la plantilla, «Observaciones por parte
del Negociado»). Antes de guardar se comprueba que nadie ha cambiado el cuestionario.

**Diferencia con la plantilla**: en el InfoPath, «Enviar valoración» deja siempre `ESTADO` = CERRADO; aquí lo cierra IGE.

**Correos** (la plantilla no envía ninguno; formato oficial, enlace `vsa.html?id=N`): enviado → SUIGE (copia al personal
que puede visualizar); elevado → SEGURIDAD_IGE (copia SUIGE); en curso, devuelto → responsable y autor; cerrado,
rechazado → responsable y autor (copia SUIGE y personal). Tras cada envío, a cuántos llegó, qué grupos no dejan ver sus
integrantes y «Enviarlo también desde Outlook».

**Quién ve qué** (como Incidentes): `SEGURIDAD_IGE`, todo; cada SUIGE, las BAE de su mando de 2.º nivel; todos, los que
crearon, de los que son responsables, los que valoraron o en los que figuran como personal que puede visualizar.

## Control de acceso

**Tiene acceso** quien esté en un grupo de papel (SEGURIDAD_SUIGE…, SEGURIDAD_IGE), en el grupo de responsables de BAE
**`VSA_BAE`** o tenga Control total / administre la lista (constante `ACCESO` al principio del código). **Quien no**, o
quien no pueda leer la lista (403/404), ve en vez de la aplicación «🔒 No tienes acceso» y el formulario
**«Solicitar acceso»**: nombre y correo de su cuenta (no se escriben), empleo y unidad (propuestos con el cargo y el
departamento del directorio, si el servidor los da), mando de 2.º nivel y BAE en cascada o unidad en texto, teléfono,
para qué lo necesita y motivo. Se guarda en la lista **«SOLICITUDES ACCESO APLICACIONES»** (la misma de Incidentes y
Pérdidas) y se avisa por correo a la dirección fija de `ACCESO.avisarCorreos` (asansen@et.mde.es). Mientras está
pendiente, la persona ve su estado.

Hasta la versión 2026-10-22 · 1 se usaba «SOLICITUDES DE ACCESO», que coincide con la lista interna oculta de SharePoint,
y se avisaba al grupo «Propietarios Colaborativo», cuyos miembros no puede ver quien aún no tiene acceso: por eso no
llegaban los correos. Desde la 2026-11-06 · 1, la pestaña «Accesos» lee también las solicitudes de VSA que quedaron en la
lista antigua (marcadas con 📦) para aprobarlas o denegarlas. En «Preparación»: «Probar el aviso» y el enlace
**«🔔 Avisarme por correo de cada solicitud nueva»** (alerta de SharePoint, que llega siempre).

**Pestaña «Accesos»** (solo Control total):
- **Preparación**: si faltan, botones «Crear la lista» (con sus 14 columnas y «leer y editar solo sus elementos») y
  «Crear el grupo» `VSA_BAE`; y **«Permitir que cualquiera solicite acceso»**: rompe la herencia de permisos de la
  lista de solicitudes y da «Colaborar» al grupo de todos que ya use el sitio («Usuarios del dominio», «Todos»…; si no
  lo encuentra, «Todos» con `ensureuser`). Sin esto, quien no tiene permiso en el sitio no puede ni leer ni escribir en
  la lista y ve «No puedes usar la lista» (con el código del error). Al crear la lista se hace solo.
  Si a la lista le faltan columnas (p. ej. creada a mano), lo dice y ofrece «Crear las columnas que faltan».
- **Solicitudes pendientes**: quién es, empleo, unidad, correo, teléfono, papel y motivo; grupo propuesto según el papel
  (BAE → VSA_BAE; SUIGE → SEGURIDAD_<SUIGE> de su mando; DIACU/IGE → SEGURIDAD_IGE). **«Aprobar y dar acceso»** añade
  a la persona al grupo y le avisa; **«Denegar»** exige motivo y también avisa.
- **Responsables de BAE con acceso** (miembros de VSA_BAE) con «Quitar acceso», y el histórico de solicitudes resueltas.

La comprobación la hace la página. Para que la haga también Colabora, quitar «Usuarios del dominio» de la lista del
cuestionario y dar permiso a los grupos SEGURIDAD_* y VSA_BAE; la lista de solicitudes debe seguir abierta a todos
para que cualquiera pueda pedir acceso.

## Pestañas

Cuestionarios (recuadros por fase, nota media, medias bajas, con novedad), Pendiente de valoración y tramitación,
Accesos (solo Control total), Búsqueda y consulta (agrupada por empresa, BAE, SUIGE, fase, año o mes; PDF y CSV con las 24 respuestas), Estadísticas
(media general, de cumplimiento y de satisfacción; aspectos peor valorados; medias por empresa, SUIGE, BAE y pregunta;
distribución de respuestas; novedades) y Ajustes (solo Control total). Las medias no cuentan «No observado».

Columnas de la lista que la plantilla no usa y la página tampoco: MOTIVO, ACCION, T.Solucion, T.Respuesta,
Parte de la Empresa, Parte, Revision Semestral, MES, Lote, MATERIAL (`ControlDeRegistro`).

## Pruebas

`pruebas/simulacion.mjs`: sitio simulado (ligero y *verbose*): alcance por papel, valoración SUIGE (elevar, devolver,
rechazar), DIACU informa a IGE, IGE valora y cierra, conflicto, estadísticas, CSV, formulario (borrador, envío, validaciones, cascada) e impresión.
Control de acceso: usuario sin acceso que lo solicita, sin lista de solicitudes o sin permiso en ella, abrir la lista a todos, aprobar/denegar/quitar y preparación (crear lista y grupo).
Uso: `node vsa/pruebas/simulacion.mjs`.

## Firma electrónica con AutoFirma (desde la versión 2026-10-19 · 6)

La BAE firma **al enviar**, antes de que valore la SUIGE (probado en Colabora con `prueba-autofirma.html`).
- La página lleva dentro, sin modificar, la librería **Cliente @firma `autoscript.js` 1.10.1** (GPL 2+ / EUPL 1.1).
- Al enviar, la ficha muestra **«Firma electrónica»** y el botón **«Firmar como BAE (AutoFirma)»** (solo el
  responsable o quien dio de alta el cuestionario). La página genera el PDF del cuestionario (A4, USO OFICIAL, datos,
  24 preguntas con puntuación y observaciones y, al final, dos recuadros «Por la BAE» / «Por la empresa»), AutoFirma lo
  firma (PAdES, SHA512withRSA, firma visible en el recuadro de la BAE) y se adjunta como `VSA-<nº>-firmado-BAE.pdf`,
  con anotación en «Observaciones».
- **Empresa**: «⬇ PDF para la empresa» descarga ese PDF; la empresa lo firma con su AutoFirma sobre el mismo archivo
  (recuadro de la derecha) y lo devuelve. «📤 Subir PDF firmado por la empresa» (BAE, su SUIGE o el gestor) comprueba
  que es un PDF con al menos dos firmas (`/ByteRange`) y que empieza por el PDF firmado por la BAE (si no, pide
  confirmación) y lo adjunta como `VSA-<nº>-firmado-BAE-y-empresa.pdf`.
- El estado se deduce de esos adjuntos. En «Pendientes» aparece «Firmas pendientes (AutoFirma)» con los cuestionarios
  abiertos enviados desde el 19/10/2026 a los que les falta la firma de la BAE o de la empresa.
- Si se devuelve a la BAE y se vuelve a enviar, se quitan las firmas anteriores (ya no corresponden al contenido).
- Pruebas: escenario «firma» de `pruebas/simulacion.mjs` (AutoFirma sustituido; guarda `pruebas/cuestionario.pdf` y
  `.params`). El PDF se ha firmado dos veces con la librería real de AutoFirma (`es.gob.afirma:afirma-crypto-pdf:1.9.1`,
  `AOPDFSigner`). Ojo: el `/Info` del PDF debe ser un objeto indirecto; si va dentro del trailer, AutoFirma da
  «java.lang.Exception» (ClassCastException en PdfStamperImp).

## Prueba de firma con AutoFirma (`prueba-autofirma.html`)

Página independiente para comprobar si desde Colabora se puede lanzar **AutoFirma** y firmar (no lee ni escribe en
SharePoint). Lleva dentro, sin modificar, la librería oficial **Cliente @firma `autoscript.js` 1.10.1**
(github.com/ctt-gob-es/clienteafirma, licencias GPL 2+ / EUPL 1.1), que habla con AutoFirma por WebSocket local
(`afirma://websocket…` + `wss://127.0.0.1`); el diálogo de soporte de la librería está desactivado para no cargar
imágenes de internet.

Pasos: equipo y navegador → elegir certificado (`selectCertificate`) → firmar un PDF de prueba generado en la página
(PAdES, SHA512withRSA, firma visible en el recuadro «Por la BAE») → segunda firma sobre el mismo PDF (recuadro «Por la
empresa») → «Copiar informe» (solo datos técnicos). Los PDF firmados se descargan para comprobarlos en Adobe Reader.

Prueba simulada: `node vsa/pruebas/autofirma.mjs <certificado-DER-en-base64>` (AutoFirma sustituido; comprueba el PDF,
la lectura del certificado, cancelación, AutoFirma no disponible y que no sale ninguna petición fuera).

## Autoría y versión protegida para Colabora

© 2026 Cte. Alfredo Sánchez Sender: aviso en la cabecera del HTML, `meta author/copyright` y pie visible con la versión
(no sale al imprimir ni en los PDF/correos oficiales).

- **`vsa.html`** (esta carpeta) es el **original legible**: el que se edita y se guarda en local/repositorio.
- **`colabora/vsa.html`** es la **copia protegida** que se sube a Colabora. Se genera con
  `cd vsa/proteger && npm install && node proteger.mjs` cada vez que cambia el original. El código de la aplicación va
  ofuscado (javascript-obfuscator 5.9.0: nombres y textos cifrados, *self-defending*: deja de funcionar si se
  reformatea) y con **bloqueo de dominio** (`.mdef.es`): fuera de Colabora/Defensa la página no arranca. La librería de
  AutoFirma se deja sin tocar, con su licencia.
- Ninguna protección en un navegador es absoluta (quien abre la página puede descargarla), pero así no se puede leer,
  reutilizar ni modificar con facilidad.
- Probar la copia protegida: `VSA_HTML=vsa/colabora/vsa.html node vsa/pruebas/simulacion.mjs`.

## Pestaña «Informes»

Informe detallado y estadístico con los filtros de siempre (empresa, SUIGE, año, desde/hasta, novedades, fase,
búsqueda) y **agrupado por** empresa, SUIGE, BAE, año, trimestre, mes o situación. Apartados a elegir: resumen general
(media, cumplimiento PPT/PCAP 1–15, satisfacción 16–24, mejorables, con novedad, cerrados), comparativa por grupo,
evolución mensual, media por pregunta (por grupo si son 8 o menos), distribución de respuestas, peor y mejor valorados,
respuestas «Mejorable» o peor con su observación, relación de cuestionarios y, opcionalmente, el detalle de cada
cuestionario con sus 24 puntuaciones y las valoraciones de SUIGE/DIACU/IGE (se leen de «Observaciones» al imprimir).
Se imprime con formato oficial (PDF) o se descarga en CSV (comparativa y medias por pregunta). Mismos criterios que
Estadísticas: sin borradores ni eliminados, medias sin «No observado». Prueba: escenario «informe» de la simulación.

## Dentro de una página del portal (20/10/2026)

Si se abre dentro de `SitePages/<App>.aspx` (iframe; receta en `SHAREPOINT.md`), los enlaces de los correos llevan
a esa página con `?id=N`. En Accesos › Preparación, botón para ocultar (o volver a mostrar) la biblioteca donde está
el `.html`. Prueba: escenario «portal» y «accesos» de la simulación.

## Pasar a histórico (26/11/2026)

En **Ajustes** (Control total), «🗄️ Pasar a histórico»: elegir año y meses (por la fecha de alta), «Ver qué entra»,
«Exportar» (ZIP con el Excel de todas las columnas, el historial y los datos personales, los adjuntos y `REGISTRO.txt`),
«Informe del periodo» para el PDF que se remite a IGE y «Borrar lo exportado» (escribiendo «BORRAR <año>»; va a la papelera
de reciclaje de Colabora). Por defecto solo los expedientes cerrados; la casilla «Incluir también los abiertos» es para
empezar de cero.

## Responsables de los avisos por escalón (01/12/2026, versión 2026-12-01 · 1)

Como en Incidentes, CECONSEG y Cesión, cada escalón (SUIGE, DIACU, IGE) avisa a su grupo y a sus **responsables fijos**:

- los de la lista propia de la aplicación («VSA RESPONSABLES», se crea en Ajustes solo si hace falta);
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
