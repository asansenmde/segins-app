# [INCIDENTES] Incidentes de seguridad en instalaciones (Colabora, sitio JIGE)

Página para la lista de incidentes de seguridad que usa la página del sitio
`/et/jige/colaborativo/SitePages/INCIDENTES DE SEGURIDAD.aspx` en Colabora.

- **Avisos por correo con envío robusto** (versión 2026-10-22 · 1, como Permisos; receta «Envío robusto» de `SHAREPOINT.md`): si
  Colabora rechaza una dirección («destinatario válido»), el aviso se reenvía uno a uno, por la cuenta de la persona y,
  si tiene una cuenta antigua sin buzón, a su otra cuenta con su mismo nombre. Quien tramita ve a quién llegó y a quién
  no, y cada aviso queda anotado en «Observaciones del expediente». La solicitud de acceso avisa si el correo a los responsables no ha salido. En *Ajustes*, «Correo de prueba».

- **Permiso para guardar partes** (versión 2026-11-01 · 1): aprobar una solicitud mete a la persona en el grupo
  `INCIDENTES_UNIDADES`, pero eso solo da acceso a la página. Para guardar el borrador hace falta además el permiso
  **«Colaborar» en la lista** de incidentes. Si el grupo no lo tiene, Colabora contesta «Acceso denegado» al guardar.
  Ahora el formulario avisa antes de rellenarlo si la cuenta no puede guardar, el error se explica, y en *Ajustes ›
  Accesos* la línea «Permiso para guardar partes» dice qué grupos (`INCIDENTES_UNIDADES` y `SEGURIDAD_*`) lo tienen.
  El botón «Dar «Colaborar»…» se lo da en la lista; si la lista hereda los permisos del sitio, antes los independiza
  copiando los que ya tiene.

- **Sin «Abrir en Colabora» ni «Formulario InfoPath»** (versión 2026-11-03 · 1, a petición del usuario: daban problemas y
  todo el circuito se hace en la página). Los adjuntos del parte se ven y descargan en la ficha («📎 Adjuntos»).

- **Guardado robusto** (versión 2026-11-03 · 2). Un solo guardado a la vez: «Guardar borrador» e «Informar a SUIGE»
  se bloquean mientras dura. Si algo falla *después* de escribir en la lista (adjuntos, correo, recarga), dice que está
  guardado y que no hace falta repetir. Si se repite tras un fallo, se actualiza el parte ya creado. Antes de crear uno
  nuevo, mira si diste de alta el mismo parte (fecha y hora, unidad y tipo) en los últimos 30 minutos; así no se duplica
  si se cortó la respuesta de Colabora. El formulario vuelve a leer el permiso al abrirse y, si falta, dice con qué
  cuenta se ha entrado. Pruebas: escenario «ciclo» (triple clic, respuesta cortada, fallo tras guardar).
- **Motivo del rechazo** en las solicitudes de acceso: campo propio, obligatorio para denegar. Va en el correo
  («Motivo del rechazo») y el solicitante lo ve al entrar.

- **Copia protegida sin las marcas del ofuscador** (03/11/2026): ver `SHAREPOINT.md`, «Si la copia protegida sale como
  código». Compactada como un minificado normal, con bloqueo propio a `*.mdef.es`; `FUERTE=1` para la ofuscación anterior.

- **La SUIGE puede devolver o descartar un parte** (versión 2026-11-03 · 3), en la fase REMITIDO A SUIGE y siempre con
  motivo:
  - **↩ Devolver a la unidad para corregir**: vuelve a BORRADOR. Se avisa al responsable, al autor y al personal que puede
    visualizarlo, y la ficha muestra «Devuelto por la SUIGE para corregir» con el motivo.
  - **✕ No procede · archivar**: EXP CERRADO, con «NO PROCEDE: motivo» como valoración de la SUIGE. Se avisa a la unidad
    con copia a IGE.

  En los dos casos queda anotado en el historial. No se borra ningún parte, para que quede constancia.

## Estado

1. Diagnóstico (`prueba-incidentes.html`): hecho. Lista «INCIDENTES DE SEGURIDAD» (URL `Lists/INTRUSIONES`).
2. **Página `incidentes.html`**: formulario y circuito del InfoPath reproducidos en la página.

## La página `incidentes.html`

Se sube a una biblioteca de Colabora (la misma que `permisos.html` vale) junto con `img/incidentes-minisdef.png` e
`img/incidentes-uso-oficial.png` (sin la carpeta `img`, al lado de la página: los usan los correos). Consulta el sitio
`/et/jige/colaborativo` con la sesión del usuario.

**Reproduce el formulario InfoPath** `incidentes_de_seguridad.xsn` (se analizó la plantilla; no se copia al repositorio):
mismos campos, textos de ayuda, botones, valores de `ESTADO` y reglas.

### Formulario de notificación («＋ Nuevo parte» y «Completar e informar a SUIGE»)

| Sección | Campos (columna) |
|---|---|
| Datos del responsable de la información | Empleo (lista `empleos` del sitio CALIDAD-VIDA de SUIGESUR; si no se puede leer, los 16 empleos del formulario) · Responsable que va a tramitar la información (`ResponsableDeLaInformacion`; «Gestor identificado correctamente» si eres tú) · Personal que puede visualizar la información (`grupo`; la página mira si la columna admite varias personas o una sola y, si es una, guarda la primera; todas van en `correosPersonasInfo`, reciben los avisos y ven el parte por su correo) |
| BAE afectada (orgánicas y no orgánicas que dependen de la cadena IGE en seguridad de las instalaciones) | Mando de primer nivel (**se elige**; hasta el 14/12/2026 era siempre IGE) › segundo nivel › unidad, **en cascada** como el InfoPath: listas `M1N` › `M2N` (por `ID_M1N`) › `M3N` (por `M2N`). Se guarda el **número** del elemento en `MANDO1N–3N` y el **nombre** en `MN1–MN3`; al cambiar un nivel se vacían los inferiores |
| Datos del incidente | Tipo · Lugar (provincia, lista `PROVINCIAS`) · Fecha y hora (`FechaNotificacion`) · ¿Zona señalizada? · ¿Reiterada? · Probabilidad · ¿Denuncia? y nº |
| Responda a todas las preguntas | Observación, análisis, medidas, control de medidas, conclusión (con las ayudas del InfoPath) · Aceptación de los protocolos (`ACEPTACION`) · Adjuntos |

- **Guardar borrador**: `ESTADO` = BORRADOR (basta la fecha, que la lista exige). Se puede modificar cuantas veces haga falta.
- **Informar a SUIGE** (botón azul): **solo el responsable de la información**, como en el InfoPath. Exige todos los
  campos y la aceptación. La SUIGE sale del **mando de 2.º nivel** (`MN2`): SUIGESUR, SUIGENOR, SUIGEPIR, SUIGECAN,
  SECOORCEN, DIAPER, DIIN; **MADOC va a la SUIGESUR** (así lo hace la plantilla). Si el mando no tiene SUIGE, avisa y no envía.
  Guarda `ESTADO` = REMITIDO A SUIGE, `ResponsableDelParte`, `SUIGES` (si es una de sus opciones), `Title` = fecha de
  alta, `correosPersonasInfo` = correos del «personal que puede visualizar», y sube los adjuntos.

### Circuito (valores de `ESTADO` que escribe el InfoPath)

| Fase | Quién | Botones | Qué guarda |
|---|---|---|---|
| BORRADOR | responsable / autor | Guardar borrador · Informar a SUIGE | ver arriba |
| REMITIDO A SUIGE | grupo `SEGURIDAD_<SUIGE>` | Informar a DIACU (siempre primero) | `VALORACIONSUIGES`, `ValoradoPorSUIGE`; `ESTADO` = REMITIDO A DIACU |
| REMITIDO A DIACU | `SEGURIDAD_IGE` | Actualizar información · INFORMAR A IGE | `VALORACIONDIACU`, `ValoradoPorDIACU`; al informar, `DIACU` = ELEVADO POR DIACU y `ESTADO` = REMITIDO A M1 |
| REMITIDO A DIACU, pasados 2 días hábiles | grupo `SEGURIDAD_<SUIGE>` | ELEVAR A IGE (sin valoración de DIACU) | `ESTADO` = REMITIDO A M1; anotación en el historial y correo a IGE con copia a la SUIGE |
| REMITIDO A M1 (en IGE) | `SEGURIDAD_IGE` | Valoración de IGE | `valoracionIGE`, `ValoradoPorIGE`; `ESTADO` = VALORADO INCIDENTE POR JIGE |
| VALORADO INCIDENTE POR JIGE / EN SEGUIMIENTO | `SEGURIDAD_IGE` | Cerrar expediente | `ESTADO` = EXP CERRADO (en el InfoPath no hay botón; se hacía a mano). Se puede reabrir con motivo (EN SEGUIMIENTO) |

Los partes antiguos con otros valores se colocan así: ENVIADO → remitido a SUIGE; REMITIDO A IGE → en IGE; CERRADO →
cerrado. Cada trámite se anota con nombre y hora en `ObservacionesDelExpediente`. Antes de guardar se comprueba que
nadie ha cambiado el parte (fecha y estado) y que te corresponde la acción. `REGISTRODEACTIVIDAD` no se toca.

**Quién ve qué**: DIACU e IGE (grupo `SEGURIDAD_IGE`), todo. **Administrar la lista o tener Control total NO da acceso a
los partes de otras SUIGE**. Cada SUIGE, los de su mando de 2.º nivel (o columna `SUIGES`); todos, los que dieron de
alta, de los que son responsables o en los que figuran como «personal que puede visualizar». Filtro en el servidor; si
Colabora no lo admite, se leen solo número, autor, responsable, personas, SUIGES y cadena de mando para localizarlos.
La protección real es la de la lista.

**Pestañas**: Incidentes registrados (recuadros por fase, probabilidad alta, reiterados, denuncias, últimos partes),
Pendiente de valoración y tramitación (mis borradores y lo que espera a mi papel, en rojo; «Ya tramitados por mí» en
verde), Búsqueda y consulta (filtros, agrupada por provincia, unidad, probabilidad, SUIGE, tipo, fase o mes; PDF y CSV),
Estadísticas y Ajustes (solo Control total).

**Correos** (formato oficial, enlace `incidentes.html?id=N`, nunca con los textos del parte), con los asuntos del InfoPath:

| Paso | Asunto | Para | Copia |
|---|---|---|---|
| Informar a SUIGE | NUEVO INCIDENTE DE SEGURIDAD EN ARG <SUIGE> | `SEGURIDAD_<SUIGE>` | personal que puede visualizar |
| SUIGE › DIACU | NUEVO INCIDENTE DE SEGURIDAD VALORADO POR SUIGE | `SEGURIDAD_IGE` | personal que puede visualizar (oculta) |
| DIACU › IGE | INCIDENTE DE SEGURIDAD VALORADO POR DIACU | `SEGURIDAD_IGE` | SUIGE |
| SUIGE › IGE (DIACU fuera de plazo) | INCIDENTE … ELEVADO POR <SUIGE> SIN VALORACIÓN DE DIACU | `SEGURIDAD_IGE` | SUIGE |
| Valoración de IGE | INCIDENTE DE SEGURIDAD ACTUALIZADO | SUIGE | personal que puede visualizar |
| Cierre | … EXPEDIENTE CERRADO | SUIGE | responsable, autor y personal que puede visualizar |

Remitente: el de Colabora («Colaborativo»). Se probó a cambiarlo y el servidor aceptaba el envío pero el correo no llegaba, así que se dejó como estaba. Tras cada envío la página dice a cuántos llegó, qué grupos no dejan ver sus integrantes y ofrece «Enviarlo también desde Outlook». La plantilla InfoPath envía a **buzones escritos a mano**; la página, en cambio, a los **integrantes de los grupos**
de Colabora (no se copian buzones al código). Si un grupo oculta sus integrantes, se ofrece preparar el correo en Outlook.

**Fallos de la plantilla InfoPath** (no se reproducen): las reglas de SUIGEPIR y SECORCEN envían el correo al buzón de
SUIGESUR; la regla de DIIN comprueba DIAPER (un parte de DIIN no se envía); «Actualizar información» de DIACU manda el
correo de «valorado por JIGE».

**Grupos** (constantes `ROLES` y `GRUPO_CORREO` al principio del código): confirmados con los permisos de la lista.
DIACU e IGE comparten `SEGURIDAD_IGE`.

## Archivos

- `prueba-incidentes.html`: diagnóstico. **Solo lee** con la sesión del usuario.
  - **Paso 1**: lista las listas del sitio y marca con ⭐ las que usa la página «INCIDENTES DE SEGURIDAD». Para eso
    busca en la página identificadores de listas y rutas `/Lists/…`; el texto de la página no se guarda.
  - **Paso 2**: «Analizar» una lista da su estructura: columnas (nombre interno, tipo, obligatoria, opciones), vistas,
    tipos de contenido, flujos de trabajo, formularios y los permisos propios en la lista.
  - Recuentos solo de columnas de opciones, sí/no, fechas (por año, pasadas o futuras), números, personas y búsquedas
    (cuántas rellenas y cuántas distintas).
  - **No pide ni enseña textos libres** (asunto, descripción…), nombres de personas ni fechas concretas. De las
    opciones, solo los valores que se repiten 3 o más veces. Las columnas cuyo nombre sugiere personas (jefe,
    responsable, instructor…) dan solo el número de opciones.
  - Se puede subir a **cualquier biblioteca de Colabora** donde se puedan subir archivos (por ejemplo la de
    `permisos.html`): consulta el sitio `/et/jige/colaborativo` con la sesión del usuario.
- `prueba-incidentes.html` · **paso 2 «Analizar el formulario»**: compara la cadena de mando (MANDO1N–3N, MN1–MN4), la
  provincia y el grupo de los partes con las listas auxiliares (M1N–M4N, UNIDADES IGE, PROVINCIAS, UGE) y mira qué listas
  y columnas usa el código del formulario de alta. Solo porcentajes, recuentos y nombres de listas y columnas. Sirve para
  hacer el alta dentro de la página sin romper las vistas de cada SUIGE. Prueba: `pruebas/diagnostico-formulario.mjs`.
- **Nombre REST de MN1–MN4**: su nombre interno empieza por «_» (`_x004d_N1`), y en el REST de SharePoint se llaman
  `OData__x004d_N1`. Pedirlos con el nombre corto daba «HTTP 400» al leer la lista. Además, si Colabora rechaza otra
  columna, la página la quita, repite la lectura y lo avisa en el panel.
- `pruebas/simulacion.mjs`: prueba de la página con un sitio simulado (ligero y *verbose*): papeles, alcance (SUIGE,
  MADOC, «personal que puede visualizar»), el circuito completo, correos, conflicto, formulario (cascada de mandos,
  personas, adjuntos, borrador, informar a SUIGE, solo el responsable), impresión, CSV, estadísticas y enlace. Uso: `node incidentes/pruebas/simulacion.mjs`.
- `pruebas/diagnostico.mjs`: prueba con un sitio simulado (formato ligero y *verbose*, paginación, privacidad).
  Uso: `node incidentes/pruebas/diagnostico.mjs`.

**Plazo de DIACU** (20/10/2026): la SUIGE ya no informa directamente a IGE. Si DIACU no lo eleva en **2 días hábiles**
(sin sábados ni domingos; no descuenta festivos) contados desde la anotación «INFORMADO A DIACU» del historial, la SUIGE
puede elevarlo a IGE desde el día siguiente (`PLAZO_DIACU`). Mientras tanto la ficha dice desde qué día podrá.

## Correo de prueba (Ajustes)

En Ajustes (Control total), «✉ Enviarme un correo de prueba» manda un aviso con el formato nuevo a las direcciones
indicadas (por defecto, la propia). Sirve para distinguirlo del correo con formato antiguo, que no lo envía la página
sino una regla o flujo de trabajo de la lista heredado de InfoPath: desactivarla cuando se confirme que llega el nuevo.

## Autoría y versión protegida para Colabora

© 2026 Cte. Alfredo Sánchez Sender: aviso en la cabecera del HTML, `meta author/copyright` y pie visible con la versión
(no sale al imprimir).

- **`incidentes.html`** es el **original legible** (el que se edita; se guarda en local/repositorio).
- **`colabora/incidentes.html`** es la **copia protegida que se sube a Colabora**. Se regenera con
  `cd incidentes/proteger && npm install && node proteger.mjs` cada vez que cambia el original: código ofuscado
  (javascript-obfuscator, *self-defending*), **bloqueo de dominio** `.mdef.es` (fuera de Defensa no arranca) y sin los
  comentarios internos del HTML y del estilo.
- Probar la copia protegida: `INC_HTML=incidentes/colabora/incidentes.html node incidentes/pruebas/simulacion.mjs`.

## Panel, Estadísticas e Informes (20/10/2026)

- **Panel**: cabecera con el usuario y sus papeles; tarjetas «Esperan mi acción», «Expedientes abiertos», «Partes de
  los últimos 30 días» y «Partes en total»; el **circuito** en colores (borradores › SUIGE › DIACU › IGE › valorados ›
  cerrados), cada fase lleva a la consulta filtrada.
- **Estadísticas**: tarjetas de probabilidad alta o muy alta (abiertos), reiterados, con denuncia, partes del año y
  cerrados (antes en el panel) y barras de colores (probabilidad y fase con su color).
- **Confirmar, guardar, avisar y cerrar** (versión 2026-10-26 · 1; · 2: la confirmación es una caja dentro de la ficha,
  no `window.confirm`, que en el portal o con los diálogos bloqueados no sale; · 3: menú de pestañas en tarjetas como Permisos): informar a DIACU, elevar a IGE, la valoración de IGE,
  cerrar y reabrir piden confirmación; al aceptar se guarda, se envía el aviso, se cierra la ficha y el resultado (y si el
  correo no salió, con «Preparar el correo en Outlook») queda arriba en la página. Lo que falle después de guardar (correo,
  anotación, recarga) ya no sale como «No se pudo guardar». Con el parte ya valorado, el botón es «Actualizar la valoración
  de IGE». Motivo: un usuario de IGE sin permiso de correo en Colabora («Acceso denegado» al enviar) veía «… is null» tras
  guardar y repetía la valoración.
- **Informes** (como VSA): filtros de siempre, agrupar por tipo, SUIGE, provincia, unidad, probabilidad, año,
  trimestre, mes o situación; apartados: resumen, comparativa con totales, evolución mensual, distribución por
  probabilidad y por tipo, lugares con incidentes repetidos, relación de partes y, opcional, el detalle de cada parte
  con sus textos, las valoraciones de SUIGE/DIACU/IGE y el historial (se leen solo al imprimir). Impresión oficial
  (PDF) y CSV. Sin borradores.

## Control de acceso (acreditaciones) · 20/10/2026

Como VSA (receta en `SHAREPOINT.md`). Tiene acceso quien esté en `SEGURIDAD_<SUIGE>`, `SEGURIDAD_IGE`, en el grupo propio
**`INCIDENTES_UNIDADES`** (unidades que notifican partes) o tenga Control total. Quien no, ve «🔒 No tienes acceso» y el
formulario «Solicitar acceso» (lista común «SOLICITUDES ACCESO APLICACIONES», `Aplicacion` = INCIDENTES; hasta la versión
2026-10-27 se usaba por error la lista interna oculta «Solicitudes de acceso» de SharePoint). En «Accesos › Preparación» hay
enlaces para abrir la lista y crear la **alerta de SharePoint** de cada solicitud nueva (llega siempre; el correo de la página
lo envía la cuenta de quien solicita, que aún no tiene permisos, y Colabora puede rechazarlo).

- **Personal de información**: quien figura en «Personal que puede visualizar la información» de algún parte entra
  siempre, solo a ver esos partes (sin «Nuevo parte»), aunque no esté en ningún grupo.
- **Transición** (`ACCESO.transicion`): quien ya figura en algún parte (lo dio de alta o es responsable) sigue entrando
  con un aviso de «acceso provisional» y un botón para pedir la acreditación. Cuando todos estén acreditados, poner
  `transicion: false`.
- **Aviso de cada solicitud** por correo a la dirección fija de `ACCESO.avisarCorreos` (asansen@et.mde.es, a petición
  del administrador; no depende de que se vean los miembros de ningún grupo). En Accesos › Preparación, «Probar el
  aviso» manda uno de prueba y muestra los destinatarios.
- Pestaña **Accesos** (Control total): preparación, solicitudes pendientes (solo las de INCIDENTES), aprobar (alta en el
  grupo y correo), denegar, miembros y retirar acceso.

## Dentro de una página del portal (20/10/2026)

Si se abre dentro de `SitePages/<App>.aspx` (iframe; receta en `SHAREPOINT.md`), los enlaces de los correos llevan
a esa página con `?id=N`. En Accesos › Preparación, botón para ocultar (o volver a mostrar) la biblioteca donde está
el `.html`. Prueba: escenario «portal» y «accesos» de la simulación.

## Documentos adjuntos (05/11/2026)

En la ficha, apartado **«Documentos adjuntos»** con cada archivo para abrirlo o descargarlo (`items(n)/AttachmentFiles`);
la ficha impresa lleva sus nombres.

## Eliminar un registro (05/11/2026)

En la ficha, panel rojo **«Eliminar el registro»**, solo para quien tiene permiso de eliminar elementos en la lista
(`EffectiveBasePermissions`, bit `DeleteListItems`); a los demás no les sale. Pide confirmación dentro de la ficha y
lo manda a la **papelera de reciclaje** de Colabora (`items(n)/recycle()`), desde donde se puede restaurar. Ojo: con el
nivel «Colaborar» Colabora deja eliminar a todos los miembros; para que solo eliminen algunos, darles a los demás un
nivel de permiso sin «Eliminar elementos». Prueba: escenario «adjuntos y eliminar» de la simulación.

## Versión 2026-11-12 · 1: unificada y responsables de los avisos por escalón

- **Unificada:** junta la 2026-11-03 · 3 (otra sesión: devolver a la unidad o «No procede», guardado sin duplicados, aviso de
  permisos, sin «Abrir en Colabora» ni InfoPath, protección nueva con `\x3c`) y la 2026-11-05 · 1 (esta: «Documentos
  adjuntos» y botón rojo «Eliminar» solo con permiso). La 11-05 · 1 se hizo por error sobre la base del 27/10.
- **Por qué no llegaban los avisos a la SUIGE:** los destinatarios salían de los integrantes del grupo (SEGURIDAD_SUIGESUR…),
  leídos con la cuenta de quien tramita. Una unidad no puede verlos, así que el parte llegaba a la SUIGE sin aviso.
- **Responsables por escalón** (*Ajustes › ✉ Responsables de los avisos por escalón*, solo Control total): lista
  **«INCIDENTES RESPONSABLES»** (`Title` = escalón: SUIGESUR, SUIGENOR, SUIGECAN, SUIGEPIR, SECOORCEN, DIIN, DIAPER,
  JEFATURA DE IGE, DIACU, IGE; `Responsables` = personas; `Correos` = otras direcciones). Cada aviso va al grupo del
  escalón (si se puede leer) **y además a sus responsables**. Un parte sin SUIGE va a los responsables de IGE.
  «✉ Probar» manda un aviso de prueba a quien lo recibiría; si nadie, lo dice.
  La lista la tiene que poder **leer todo el mundo** y modificar solo el administrador.
- Autoría también en la cabecera («— Cte. Alfredo Sánchez Sender»), además del pie.
- Pruebas: escenarios «responsables» (crear la lista, alta, dirección mal escrita, probar con grupos ocultos) y «control
  total» con los grupos ocultos, sin y con responsables.
- **Copia cifrada entera** (13/11/2026): vuelve la ofuscación fuerte por defecto (`LIGERO=1` para el compactado), con todos
  los textos cifrados, también los nombres de campo y las expresiones regulares (se pasan a texto antes de ofuscar). Probada
  con la simulación completa normal y con `PROXY=1` (filtro de la red).

## Solicitudes de acceso que no avisan (20/11/2026, versión 2026-11-20 · 1)

El administrador no se enteraba de las solicitudes: el aviso lo envía quien solicita, desde su cuenta, y Colabora no
siempre se lo deja (no tiene acceso todavía), y las pendientes solo se leían al abrir «Accesos». Ahora:
- **Al abrir la página**, quien tiene Control total ve arriba un recuadro naranja «👥 Solicitudes de acceso pendientes»
  con las de esta aplicación (botón «Revisarlas en Accesos») y cuántas hay en las demás (VSA, PÉRDIDAS…), leídas de la
  lista común. Ya no depende del correo.
- **Constancia del aviso:** quien solicita apunta en su solicitud (columna «Aviso por correo», `AvisoCorreo`, que la
  página crea sola al entrar el administrador) si el correo salió, a quién, o por qué no. En «Accesos» cada solicitud
  pendiente lo enseña: «✉ Aviso por correo: enviado a …» o, en rojo, «NO salió desde su cuenta: motivo».
- **Una vía más para el correo:** si no encuentra la cuenta del administrador ni en la lista ni en el directorio, prueba
  la que sale de la dirección fija (`asansen@et.mde.es` → `i:0#.w|et\asansen` y `et\asansen`).
- **Preparación** dice si tu cuenta está guardada para el aviso y, si no, por qué (por ejemplo, si tu correo en Colabora
  no es la dirección fija del aviso).

## Aviso de un incidente nuevo a la SUIGE (20/11/2026, versión 2026-11-20 · 2)

Cuando la unidad pulsa «Informar a SUIGE», el aviso sale desde la cuenta de la unidad hacia los integrantes del grupo
`SEGURIDAD_<SUIGE>` (si la unidad puede verlos, casi nunca) **y los responsables de esa SUIGE** puestos en
Ajustes › «Responsables de los avisos por escalón» (lista «INCIDENTES RESPONSABLES»). El resultado queda en el historial
del parte («Observaciones del expediente»).
- Antes la página tenía que buscar la cuenta de cada responsable en el directorio, y una unidad no suele poder: el
  correo se quedaba en su dirección y Colabora la rechaza. Ahora la cuenta se lee de la propia lista de responsables
  (y de los grupos, cuando se ven), así que el aviso va a la cuenta aunque tramite una unidad.
- Las «Otras direcciones» de esa tabla no tienen cuenta: Colabora puede rechazarlas. Mejor poner a las personas en
  «Responsables».

## Pasar a histórico (26/11/2026)

En **Ajustes** (Control total), «🗄️ Pasar a histórico»: elegir año y meses (por la fecha de alta), «Ver qué entra»,
«Exportar» (ZIP con el Excel de todas las columnas, el historial y los datos personales, los adjuntos y `REGISTRO.txt`),
«Informe del periodo» para el PDF que se remite a IGE y «Borrar lo exportado» (escribiendo «BORRAR <año>»; va a la papelera
de reciclaje de Colabora). Por defecto solo los expedientes cerrados; la casilla «Incluir también los abiertos» es para
empezar de cero.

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

**BAE afectada (14/12/2026, versión 2026-12-14 · 1):** el mando de primer nivel ya no está fijo en IGE, se elige el de la BAE. El de
segundo nivel solo ofrece la cadena de seguridad de las instalaciones: SECOORCEN, SUIGESUR, SUIGEPIR, SUIGENOR, SUIGECAN o la
Jefatura de IGE. La unidad es una de ese mando. Los partes antiguos (con IGE como primer nivel) se abren y modifican igual.
**Mando de primer nivel en las consultas (14/12/2026, versión 2026-12-14 · 2):**
- Primera pestaña: se puede agrupar por mando de primer nivel.
- Búsqueda y consulta: filtro «Mando de primer nivel» y agrupar por mando de primer o de segundo nivel.
- Estadísticas: gráfico «Por mando de primer nivel».
- Informes: agrupar por mando de primer o de segundo nivel.

**15/12/2026 (2026-12-15 · 1):** bajo el mando de segundo nivel, un texto explica que es el de la cadena de seguridad de las
instalaciones del área de responsabilidad de la BAE, aunque su primer nivel no sea IGE.

## 2026-12-20 · 1: diseño «sala de control» (como MESEINS)

Solo cambia el aspecto; la lógica y las listas son las mismas.
- Rótulos, navegación y cifras en Barlow Semi Condensed (licencia SIL Open Font License), incrustada en el HTML.
- La navegación pasa a una barra compacta; rojo, ámbar y verde quedan solo para estados.
- Franja de situación con cifras grandes; tarjetas planas sin degradados; tablas con cifras alineadas.
- Encabezados sin mayúsculas forzadas; foco visible con el teclado y respeto a «reducir movimiento».

## 2026-12-28 · 1: RFI (Request for Information) · Anexo I

Para pedir más información a la unidad sobre un incidente. La unidad **no ve nada** hasta que la SUIGE lo pide.

1. **La SUIGE** abre la ficha y, en «📋 Solicitar más información a la unidad», marca las preguntas básicas y escribe las
   suyas. Las básicas son 14, genéricas y sin fechas, en cuatro apartados: identificación, control de acceso y registros;
   escolta; tramitación administrativa; otros. El aviso va a la unidad: responsable, autor y personal autorizado.
2. **La unidad** contesta cada pregunta y elige el tipo de respuesta: hecho observado, comprobación realizada, valoración
   del personal o no se ha podido verificar. Puede guardar sin enviar. Al enviar, las respuestas van a la SUIGE.
3. **La SUIGE** las revisa. Si está conforme, las remite a IGE; si no, pide más con preguntas nuevas.
4. **IGE** puede pedir más información con preguntas nuevas. El aviso llega a la unidad y a la SUIGE. La unidad contesta
   **directamente a IGE con copia a la SUIGE**. IGE cierra el RFI cuando tiene lo que necesita.
5. **Documentos:** IGE puede adjuntarlos **siempre**, en cualquier fase y también con el RFI cerrado. La unidad y la SUIGE
   pueden adjuntarlos cuando les toca.
6. **«🖨 Anexo I · RFI»** (imprimir o PDF) muestra las preguntas por apartado, las respuestas con su tipo y quién las dio,
   la nota final y las rondas de la tramitación.
- Las tarjetas llevan la insignia «📋 RFI · …». En «Pendiente» aparecen «contestar», «revisar» y «respuestas recibidas en
  IGE».
- Los datos van en la lista **INCIDENTES RFI**: un elemento por incidente, con las preguntas y respuestas en JSON y el
  historial. El administrador la crea en Accesos › Preparación con los mismos permisos que la lista de incidentes.

## 2026-12-28 · 2: comunicaciones por correo según el nivel

- **«✉ Comunicar por correo»** en la ficha. El correo llega según quién escribe:
  - si escribe **la SUIGE**, a la unidad y a la propia SUIGE;
  - si escriben **DIACU o IGE**, a todos los implicados en el incidente: unidad, SUIGE, DIACU e IGE.

  Queda anotado en el historial del incidente y no cambia su fase.
- **Valoración de IGE:** el aviso llega ahora a toda la cadena (unidad, SUIGE, DIACU e IGE) con el texto de la
  valoración, para que cada escalón sepa cómo actuar.

## 2026-12-29 · 1: «Colaborar sin eliminar» y «Que nadie pueda borrar»

- Nivel de permiso propio **«Colaborar sin eliminar»**: leer, añadir y modificar, sin borrar elementos ni versiones. Es
  el mismo que en MESEINS y también se reconoce escrito «Colaborar_sin_eliminar». La aplicación lo da cuando concede
  permiso: en «Dar Colaborar a los grupos» y en el grupo de DIACU.
- **Accesos › Preparación › «🛡 Que nadie pueda borrar»**: en la lista de incidentes y en la de RFI cambia «Colaborar»,
  «Editar» y «Diseñar» por «Colaborar sin eliminar».
  - No toca el Control total, a los propietarios ni a quien lo pulsa.
  - Tampoco toca las listas comunes, como la de solicitudes de acceso.

## Maqueta de las unidades nuevas (2026-12-30)

- `maqueta/incidentes-maqueta.html` se genera con `python3 incidentes/maqueta/generar.py` y se cifra con
  `cd incidentes/proteger && node proteger.mjs maqueta`, que la deja en `maqueta/colabora/incidentes-maqueta.html`.
- Es igual que Incidentes, pero lee las unidades de `UNIDADES_M1N`, `UNIDADES_M2N` y `UNIDADES_M3N` de
  `/et/SUIGESUR/colaborativo`, usando el número IDAPP. El formulario solo ofrece las unidades activas.
- Es **solo de lectura**: no guarda nada ni envía correos.
- Una banda arriba dice cuántos partes encuentran su unidad en las listas nuevas, cuáles no la encuentran (por su
  número), cuáles apuntan a una unidad de baja y cuáles tienen el nombre corregido.
- Prueba: `INC_HTML=incidentes/maqueta/incidentes-maqueta.html node incidentes/pruebas/simulacion.mjs`.
- `incidentes.html` no cambia.

## 2026-12-30 · 1: unidades propias de SUIGESUR y corrección de datos

- **Unidades:** Incidentes lee las unidades de las listas propias de `/et/SUIGESUR/colaborativo`: `UNIDADES_M1N`, `M2N`
  y `M3N`. Las gestiona la Consola central de accesos, en «🏢 Unidades».
  - Usa el número IDAPP, que es el mismo de IGE en las importadas, así que los partes y USUARIOS UNIDADES siguen
    valiendo.
  - El formulario solo ofrece las unidades activas.
  - Si esas listas no existen o están vacías, sigue con M1N, M2N y M3N de IGE, como antes.
  - Con las listas propias, «＋ Añadir una unidad» de Accesos remite a la consola.
- **«✎ Corregir los datos del parte»**, solo para el administrador y en cualquier fase. Se pueden corregir el tipo, la
  fecha, la provincia, la unidad (con su cadena de mando), la SUIGE, la probabilidad, si es reiterada, el empleo, el
  responsable del parte, «otro», el nº de denuncia y el estado.
  - Exige un motivo.
  - En el historial queda cada dato con su valor anterior y el nuevo.

## 2026-12-30 · 2: las unidades de SUIGESUR solo cuando se activan

- Incidentes lee las unidades de SUIGESUR **solo si el administrador las ha activado** en la consola, en «🏢 Unidades» ›
  «▶ Activar». La activación es una marca `[UNIDADES EN SUIGESUR]` en la descripción de la lista M3N del sitio de IGE.
- Sin la marca, ni siquiera pide esas listas y usa M1N, M2N y M3N de IGE. Así nadie sin acceso al sitio de SUIGESUR
  recibe la petición de contraseña de Colabora.
- El aviso «No se pudieron leer estas listas del formulario» dice ahora el motivo de cada lista (sin permiso de lectura
  o no existe). Al administrador le indica qué botón pulsar.

## 2026-12-30 · 3: sin petición de contraseña al dar un parte

- El formulario leía los empleos de otro sitio (`/et/SUIGESUR/colaborativo/CALIDAD-VIDA`, lista «empleos»). A quien no
  tiene acceso allí, Colabora le pedía usuario y contraseña al pulsar «＋ Nuevo parte».
- Ahora usa los empleos que trae la propia página. Al dar un parte no se pide nada fuera del sitio de Incidentes, y la
  prueba simulada lo comprueba.
