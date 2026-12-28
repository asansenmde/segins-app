# MESEINS · IGE

> Proyecto independiente. Etiqueta: `[MESEINS]`. Sustituye al formulario InfoPath «meseins.xsn» de SUIGESUR (lista «MESEINS»)
> y lo eleva a IGE (30/11/2026). Hecho con el modelo común de las aplicaciones de Colabora (base: [Cesión](../cesion/); firma
> y PDF de [VSA](../vsa/)).

Cada avería de los medios electrónicos de seguridad es un **expediente**, como el siniestro de un seguro. La unidad lo abre en
cuanto se produce y avisa a la empresa. La página mide al minuto los tiempos de respuesta y de solución contra los plazos del
contrato y pone un semáforo a cada parte. La SUIGE, responsable del contrato basado, valida y reclama a la empresa: primero
una reclamación, después un requerimiento formal y, al final, un requerimiento con apercibimiento de penalización. Si la empresa
no cumple, la SUIGE lo eleva a IGE, responsable del acuerdo marco, y DIACU queda informada. Todo queda en el historial y en
los informes, que sirven de soporte para penalizar o no renovar el contrato.

## Archivos

- `meseins.html`: el original legible (el que se edita).
- `colabora/meseins.html`: **la copia que se sube a Colabora**. Lleva el código cifrado entero, la autoría y el bloqueo de
  dominio. La librería de AutoFirma va tal cual, con su licencia. Se genera con
  `cd meseins/proteger && npm install && node proteger.mjs`.
- `img/`: escudo y USO OFICIAL de los correos (los mismos que Incidentes).
- `pruebas/simulacion.mjs`: prueba completa contra un SharePoint simulado, en ligero y *verbose*
  (`node meseins/pruebas/simulacion.mjs`; para la copia protegida, `MES_HTML=meseins/colabora/meseins.html PROXY=1`).

## Decisiones del usuario (30/11/2026)

| Tema | Decisión |
|---|---|
| Sitio | IGE: `/et/jige/colaborativo` (como Incidentes) |
| Plazos | Lista de contratos: acuerdo marco y contratos basados, con plazos de respuesta y solución (también para avería crítica), revisión preventiva, €/h de retraso y correo de la empresa |
| Empresa | No está en Colabora: el correo se prepara en Outlook y el oficio se genera en PDF, firmable con AutoFirma |
| Responsables | Contrato basado: cada SUIGE. Acuerdo marco: IGE. DIACU, informada de lo que se eleva (grupo propio `DIACU_MESEINS`) |

## Puesta en marcha

1. Sube `colabora/meseins.html` a la biblioteca del sitio de IGE donde está la de Incidentes y ábrela con Control total.
2. «Preparar la aplicación» crea la lista **MESEINS PARTES** (48 columnas).
3. En **Contratos**, «Crear la lista de contratos» (**MESEINS CONTRATOS**). Después da de alta el **acuerdo marco** (IGE) y
   un **contrato basado** por SUIGE. Para cada contrato hay que poner la empresa, la vigencia, los plazos y el correo de la
   empresa. Si el basado no fija plazos, se toman los del acuerdo marco. Si no se indican sus unidades, cubre todas las de su
   SUIGE.
4. En **Accesos**:
   - crea el grupo `MESEINS_UNIDADES`;
   - activa «Permitir que cualquiera solicite acceso»;
   - si quieres, crea `DIACU_MESEINS` y oculta la biblioteca y las listas.
5. Los avisos usan los responsables de cada SUIGE de Incidentes. Crea **MESEINS RESPONSABLES** en Ajustes solo si alguna SUIGE
   tiene otra persona para esto.

## Circuito

`BORRADOR` › `ABIERTO` (la empresa repara; la unidad anota la llegada del técnico y la reparación) › `REPARADO` (la SUIGE valida
y cierra, con propuesta de penalización si procede) › `CERRADO`. Desde ABIERTO o REPARADO, la SUIGE puede reclamar (3 niveles)
o elevar a `ELEVADO A IGE`. IGE requiere, cierra o devuelve a la SUIGE. `DEVUELTO A LA UNIDAD` para corregir. El estadillo
mensual se guarda como `SIN NOVEDAD`.

## Qué aporta frente al InfoPath

- **Tiempos automáticos.** Respuesta y solución en horas naturales desde el aviso a la empresa (antes se escribían a mano). Cada
  parte lleva un semáforo: en plazo, a punto de vencer (75 % del plazo) o fuera de plazo. También se cuentan las horas sin
  servicio y una penalización estimada según el contrato (€/h de retraso).
- **Reclamaciones a la empresa.** Hay tres niveles: reclamación, requerimiento formal y requerimiento con apercibimiento. Cada una
  tiene su plazo de respuesta y prepara el correo en Outlook. El oficio sale en PDF con los hechos, los plazos y las
  reclamaciones anteriores, se firma con AutoFirma y se adjunta al parte. También se registran las respuestas de la empresa.
- **«Fuera de plazo sin reclamar».** Lo ve la SUIGE en Pendientes. Se repite si la empresa no contesta en 48 h.
- **Cuadro de cumplimiento por empresa, contrato y SUIGE:**
  - porcentaje de respuestas y de soluciones en plazo, y sus tiempos medios;
  - horas sin servicio;
  - reclamaciones, requerimientos y elevaciones;
  - penalización estimada y propuesta;
  - averías que se repiten (3 o más del mismo sistema en 90 días) y reparaciones no conformes.
- **Estadillo mensual.** Cada unidad cubierta por un contrato da sus partes o el «sin novedad» de cada mes; la pestaña muestra
  quién falta. Se cuenta desde el inicio del contrato y la puesta en marcha. Aquí salen también las **revisiones preventivas
  vencidas**.
- **Lo común del resto de aplicaciones:**
  - informe detallado imprimible (PDF) y en Excel;
  - búsqueda en todos los campos y ficha imprimible;
  - control de acceso con solicitud y correo robusto a las cuentas;
  - pasar a histórico (cerrados y estadillos);
  - ocultar la biblioteca y las listas.

## Listas

- `MESEINS PARTES`: cadena de mando (`MANDO1N/2N/3N`, `NOMBRE1N/2N/3N`, `SUIGES`), `ANIO`, `MESCORRESPONDIENTE`, responsable,
  `TIPOPARTE`, `NOVEDADES`, `SISTEMA`, `CRITICIDAD`, `SERVICIO`, `ELEMENTOS`, `DESCRIPCION`, `EMPRESA`, `CONTRATOID`, `CONTRATO`,
  `PARTEEMPRESA`, `FECHAAVERIA`, `FECHAAVISO`, `MEDIOAVISO`, `FECHALLEGADA`, `FECHASOLUCION`, `TECNICO`, `ACCION`, `MATERIAL`,
  `FECHAREVISION`, `CONFORMIDAD`, `OBSUNIDAD`, `VALORACIONSUIGE`, `OBSSUIGE`, `NIVELRECL`, `FECHARECL`, `RECLAMACIONES`,
  `RESPUESTAEMPRESA`, `FECHARESPEMPRESA`, `FECHAELEVADO`, `MOTIVOELEVADO`, `INFORMEIGE`, `OBSIGE`, `INFORMEDIACU`, `OBSDIACU`,
  `PENALIZACION`, `IMPORTEPENAL`, `FECHACIERRE`, `ObservacionesDelExpediente`, `ModificadoPorTEXTO`.
- `MESEINS CONTRATOS`: `TIPOCONTRATO`, `MARCOID`, `EMPRESA`, `EXPEDIENTE`, `SUIGES`, `UNIDADES`, `SISTEMAS`, `INICIO`, `FIN`,
  `HRESPUESTA`, `HSOLUCION`, `HRESPCRITICA`, `HSOLCRITICA`, `MESESREVISION`, `CORREOEMPRESA`, `CONTACTOEMPRESA`,
  `TELEFONOEMPRESA`, `PENALIZACIONES`, `IMPORTEHORA`, `RESPONSABLE`, `ACTIVO`.

Se reutilizan del sitio M1N/M2N/M3N, los grupos `SEGURIDAD_…`, los responsables de Incidentes y la lista común «SOLICITUDES
ACCESO APLICACIONES». Lo único nuevo es la lista de contratos, necesaria para medir los plazos y reclamar a la dirección de
cada empresa.

## Configuración en Ajustes (30/11/2026, versión 2026-11-30 · 2)

Lo que quedaba por decidir se cambia en **Ajustes › Configuración de MESEINS** (solo Control total). Se guarda en Colabora,
en la descripción de la lista de partes (`[CONFIG MESEINS]{…}[/CONFIG]`), y vale para todos:

- **Cómputo de los plazos:** horas naturales (por defecto), días laborables (sin fines de semana ni festivos) u horario laboral
  (de lunes a viernes, entre las horas que se indiquen).
- **Festivos** que no cuentan en el cómputo laboral.
- **Penalización estimada:** la suma de los retrasos de respuesta y de solución (por defecto), o solo el mayor.
- **Avisos:**
  - «a punto de vencer» al % del plazo (75 %);
  - volver a reclamar si la empresa no contesta en 48 h;
  - avería que se repite: 3 en 90 días.
- **Estadillo mensual:** obligatorio o no.
- **Partes antiguos de SUIGESUR:** se anota la decisión; la importación se prepara cuando se pida.

Control de acceso con solicitud, DIACU propio, ocultar biblioteca y listas, responsables e histórico están en **Accesos** y
**Ajustes**, como en el resto de aplicaciones.

## 2026-11-30 · 3

Si el formulario no puede leer M1N, M2N o M3N, el aviso dice el motivo que da Colabora y ofrece «↻ Reintentar». Prueba
la lista por su título y por su dirección (`/Lists/M1N`…), y el fallo no se queda guardado: lo reintenta al abrir otra vez el
formulario.

## 2026-11-30 · 4: la plataforma, origen de la comunicación con la empresa

Antes, la unidad avisaba a la empresa por correo y ponía en copia a los responsables del contrato basado. Ahora todo nace aquí:

- **Comunicar la avería a la empresa.** Al enviar el parte sin aviso previo, la ficha ofrece «✉ Comunicar la avería a la
  empresa». Prepara en Outlook el correo a la dirección del contrato, con copia a los responsables del contrato basado (campo
  nuevo del contrato y responsables de la SUIGE). Lleva la referencia MESEINS Nº, los datos, los plazos y la petición de
  enterado y nº de parte. Al pulsarlo queda registrada la hora del aviso; desde ahí corren los plazos. Si ya se avisó por
  teléfono, se escribe la hora en el formulario.
- **Lo que comunica la empresa:** enterado, su parte, previsión de llegada, respuesta a reclamación u otra comunicación. Se
  guarda con la fecha, la persona y el adjunto (su correo o su parte). Si no hay enterado, «Reiterar la comunicación».
- **Bitácora `COMUNICACIONES`** (entradas y salidas) y **cronología** del parte, con el tiempo desde el aviso en cada paso.
- **Plazo de enterado** en el contrato (`HENTERADO`). Cuenta en el semáforo, en las estadísticas y en los informes.
- **Pendientes:** «Sin comunicar a la empresa» y «Comunicados sin el enterado de la empresa».
- **Informe de valoración**, también desde cada contrato con «📑 Informe de valoración». Para cada empresa da un índice de
  cumplimiento (media de los porcentajes en plazo de enterado, respuesta y solución) y una nota: satisfactorio ≥ 90 %,
  aceptable ≥ 75 %, mejorable ≥ 50 % y deficiente por debajo. Añade conclusiones (sistemas, averías repetidas,
  reclamaciones, revisiones vencidas, penalizaciones) y recomendaciones automáticas.
- Tipo nuevo: «NECESIDAD / PETICIÓN A LA EMPRESA».
- Columnas nuevas: `FECHAENTERADO`, `ENTERADOPOR` y `COMUNICACIONES` en partes; `HENTERADO` y `CORREOSCOPIA` en contratos.
  Al subir esta versión, «Crearlas» en el panel y en Contratos (solo añade las que faltan). Mientras tanto, lo demás se guarda
  sin esas columnas.

## 2026-12-01 · 1: comunicación en PDF con firmas (como VSA)

En la ficha, dentro de «Comunicación con la empresa»:

- **⬇ Comunicación en PDF.** Lleva referencia, contrato, plazos, incidencia y la petición de enterado. Tiene dos recuadros:
  «Por la unidad» y «Enterado: por la empresa».
- **✍️ Firmar con AutoFirma (unidad).** Se adjunta como `COMUNICACION-<nº>-firmada-UNIDAD.pdf` y queda en la bitácora.
- **📦 Todo para adjuntar (ZIP).** Junta la comunicación (la firmada, si existe) y los documentos del parte, para arrastrarlos
  al correo. Outlook no deja que una página adjunte archivos.
- **📤 Subir el PDF firmado por la empresa.** La empresa lo firma con AutoFirma sobre el mismo archivo. Se comprueba que trae
  las dos firmas y que es el PDF de la unidad con una firma añadida. Se guarda como
  `COMUNICACION-<nº>-firmada-UNIDAD-y-EMPRESA.pdf` y registra el enterado de la empresa.

## 2026-12-01 · 2: Necesidades MESEINS

Pestaña **🧾 Necesidades** con su lista `MESEINS NECESIDADES` (se crea desde la pestaña o desde Ajustes).

- **La unidad pide sin datos clasificados.** Indica:
  - la necesidad genérica (p. ej. «Medios MESEINS · ZAR · local de transmisiones»), el medio y la ubicación genérica;
  - la cantidad, la prioridad que pide, una justificación breve y el importe estimado;
  - y, obligatorio, la **referencia del mensaje remitido por vía confidencial**: nº de salida, fecha de salida y vía.

  Solo se adjuntan documentos no clasificados; el formulario lo avisa.
- **La SUIGE valora y responde.** Asigna la prioridad y elige la resolución:
  - autorizada;
  - autorizada en parte o con condiciones;
  - pendiente de crédito;
  - no autorizada por créditos;
  - no corresponde.

  Cuando no se autoriza del todo, elige un **motivo del catálogo** que se da de alta en Ajustes. Anota la referencia de su
  respuesta por vía confidencial y puede devolver la necesidad a la unidad.
- **Elevación a IGE.** Si la necesidad supera el crédito o la competencia de la SUIGE, la eleva a IGE, que resuelve. DIACU
  queda informada y puede añadir su informe.
- **Seguimiento hasta la ejecución.** Autorizada › en ejecución (empresa o contrato, inicio y fin previsto) › la unidad da
  su conformidad › cerrada. Se avisa de lo que lleva más de N días sin responder y de las ejecuciones fuera de la fecha
  prevista.
- **Lo común:**
  - avisos por correo en cada paso (enlace `?nec=`);
  - bloques en «Pendiente de mi acción»;
  - indicadores y gráficos;
  - informe en PDF (por SUIGE, resolución, motivos, medio y prioridad, con importes estimados y autorizados) y CSV;
  - ficha imprimible;
  - en Ajustes, los catálogos de motivos y prioridades y los días de respuesta;
  - «Pasar a histórico» con un selector «Lista»: partes o necesidades.

## 2026-12-02 · 2: priorizar las necesidades y comunicarlas a la empresa

- **Priorización propia.** La SUIGE (las suyas), IGE y el gestor fijan la **prioridad asignada** y el **orden** de las necesidades
  abiertas, con independencia de la que pidió la unidad. Se hace en Necesidades › «📊 Priorizar y comunicar a la empresa» (o desde la
  necesidad). Hay una tabla con orden, prioridad, situación e importe, y el botón «↕ Numerar según la prioridad». Cada cambio queda en
  el historial (`PRIORIZADA: prioridad … · orden …`). La lista se puede ordenar «Por prioridad asignada».
- **Autorización para la empresa.** Se marcan las autorizadas (📄), se elige el contrato y se pone la referencia de la autorización
  y el plazo. Sale un PDF «AUTORIZACIÓN DE NECESIDADES MESEINS» con las necesidades por orden de prioridad (sin datos clasificados)
  y dos recuadros de firma: «Autoriza» (SUIGE o IGE) y «Enterado: por la empresa».
  - «✍️ Firmar con AutoFirma y registrar» lo adjunta firmado a cada necesidad y anota en cada una la fecha, la referencia, la
    empresa, el contrato y el orden.
  - «✔ Registrar como comunicada» hace lo mismo sin firmar aquí.
  - «✉ Correo a la empresa» abre Outlook con copia a los responsables del contrato.
- Columnas nuevas en «MESEINS NECESIDADES»: `ORDENPRIO`, `COMUNICADAEMP`, `REFAUTORIZACION` (se crean con «Crearlas»).

## 2026-12-02 · 3: dos procedimientos bien separados, pantallas agrupadas y comunicación libre con la empresa

- **Pestañas en dos bloques de color:**
  - «🔧 INCIDENCIAS» (azul): Partes, Búsqueda, Estadísticas, Estadillo, Contratos, Informe;
  - «🧾 NECESIDADES» (verde): Necesidades, Priorizar y empresa;
  - «📌 COMÚN»: Pendiente de mi acción, Accesos, Ajustes.

  Cada pantalla lleva arriba la banda de su procedimiento. El botón de arriba cambia a «＋ Nueva necesidad» en el bloque de
  necesidades.
- **Primera pantalla agrupada, no una lista:** los partes se agrupan por mes (el más reciente, abierto), unidad (BAE), SUIGE,
  sistema, empresa, situación o tipo, y se pueden filtrar por año. Cada grupo muestra:
  - partes;
  - abiertos;
  - fuera de plazo;
  - sin servicio;
  - cerrados.

  Necesidades se agrupa igual: mes, unidad, SUIGE, situación, prioridad, medio o resolución.
- **Comunicación con la empresa, siempre:**
  - En cada parte (abierto o cerrado), «✉ Escribir a la empresa lo que necesites»: información, consulta, documentación,
    presupuesto, reclamación, conformidad u otra. Abre Outlook con copia a los responsables y queda en la cronología.
  - En cada necesidad, un panel «📡 Comunicación con la empresa» con su cronología (columna `COMUNICACIONES`). Ahí se escribe
    a la empresa y se registra lo que contesta (enterado, presupuesto, fecha de inicio, respuesta).
  - La autorización enviada también queda en esa cronología.
  - Si el contrato basado no tiene el correo de la empresa, se usa el del acuerdo marco.

## 2026-12-02 · 4: qué hace quien es solo de unidad

Las unidades no gestionan.
- **Lo que hacen:**
  - dar de alta partes y necesidades, y corregir lo que les devuelvan;
  - anotar la llegada del técnico y el «reparado»;
  - dar la conformidad de la necesidad ejecutada;
  - el estadillo «sin novedad»;
  - comunicar con la empresa.
- **Lo que ven:** lo suyo y, con «USUARIOS UNIDADES», todo lo de su unidad; sus estadísticas, su estadillo y su informe, con los
  datos de su unidad.
- **Lo que no pueden:** validar, reclamar, elevar, devolver, cerrar, penalizar, priorizar ni autorizar.
- **Pestañas ocultas:** Contratos y Priorizar y empresa.
- **Quién gestiona** (03/12/2026, versión 2026-12-03 · 3): solo SUIGE, IGE y DIACU (por sus grupos) y quien tiene **Control
  total** en la lista. Tener «Diseño» o poder gestionar listas en Colabora (un administrador local, por ejemplo) no da
  gestión: esa persona es un usuario de unidad más.

## Unidad de cada usuario (01/12/2026, versión 2026-12-01 · 3)

Funciona igual que en Cesión, con la lista común del sitio «USUARIOS UNIDADES», que se activa en Accesos. Quien solo es de
unidad:

- da partes y pide necesidades **solo en sus unidades**;
- **ve todo lo de ellas**: partes, necesidades y estadillo;
- puede llevar el seguimiento de la reparación y la comunicación con la empresa de los partes de su unidad, aunque los haya
  dado un compañero;
- **sin unidad asignada no puede dar partes ni pedir necesidades**.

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

## 2026-12-17 · 1: plazos de las necesidades, rechazo por «no corresponde» y alta de las ya pedidas

- **Fecha de la petición:** el control empieza en la fecha de salida del mensaje por vía confidencial (si es anterior al alta).
  Las unidades dan de alta las necesidades **pedidas desde el 01/01/2026 que aún no se han desarrollado**, con la fecha real.
  Las pedidas antes de 2026 no se admiten con su fecha: se piden de nuevo (mensaje nuevo). El año y el mes de la necesidad
  son los de la petición. Lo explican el formulario y un aviso en la pestaña. El primer año admitido se cambia en Ajustes.
- **Plazos por fase** (Ajustes › «Necesidades: plazos y catálogos», días naturales):
  - respuesta de la SUIGE: 15 días;
  - resolución de IGE si se eleva: 15;
  - empezar la ejecución tras autorizar: 30;
  - duración de la ejecución: 60.
- **Planificación:** al autorizar, la SUIGE (o IGE si estaba elevada) puede marcar **inicio y fin previstos**. Si los marca,
  mandan esas fechas en vez de los plazos de Ajustes.
- **En cada necesidad:**
  - en la lista: «📅 pedida el … · N días» y, si se pasa algún plazo, «⚠ Plazo incumplido: N días»;
  - en la ficha: una tabla por fase (desde, plazo o planificación, hecho el, días, días de incumplimiento, situación);
  - «Pendiente de crédito» no tiene plazo: se muestra lo que lleva esperando.
- **Filtro y recuento:** filtro «⚠ Con plazo incumplido» y casilla en el resumen con los días de incumplimiento en total.
  En la vista agrupada, columna «Plazo incumplido».
- **Exportación:**
  - en el CSV: fecha de la petición, días desde la petición, inicio previsto, días de incumplimiento y fases incumplidas;
  - en el informe PDF: un apartado «Incumplimientos de plazo».
- **«✖ Rechazar: no corresponde»** en el panel de la SUIGE. Exige el motivo del catálogo o una observación, cierra la
  necesidad y avisa a la unidad. Sigue constando si se respondió fuera de plazo.
- **Columnas nuevas** en «MESEINS NECESIDADES»: `FECHAINIPREV` (inicio previsto) y `FECHAPRIMRESP` (primera respuesta, para
  que una respuesta posterior, por ejemplo tras «pendiente de crédito», no cambie el plazo de la primera). Se añaden con
  «Crearlas» (solo las que faltan).

## 2026-12-17 · 2: gravedad de las averías y presupuestos frente al anexo de materiales

**Gravedad** (antes «criticidad»):
- Cada avería es **MUY GRAVE, GRAVE o LEVE**. El plazo de solución es de 24 h, 72 h y 7 días (168 h); se cambia en
  Ajustes › Configuración de MESEINS.
- El semáforo, la reclamación, la penalización estimada, el informe y las estadísticas se miden contra ese plazo.
- La respuesta sigue siendo la del contrato (y su «respuesta en avería muy grave»).
- Los partes antiguos se leen sin tocarlos: CRÍTICA = MUY GRAVE, ALTA = GRAVE, NORMAL = LEVE.
- Guardar la configuración ya no borra los plazos y catálogos de Necesidades (antes se perdían).

**Materiales del anexo y presupuestos** (pestaña «💶 Materiales y precios», solo SUIGE y Control total):
- **Lista «MESEINS MATERIALES»:** la relación de materiales del anexo con su precio (código, material, unidad, precio y
  contrato; sin contrato = vale para todos).
  - Se da de alta a mano o se **pega desde Excel** (código · material · unidad · precio). Si se vuelve a pegar un código, se
    actualiza su precio.
  - CSV y, para cada material, el precio medio que presupuestan las empresas y su desviación.
- **Lista «MESEINS PRESUPUESTOS»:** en la ficha de cada parte de avería, la SUIGE anota el presupuesto de la empresa línea
  a línea (material del anexo o fuera del anexo, cantidad y precio de la empresa).
  - La aplicación calcula el importe según el anexo, la diferencia por línea y total (€ y %), lo que va fuera del anexo y la
    diferencia con el precio orientativo de la unidad.
  - La SUIGE decide: se asume, se asume parcialmente o no se asume. Las dos últimas exigen motivo.
  - Comparativa en PDF.
- **Análisis:** presupuestos por empresa (total, según el anexo, diferencia, no asumidos) y relación ordenada por desviación.
- **La unidad**, en el parte y solo si quiere: «Material y precio orientativo» (columnas `MATERIALORIENT` y `PRECIOORIENT`
  de la lista de partes). No ve precios ni presupuestos.
- **Permisos:** las dos listas se crean con **permisos propios**:
  - quien las crea y los propietarios del sitio, con Control total;
  - los grupos `SEGURIDAD_SUIGE…`, con Colaborar.

  El grupo de unidades y los demás no pueden leerlas (SharePoint responde «acceso denegado»). En el parte no se guarda ningún
  precio. Si una lista ya existía sin proteger, la pestaña lo avisa y tiene el botón «🔒 Dejarla solo para las SUIGE».

## 2026-12-18 · 1: «instalada», supervisión de la SUIGE y módulo económico

**Instalada por la empresa y supervisión de la SUIGE:**
- En la necesidad en ejecución, la unidad pulsa «✔ La empresa lo ha instalado» con la fecha y su conformidad. La necesidad
  se cierra marcada «✔ instalada». En los partes, la unidad ya anotaba la reparación y su conformidad.
- **Supervisión:** la SUIGE anota si lo ha supervisado (**in situ, documentalmente o no procede**), con fecha y
  observaciones. Columnas `SUPERVISION`, `FECHASUPERV`, `SUPERVISOR` y `OBSSUPERV` en las listas de partes y de necesidades.
- Puede no ser inmediata. Mientras no se anote, sale «👁 Pendiente de supervisar» en:
  - las tarjetas y la ficha;
  - Pendientes de la SUIGE;
  - el filtro de Necesidades;
  - el informe de necesidades (apartado 5);
  - el informe detallado (sección «Supervisión de la SUIGE»).
- En Ajustes se elige qué averías se supervisan (muy graves y graves —por defecto—, todas o ninguna) y si se supervisan
  las necesidades instaladas.

**Módulo económico** (bloque «💰 ECONÓMICO», solo SUIGE —cada una sus dotaciones—, IGE —todas, porque lleva el control— y Control total; la versión · 2 dejó fuera a IGE y la · 3 lo devuelve, con el botón «👥 Asegurar el acceso de IGE» para la lista ya creada; lista `MESEINS CREDITOS` con permisos propios):
- Cada fila es una **dotación**: año, SUIGE, unidad, concepto, tipo de gasto y necesidad vinculada. Lleva sus importes y
  referencias de **RC (comprometido)**, **contratado** y **pagado (OK)**.
- **Estados:** 🔴 NO EJECUTADO → 🟡 INICIADO · RC → 🔵 CONTRATADO → 🟢 PAGADO (OK).
- **Indicadores:**
  - dotación, % comprometido y % pagado frente al **objetivo a la fecha** (por defecto, RC 30/60/90/100 % y OK
    15/40/70/100 % al final de cada trimestre; se cambian en Ajustes);
  - lo que queda sin comprometer;
  - barra de avance;
  - tablas por SUIGE y por unidad;
  - evolución mensual con los objetivos.
- **Necesidades autorizadas sin dotación:** la pestaña las lista, con «＋ Dotación», que rellena la ficha. La ficha de la
  necesidad muestra su situación económica.
- **Carga:** a mano o pegando desde Excel (SUIGE · unidad · concepto · tipo · dotación · RC · contratado · OK).
- CSV e informe económico en PDF.

## 2026-12-18 · 4: qué ve cada uno

- **La unidad:**
  - da de alta partes y necesidades, y ve solo los suyos y los de su unidad, con sus informes, estadísticas y estadillos;
  - tras enviarlos, solo anota hechos: llegada del técnico y reparación con su conformidad, «instalada», aviso a la empresa
    y comunicaciones libres;
  - la gestión (valorar, reclamar, validar, cerrar, elevar, priorizar, contratos, precios, económico) es de la SUIGE.
- **IGE (y DIACU)**, como responsable final, ve de todas las SUIGE **solo lo que la SUIGE ya ha tramitado**:
  - partes reclamados, valorados, cerrados o elevados, y los estadillos mensuales para el control de entregas;
  - necesidades ya respondidas por la SUIGE o elevadas.

  Lo que aún está en la unidad o esperando a la SUIGE no le aparece. Si además es de una SUIGE o administrador, lo ve todo.

## 2026-12-18 · 5: el económico rehecho como «la hucha»

Sustituye al módulo de dotaciones de la · 1 a la · 4. La lista «MESEINS CREDITOS», si se llegó a crear, ya no se usa y se
puede borrar.

- **Unidades con MESEINS** (Ajustes › «🏢 Unidades con MESEINS», lista «MESEINS UNIDADES», la leen todos): el
  administrador marca, por mando de 2.º nivel, las unidades de M3N con MESEINS, como en CECONSEG. Si hay alguna marcada,
  solo esas aparecen al dar partes y necesidades y tienen bolsa.
- **Movimientos** (lista «MESEINS ECONOMICO», solo SUIGE, IGE y propietarios):
  - **PARTIDA:** cada dotación que llega a la SUIGE (3, 4, 5… al año), con su número;
  - **REPARTO:** de la SUIGE a la bolsa de una unidad;
  - **TRASPASO:** entre bolsas (de una unidad a otra o a la SUIGE), por ejemplo para cursos;
  - **GASTO:** a mano (cursos, mantenimiento preventivo…), con factura y OK;
  - **FACTURA:** la que remite la empresa por una avería o una necesidad, con su OK.
- **Gasto automático:**
  - una avería cuyo presupuesto asume la SUIGE (por entero o en parte: «Importe que asume la SUIGE» en el presupuesto) y
    una necesidad autorizada (su importe autorizado) quedan 🟡 **comprometidas** en la bolsa de su unidad;
  - con la factura cuenta su importe real (🔵 **facturado**, con la diferencia con lo comprometido) y con el OK queda 🟢
    **pagado**;
  - lo que sobra vuelve a la bolsa.
- **Pantalla:**
  - partidas del año, comprometido, facturado, pagado (frente al objetivo trimestral de Ajustes) y 🔴 sin ejecutar;
  - tabla de bolsas: asignado, comprometido, facturado, pagado y disponible, en rojo si se pasa;
  - gastos con «＋ Factura» y «✔ OK»;
  - movimientos;
  - CSV e informe en PDF.
- Cada SUIGE ve lo suyo; IGE, todo. La ficha de la necesidad autorizada dice lo comprometido en la hucha.

## 2026-12-20 · 1: diseño «sala de control»

Solo cambia el aspecto; la lógica y las listas son las mismas.
- **Tipografía:** rótulos, navegación y cifras en **Barlow Semi Condensed**, de estilo DIN y con licencia SIL Open Font
  License. Va incrustada en el HTML (sin recursos de internet), así que se ve igual en cualquier equipo. El texto sigue en
  Segoe UI.
- **Navegación compacta:** una fila por bloque (incidencias, necesidades, económico, común), cada uno con su filete de
  color. Sustituye a las tarjetas grandes.
- **Color:** rojo, ámbar y verde quedan solo para estados. El resto es azul Defensa y acero, sin degradados.
- **La franja de situación** del panel es lo destacado: cifras grandes en una sola banda.
- **Formas y textos:** tarjetas planas, tablas con cabecera gris y cifras alineadas, encabezados sin mayúsculas forzadas.
- **Accesibilidad:** foco visible con el teclado y respeto a «reducir movimiento».

## 2026-12-20 · 2: menú de bloques arriba

- Arriba, una fila con los bloques **Incidencias** (azul), **Necesidades** (petróleo), **Económico** (bronce) y **Común**
  (acero), cada uno con su color y su descripción.
- Al pulsar un bloque, debajo salen solo sus pestañas, en lugar de las cuatro filas apiladas.
- El número de pendientes sale sobre el bloque.

## 2026-12-20 · 3: empresas y responsables de los contratos

- **Empresa adjudicataria editable:** en el contrato se escribe a mano o se elige de la lista. La lista base se mantiene
  en Ajustes («Empresas adjudicatarias») y se le añaden solas las que ya figuran en los contratos. Los partes y las
  necesidades ofrecen esa misma lista.
- **Acuerdo marco:** lo dan de alta y lo mantienen IGE o cualquier SUIGE. Cada contrato basado lo mantiene su SUIGE.
- **Responsables del contrato:** es un campo nuevo de personas (`RESPCONTRATO`, varias personas del directorio). Esas
  personas editan el contrato aunque sean de unidad, y entonces ven la pestaña Contratos. Los responsables de un acuerdo
  marco editan también sus basados. Mientras un contrato no tenga ninguna persona elegida, vale quien figure por su
  nombre, correo o cuenta en «Responsable del contrato» o en «Copia de las comunicaciones».
- **Nadie borra:** la aplicación crea en el sitio el nivel **«Colaborar sin eliminar»**: leer, añadir y modificar, pero sin
  borrar elementos ni versiones. Es el que da ahora en todas sus listas. Si no se puede crear, usa «Colaborar».
  - Accesos › Preparación › «🛡 Que nadie pueda borrar»: en cada lista de la aplicación cambia «Colaborar», «Editar» o
    «Diseñar», heredados o dados, por «Colaborar sin eliminar». No toca a los propietarios ni el Control total, y tampoco
    la lista común de solicitudes de acceso.
  - Contratos › «👥 Dar permiso de escritura…» (administrador): la lista de contratos hereda del sitio. El botón da
    «Colaborar sin eliminar» a los grupos de las SUIGE e IGE y a los responsables de cada contrato.

## 2026-12-21 · 1: IGE analista, penalización, crédito 650/660 y conformidad de la SUIGE

Cambios tras revisar los diagramas de procesos con el usuario.

- **IGE es analista del acuerdo marco.** Ya no se le elevan partes ni necesidades.
  - La SUIGE tiene «ℹ Informar a IGE»: IGE y DIACU reciben la información, el estado no cambia y queda la fecha.
  - Lo elevado con versiones anteriores se sigue terminando igual.
  - IGE ya no prioriza necesidades ni comunica con la empresa.
- **Penalización:** al cerrar, la SUIGE la propone y la decide IGE. La decisión es «se penaliza», «con otro importe» o
  «no se penaliza», con su motivo. Aparece en los Pendientes de IGE y se avisa a la SUIGE. Columnas nuevas en partes:
  `PENALDECISION`, `IMPORTEPENALFIN`, `FECHAPENALDEC`, `OBSPENALDEC`.
- **Necesidades:**
  - **Autoriza la SUIGE**, y también es la SUIGE quien pasa «pendiente de crédito» a «autorizada».
  - **«Autorizada parcialmente»** obliga a decir qué parte del proyecto se autoriza (`PARTEAUT`). Lo no autorizado se
    pide como necesidad nueva.
  - **Conformidad:** la unidad informa de que la empresa lo ha ejecutado, con el parte firmado adjunto. Pasa al estado
    nuevo «EJECUTADA» (`EJECUTADANOTA`). La SUIGE da la conformidad y dice cómo lo ha comprobado (supervisión in situ,
    documental…).
    - Si es conforme, se cierra con la supervisión anotada.
    - Si es «no conforme», vuelve a «en ejecución».
- **Supervisión:** muy graves y graves (como estaba). Las necesidades nuevas quedan supervisadas al dar la conformidad.
- **Hucha:**
  - **Solicitud de crédito:** la SUIGE pide crédito del concepto 650 o 660 para una unidad, con su motivación. Va en
    «＋ Movimiento» y usa las columnas `CONCEPTOPRES`, `ESTADOSOL` y `RESPSOL`.
  - IGE la acepta o la rechaza (con motivo). Aceptada, entra en la bolsa de esa unidad.
  - El RC sigue apuntándose al aceptar el presupuesto.
  - Se quita el objetivo de OK por trimestre.

## 2026-12-21 · 2: activación de la plataforma y borrado por el administrador

- **Pendiente de activación:** mientras no se active, solo la ven el administrador (Control total), IGE y DIACU.
  - Los demás ven «MESEINS está pendiente de activación: se pondrá en marcha una vez se formalice el nuevo acuerdo
    marco», con la fecha prevista si se ha puesto.
  - Quien no tiene acceso puede solicitarlo, y las solicitudes se aprueban en Accesos como siempre.
- **Ajustes › «▶ Activar la plataforma»:** la tarjeta va la primera de Ajustes. Lleva la fecha prevista (opcional) y el
  botón para volver a dejarla pendiente. Se guarda en la configuración (`activa`, `fechaAct`, `activadaEl`, `activadaPor`).
  Sin activar, viene así por defecto.
- **El administrador ve todo:** antes, con Control total solo se veía lo propio, salvo estando también en IGE.
- **Borrar:** en la ficha del parte (ya estaba) y ahora también en la de la necesidad, «🗑 Eliminar». Va a la papelera de
  reciclaje y antes queda anotado en el historial quién lo mandó. Solo lo ve quien puede eliminar en la lista. Con
  «Colaborar sin eliminar», eso es solo Control total.

## 2026-12-21 · 3: «Permiso para guardar» reconoce «Colaborar sin eliminar»

- En Accesos, la línea «Permiso para guardar» solo contaba los niveles de SharePoint (Colaborar, Editar, Diseño, Control
  total). Los grupos que ya tenían «Colaborar sin eliminar» salían con ✕ aunque podían guardar. Ahora ese nivel cuenta.
- Después de «🛡 Que nadie pueda borrar», Accesos se vuelve a leer y muestra el estado real.

## 2026-12-21 · 4: bloque «Gestión del AM», bolsas y previsión de gasto

- **Menú:** Contratos y Materiales y precios pasan a un bloque propio, **📜 Gestión del AM** (morado).
- **Título:** «Medios electrónicos de seguridad · partes, plazos y contratos — Aplicación desarrollada por el Cte. Alfredo
  Sánchez Sender de SUIGESUR».
- **Asignar las bolsas:** encima de la tabla de bolsas hay cuatro botones: «🏦 ＋ Partida recibida», «➗ ＋ Repartir a una
  unidad», «⇄ Traspaso» y «📨 Pedir crédito a IGE». Cada unidad tiene además «＋ Asignar», que abre el reparto a esa
  unidad.
- **📈 Previsión y realidad:** la SUIGE anota lo que prevé gastar.
  - Cada previsión lleva la bolsa (la de una unidad o la de la SUIGE), un concepto y el trimestre, o todo el año a partes
    iguales. Los conceptos son correctivo (averías), necesidades (inversión), preventivo, cursos, material y otros.
  - Se compara con lo real (comprometido, facturado y pagado) por trimestre. Para cada concepto se ve la desviación y el
    porcentaje ejecutado, y hay barras del acumulado previsto frente al real.
  - En rojo sale lo que pasa de la previsión en más de un 5 % y lo que no estaba previsto.
  - Las previsiones son movimientos «PREVISION» de la hucha y no mueven dinero.

## 2026-12-23 · 1: permisos de todas las listas

Síntoma: algunos usuarios veían que Colabora les pedía usuario y contraseña (DICODEF). Era porque les faltaba permiso en
alguna lista: «Dar Colaborar a los grupos» solo actuaba en la lista de partes, y la de necesidades se había quedado con
permisos propios pero sin los grupos.

- **Accesos › Preparación › 🔐 Permisos de las listas de MESEINS:** muestra lista por lista qué grupo necesita qué y si
  lo tiene (✔/✕). Lee los permisos propios de la lista o, si hereda, los del sitio.

  | Lista | Escribir («Colaborar sin eliminar») | Leer |
  |---|---|---|
  | Partes y necesidades | MESEINS_UNIDADES, SEGURIDAD_… y DIACU_MESEINS | — |
  | Contratos | SEGURIDAD_… | unidades y DIACU |
  | MESEINS UNIDADES, USUARIOS UNIDADES y MESEINS RESPONSABLES | — | todos |

- **«🔧 Arreglar los permisos»:** da solo lo que falta y no quita nada. Si la lista hereda, antes le da permisos propios
  copiando los del sitio.
- El nivel se reconoce escrito «Colaborar sin eliminar» o «Colaborar_sin_eliminar», que es como aparece en Colabora.

## 2026-12-24 · 1: listas que se quedaron solo con su creador

- El panel «🔐 Permisos de las listas» revisa también **MESEINS MATERIALES**, **MESEINS PRESUPUESTOS** (SUIGE) y
  **MESEINS ECONOMICO** (SUIGE e IGE), y en las tres comprueba que los **propietarios del sitio** tienen Control total.
  «🔧 Arreglar los permisos» añade lo que falte. A las unidades no les da nada en estas listas.
- Al crear esas listas, si un paso de los permisos fallaba se cortaba el resto y la lista quedaba solo con quien la
  creaba. Ahora sigue con los demás pasos.

## 2026-12-28 · 1: «Nuevo parte» y «Nueva necesidad» en su bloque

- El botón de la cabecera desaparece. «＋ Nuevo parte» va en la fila de pestañas de **Incidencias** (con Partes, Búsqueda
  y consulta, Estadísticas…) y «＋ Nueva necesidad» en la de **Necesidades**, cada uno con el color de su bloque.
- Sin cambios en lo que ve cada uno: quien es de unidad solo consulta lo suyo y lo de sus unidades (lista USUARIOS
  UNIDADES).
