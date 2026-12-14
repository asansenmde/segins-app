# Tareas Colabora · Gestor de Tareas en SharePoint interno

> Proyecto independiente de SEGINS (raíz del repositorio), de la app personal [Tareas NLT](../tareas/) y del
> [visor de MENSADEF](../mensadef/).

Versión de Tareas NLT que se ejecuta **dentro de Colabora** (SharePoint interno del Ministerio) y trabaja
sobre la lista **«Gestor de Tareas»** del sitio `/et/SUIGESUR/JSUIGE`, con la sesión del usuario.
Los datos no salen del servidor: la página no carga nada de internet ni envía nada fuera.

- `tareas-nlt-colabora.html`: **original legible** (el que se edita). © 2026 Cte. Alfredo Sánchez Sender.
- `colabora/tareas-nlt-colabora.html`: **copia protegida, la que se sube a Colabora** (código ofuscado y bloqueado al
  dominio `.mdef.es`). Se regenera tras cada cambio con `cd colabora/proteger && npm install && node proteger.mjs`.
  La app se sube a una biblioteca del sitio y se abre desde allí (o dentro de una página del portal).
  Lee la lista con la API REST y escribe solo para **dar de alta, modificar y comentar** asuntos, con los
  permisos del usuario (403 = sin permiso). **Nunca borra.**
- **Pestaña Tareas** (versión 2026-10-22): cabecera con el usuario y sus asuntos; cinco tarjetas de resumen que filtran
  al pulsarlas (fuera de plazo, vencen hoy, próximos 7 días, en curso, terminados este mes); grupos plegables con
  contador (se recuerda cuáles están abiertos); colores por estado, prioridad y plazo («Retraso de 5 días», «Faltan
  3 días»); botón **Tarjetas / Tabla** compacta; filtros de búsqueda, negociado, responsable, estado y prioridad con
  «Limpiar filtros». Pie de autoría con la versión.
- **Recorrido de estados** (pestaña Tareas): pendientes › en curso › en espera › terminados, con su número; al pulsar uno se
  ven solo esos. La ficha de cada asunto marca su fase. Qué valor de ESTADO cae en cada fase se ajusta en *Ajustes*.
- **Estadísticas** (pestaña propia, con los filtros de la barra): periodo (este mes, trimestre, año, últimos 12 meses o
  todo); abiertos y fuera de plazo hoy, creados y terminados en el periodo, % de NLT cumplida, retraso medio (al terminar
  y de los vencidos) y tiempo medio de resolución; evolución mensual (creados y terminados, también en tabla); abiertos
  por negociado, responsable y prioridad (fuera de plazo / en plazo / sin NLT) con terminados y % en plazo.
  Imprimir / PDF y CSV.
- **Calendario con colores**: fuera de plazo, prioridad crítica o alta y en espera; punto rojo en los días con
  vencidos, número de asuntos por día, fines de semana sombreados, botón «Hoy» y leyenda.
- **Los enlaces de los correos llevan al asunto dentro de la página** (versión 2026-10-23 · 2): el correo de asignación,
  «Recordar por correo», los avisos y las citas de Outlook abren `tareas-nlt-colabora.html?id=N`, que entra directamente en la
  ficha. Se mantienen, como alternativa, «Ver en Colabora» en la ficha y «Prefiero el formulario de Colabora» en el formulario.
- **Expediente = nº de Colabora y estado ⇔ fecha de fin** (versión 2026-10-23 · 3): el expediente es el Id del elemento
  («Exp. N»); al crear se escribe también en `ControlExpediente`, y al modificar uno antiguo se sustituye su texto (que se
  sigue viendo en la ficha y en la búsqueda). Si el estado es de terminado hay que poner la fecha de finalización, y si se
  pone la fecha el estado tiene que ser de terminado. La situación la manda solo el estado: los asuntos antiguos con fecha
  de fin pero estado abierto (o terminados sin fecha) salen como abiertos (o terminados) con un aviso ⚠ hasta corregirlos.
- **Diagnóstico del correo** (`prueba-correo.html`; para subir, la cifrada `colabora/prueba-correo.html`, 17/11/2026): todas las
  aplicaciones envían los avisos con `SendEmail` y la cuenta de quien está en la página. Abierta en Colabora por cualquiera,
  dice con su cuenta si tiene correo en el perfil, qué permiso tiene en el **sitio** (las cuentas con permiso solo en la lista
  tienen «Acceso limitado» y Colabora no les deja enviar), sus grupos, y envía una prueba enseñando la respuesta exacta del
  servidor y qué significa. Resumen sin nombres ni direcciones para el administrador. Prueba: `node colabora/pruebas/prueba-correo.mjs`.
- **Versión 2026-11-17 · 1 (META):**
  - Ficha: «✕ Cerrar ficha» en rojo arriba (cabecera fija) y al final, con «🖨 Imprimir» al lado: la ficha completa (datos,
    descripción, observaciones y todos los comentarios con autor y fecha) en A4, para imprimir o guardar en PDF.
  - «Estado (pulse para cambiar de estado)» en los pasos de la ficha.
  - Pantalla principal a todo el ancho; en pantallas anchas las tarjetas se reparten en columnas.
  - Quién ve qué: lo que tiene asignado (responsable o implicado) y lo de su departamento; ya no lo que solo creó. El filtro
    «Responsable» solo lo tiene quien lo ve todo (Control total o «Lo ve todo» en Ajustes › Quién ve los expedientes).
- **Versión 2026-11-16 · 2: Punto de Situación** (aviso de la sesión de Puntos de Situación, con el visto bueno del usuario):
  - Antes de escribir en «PS Aportaciones» (incluir o «Actualizar la situación») se lee del servidor la hora de cierre vigente
    del punto: si ya pasó, lo dice y no escribe; si no, guarda `CierrePunto` con esa hora (la copia atrasada de la entrada se
    corrige sola). Era el «Error de validación de datos de lista» con el punto abierto. El error de validación se explica
    aunque Colabora responda 500.
  - Si la situación lleva formato o imágenes (`[b]`, `[i]`, `[u]`, `[r]`, `[[imagen:…]]`), no se edita aquí: se enseña sin
    marcas y enlaza a `puntos-situacion.html?punto=<PuntoId>&neg=<Negociado>` (en la misma carpeta que META, si existe).
    Lo escrito a mano como «[b]» se guarda como «(b)», como en su página.
- **Versión 2026-11-16 · 1 (META):** en la ficha, «✕ Cerrar» junto a «✎ Modificar» y otro al final (tras los comentarios);
  el botón del formulario de alta dice «Crear tarea» en vez de «Crear en Colabora». El Gestor común no cambia.
- **Versión 2026-11-13 · 2:** sin «Agregar elementos» o «Editar elementos» en la lista, META lo dice antes de escribir (al
  crear se escribe también el nº de expediente, que necesita «Editar elementos»). Quien solo tiene permiso en la lista
  («Acceso limitado» en el sitio) no envía correos desde Colabora (se le prepara en Outlook), no busca en el directorio ni da de
  alta personas en el sitio: esas peticiones sacaban la pantalla de usuario y contraseña. El nivel propio «META» debe ser una
  copia de «Colaborar» con «Eliminar elementos» (con «Editar elementos», «Ver versiones», «Examinar información de usuario»,
  «Utilizar interfaces remotas», etc.).
- **Versión 2026-11-13 · 1:** al pasar un asunto al Punto de Situación, META mira antes los permisos en «PS Aportaciones»
  (añadir, o modificar la entrada). Si no los hay, lo dice y no envía nada: antes Colabora sacaba la pantalla de identificarse.
- **Versión 2026-11-12 · 7:** En el sitio JSUIGE el nivel «Colaborar» no incluye «Eliminar elementos»: para la lista
  «Gestor de Tareas MENSADEF» se usa un nivel propio «META» (copia de Colaborar con «Eliminar elementos»). No dar Control total
  para eliminar: en META, Control total es administrador (ve todos los expedientes y Ajustes). si no deja eliminar, el aviso dice el motivo concreto: la lista solo deja tocar lo que
  cada uno creó (Acceso a elementos), el nivel permite modificar pero no eliminar, o la cuenta solo tiene lectura.
- **Versión 2026-11-12 · 6:** antes de eliminar un asunto se leen sus permisos (GET). Si quien lo intenta no puede
  eliminarlo, se le dice claramente y no se envía nada: antes Colabora sacaba la pantalla de identificarse (como pasaba
  en el Punto de Situación). Vale para META y para el Gestor común (es la misma función).
- **Versión 2026-11-12 · 5 (META):** en la ficha el estado se elige solo entre ⚙️ En curso y ✅ Terminada (Pendiente y
  En espera no tienen estado propio en la lista y no hacían nada).
- **Versión 2026-11-12 · 4 (solo META; el Gestor común sigue igual):**
  - Ficha: el estado se elige pulsando los pasos de arriba (Pendiente › En curso › En espera › Terminada); al pasar a
    Terminada se pone la fecha de finalización y al salir se quita. Ya no están «Finalizar», «Cambiar estado» ni «Ver en Colabora».
  - Botones de la ficha: Modificar, Recordar por correo, 🔔 Recordar asignación (antes «Enviar aviso de asignación») y Eliminar.
  - Los correos que se preparan en Outlook (mailto) se abren en una ventana nueva y META no se pierde.
  - Marcas «Para tratar en»: 📋 «Reunión de entradas» (antes «Punto de situación») y ⭐ «Punto Situación semanal» (antes
    «Tratar con el General»). Solo cambia el nombre que se ve: en la lista se guarda lo mismo y el Punto de Situación sigue igual.
  - Filtros (Tareas, Informes y Avisos): cada uno solo ve sus departamentos; Control total, todos.
- **Versión 2026-11-12 · 3:**
  - En las solicitudes de acceso salía «fecha no válida»: `fCorta` solo entiende «aaaa-mm-dd» y `Created` trae la hora.
    Ahora se usa `fSol`, con día y hora.
  - Campos obligatorios marcados con un asterisco rojo: empleo, teléfono, departamento y «para qué necesitas el
    acceso». Si falta alguno, se dice cuál y se marca en rojo.
- **Versión 2026-11-12 · 2: cerrar la carpeta.** Ocultar no impide abrir la dirección de la biblioteca y ver lo que
  hay dentro. Para eso, en Ajustes › «Cerrar la carpeta» (Control total):
  - la biblioteca deja de heredar los permisos del sitio;
  - quien tenía Leer, Colaborar o Editar pasa a «Lectura restringida». Si el sitio no tiene ese nivel, se crea
    «META solo abrir», con ver y abrir elementos y ver páginas, pero sin ver formularios ni vistas;
  - Control total, Diseño y quien la cierra no cambian;
  - con eso se puede abrir `META.html` con su dirección, pero no la carpeta;
  - «Volver a abrirla» la deja heredando otra vez los permisos del sitio.

  Ajustes dice si la carpeta está abierta (y para quién) o cerrada. Prueba: `meta-acceso.mjs`.
- **Versión 2026-11-12 · 1: ocultar la biblioteca.** En Ajustes › Lista de SharePoint se dice en qué biblioteca está
  la página (p. ej. «aplicaciones») y se puede ocultar de «Contenido del sitio» o volver a mostrarla. Es un MERGE
  `Hidden`, igual que en Incidentes y VSA. La página sigue funcionando con su dirección. Prueba: `meta-acceso.mjs`.
- **Versiones 2026-11-11 · 10 y · 11: solicitud de acceso como en Incidentes.**
  - Sin alta no se ven las pestañas ni «Nuevo asunto» / «Desde correo». Tampoco se abre ningún alta, ni siquiera la
    que llega desde SENDERO.
  - Pantalla «🔒 No tienes acceso a META» con:
    - la sesión;
    - el formulario «Solicitar acceso»: nombre y correo de la cuenta, empleo (propuesto del perfil), teléfono,
      departamento (catálogo u «Otro») y motivo;
    - el botón «📨 Enviar solicitud de acceso»;
    - «Tus solicitudes», con su estado y el motivo del rechazo.
  - El formulario sale siempre. Si «META SOLICITUDES» no existe o no deja escribir, la solicitud va solo por correo.
  - Cada solicitud **avisa por correo solo a `AVISAR_SOLIC`** (asansen@et.mde.es), como en Incidentes, y dice si el
    aviso ha salido. En la · 11 iba también a los propietarios del sitio; el usuario lo quitó en la · 12.
  - Columnas nuevas: `Empleo` y `Telefono`. Si la lista es anterior, esos datos van en el motivo.
- **Versión 2026-11-11 · 9: solicitud de acceso en META** (como en el resto de aplicaciones; receta de VSA).
  - **Quien no está dado de alta** (con «META MIEMBROS» ya creada) no ve ningún expediente. Ve «🔒 Aún no tienes acceso
    a META» y el formulario: marca su departamento (catálogo o «Otro», escrito como en MENSADEF), escribe el motivo y
    pulsa «Solicitar acceso». Después ve si está pendiente, o el motivo si se le denegó, y puede pedirlo otra vez.
  - **Lista «META SOLICITUDES»** (Persona, Departamentos, Motivo, Estado, Respuesta). La crea el administrador en Ajustes
    › «Quién ve los expedientes» › «📨 Solicitudes de acceso»:
    - con «solo sus elementos» (`ReadSecurity`/`WriteSecurity` = 2);
    - abierta con «Colaborar» a «Usuarios del dominio» (`breakroleinheritance` + `addroleassignment`), para que
      cualquiera pueda pedir.
  - Hay enlace para la **alerta de SharePoint** de solicitudes nuevas, y la bienvenida del administrador avisa de las
    pendientes.
  - **Dar de alta:** crea o completa su fila de «META MIEMBROS» con los departamentos pedidos, marca la solicitud
    «Aprobada» y le manda un correo (envío robusto).
  - **Denegar:** pide el motivo, marca «Denegada» y manda un correo.
  - Si aún no existe «META MIEMBROS», no se bloquea a nadie (cada uno ve lo suyo, como antes).
  - Prueba: escenario 6 de `meta-acceso.mjs`.
- **Versión 2026-11-11 · 8:** la copia protegida de META se llama **`colabora/colabora/META.html`** (antes
  `tareas-nlt-colabora-mensadef.html`) y se sube a `…/JSUIGE/aplicaciones/META.html`, la dirección que SENDERO trae por
  defecto. El alta desde SENDERO para el PSIT se titula «Pasar directamente al PSIT (queda registrado en META)».
- **Versión 2026-11-11 · 7: Punto de Situación desde SENDERO.** Si `#importar` trae `punto: true`:
  - el alta se titula «📋 Nuevo asunto para el Punto de Situación»;
  - el asunto se crea con `TratarEn = TRATAR CON EL GENERAL` (si la lista tiene la columna);
  - al abrirse la ficha se pulsa solo «📋 Incluir en …» (`psAbrirAlCrear`).

  Si no hay punto abierto o la aplicación no está instalada, lo avisa y el asunto queda marcado como propuesta.
  Prueba: escenario 6b de `punto-situacion.mjs`.
- **Versión 2026-11-11 · 6: departamentos solo en META.** El Gestor común es para otros asuntos y vuelve a sus
  negociados de siempre: «Negociado asignado» (desplegable con las opciones de la lista), «Negociados implicados»,
  filtros con todos los negociados y sin el catálogo de Ajustes. Lo de SENDERO le llega sin departamento. Todo lo de
  departamentos depende de `DEP = PROPIO`; los textos pasan por `tx()`. Del cambio solo le queda el orden nuevo del
  alta (asunto; negociado y responsable con «✎ Cambiar»; lo demás).
- **Versión 2026-11-11 · 5: catálogo de departamentos.**
  - Las opciones de las columnas «Negociado asignado» e «implicados» son el **catálogo de departamentos**, el mismo
    para todos.
  - Se gestiona en Ajustes (Control total) › «🏢 Departamentos (células de MENSADEF)»:
    - «Poner las 12 células de SUIGESUR» (lista dada por el usuario, `CELULAS_SUIGESUR`). Pide confirmar y quita las
      opciones antiguas de la columna.
    - «＋ Dar de alta» otra célula, escrita como en MENSADEF.
    - ✕ para quitar una.
  - Se guarda con MERGE en las dos columnas (`Choices` + `FillInChoice=true`). Para instalarlo en otro sitio, se ponen
    allí sus células.
  - Los filtros (pantalla e informes) muestran el catálogo, más las células que manda SENDERO y las que hay en los
    expedientes. Los negociados antiguos que aún tienen expedientes salen aparte («Antiguos (en expedientes
    anteriores)»).
- **Versión 2026-11-11 · 4:**
  - **Fuera lo antiguo:** solo se ofrecen células de MENSADEF, también en «Quién ve los expedientes». Al modificar a
    alguien, sus departamentos actuales siguen saliendo, para no perderlos.
  - **Alta más clara:** asunto; después, en su propio recuadro, «Departamento asignado» y «Responsable de la
    información», con la ayuda debajo (ya no se solapan); después las fechas, el estado y lo demás. El responsable
    tiene «✎ Cambiar» para poner a otra persona (búsqueda con la cuenta del dominio).
  - **Células automáticas:** SENDERO manda, con cada mensaje, todas las células del usuario (`departamentos`). META
    las guarda en el navegador y las ofrece al elegir el departamento, sin escribirlas.
- **Versión 2026-11-11 · 3: todo junto.** Se juntan dos líneas de trabajo que iban por separado:
  - la de la rama `claude/task-manager-web-nlt-n7elx4` (2026-11-10 · 2): en META cada uno ve sus expedientes y los de
    su negociado (lista «META MIEMBROS», Ajustes › «Quién ve los expedientes de META») e «Incluir en el Punto de
    Situación»;
  - la de esta rama: negociado/responsable desde SENDERO y departamentos = células de MENSADEF.

  Fusión a tres bandas desde la base común (2026-11-09 · 2). En «Quién ve los expedientes», los negociados pasan a
  ser **departamentos**: primero las células de MENSADEF, después los negociados antiguos, y un campo para añadir otra
  célula. El control de acceso compara el nombre tal cual, así que una persona dada de alta en «ET 2SUIGE SEGURIDAD» ve
  los expedientes con ese departamento.
  **Batería:** `sh colabora/pruebas/todas.sh` (simulación, importar, quién ve, punto de situación; original, verbose y
  protegidas). Hay que pasarla antes de entregar.
- **Versión 2026-11-11 · 2: departamentos = células de MENSADEF.**
  - En pantalla, «Negociado asignado / implicados» pasa a **«Departamento asignado / implicados»**. Las columnas de la
    lista son las mismas (`NegociadoAsignado`, `NegociadosImplicados`).
  - **Se ofrecen solo células de MENSADEF:** las que ya están en los asuntos (las que no son opciones antiguas de la
    columna) y las que han llegado desde SENDERO a este navegador. El asignado se escribe o se elige (lista
    desplegable); para los implicados hay casillas y «Añadir otra célula de MENSADEF». Los asuntos antiguos conservan su
    negociado (PROCOR, SEGURIDAD…) y se siguen viendo y filtrando.
  - **Activar una vez (Control total):** Ajustes → «Departamentos de MENSADEF» → «Admitir las células de MENSADEF». Pone
    `FillInChoice=true` en las dos columnas (MERGE en `/fields/getbyinternalnameortitle`). No borra ni cambia nada.
    Mientras no esté activado, al guardar una célula se avisa de que hay que activarlo.
  - **Desde SENDERO:** llega `departamento` (la célula del mensaje) y queda puesto como asignado.
  - **Responsable:** siempre quien crea la tarea (también desde SENDERO). Se cambia buscando en el directorio; las
    sugerencias muestran la cuenta del dominio (`et\usuario`) además del correo.
- **Versión 2026-11-10 · 2: en META, cada uno ve solo lo suyo** (solo META; el Gestor común no cambia salvo el número).
  - Ve un expediente quien lo creó, su responsable, el personal implicado y los miembros de **su negociado** (asignado o
    implicado). Lo ven todos quien tiene Control total y quien se marque «Lo ve todo».
  - Los negociados de cada persona se dan de alta en *Ajustes › Quién ve los expedientes de META* (lista **«META MIEMBROS»**:
    `Persona`, `Negociados` separados por «;», `VeTodo`; la página la crea con «Crear la lista»). Alta buscando en el sitio o
    en el directorio, modificar y quitar (a la papelera). Sin la lista, cada uno ve solo lo que creó, lleva o en lo que interviene.
  - La cabecera dice «3 de 6 asuntos» y la bienvenida qué ve cada uno. Es un **filtro de la página**: quien abra la lista
    directamente en Colabora la ve entera (para eso, permisos de la lista en Colabora).
  - Prueba: `node colabora/pruebas/meta-acceso.mjs` (también `VERBOSE=1` y `TAREAS_HTML=colabora/colabora/META.html`).
- **Versión 2026-11-10 · 1: se juntan la · 2 y la · 3**, que se hicieron por separado en dos sesiones: Ajustes solo con
  Control total (· 2) y «📋 Incluir en el Punto de Situación» solo para los asuntos ⭐ Tratar con el General (· 3).
- **Versión 2026-11-09 · 2: Ajustes solo con Control total**, en el Gestor común y en META.
  - La pestaña Ajustes sale solo a quien tiene «Control total» (permiso «Administrar permisos») en la lista o, si la
    lista no se puede leer, en el sitio. A los demás no les aparece y, si la tenían abierta, vuelven a «Tareas».
  - Esto se hizo la mañana del 09/11 en otra rama (`claude/task-manager-web-nlt-n7elx4`, commit 8fca758), pero sobre
    la versión 2026-10-23 · 3. La copia que salió de allí no tenía Finalizar, Eliminar, Tratar en, etc. Ahora está
    portado a la versión buena.
- **Versión 2026-11-09 · 3:** pasan al punto de situación los asuntos marcados **⭐ Tratar con el General** (decisión del
  usuario): sin esa marca la ficha lo explica y no ofrece incluirlo; incluir no cambia las marcas del asunto. Las
  propuestas para PROCOR serán los asuntos ⭐ que aún no estén en el punto abierto.
- **Versión 2026-11-09 · 2: «📋 Incluir en el Punto de Situación».** Un asunto importante (llegado de SENDERO y dado de
  alta en META) se incluye desde su ficha en el punto de situación abierto de la aplicación **Puntos de Situación de
  SUIGESUR** (proyecto aparte, mismo sitio; ver `PENDIENTES.md`).
  - Recuadro azul en la ficha, bajo «Para tratar en». Si la aplicación aún no está instalada (faltan sus listas), lo dice y
    no hace nada más: **queda preparado** para cuando se instale.
  - «📋 Incluir en PS-año-número» abre un formulario: punto abierto, negociado (el del asunto según «PS Negociados»), asunto
    y situación (de la descripción y el último comentario, corregibles) y prioridad (Alta si el asunto es alta o crítica).
  - Solo deja escribir en los negociados de los que el usuario es miembro; los de PROCOR (coordinación) en todos. Si no
    puede, PROCOR lo verá como propuesta.
  - Crea la entrada en «PS Aportaciones» con `Origen` META, `OrigenLista`, `OrigenId` y `OrigenUrl` (enlace a la ficha), al
    final de su negociado, sin duplicar (en la · 2 ponía además la marca 📋; desde la · 3, no).
  - Después la ficha muestra «✓ Incluido en PS-2026-045 · PRL» y, mientras el punto esté abierto, «✎ Actualizar la situación»
    (relee la entrada y la modifica con `MERGE` + `IF-MATCH`). Tras la hora de cierre no deja tocarla, y si Colabora la
    rechaza por la validación de la lista lo explica.
  - Contrato con la aplicación (sus listas las crea ella al instalarse): «PS Puntos» (`Referencia`, `FechaPunto`,
    `Apertura`, `Cierre`, `EstadoPunto`); «PS Negociados» (`Title`, `Orden`, `NombreGestor` con los valores de
    NegociadoAsignado separados por «;», `Miembros`, `Coordina`, `EnInforme`); «PS Aportaciones» (`Title`, `PuntoId`,
    `Referencia`, `Negociado`, `Situacion`, `Prioridad` Normal/Alta, `Orden`, `CierrePunto`, `Origen`, `OrigenLista`,
    `OrigenId`, `OrigenUrl`).
  - La copia de pruebas usa las listas «PS … PRUEBAS». Prueba: `node colabora/pruebas/punto-situacion.mjs` (también
    `VERBOSE=1` y `TAREAS_HTML=colabora/colabora/…` con las copias protegidas).
- **Versión 2026-11-09 · 1: la copia `--propio` se llama META** («Del mensaje a la tarea»), hermana de SENDERO.
  - Cabecera con un escudo azul marino de filo dorado y la «M» dorada, el nombre en letras espaciadas, el lema y debajo
    «Gestión de expedientes MENSADEF — Cte. Alfredo Sánchez Sender».
  - META sale también en el título de la pestaña, la bienvenida, el pie de autoría y el pie de los informes, y en
    «Preparar META» cuando falta la lista.
  - La lista sigue siendo «Gestor de Tareas MENSADEF» y la memoria la misma: no cambia nada de los datos.
  - El Gestor común y la copia de pruebas solo cambian de número de versión.
- **Versión 2026-11-05 · 2:** la copia `--propio` se presenta como **«GESTIÓN DE EXPEDIENTES MENSADEF»**, en azul marino y
  oro (cabecera con emblema y subtítulo, bienvenida, pestañas y botones), para no confundirla con el Gestor común, que es
  verde. Pendiente, aparcado por el usuario: control de acceso por perfil y negociado (análisis hecho el 05/11/2026).
- **Versión 2026-11-05 · 1: estado del asunto.**
  - **En la ficha:** «✅ Finalizar» (o «↺ Reabrir» si ya está terminado), «Cambiar estado» a cualquiera de los de la
    lista y «🗑 Eliminar».
  - **Finalizar** pone el primer estado de terminado (FINALIZADO) y, si no la tenía, la fecha de fin de hoy.
  - **Reabrir** pone el primer estado «en curso» y quita la fecha de fin. Al cambiar a mano, la fecha se ajusta igual.
  - **Eliminar** pide un segundo clic y manda el asunto a la papelera de reciclaje de Colabora (`recycle()`), de donde se
    puede recuperar.
  - **En la pantalla principal**, cada asunto abierto tiene «✔ Finalizar», que pide un segundo clic para confirmar.
- **Versión 2026-11-04 · 3: marcas «para tratar».** En la ficha, «📋 Punto de situación» y «⭐ Tratar con el General»
  marcan o quitan la marca, y se guarda en Colabora: lo ve todo el que use la lista. La tarjeta lleva la marca, y la pantalla
  inicial tiene un recuadro para cada una, con su lista y «🖨 Imprimir relación» (asunto, estado, prioridad, NLT,
  responsable y último comentario). Usa la columna de opción múltiple `TratarEn`; si falta, en Ajustes la crea con «Crear
  la columna» quien pueda administrar la lista. Hay que crearla en cada lista: común, MENSADEF y pruebas.
- **Versión 2026-11-04 · 2:** en la pantalla inicial se ven todos los terminados (antes solo los 200 últimos), de 200 en 200
  con «Mostrar más», y hay filtro «Terminados desde / hasta» (por la fecha de fin). Nueva copia **Gestor propio de
  MENSADEF** (`node proteger.mjs --propio` → `colabora/META.html` (antes `tareas-nlt-colabora-mensadef.html`)): lista «Gestor de Tareas
  MENSADEF», sin banda roja ni [PRUEBAS]; si falta la lista, ofrece usar la de pruebas cambiándole el nombre (conserva sus
  tareas) o crear una vacía.
- **Versión 2026-11-04 · 1 (buena):** pasan a la copia buena las novedades que estaban solo en la de pruebas (recibir
  mensajes de MENSADEF con «#importar», alta desde correos .msg/.eml, avisos de duplicados, actualización automática), para
  que el visor de MENSADEF pueda crear tareas en el Gestor común. La copia protegida se genera con la protección nueva
  (compactada, sin `</head>`, `<body>` ni `<!--` literales dentro del código; ver `SHAREPOINT.md`).
- **Copia de pruebas** `colabora/tareas-nlt-colabora-pruebas.html` (se genera con `node proteger.mjs --pruebas`): se sube
  junto a la buena sin sustituirla. Trabaja sobre la lista **«Gestor de Tareas PRUEBAS»** y nunca sobre la real (no deja
  cambiarla a otra que no acabe en PRUEBAS); guarda sus preferencias aparte; banda roja «VERSIÓN DE PRUEBAS»; los correos
  llevan «[PRUEBAS]» en el asunto. Si falta su lista, ofrece «Crear la lista de pruebas»: copia vacía de las columnas de
  «Gestor de Tareas» (de la real solo se leen las columnas). La versión 2026-10-27 · 1 está **solo en la copia de pruebas**;
  `colabora/tareas-nlt-colabora.html` sigue siendo la 2026-10-23 · 3 hasta que el usuario la dé por buena.
- **Asuntos desde MENSADEF y desde correos de Outlook** (versión 2026-10-27 · 1; ver `SINCRONIZACION.md`): el visor de
  MENSADEF abre la página con `#importar=<datos>` («➜ Crear tarea en Colabora») y aparece el alta rellena (asunto y, en
  la descripción, origen, referencias, expediente de MENSADEF, enlace y texto). También funciona si el `#` llega a la página
  del portal que la contiene. Los correos se arrastran a la página o se eligen con «✉ Desde correo»: `.msg` (Outlook de
  escritorio) y `.eml` (Outlook en la web), leídos en el navegador. **Sin duplicados**: la descripción lleva
  `Id. mensaje MENSADEF: …` o `Id. correo: …`; si se vuelve a pasar, avisa y enseña el asunto existente.
- **Actualización automática** (cada 2 minutos por defecto, *Ajustes*; 0 = no): con la pestaña visible y sin ficha abierta;
  marca «Nuevo» / «Cambiado» lo que han tocado otras personas hasta que se abre.
- **Dentro de una página del portal** (iframe): los enlaces de los correos y «Ver en Colabora» llevan a la página del
  portal (también con `start.aspx#/…`).
- **Alta de asuntos**: botón «＋ Nuevo asunto» o el campo rápido de *Mis NLT*, que entiende fechas escritas
  («informe de visita antes del viernes urgente» → NLT y prioridad Alta). El formulario rellena asunto, NLT,
  inicio, estado, prioridad, negociado(s), responsable (por defecto el usuario), personal implicado,
  expediente, descripción y observaciones, y crea el elemento con `POST …/items` (FormDigest de
  `/_api/contextinfo`). También copia `NombreResponsable`, `correoResponsable`, `NombreImplicados` y
  `correoimplicados`. Se aplican los permisos de la lista (403 = sin permiso de añadir) y se ejecutan sus
  flujos o alertas como con el formulario normal. Enlace alternativo a `NewForm.aspx`.
- **Modificar un asunto** («✎ Modificar» en la ficha): el mismo formulario del alta, relleno. Solo se envían los
  campos cambiados (`MERGE` a `items(id)`). Antes de guardar se relee el asunto: si otra persona lo ha
  modificado desde que se cargó la lista, no se guarda y se avisa (y `IF-MATCH` con su etag evita pisarlo).
  Opcionalmente manda el correo de asignación a las personas añadidas. Incluye «Fecha finalización».
- **Comentarios** (ficha del asunto): se guardan en la columna elegida en *Ajustes* (Observaciones o Registro de
  actividad; por defecto la que tenga «Anexar cambios al texto existente»). Si la columna anexa, cada comentario
  es una entrada nueva y el historial (autor y fecha) se lee de las versiones del elemento con
  `/_vti_bin/Lists.asmx` `GetVersionCollection`, como en el formulario de Colabora. Si no anexa, el comentario se
  escribe al principio del texto con fecha y autor.
- **Buscar personas** (responsable y personal implicado, varias personas): sugiere al escribir, primero entre los
  usuarios del sitio y después en el directorio, como el selector de personas de SharePoint
  (`clientPeoplePickerSearchUser`). Al elegir a alguien del directorio se le da de alta en el sitio con
  `/_api/web/ensureuser`, igual que el formulario de Colabora. Si «Personal implicado» admitiera una sola
  persona, la página lo respeta.
- **Correo de asignación**: al dar de alta un asunto (casilla marcada por defecto en el formulario) se manda
  un correo al responsable, con copia al personal implicado, con los datos del asunto y el enlace a
  `DispForm.aspx`. Lo envía **el propio Colabora** con su correo saliente (`POST /_api/SP.Utilities.Utility.SendEmail`,
  sin pasar por internet). Si el servidor no lo permite, el detalle del asunto ofrece «Preparar correo de
  asignación» en Outlook (`mailto:`). El botón «Enviar aviso de asignación» del detalle lo vuelve a mandar.
- **Avisos por correo** (pestaña *Avisos*): agrupa por responsable los asuntos abiertos que vencen en los
  próximos N días (y los vencidos) y prepara en Outlook, con `mailto:`, un correo por responsable
  (dirección de `correoResponsable` o del usuario; copia opcional a `correoimplicados`). **Lo envía el
  usuario**: la página no manda correos por sí misma. El enlace se limita a ~2000 caracteres. En el detalle
  de cada asunto, «Recordar por correo». También exporta los asuntos propios a Outlook (.ics) con alarma
  N días antes a las 9:00. Para avisos automáticos haría falta un flujo de trabajo en el servidor.
- **Calendario imprimible**: en la pestaña Calendario, «🖨 Imprimir / PDF» abre el mes en una ventana aparte (A4
  horizontal) con los asuntos abiertos en su NLT y los filtros aplicados; desde ahí se imprime o se guarda en PDF.
  Si el navegador no deja abrir ventanas, se descarga como `.html` para abrirlo e imprimirlo.
- **Estado al crear**: «Remitido al negociado» (como al enviarlo desde Colabora); se cambia en *Ajustes*.
- `pruebas/punto-situacion.mjs`: inclusión de asuntos en el Punto de Situación (instalada o no, permisos, cierre, validación).
- `pruebas/simulacion.mjs`: prueba con Playwright contra un Colabora simulado (`node colabora/pruebas/simulacion.mjs`).
  `pruebas/importar.mjs`: alta desde MENSADEF (también dentro del portal) y desde correos .msg/.eml, duplicados y
  actualización automática (`TAREAS_HTML=colabora/colabora/tareas-nlt-colabora.html` para la copia protegida).
  `VERBOSE=1` simula SharePoint 2013 (*verbose*); `TAREAS_HTML=colabora/colabora/tareas-nlt-colabora.html` prueba la
  copia protegida; `CAPTURAS=<carpeta>` guarda capturas del panel.
- `prueba-sharepoint.html`: página de diagnóstico que comprueba si el sitio ejecuta páginas propias y
  lista las listas y columnas (sin contenido).

- **Avisos por correo con envío robusto** (versión 2026-10-22 · 3, como Permisos; receta «Envío robusto» de `SHAREPOINT.md`): si
  Colabora rechaza una dirección («destinatario válido»), el aviso se reenvía uno a uno, por la cuenta de la persona y,
  si tiene una cuenta antigua sin buzón, a su otra cuenta con su mismo nombre. Quien tramita ve a quién llegó y a quién
  no, y cada aviso queda anotado en los comentarios del asunto. En *Ajustes*, «Correo de prueba».

## Correspondencia de columnas

| App | Columna de «Gestor de Tareas» (nombre interno) |
|---|---|
| Asunto | `Title` |
| NLT | `FechaVencimiento` |
| Estado (valor real) | `ESTADO` — se clasifica en pendiente / en curso / en espera / terminada; ajustable en *Ajustes* |
| Prioridad | `Prioridad` |
| Responsable | `ResponsableDeLaInformacion` (o `NombreResponsable`) |
| Implicados | `PersonalImplicado0` (o `NombreImplicados`) |
| Negociado | `NegociadoAsignado`, `NegociadosImplicados` |
| Expediente | `ControlExpediente` |
| Descripción | `DescripcionDelAsunto` (o `Descripcion`) |
| Observaciones | `Comentarios` |
| Registro | `REGISTRODEACTIVIDAD` |
| Inicio / fin | `FechaDeInicio` / `fECHAFINALIZACION` (con fecha de finalización cuenta como terminado) |

Funciona con JSON ligero y, si el servidor no lo admite, con el formato *verbose* de SharePoint 2013.
Requiere Edge o Chrome (no modo Internet Explorer).

## Sin formulario de Colabora (23/11/2026, versión 2026-11-23 · 1)

Quitados «Prefiero el formulario de Colabora» (alta y modificación) y «Ver en Colabora» de la ficha, en el Gestor
común, META y la copia de pruebas (petición del usuario): todo se hace en la página.

## Pasar a histórico (30/11/2026)

En **Ajustes** (Control total), «🗄️ Pasar a histórico», en el Gestor de Tareas y en META; por defecto solo las tareas terminadas (finalizadas, completadas, cerradas, anuladas…): elegir año y meses (por la fecha de alta), «Ver qué entra»,
«Exportar» (ZIP con el Excel de todas las columnas, los adjuntos y `REGISTRO.txt`) y «Borrar lo exportado» (escribiendo
«BORRAR <año>»; va a la papelera de reciclaje de Colabora).

## Informe: relación y, aparte, el detalle agrupado (03/12/2026, versión 2026-12-03 · 1)

El informe saca primero la **relación de asuntos** en tabla, agrupada (por negociado, estado, responsable o prioridad), como
antes. Con «Detalle de cada asunto» marcado, después y en página aparte va el **detalle de los asuntos**, agrupado igual que la
relación. El detalle no repite lo que ya dice la cabecera del grupo (p. ej. el negociado) y no lleva ni el personal ni los
negociados implicados.

La pantalla ocupa todo el ancho, como META.

## META: sin casilla Estado, enlaces, calendario con periodos y reabrir (11/12/2026, versión 2026-12-11 · 1)

Solo en META (`PROPIO`); el Gestor de Tareas común no cambia.
- **Sin casilla «Estado» en el formulario.** El estado se cambia con los botones de la ficha («En curso › Terminada»). Si se
  pone fecha de finalización, la tarea queda terminada; si se quita, vuelve a en curso. La ficha ya no repite la fila «Estado».
- **Enlaces** (expediente, carpeta, documento…). Van en la columna `Enlaces` de la lista, que se crea en Ajustes con «Crear la
  columna». Se escribe uno por línea, como «texto | dirección» o solo la dirección. Valen direcciones web, de Colabora (`/…`) y
  carpetas de red (`\\servidor\carpeta`, se abren como `file://`). En la ficha salen como enlaces que se abren en otra
  pestaña, y en la ficha impresa como texto.
- **Calendario con el periodo de cada tarea abierta.** La tarea aparece todos los días desde su fecha de inicio hasta su NLT.
  El primer día se marca con un borde más grueso y el de la NLT con ⚑ y en negrita. Al pulsar un día salen las NLT de ese día
  y las tareas «En curso ese día».
- **Reabrir:** una tarea terminada tiene en su ficha el botón «↺ Reabrir la tarea» (vuelve a en curso y se quita la fecha de
  finalización).

## META: pasos para cumplir la tarea (15/12/2026, versión 2026-12-15 · 1)

Solo en META. Los pasos van en la columna `Pasos` de la lista, que se crea en Ajustes con «Crear la columna».
- **Formulario:** recuadro «Pasos para cumplir la tarea», uno por línea: `paso | fecha | responsable`. La fecha y el
  responsable son opcionales; la fecha puede ir como 18/12, 18/12/2026 o 2026-12-18. Los hechos llevan «[x]» delante.
- **Ficha:** los pasos salen con casillas y una barra de avance. Se marcan o desmarcan con un clic y queda guardado «hecho el
  … por …». Un paso pendiente con fecha pasada sale en rojo.
- **Tarjeta y tabla:** «☑ 2/5 pasos · sigue: …». Va en verde si están todos hechos y en rojo si alguno está vencido.
- **Calendario:** cada paso pendiente con fecha sale ese día (◆). Al pulsar el día se listan los «Pasos con fecha ese día».
- **Al terminar la tarea con pasos pendientes:** avisa y pregunta, pero deja terminar.
- **Ficha impresa e informe detallado:** incluyen los pasos (hechos y pendientes).

## META: sin estado en las pantallas (15/12/2026, versión 2026-12-15 · 2)

En META el estado (REMITIDO AL NEGOCIADO, EN CURSO…) ya no sale en ninguna pantalla:
- ni en las tarjetas ni en la tabla (sin columna Estado);
- ni en los filtros (sin desplegable Estado);
- ni en los informes: sin filtro de estados, sin agrupar por estado (por defecto se agrupa por departamento), sin columna
  Estado, y el resumen da «En curso» y «Terminados»;
- ni en la lista «Para tratar» impresa.

En la ficha impresa, en el correo de asignación y en el CSV sale como «Situación: En curso / Terminada». Solo quedan en la
ficha los botones «⚙️ En curso › ✅ Terminada» y «↺ Reabrir la tarea», para terminar o reabrir.

**Pasos y enlaces en filas (15/12/2026, versión 2026-12-15 · 3).** En el formulario, cada paso es una fila con un campo largo para
el texto, la fecha con calendario, el responsable y una ✕ para quitarlo; se añaden con «＋ Añadir paso». Los hechos se ven
tachados y con «✔ hecho el … por …». Los enlaces también van en filas (texto que se verá, dirección y ✕), con «＋ Añadir enlace».
Por dentro se guardan igual que antes, en las columnas `Pasos` y `Enlaces`.

**Informe: incluir o no las terminadas (15/12/2026, versión 2026-12-15 · 4).** En el informe de META, la opción «Incluir» tiene tres
valores: «Todas (en curso y terminadas)», «Solo en curso (sin las terminadas)» y «Solo terminadas». Sustituye a la lista de
estados que tiene el Gestor común. La casilla «Solo vencidos» sigue igual.

## META: a qué departamento pertenece cada persona (16/12/2026, versión 2026-12-16 · 1)

En Ajustes › «Quién ve los expedientes de META», cada persona tiene:
- **«Pertenece a»:** su departamento o célula. Se guarda en la columna nueva `Departamento` de «META MIEMBROS» (si falta, sale
  «Crear la columna»). Lo ve siempre, y es el departamento de los asuntos que da de alta.
- **«Además ve»:** otros departamentos que se le autorizan.
- **«Lo ve todo»:** como antes.

La tabla muestra Persona | Pertenece a | Además ve | Lo ve todo, y se puede «Agrupar por departamento».

**Al aprobar una solicitud,** el departamento pedido queda como «Pertenece a».

**Las personas dadas de alta antes:**
- con un solo departamento, ese pasa a ser el suyo (sale «sin confirmar» hasta que se guarde);
- con varios, se avisa para elegir con ✎ cuál es el suyo.

**Al dar de alta un asunto:**
- quien no tiene Control total ni «Lo ve todo» tiene fijo el «Departamento asignado» con el suyo;
- para mandar trabajo a otra célula, se añade en «Departamentos implicados», que admite cualquiera;
- al elegir responsable o implicados, junto al nombre sale su departamento.

«Negociados» sigue guardando todo lo que ve la persona (el suyo y los demás), así que lo que cada uno ve no cambia.

**16/12/2026 (2026-12-16 · 2):** al pulsar ✎ en la tabla de Accesos, la página baja al formulario «Modificar a …» (está
debajo de la tabla), deja el cursor en «Pertenece a» y resalta la fila de esa persona.
