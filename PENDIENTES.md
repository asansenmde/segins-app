# Pendientes (encargados por el usuario, a la espera de que diga «adelante»)

Lista viva: se tacha (o se borra) cada punto cuando se haga. Modelo de todo: **`vsa/`** (recetas en `SHAREPOINT.md`).

## Para todas las aplicaciones de Colabora (Permisos, Incidentes, Tareas Colabora y las nuevas)

1. **Copia protegida + autoría** (como `vsa/proteger/`):
   - aviso «© 2026 Cte. Alfredo Sánchez Sender» en la cabecera HTML, `meta author/copyright` y pie visible (oculto al
     imprimir);
   - original legible en local/repositorio y copia ofuscada `<proyecto>/colabora/<página>.html` con bloqueo de
     dominio `.mdef.es` para subir a Colabora;
   - pasar las pruebas simuladas también contra la copia protegida.
   - **Hecho:** VSA (19/10/2026), Incidentes y Permisos (20/10/2026), Tareas Colabora (22/10/2026, con el nuevo panel de
     la pestaña Tareas).
2. **Control de acceso con solicitud** (receta «Control de acceso con solicitud»): pantalla «Solicitar acceso»,
   lista común «SOLICITUDES DE ACCESO» (columna `Aplicacion`), pestaña «Accesos», grupo propio de cada aplicación.
   - **Hecho:** VSA (17/10/2026) e Incidentes (20/10/2026, con transición y aviso por correo de cada solicitud).
     Permisos (20/10/2026): acceso a **Registro SIPERDEF por unidad** (solicitud, asignación de unidades, propietario lo ve
     todo; transición para los registradores sin unidad). **Falta:** Tareas Colabora; en Permisos, permisos por elemento.
3. **Firma electrónica con AutoFirma / portafirmas** (receta «Firma electrónica con AutoFirma») donde haya que firmar
   documentos: PDF generado en la página, firma PAdES visible, adjunto al elemento y segunda firma si procede.

4. **Página de diagnóstico de permisos** (solo lectura): por cada lista del subsitio, si hereda o tiene permisos
   propios y qué grupos tienen qué nivel, marcando en rojo «Usuarios del dominio» / «Todos». Pedida el 20/10/2026 por
   un usuario con «Lectura restringida» que veía todas las listas (pendiente de hacer).

5. **Ocultar la ruleta en el portal**: hecho con un Editor de scripts (receta y cómo volver a verla en `SHAREPOINT.md`,
   «Ocultar la ruleta y la cinta en el portal»). Pendiente de confirmar que el administrador la ve sin `?admin=1`.

6. **Tareas Colabora**: hecha toda la propuesta de visibilidad (22/10/2026). Queda por decidir si lleva **control de
   acceso con solicitud** (punto 2) o sigue abierta a quien tenga permiso en la lista.

7. **Nuevo proyecto: Acciones derivadas de inspecciones técnicas** (pedido el 22/10/2026, en análisis). Lista abierta
   en la que los negociados (seguridad, programación y coordinación, riesgos laborales, acuartelamiento,
   infraestructura…) cargan las acciones derivadas de cada inspección, con número, deficiencia, acción, plazo y
   responsable. Cada acuartelamiento ve solo lo suyo y lo subsana en plazo; la jefatura controla el cumplimiento.
   Esperando del usuario la estructura de la plantilla y las decisiones de la propuesta antes de empezar. Irá en su
   carpeta, con etiqueta propia.

8. **Permisos, avisos por correo** (22/10/2026, versión · 5, confirmado por el usuario): ya llegan aunque la solicitud
   nombre al autorizador o aprobador con una cuenta antigua sin buzón. Queda pedir al administrador de Colabora que retire
   la cuenta antigua del usuario para que no aparezca al buscarle.
9. **Envío robusto de correo en todas las páginas**: hecho el 22/10/2026 en VSA (· 1), Incidentes (· 1), Tareas
   Colabora (· 3) y Permisos (· 6), probado en simulación (original y protegida). Pendiente de que el usuario suba las
   cuatro copias protegidas y haga un «Correo de prueba» en cada una.

10. **Permisos: sustituciones de los jefes de unidad** (versión 2026-10-23 · 1, probado en simulación): tipos de sustitución,
    sin «interino», sustitutos que no pueden estar de permiso; pestaña «Mandos sustitutos». El usuario probó la copia de
    pruebas (26/10/2026) y pidió la versión 2026-10-26 · 1: pestaña solo para autorizadores (lo que autorizan), jefes (lo
    suyo) y mando (todo); filtros por fechas y unidad, teléfonos en las barras, detalle, resumen, informe y CSV; eliminar
    solicitudes solo el administrador; menú más visual. El usuario dio por buena la copia de pruebas y se entregó la
    original protegida (`permisos/colabora/permisos.html`, 26/10/2026). Pendiente de que la suba a Colabora.
11. **Tareas Colabora: expediente y estado** (versión 2026-10-23 · 3, probado en simulación): el expediente es el nº de
    Colabora; estado terminado ⇔ fecha de finalización obligatoria; la situación la marca solo el estado. Los asuntos
    antiguos incoherentes salen con aviso ⚠ («Fecha de fin sin estado terminado» / «Terminado sin fecha de fin»):
    corregirlos poco a poco desde la propia página. Pendiente de subir la copia protegida.
12. **Pérdida de documentación** (`perdidas/`, versión 2026-10-27 · 1, probada en simulación): formulario del InfoPath,
    circuito unidad › SUIGE › IGE, acceso de Incidentes, datos personales solo para quien tramita. Subida (copia con semilla
    fija, 27/10/2026) y columnas de seguimiento creadas (confirmado por el usuario). Pendiente: comprobar con datos reales
    (34 notificaciones antiguas, casi todas en REMITIDO A M1 sin SUIGES: la SUIGE sale de la unidad).
    Permisos de la lista: «Colaborar» a INCIDENTES_UNIDADES y SEGURIDAD_*, sin «Usuarios del dominio» (como Incidentes).
    **Aparcado «por ahora»** (el usuario lo analiza): permisos por elemento al remitir (cada pérdida visible solo para su
    unidad, su SUIGE e IGE), porque con «Colaborar» la lista abierta directamente en Colabora deja ver las de otras unidades.
13. **Solicitudes de acceso del sitio JIGE** (27/10/2026): Incidentes y Pérdidas usaban por error la lista interna oculta
    «Solicitudes de acceso» de SharePoint; ahora «SOLICITUDES ACCESO APLICACIONES» (Incidentes 2026-10-27 · 1, Pérdidas · 2).
    Hecho (27/10/2026, confirmado en Preparación): lista creada, solo sus elementos, abierta a «usuarios del dominio» y
    grupo INCIDENTES_UNIDADES (8 personas). Queda confirmar la alerta «Avisarme» con una solicitud de prueba. VSA tenía el mismo fallo: corregido el
    06/11/2026 (VSA 2026-11-06 · 1, misma lista y aviso a asansen@et.mde.es; lee también las solicitudes antiguas). Queda
    que el usuario suba la versión, resuelva las solicitudes 📦 y cree la alerta «Avisarme» si no la tiene.
14. **Buscar en todos los campos** (regla del usuario, 05/11/2026, ya en `CLAUDE.md`): revisar los campos «Buscar» de
    cada aplicación (Tareas Colabora, Permisos, Incidentes, VSA, Pérdidas…) para que busquen en todos los campos. Pendiente
    de que el usuario diga si se hace ya en todas o al tocar cada una.
15. **Eliminar registros y adjuntos** (05/11/2026, hecho en Incidentes 2026-11-05 · 1 y Pérdidas 2026-11-05 · 3): botón
    rojo «Eliminar» en la ficha solo para quien tiene permiso de eliminar en la lista (va a la papelera). Falta que el
    usuario decida si quita «Eliminar elementos» a unidades y SUIGE (con «Colaborar» pueden todos) con un nivel de permiso
    propio en Colabora.

Orden y alcance de cada una, a confirmar con el usuario cuando lo pida (empezar por la que diga).

## Hecho en VSA (referencia)

Control de acceso · firma con AutoFirma (BAE + empresa) · circuito SUIGE → DIACU/IGE · Informes · copia protegida y
autoría.
13. **MENSADEF + Outlook → Tareas Colabora** (versión 2026-10-27 · 1, probada en simulación, original y protegida; diseño en
    `SINCRONIZACION.md`): «➜ Crear tarea en Colabora» en el visor de MENSADEF, alta desde correos .msg/.eml (arrastrar o
    «✉ Desde correo»), sin duplicados y actualización automática con novedades. Entregadas **solo copias de pruebas** (el
    usuario no quiere tocar las buenas): `colabora/colabora/tareas-nlt-colabora-pruebas.html` (lista «Gestor de Tareas
    PRUEBAS») y el favorito «Mensajes MENSADEF (pruebas)». Pendiente: que las pruebe desde la célula SETEC SEGURIDAD y,
    si las da por buenas, regenerar y entregar las buenas. Siguientes
    fases (reglas de clasificación, varios mensajes a la vez, tablero del grupo) a la espera de sus reglas.
14. **Visor de MENSADEF con bandejas** (copia de pruebas, 28/10/2026): lee las bandejas de las células del usuario con el
    servicio `mensadefapi` (cabeceras `passcode` y `user` tomadas de la propia aplicación), por defecto todas las suyas,
    con «✓ Visto», «➜ Tarea», tarjetas, píldoras de célula, autoría y diseño. **Confirmado por el usuario** que ya lee su
    célula y (versión 2026-10-28 · 4) que el visor obtiene solo la clave del servicio con `ValidateUser`, como la aplicación. Pendiente: que lo use unos días; decidir si «visto» debe ser compartido por el grupo (ahora es de cada
    navegador) y, cuando lo dé por bueno, regenerar el favorito bueno. Versión 2026-10-29 · 3: informes como los de Permisos
    (encabezado, extracto y detalle con el texto completo, agrupados; PDF, Word, texto, CSV) y autoría más visible:
    el usuario lo da por bueno (29/10/2026). **Se queda en versión de pruebas** para presentarlo al jefe; no regenerar el
    favorito bueno hasta que el usuario lo pida.

15. **MENSADEF versión para instalar** (04/11/2026): el usuario dio por buena la de pruebas. Entregados el favorito
    definitivo (`mensadef/marcador-visor-mensadef.html`, para toda la estructura SUIGE, con varios Gestores de Tareas a
    elegir) y el Gestor de Tareas bueno 2026-11-04 · 1 con importación (`colabora/colabora/tareas-nlt-colabora.html`).
    Su gestor propio será la copia de pruebas (lista «Gestor de Tareas PRUEBAS»). Pendiente: que suba el Gestor bueno,
    reparta el favorito y lo confirme. Aparcado a petición del usuario: la protección nueva para Permisos, VSA y Pérdidas
    (en `git stash`, «Protección nueva para Permisos, VSA, Pérdidas y Tareas (a medias, 04/11)»).
    04/11/2026 (tarde): el Gestor propio pasa a ser `colabora/colabora/tareas-nlt-colabora-mensadef.html` (lista «Gestor de
    Tareas MENSADEF»; al abrirla ofrece usar la de pruebas cambiándole el nombre). Gestor 2026-11-04 · 3: terminados por
    fechas, sin tope de 200, y marcas «Punto de situación» / «Tratar con el General» (columna `TratarEn`, se crea en
    Ajustes). Visor 2026-11-04 · 2: ◀ ▶ con la ficha ampliada.
    07/11/2026: anexos en la ficha del visor (abrir y descargar, sin marcar como leído), dados por buenos y pasados al
    favorito definitivo (2026-11-07 · 2). El envío por correo se probó y se quitó a petición del usuario.
    09/11/2026: SENDERO 2026-11-09 · 2 (pruebas): comentario en MENSADEF desde la ficha y comentario automático al añadir
    tarea en META. Pendiente: que lo pruebe en un mensaje sin importancia (y confirme que el autor sale bien) para pasarlo
    al favorito definitivo.
    09/11/2026: SENDERO 2026-11-09 · 5 (pruebas): barra de la ficha ampliada siempre fija, «Ver estructura» oculto y
    cambio de bandera desde la ficha. Pendiente: que pruebe poner y quitar una bandera (quitar = idEtiqueta 0, supuesto).
    09/11/2026: probado por el usuario. Comentario y bandera pasados al favorito definitivo (2026-11-09 · 6).
    09/11/2026: SENDERO 2026-11-09 · 7 (pruebas): «Pasar a rúbrica» (2026-11-09 · 8: «Firmar en Rúbrica» quitado, no
    funcionaba; en su lugar, enlace fijo «Ir a Rúbrica»). Pendiente: que confirme «Pasar a rúbrica» para pasarlo al definitivo.
    09/11/2026: «Pasar a rúbrica» confirmado por el usuario. Versión final 2026-11-09 · 9 con rúbrica, «Ir a Rúbrica»,
    «⟳ Actualizar» y hora de la última actualización (sin «Pasar a rúbrica» si el estado es «Enviado»).
    09/11/2026: el Gestor propio se llama META (2026-11-09 · 1, `colabora/colabora/tareas-nlt-colabora-mensadef.html`),
    con la «M» dorada en la cabecera. Misma lista y mismos datos. Pendiente: que lo suba a Colabora en lugar del anterior.
    09/11/2026: Gestor común y META 2026-11-09 · 2 con «Ajustes solo con Control total» (portado de la rama
    claude/task-manager-web-nlt-n7elx4, que partía de una versión vieja sin Finalizar/Eliminar). Subidos y confirmados
    por el usuario el mismo día.
    09/11/2026: SENDERO 2026-11-09 · 10 con la barra en dos pisos, probado por el usuario y pasado al definitivo.
    10/11/2026: SENDERO 2026-11-10 · 1 (pruebas): portal de inicio desde la portada de MENSADEF (Landing), con el inicio
    de sesión del ámbito en una ventana pequeña. Probado por el usuario; versión definitiva 2026-11-10 · 2 con el portal rediseñado.
    10/11/2026: SENDERO 2026-11-10 · 3 (portal sin caer a borradores) confirmado por el usuario.
    10/11/2026: SENDERO 2026-11-10 · 4 (pruebas): marca leído en MENSADEF al abrir y «Marcar no leído». Pendiente: que
    lo pruebe (la negrita debe desaparecer también en MENSADEF). Analizado crear mensajes: ver respuesta del 10/11.
    10/11/2026: SENDERO 2026-11-10 · 5: leído en el definitivo; entrada automática desde la portada en pruebas.
    Pendiente: que pruebe la entrada automática sin sesión abierta.
    10/11/2026: SENDERO 2026-11-10 · 8: entrada automática en el definitivo; «Visto» se quita también con una tarjeta
    elegida; batería `mensadef/pruebas/todas.sh` para no repetir errores ya resueltos.
    11/11/2026: SENDERO 2026-11-11 · 1 manda a META el negociado y el responsable (se recuerdan por célula y negociado);
    Gestor común y META 2026-11-11 · 1 los ponen en el alta. Pendiente: que suba los dos Gestores y pruebe.
    11/11/2026: departamentos = células de MENSADEF (SENDERO 2026-11-11 · 2 manda la célula; Gestor común y META
    2026-11-11 · 2 la ponen como departamento; responsable = quien crea). Pendiente: subir los Gestores y, con Control
    total, activar una vez Ajustes → «Departamentos de MENSADEF» en cada lista (META y común).

16. **Gestor de Tareas / META 2026-11-10 · 1** (10/11/2026): junta la · 2 (Ajustes solo con Control total, rama
    `claude/mensadef-outlook-tasks-sync-vozg8g`) y la · 3 («📋 Incluir en el Punto de Situación», rama
    `claude/modest-fermat-9zf46n`), hechas por separado. Probado en simulación (original y protegida, ligero y verbose).
    Pendiente: que el usuario suba el Gestor común; META se regenera igual por si la quiere. Ojo: las sesiones de SENDERO
    y de Puntos de Situación siguen con su versión; si vuelven a tocar el Gestor, que partan de esta.
17. **META: quién ve cada expediente** (10/11/2026, META 2026-11-10 · 2): autor, responsable, implicados y su negociado; todo
    con Control total o «Lo ve todo»; altas en Ajustes (lista «META MIEMBROS»). Probado en simulación. Pendiente: que el
    usuario suba META, cree la lista desde Ajustes y dé de alta a cada uno en su negociado. Siguiente paso posible: que
    SENDERO pase el negociado y el responsable al abrir la tarea (se hace en la sesión de SENDERO). `importar.mjs` no
    sirve con la copia de META (ya pasaba con la · 2): adaptarlo si se toca la importación.
    11/11/2026: Gestor común y META 2026-11-11 · 3 = control de acceso de META (rama task-manager, 10/11 · 2) + Punto de
    Situación + departamentos = células de MENSADEF. Pendiente: subir los dos y, en Ajustes (Control total), activar
    «Departamentos de MENSADEF» y dar de alta a la gente con sus células en «Quién ve los expedientes de META».
    11/11/2026: Gestores 2026-11-11 · 4 (sin negociados antiguos, alta reordenada, células automáticas) y SENDERO
    2026-11-11 · 3 (manda todas las células). Pendiente: subir los dos Gestores y el favorito.
    11/11/2026: Gestores 2026-11-11 · 5: catálogo de departamentos (12 células de SUIGESUR, altas y bajas en Ajustes).
    Pendiente: subirlos y pulsar en Ajustes «Poner las 12 células de SUIGESUR» en META y en el común.
    11/11/2026: 2026-11-11 · 6: el Gestor común vuelve a sus negociados (departamentos solo en META). Pendiente: subir el
    común; META puede quedarse en la · 5 o subir la · 6 (igual para META).
    11/11/2026: «📋 Al Punto de Situación» desde SENDERO (pruebas 2026-11-11 · 4) pasando por META (2026-11-11 · 7).
    Pendiente: que lo pruebe con el favorito de pruebas y META; luego pasarlo al definitivo.
    11/11/2026: META se sube como `aplicaciones/META.html` (2026-11-11 · 8); SENDERO 2026-11-11 · 5 la trae por defecto y el
    botón se llama «Pasar directamente al PSIT» (aún solo en pruebas).
    11/11/2026: META 2026-11-11 · 9 con solicitud de acceso. Pendiente: subir META.html y, en Ajustes › «Quién ve los
    expedientes», crear «META SOLICITUDES» (y la alerta), dar de alta a la gente o atender sus solicitudes.
    11/11/2026: META 2026-11-11 · 11 (solicitud de acceso como Incidentes, sin menús sin alta) y SENDERO 2026-11-11 · 6
    (PSIT en el definitivo, botón arreglado). Pendiente: probarlos.
    12/11/2026: implantación en otros ámbitos (IGE, MAPER, MALE…). Decidido con el usuario:
    - SENDERO único con una tabla ámbito → META, y portal con los ámbitos del usuario.
    - Una META por organización, en su sitio de Colabora (`…/aplicaciones/META.html`), con la lista «META
      CONFIGURACIÓN» (organización, ámbito, correo de avisos, Punto de Situación) y el asistente «Instalar META» en
      Ajustes.
    - Candados: instalar solo con la cuenta asansen y Control total en el sitio; META solo arranca en los sitios
      autorizados (lista dentro del código cifrado); SENDERO solo manda a esas META.
    - Día a día de cada organización: su administrador local (opción a).
    - Quitar lo fijo de SUIGESUR: 12 células → «Cargar mis células desde SENDERO»; correo de avisos y franja desde la
      configuración.
    - Pendiente: esperar a las pruebas del usuario antes de empezar.
    12/11/2026: publicados y confirmados por el usuario: SENDERO 2026-11-11 · 6 (SENDERO.html) y META 2026-11-12 · 3 (META.html).

<!-- Traído de la rama claude/modest-fermat-9zf46n (Puntos de Situación) el 12/11/2026 -->

16. **Nuevo proyecto: Puntos de Situación de SUIGESUR** (`puntos-situacion/`, etiqueta `[PUNTOS]`; acordado el 09/11/2026,
    se hace el 10/11/2026). Sustituye al Word de Colabora donde cada negociado aporta lo suyo. Decisiones del usuario:
    - Un solo HTML para el sitio `/et/SUIGESUR/JSUIGE` (el usuario puede crear listas). La primera vez crea las listas
      «PS Negociados», «PS Puntos» y «PS Aportaciones» (contrato de columnas en `colabora/README.md`, versión 2026-11-09 · 2)
      y la validación del bloqueo; activa versiones.
    - Negociados copiados de `NegociadoAsignado` de «Gestor de Tareas», en este orden: PROCOR, Infraestructura,
      Seguridad, PRL, Calidad de Vida, Acuartelamiento (confirmar emparejamiento al instalar).
    - Varias entradas por negociado (asunto, situación, prioridad, orden arrastrando), «Sin novedad», «Traer del punto
      anterior»; **imágenes dentro del texto** (insertar, pegar, arrastrar; reducidas a ~1600 px; adjuntos del elemento;
      pie «Figura n»).
    - Permisos: cada negociado da de alta y edita lo suyo; **PROCOR** gestiona los puntos y puede retocar cualquier
      entrada; el usuario, control total (fila de coordinación en «PS Negociados»).
    - Bloqueo real por fecha y hora: `CierrePunto` en cada entrada + validación de lista; solo PROCOR reabre o cambia la
      hora (y entonces actualiza `CierrePunto` de todas las entradas). Comprobar en la instalación si la validación con la
      hora actual funciona y si frena los adjuntos.
    - Panel de seguimiento (cuenta atrás, quién ha aportado, recordar a pendientes), correo al abrir y recordatorio
      (envío robusto), siguiente punto periódico con un clic.
    - Informe Word .docx «PUNTO DE SITUACIÓN DE SUIGESUR» con el membrete de Incidentes (escudo, USO OFICIAL, banda azul y
      oro «EJÉRCITO DE TIERRA · INSPECCIÓN GENERAL DEL EJÉRCITO · SUIGESUR»), referencia **PS-año-número** (correlativo por
      año), fecha del punto, de elaboración y de cierre; todos los negociados («Sin novedad» / «No ha aportado
      información»); firma; pie con quién lo emite y página. Archivo `PS-2026-045 Punto de Situación 2026-11-10.docx`.
    - Histórico: «Archivar en…» (descargar Word y .zip de imágenes, ruta de red, confirmación; anota quién y cuándo) y,
      pasados 30 días del archivo, «Borrar contenido» a la **papelera** (solo PROCOR y el usuario, doble confirmación); la
      ficha del punto se conserva siempre. Ocupación en Colabora a la vista.
    - Desde META: hecho y preparado (Gestor 2026-11-09 · 2, «📋 Incluir en el Punto de Situación»). En la aplicación,
      mostrar «Desde META» con enlace a la tarea y, como **propuestas**, los asuntos marcados **⭐ Tratar con el General** en
      META que aún no estén en el punto abierto.
    - Autoría y copia protegida, control de acceso y pruebas simuladas como en las demás páginas.
    Maquetas enseñadas y aprobadas el 09/11/2026 (con datos ficticios).
    09/11/2026: Gestor de Tareas / META 2026-11-09 · 2 con «📋 Incluir en el Punto de Situación», probado en simulación
    (original y protegidas, ligero y verbose). Pendiente: que suba las copias; funcionará cuando se instale Puntos de Situación.
    09/11/2026: 2026-11-09 · 3: solo se incluyen los asuntos marcados ⭐ Tratar con el General (petición del usuario).
    09/11/2026: **hecha la aplicación** (`puntos-situacion/`, versión 2026-11-09 · 1), probada en simulación (original,
    protegida y de pruebas; ligero y verbose; Word comprobado con LibreOffice). Pendiente del usuario: subir
    `puntos-situacion/colabora/puntos-situacion.html` (o primero la de pruebas) a una biblioteca de `/et/SUIGESUR/JSUIGE`,
    abrirla para la puesta en marcha, revisar el emparejamiento de negociados, añadir miembros en Ajustes y contar si la
    validación del bloqueo quedó activa («Comprobar la instalación»).
    10/11/2026: Puntos de Situación **2026-11-10 · 1**: «✎ Modificar punto» y «🗑 Eliminar punto» (a la papelera) para la
    coordinación, pedido por el usuario al probar la copia de pruebas. Pendiente: que suba la nueva copia de pruebas.
    10/11/2026: Puntos de Situación **2026-11-10 · 2**: editor ampliable y la parte de cada negociado en Word o PDF
    (petición del usuario). Pendiente: que suba la copia de pruebas y lo pruebe.
    10/11/2026: Gestor común, META y pruebas **2026-11-10 · 1**: unidas la · 2 confirmada (Ajustes solo con Control total) y
    el enlace con el Punto de Situación (solo ⭐ Tratar con el General). Pendiente: que suba las tres copias.
    12/11/2026: Puntos de Situación 2026-11-12 · 2 (quitar «Sin novedad» y entradas sin pantalla de identificarse) confirmado por el usuario.
    12/11/2026: Puntos de Situación 2026-11-12 · 3 (asunto en su línea y texto debajo en el informe, Word y PDF) confirmado por el usuario.
    12/11/2026: Puntos de Situación 2026-11-12 · 4 (propuestas de META sin negociado: motivo e «Incluir en…» para PROCOR) confirmado por el usuario.
    12/11/2026: Puntos de Situación 2026-11-12 · 5 (tras «Incluir en…» se abre «Mi negociado» en ese negociado) confirmado por el usuario.
    12/11/2026: Puntos de Situación 2026-11-12 · 6 (informe completo en PDF para todos los negociados en «Informe»): entregado.
    12/11/2026: META 2026-11-12 · 7 confirmado (estado solo En curso/Terminada, nombres «Reunión de entradas» y «Punto Situación
      semanal», Recordar asignación, correos en ventana nueva, filtros con los departamentos propios, eliminar con aviso del motivo).
      Eliminar no funcionaba porque el nivel «Colaborar» del sitio JSUIGE no tiene «Eliminar elementos»: el usuario creó un nivel
      propio «META» (Colaborar + Eliminar elementos) para la lista «Gestor de Tareas MENSADEF» y ya funciona. No dar Control total
      para esto (en META, Control total = administrador: ve todo y Ajustes).
    13/11/2026: SENDERO 2026-11-13 · 9 entregado (pantalla completa, acción/info y último comentario, columna Firma, «Sin bandera»,
      agrupar por días/meses, barra de la ficha con la propuesta A, «↩ Responder» en MENSADEF, comentarios firmados con el nombre).
    PENDIENTE DEL USUARIO: pasar el favorito «Explorar Portafirmas» en portafirmas.mdef.es (lista de pendientes, marcar una y pulsar
      Firmar, cancelar AutoFirma) y pegar lo que copia (solo estructura). Con eso: que SENDERO abra la petición en el Portafirmas
      lista para firmar. Firmar (identificarse, AutoFirma y PIN) lo sigue haciendo el usuario.
    PENDIENTE (opcional): autor de los comentarios hechos en MENSADEF, con «Escuchar MENSADEF» sobre el historial de comentarios.
    14/11/2026: SENDERO 2026-11-14 · 1 a · 8 entregados (plegar grupos, «Ir a Rúbrica» con la lista filtrada del Portafirmas, filtros
      sin Tipo/Remitente, Sí/No, células sin estrella, franja amarilla con letras azules). PENDIENTE DEL USUARIO: probar «Ir a
      Rúbrica» y «↩ Responder» de verdad, y decir si se hace la limpieza de filtros propuesta (Célula, Leído y Estado como pastillas).
    15/11/2026: SENDERO 2026-11-15 · 1: **control de acceso en Colabora** (`/et/SUIGESUR/colaborativo`, página
      `mensadef/acceso/SENDERO-acceso.html`, listas «SENDERO Autorizados» y «SENDERO Solicitudes»; por ámbito de MENSADEF,
      persona y bloqueo; responsables de ámbito; versión vigente) y **caducidad de 30 días** por versión (petición del
      usuario; sustituye a la lista de códigos de la misma mañana). PENDIENTE DEL USUARIO: subir `acceso/subir/SENDERO-acceso.html`
      a «Documentos compartidos» de colaborativo, abrirla y hacer la «Preparación», añadir el ámbito 2SUIGE (y los que
      quiera) y probar SENDERO. Confirmar si la comprobación va sola (marco oculto) o pide el clic «Comprobar en Colabora».
    15/11/2026: SENDERO 2026-11-15 · 3: comprobación en cada apertura (fase inicial). PENDIENTE: cuando el usuario lo diga,
      recordar la autorización unos días. Confirmar si en Colabora funciona la comprobación oculta (marco) o solo la ventana.
    15/11/2026: SENDERO 2026-11-15 · 4 y acceso 2026-11-15 · 5: META y PSIT de cada organización en la regla del ámbito (Colabora);
      «★ Al PSIT» directo al Punto de Situación sin pasar por META. PENDIENTE: en la sesión «[PUNTOS]», que el PSIT acepte
      `#importar=` con origen SENDERO (texto entregado al usuario). PENDIENTE DEL USUARIO: «Crear columnas» en Preparación y
      poner en el ámbito 2SUIGE las direcciones de META y del PSIT (✎ en «Autorizados y bloqueos»).
    16/11/2026: SENDERO 2026-11-16 · 2: «★ Al PSIT» directo al Punto de Situación (por defecto el de SUIGESUR, cambiable),
      etiqueta «★ PSIT» y filtro «Tarea / PSIT». Asunto cerrado con el usuario.
    16/11/2026: SENDERO 2026-11-16 · 6: marca PSIT/Tarea solo al confirmar «Sí, está guardado»; «Quitar del PSIT / de META».
      PENDIENTE DEL USUARIO: pasar «Escuchar MENSADEF» abriendo un mensaje (para que el enlace lleve al mensaje y no a la célula).
      PENDIENTE: que el PSIT (sesión [PUNTOS], texto para-PUNTOS-quitar.md) y META acepten `#quitar=`.
    18/11/2026: SENDERO 2026-11-18 · 2: «Imprimir / PDF» y «Su referencia» pulsable. PENDIENTE DEL USUARIO: pasar «Escuchar
      MENSADEF» pulsando en un mensaje los botones «PDF» y «Enviar correo» de MENSADEF (para el PDF original y su envío).
    19/11/2026: SENDERO (2026-11-18 · 11 con el arreglo de documentos): el enlace de MENSADEF del correo, el PSIT y META lleva a
      la célula, no al mensaje. El usuario lo deja así. PENDIENTE (opcional): si da la forma de la dirección de un mensaje abierto
      en MENSADEF (lo que va tras «#/», sin datos), poner el enlace directo.
    19/11/2026: PENDIENTE (acordado, para la próxima versión de SENDERO, junto con lo demás): «🔎 Buscar en todo MENSADEF» junto a
      «Buscar»: el texto va al buscador de MENSADEF (`criterioBusqueda` de buzon/ObtenerBuzonCelula) en todas las células, entrada
      y salida, de cualquier fecha; resultados en una ventana encima (como las referencias), sin tocar la lista; pulsar = ver el
      mensaje en esa ventana. Avisar si una bandeja da 50 (hay más). Comprobar con el usuario qué campos busca MENSADEF.
    Resto pendiente de SENDERO (19/11/2026): probar de verdad «Ir a Rúbrica» y «↩ Responder»; PDF original y «Enviar correo» de
      MENSADEF (Escuchar, opcional); recordar la autorización unos días (cuando el usuario lo diga); «Quitar del PSIT» en la
      sesión [PUNTOS] (para-PUNTOS-quitar.md) y en META; enlace directo al mensaje (aparcado); limpieza de filtros (aparcado);
      firmar desde SENDERO (idea).
    19/11/2026: ACORDADO con el usuario, para la próxima versión: «✍ Firmar en Rúbrica» desde SENDERO = abrir el Portafirmas con la
      petición localizada (como «Ir a Rúbrica») + favorito nuevo «Firmar con SENDERO» en portafirmas.mdef.es que la busca, la abre
      (el Portafirmas exige abrirla), la marca y pulsa Firmar; AutoFirma pide certificado y PIN (siempre el usuario).
      PENDIENTE DEL USUARIO: escucha con «Explorar Portafirmas» de una firma COMPLETA (abrir, marcar, Firmar y firmar de verdad).
    19/11/2026: SENDERO 2026-11-19 · 2: «Buscar en todo MENSADEF» y «Firmar en Rúbrica» + favorito «Firmar con SENDERO» (hechos).
      PENDIENTE DEL USUARIO: probarlos de verdad (qué campos busca MENSADEF; que el favorito localice la petición y firme).

    23/11/2026: **[ORGANIZACIONES] META y PSIT para todo el ET** (`organizaciones/README.md`): código solo en SUIGESUR, datos en el
      sitio de cada organización, administradores nombrados por el usuario. Fase 0 hecha: `organizaciones/prueba-sitio.html`
      (solo lee). PENDIENTE DEL USUARIO: subirla a `/et/SUIGESUR/JSUIGE/aplicaciones`, probar sitios de otras organizaciones
      (y pedir a un administrador de otra organización que la abra y pruebe el suyo) y pasar «📋 Copiar el resultado».
      Pendiente de decidir: a) ¿todos los sitios en colabora.mdef.es?, b) META y PSIT de una organización en sitios distintos,
      c) ¿solo el usuario nombra administradores?, d) quién hace cada fase.
    23/11/2026: SENDERO 2026-11-23 · 5 + SENDERO-acceso 2026-11-23 · 1: «✉ Correo» lo envía Colabora (opción elegida por el usuario;
      el .eml de la · 4 lo bloquea la seguridad y «mailto» se queda corto): ventana de SENDERO-acceso (#correo=) con Para y CC
      (usuarios del sitio y directorio, o dirección e Intro), «Enviarme una copia», asunto, comentario, vista previa y envío
      robusto; correo con formato, «X te envía este mensaje», datos, texto completo, «Abrir en MENSADEF» y enlace de cada
      documento (sin adjuntos: desde el servidor no se puede). Quitado «✉ Enviar con el PDF». PENDIENTE DEL USUARIO: subir
      SENDERO-acceso.html (acceso/subir) y SENDERO, y probar que Colabora le deja enviar (con «Leer» en JSUIGE) y que llega.
      Para que «Abrir en MENSADEF» lleve al mensaje: la forma de la dirección de un mensaje abierto (lo que va tras «#/»).
    24/11/2026: SENDERO 2026-11-23 · 5 subido y marcado Obligatoria por el usuario (con SENDERO-acceso 2026-11-23 · 2).
      ACORDADO, próxima versión: «↪ Distribuir» a una o varias células desde la ficha, con motivo obligatorio y QUIÉN LO DECRETA
      (el usuario quiere que quede siempre): el motivo que se manda a MENSADEF lleva «Decretado por <nombre> el <fecha>», se
      anota además un comentario en MENSADEF y la ficha lo enseña. PENDIENTE DEL USUARIO: pasar «Escuchar MENSADEF» abriendo un
      mensaje sin importancia y distribuyéndolo de verdad a una célula (para saber la llamada de MENSADEF y la dirección de un
      mensaje abierto) y pegar lo que copia.
    24/11/2026: escucha de una distribución (favorito Escuchar v6): GET ambito/DatosEstaticosDistribucionInternaEntrada (tipos de
      motivo básico/avanzado, visibilidad, FavoritosDelUsuario con IdCelula/Nombre, célula de referencia) y POST
      mensajeDistribucionInternaEntrada/Crear (IdMensaje, IdCelula, AsistenteAvanzado, IdTipoVisibilidad, IdUsuarioRemitente,
      CelulasSeleccionadas, UsuariosSeleccionados, DestinatariosEliminados, Comentario, FechaTope, Enviar, IdBuzonCelulaSaliente,
      BuzonPersonal). Al abrir un mensaje la dirección sigue en «#/celula/…»: MENSADEF no tiene dirección propia por mensaje.
      Hecho Escuchar v8 (forma completa de lo enviado). PENDIENTE DEL USUARIO: instalar «Escuchar MENSADEF» v8 y repetir la
      distribución (buscando una célula que no esté en favoritos) para saber cómo van las células y el motivo.
    25/11/2026: SENDERO 2026-11-25 · 1: «↪ Distribuir» en los mensajes de entrada (escucha v8): una o varias células (favoritas ★
      primero, buscador, sin la del mensaje ni las deshabilitadas), motivo (y «Otro motivo» si se elige Otro), visibilidad,
      comentario obligatorio y constancia «Decretado por <nombre> el <fecha> a las <hora>» en el comentario de la distribución y en
      un comentario del mensaje («↪ Distribuido a …»). PENDIENTE DEL USUARIO: probarlo con un mensaje sin importancia (que llegue a
      las células y se vea el motivo y quién lo decretó) antes de pasarlo a todos.
    25/11/2026: SENDERO 2026-11-25 · 2: arreglo de «Su referencia» (aviso del jefe: «al darle a buscar no hace nada»): al buscador
      de MENSADEF se le manda el texto tal cual (antes sin espacios) y luego los trozos con números; en todas las células del
      usuario; se enseña lo que devuelve MENSADEF aunque no case exacto; avance visible. «En todo MENSADEF» también en todas las
      células. PENDIENTE DEL USUARIO: que el jefe lo pruebe con un mensaje cuya «Su referencia» sea de la Jefatura.
    25/11/2026: SENDERO 2026-11-25 · 4: (1) si MENSADEF ha vaciado su registro (su telemetría lo llena) y SharePoint no tiene el
      correo, se usa el de la última vez, solo con la misma cuenta («no encuentro tu correo», visto por el usuario). (2) Referencias
      con número de registro (RE-001-S-26-…): el buscador de MENSADEF lo encuentra SOLO con el registro entero y solo (probado por el
      usuario); SENDERO lo manda así y, si no, recorre las bandejas de todas las células desde la fecha de «Su referencia» (o 30
      días; «Buscar más atrás», 120). «N.º referencia» (quién lo cita) recorre las bandejas desde la fecha del mensaje. La ventana
      del referenciado enseña los registros. PENDIENTE DEL USUARIO: probar con las referencias que fallaban.
    25/11/2026: SENDERO 2026-11-25 · 5: «Su referencia» solo enseña los mensajes que llevan esa referencia (la · 2 enseñaba lo que
      devolvía MENSADEF aunque no casara: error mío, el usuario lo vio); un número recortado («05332205») se completa como registro
      (RE-001-E/S-<año>-…) para el buscador y, en las bandejas, casa por el final del número; menos consultas con texto libre.
      PENDIENTE DEL USUARIO: probar con las referencias reales (enteras y recortadas).
    25/11/2026: SENDERO 2026-11-25 · 6: «N.º referencia» daba 7 estadillos de meses anteriores que no la citaban (visto por el
      usuario): ahora solo los que la llevan o la citan de verdad (un trozo de su «Su referencia» es ese número o lo contiene
      entero si tiene 6 cifras o más) y de la misma fecha o posterior; sin repetidos. Coincidencias más estrictas en «Su
      referencia». PENDIENTE DEL USUARIO: repetir con RE-001-E-26-05320937.
    25/11/2026: SENDERO 2026-11-25 · 7 (lógica acordada con el usuario): las referencias se buscan en la bandeja CONTRARIA. Entrada:
      «Su referencia» (casi siempre nuestro registro de salida) → nuestras salidas de antes; «N.º referencia» (registro de entrada)
      → nuestras salidas de después que lo citan. Salida: «N.º referencia» = nuestro registro de salida → sus entradas de después
      que lo citan (por el registro o por «Nuestra referencia» si parece una referencia; es texto libre); «Su referencia» → nuestras
      entradas de antes. Sin saber si es entrada o salida, en las dos. Si el mensaje no dice su tipo, el de la bandeja.
      PENDIENTE DEL USUARIO: probarlo con mensajes de entrada y de salida.
    25/11/2026: SENDERO 2026-11-25 · 8: avisos en las referencias (pedidos por el usuario): mientras busca, dónde y por qué («Es un
      mensaje de entrada: busco su «Su referencia» en nuestras salidas del … hacia atrás… (n de m bandejas)»); al terminar,
      «✔ Encontrado: salida de <célula> del <fecha>», «✔ n mensajes … (elige uno)» o «✕ No hay … (mirado en tus N células …)».
    26/11/2026: SENDERO 2026-11-26 · 1 (firmar-portafirmas v2): en el Portafirmas, el recuadro de SENDERO tiene «☑ Marcar todas»,
      «Desmarcar» y «✍ Firmar las marcadas (n)» (un solo Firmar del Portafirmas; AutoFirma pide el PIN). Sirve también entrando
      directamente en Rúbrica (el jefe). SENDERO no marca «He leído» por nadie (garantía de la firma). PENDIENTE DEL USUARIO: probar
      si el Portafirmas deja firmar varias sin abrirlas y con un solo PIN.
    27/11/2026: SENDERO-acceso 2026-11-27 · 1: en «Preparación», ocultar de «Contenido del sitio» la biblioteca «aplicaciones» y las
      listas «SENDERO Autorizados» y «SENDERO Solicitudes» (y volver a mostrarlas). PENDIENTE DEL USUARIO: subirla y ocultarlas.
    27/11/2026: PENDIENTE (más adelante, lo dijo el usuario): en el Portafirmas el recuadro de SENDERO tapa el visor del PDF al
      «Leer»; hacerlo plegable o que se aparte al abrir el documento.
    27/11/2026: MAQUETA del nuevo diseño de SENDERO (`mensadef/maquetas/sendero-v2.html`, datos ficticios): barra lateral azul noche
      y oro, Panel (indicadores y avisos), Gestión (bandejas y ficha con acciones agrupadas: Tramitar, Seguimiento, Compartir),
      Firma, Consultas, Informes y Administración (solo administradores: accesos, versiones, organizaciones). PENDIENTE DEL
      USUARIO: decir qué le parece antes de rehacer SENDERO.
    27/11/2026: SENDERO 2026-11-27 · 1 con el DISEÑO NUEVO (aprobado sobre la maqueta): barra lateral azul noche y oro, autoría bien
      visible, Panel (indicadores, entrado hoy, avisos, accesos rápidos), Gestión (la pantalla de siempre: bandejas, filtros,
      agrupaciones y ficha), Firma (pendientes y abrir el Portafirmas con todo), Consultas (todo MENSADEF y por registro), Informes
      (relación, CSV, por célula) y Administración (solo administradores). «↺ Diseño clásico» vuelve al de antes («✨ Diseño
      nuevo» para volver). SENDERO-acceso 2026-11-27 · 2 dice si es administrador (Control total o grupo) y las solicitudes
      pendientes. PENDIENTE DEL USUARIO: subir SENDERO-pruebas y SENDERO-acceso, probar y decir qué cambiar.
    27/11/2026: SENDERO 2026-11-27 · 2, ajustado a la maqueta (el usuario vio que la · 1 se apartaba): Gestión con pestañas
      (Todos, Entrada, Salida, Sin leer, Con bandera, PSIT, META, Pendiente de firma), buscador, periodo y filtros plegados y la
      ficha con los botones agrupados en Tramitar, Seguimiento y Compartir; Firma con casillas y «Firmar los marcados en
      Rúbrica» (el Portafirmas las recibe ya marcadas: SENDEROFIRMAS_, firmar-portafirmas v2); Consultas con los resultados en la
      página (filtros de bandeja y célula); Informes con «Distribuciones»; usuario en la barra lateral y sin el saludo grande.
      PENDIENTE: Administración con «Aprobar» las solicitudes ahí mismo (a través de Colabora); «Tiempos de respuesta», más adelante.
    27/11/2026: SENDERO 2026-11-27 · 3 (el usuario echó en falta lo consolidado): el PANEL es la lista de siempre, con toda la
      información de cada mensaje (célula, bandera, acción/información, último comentario, firma, estado, prioridad, anexos,
      agrupación por días), los contadores arriba (filtran la lista) y un REPASO RÁPIDO: «✓ Marcar vistos los de la lista»,
      «📖 Marcar leídos en MENSADEF» (los sin leer de la lista) y «Ocultar vistos». Al pulsar un mensaje, Gestión con su ficha
      completa. PENDIENTE: Administración con «Aprobar» ahí mismo.
    27/11/2026: SENDERO 2026-11-27 · 4 (el Panel de la · 3 le volvía loco: no sabía qué había filtrado y al abrir un mensaje cambiaba
      de sección). Estrategia nueva, acordada: UNA sola pantalla principal, «Bandejas», que es la de siempre (periodo, tarjetas,
      filtros a la vista, lista y ficha al lado, la ficha de siempre), con una línea «Filtrando por: … ✕» (o «Sin filtros») que dice
      lo activo y cuántos se ven, «Quitar todos», y el repaso rápido (vistos y leídos de la lista). «Ocultar borradores» va aparte
      (preferencia, «verlos»). Firma, Consultas, Informes y Administración, en la barra lateral; al volver, Bandejas está como se dejó.
    27/11/2026: SENDERO 2026-11-27 · 5: en la · 4 la ficha NO enseñaba los botones de gestión (META, PSIT, Distribuir, Responder,
      Rúbrica, correo…): una regla del agrupado quitado los seguía ocultando (visto por el usuario: «¿dónde está la gestión?»).
      Arreglado y la prueba comprueba que se ven de verdad. Vuelve la franja «MINISTERIO DE DEFENSA · EJÉRCITO DE TIERRA ·
      MENSAJERÍA OFICIAL» arriba.
    27/11/2026: SENDERO 2026-11-27 · 6: sin barra lateral (perdía espacio; el usuario eligió la opción B): las secciones en una fila
      de pestañas bajo la franja del Ministerio, con el usuario, la autoría y «↺ Clásico» a la derecha; la lista y la ficha, a todo el
      ancho. Prueba de INVENTARIO en la batería: todo lo que enseña el diseño clásico (65 cosas) tiene que verse en el nuevo.
      Compromisos con el usuario: no tocar lo publicado hasta que apruebe, el clásico siempre disponible, cada entrega con qué
      cambia / qué no / qué no se ha probado de verdad, no cambiar nada no pedido, y la batería COMPLETA antes de entregar.
    30/11/2026: SENDERO 2026-11-30 · 1 (pruebas): su CABECERA de siempre entera en el diseño nuevo; el menú solo con las secciones,
      «⇆ Menú lateral / Menú arriba» para comparar las dos versiones (se recuerda) y «↺ Clásico». Fuera en el diseño nuevo: filtro
      «Enviable a rúbrica» y botones «Informe» y «Exportar CSV» (están en «Informes»; siguen funcionando desde allí). El inventario
      los admite como quitados a petición. Aclarado: en el desplegable «Estado», solo el nombre: «Entregado» → «Entradas» y
      «Registrado» → «Salidas» (SENDERO 2026-11-30 · 2, diseño nuevo).
    30/11/2026: SENDERO 2026-11-30 · 3 (pruebas): (1) «Firma» es su propia bandeja en el diseño nuevo: la lista de siempre con solo lo
      que hay para firma (pendiente en Rúbrica y para pasar a rúbrica), la ficha al lado con todas sus gestiones y sin salir de Firma;
      arriba «Firmar en Rúbrica los N pendientes» y «Abrir el Portafirmas». (2) Anexos (en los dos diseños): «Abrir» lee el PDF, las
      imágenes y el texto y los abre en el visor del navegador; Word, Excel y PowerPoint, en su programa de Office en modo lectura
      (ms-word:ofv|u|…). PENDIENTE DEL USUARIO: probar con anexos reales (PDF y Word) si se abren sin descargar.
    03/12/2026: SENDERO 2026-12-03 · 1 (pruebas), peticiones de los usuarios: (2) la constancia de la distribución dice de qué célula
      viene y a qué células se decreta («Decretado por … · De la célula X · A: Y, Z», también en el comentario y en el informe de
      distribuciones); (3) «📦 Descargar todo» en la ficha: .zip con el oficio (HTML), «datos del mensaje.txt» y todos los anexos.
      SENDERO 2026-12-03 · 2 (pruebas): (1) «★ mi célula» en las pastillas de célula (elegida por el usuario, opción a): la estrella
      la marca, al abrir SENDERO sale ya filtrado por ella y se cambia como siempre; otra vez la estrella la quita.
      14/12/2026: SENDERO 2026-12-14 · 1 (pruebas): diseño «◆ Profesional», FASE 1 (aprobada la maqueta): barra lateral grafito con
      «Desarrollado por el Cte. Alfredo Sánchez Sender», barra superior fija (búsqueda «/», En todo MENSADEF, periodo, filtros, ⟳),
      filtros plegables, tabla y ficha sobrias, ficha en pestañas (Resumen, Texto, Anexos, Trazabilidad, Gestión); cambio entre
      Clásico · Actual · Profesional. Inventario: nada del clásico falta.
      SENDERO 2026-12-14 · 2 (pruebas): FASE 2, «▦ Panel» de inicio del profesional: requiere atención (firma, urgentes = prioridad en
      rojo de la lista, sin leer), 6 indicadores, mensajes por día/mes (entrada y salida), por célula y por estado, y urgentes y con
      bandera; todo pulsable (lleva a Bandejas ya filtrado). PENDIENTE: fase 3 (Firma, Consultas, Informes, Administración y móvil).
      SENDERO 2026-12-14 · 3 (pruebas), pedido por el usuario: «Diseño» en la barra lateral después de Informes; botones de gestión
      en cuadrícula, cada uno con su color (META acero, Responder verde azulado, Distribuir bronce, PSIT morado, Rúbrica rojo);
      «Al PSIT» → «Incluir en PSIT» (solo en el profesional). 2026-12-14 · 4: botones RELLENOS de su color (el usuario los veía en
      blanco) y en fila también con la ficha ampliada al bajar (antes se apilaban y tapaban la ficha).
      2026-12-14 · 5: el selector de bandera vuelve a tener el color de la bandera puesta y cada opción el suyo (salían en blanco). 
      SENDERO 2026-12-14 · 6 (pruebas): «↩ Responder» en SENDERO (escucha v9 del usuario): MensajeCrearRespuestaObtener rellena
      asunto, S/REF, N/REF y la autoridad; se guarda con POST mensaje/Responder?idMensajeOrigen&idBuzonCelula&idPlantilla (enlazada
      al original; idPlantilla no se ve en la escucha: se prueba «null», vacío y «0» si hay 400). «↗ Responder en MENSADEF» sigue en
      el formulario. PENDIENTE: prueba real con un borrador de respuesta.
      SENDERO 2026-12-14 · 7 (pruebas), pedido por el usuario (escucha v9 del borrado): «🗑 Eliminar borrador» en la ficha de los
      borradores de salida, con confirmación: DELETE mensaje/Borrar?id&emailUsuario&idCelula&urlColeccionSitio. En la misma escucha
      se vio «Remitir» (MensajeCrearRemisionObtener, mensaje/Remitir, CopiarAnexosATemporal): por si se pide más adelante.
      SENDERO 2026-12-16 · 1 (pruebas), pedido por el usuario («y la opción de reenviar», escucha v9 completa): «➦ Remitir» en la
      ficha de entrada: MensajeCrearRemisionObtener rellena asunto, S/REF, N/REF y los anexos del original (casilla «incluir» en cada
      uno); destinatarios a elegir; POST mensaje/Remitir?idMensajeOrigen&idBuzonCelula (enlazada al original); anexos nuevos a la
      carpeta temporal SIN MoverAnexos; PUT mensaje/CopiarAnexosATemporal?idMensajeOriginal&idMensajeRespuesta {ListaGuid}. En la
      escucha ListaGuid iba vacía con los anexos tal cual: lleva los que se QUITAN (17/12/2026: CONFIRMADO por el usuario, el
      borrador de la escucha conserva los anexos del original). PENDIENTE: prueba real de una remisión desde SENDERO.
      2026-12-16 · 2 (usuario): N/REF es la referencia propia: al remitir y al responder sale VACÍA (no se copia la de MENSADEF).
      18/12/2026: entregada la versión FINAL de SENDERO 2026-12-16 · 2 (con Remitir) a petición del usuario.
      SENDERO 2026-12-18 · 1 (usuario): al RESPONDER, N/REF = nuestra referencia que ellos citan en «Su referencia» de su mensaje
      (si MENSADEF no da otra); vacía si no la citan. Al remitir sigue vacía.
      18/12/2026: entregada la versión FINAL de SENDERO 2026-12-18 · 1 a petición del usuario.
      SENDERO 2026-12-18 · 2 (usuario): tras guardar en la ventana de redactar/modificar/responder/remitir (y pasar a célula o a
      firma desde ella), al cerrarla SENDERO se actualiza solo (como «⟳ Actualizar», con la ficha abierta): sale el borrador nuevo y lo modificado.
      18/12/2026: entregada la versión FINAL de SENDERO 2026-12-18 · 2 a petición del usuario.
      SENDERO 2026-12-24 · 1 (usuario): «Actualizar solo» cada 5 min en vez de 10. Entregada como versión FINAL y de pruebas.
      14/12/2026: auditoría visual y diseño «Profesional» de SENDERO (decidido: TERCER DISEÑO aparte; clásico y actual intactos):
      maquetas/sendero-v3.html (datos ficticios) y maquetas/AUDITORIA-diseno-profesional.md. PENDIENTE: visto bueno del usuario a la
      maqueta antes de programarlo (fases: bandejas+ficha+barra lateral, panel con gráficas, resto y móvil).
      11/12/2026: SENDERO 2026-12-11 · 2 (pruebas), pedido por el usuario: «➡ Pasar a la célula» solo en borrador sin pasar
      (ya pasado: solo «✏ Modificar»); ventana de redactar más grande y editor con deshacer, sangría, alineación, quitar formato,
      corrector en español y pegado desde Word limpio. 2026-12-11 · 3: «mejorarlo» era el editor: tamaño de letra (8–24 pt) y tablas
      (insertar N×M, ＋/− fila y columna; al pegar de Word se conservan tablas, celdas combinadas y tamaños).
      11/12/2026: SENDERO 2026-12-11 · 1 (pruebas): prueba real del usuario: el borrador se crea, pero el anexo no («Server relative
      urls must start with SPWeb.ServerRelativeUrl»): la carpeta temporal se reconstruye bajo el sitio del ámbito con solo su
      nombre. Firma por delegación sin empleo: es la antefirma del delegado en MENSADEF (vacía); se pide a su administrador.
      10/12/2026: SENDERO 2026-12-10 · 2 (pruebas): «✍ Redactar oficio» (decidido por el usuario: crear y modificar, con
      comentario de constancia, para los autorizados en SENDERO): formulario (célula, firma titular o por delegación, tipo, uso,
      prioridad, destinatarios y copia con buscador/favoritos/listas, S/REF, N/REF, asunto, texto con formato limpio, anexos),
      resumen antes de guardar; mensaje/Crear (+ Guardar para la prioridad), anexos al SharePoint del ámbito + MoverAnexos;
      «✏ Modificar» y «➡ Pasar a la célula» en la ficha de los borradores de salida; «✍ Pasar a firma». Escucha v9 del usuario.
      SUPUESTOS SIN PROBAR EN REAL: carpeta temporal de anexos al modificar (SMDMDDocumentosTemporales/<ID>), forma de
      AnexosEliminados, IdUsuarioAccidental null, destinatarios de favoritos al crear (con IDValor). PENDIENTE: prueba real con
      un borrador de prueba.
      10/12/2026: SENDERO 2026-12-10 · 1 (pruebas): «🧭 Trazabilidad» plegada bajo «Añadir comentario» (y en la ventana del mensaje
      localizado): distribuciones y decretos (de/a, quién decreta, motivo, estado, fecha tope, comentario, deshechas tachadas),
      registros, quién puede verlo, Geiser y «Más datos de MENSADEF». Consultas de la escucha v7 (solo lectura, todas las páginas).
      También «trazabilidad.txt» en el .zip. PENDIENTE: escucha con un mensaje de SALIDA (sus distribuciones pueden ir por otra
      consulta) y probarlo en real.
      04/12/2026: SENDERO 2026-12-04 · 1 (pruebas): «📍 Ver en SENDERO» en la ventana del mensaje referenciado (y de «Buscar en todo
      MENSADEF»): lo abre en la ficha de SENDERO con todas sus gestiones y lo localiza en la lista (su referencia en «Buscar»; si es
      de otro periodo u otra célula, se trae a la lista hasta la próxima carga). «Abrir en MENSADEF» sigue igual.
      04/12/2026: a su jefe, Word le dijo «Office ha bloqueado este contenido porque utiliza un método de inicio de sesión que
      puede ser inseguro» al abrir un anexo (ms-word:ofv|u|…); al usuario no le pasa. Decide dejarlo como está (es la configuración
      de Office de ese equipo): allí se usa «⬇ Descargar». No se cambia nada en SENDERO.
      SENDERO 2026-12-03 · 4 (pruebas) + SENDERO-acceso 2026-12-03 · 1: el usuario vio que al cerrar el navegador se pierde la
      elección (salían marcadas las de portafirmas, que es lo que se carga si no hay nada guardado) y propuso guardarla al
      comprobar el acceso: las células que se cargan y «★ mi célula» se guardan en Colabora (lista «SENDERO Preferencias», que
      hay que crear en Preparación) y vuelven al comprobar el acceso; ☆ también en el selector «Cargar células…».
      PENDIENTE: que suba SENDERO-acceso, cree la lista en Preparación y lo pruebe cerrando el navegador.
      SENDERO 2026-12-03 · 3 (pruebas): (4) ejemplo del usuario «NG-SVsACTO\01\L20\261125 -RE-001-S-26-04743469 de 27/11/2026»
      (en MENSADEF se encuentra con el apartado «Búsqueda»): si el registro no está en la bandeja que toca, SENDERO busca otra vez
      en entradas y salidas de todas sus células. PENDIENTE: la consulta del apartado «Búsqueda» de MENSADEF (con «Escuchar
      MENSADEF») para buscar en todo el ámbito, no solo en las células de quien busca.
