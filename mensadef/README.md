# MENSADEF · Visor de mensajes

> Proyecto independiente de SEGINS (raíz del repositorio), de la app personal [Tareas NLT](../tareas/) y de
> [Tareas Colabora](../colabora/).

Herramientas para consultar los mensajes de **MENSADEF** (`mensadef.mdef.es/ambito/2SUIGE`) desde el propio
navegador, con la sesión y los permisos del usuario. Solo leen (peticiones GET): no modifican nada ni envían
nada fuera de MENSADEF.

## Cómo se usan: marcadores

MENSADEF descarga los archivos subidos (`.html`, `.aspx`) en vez de abrirlos, así que las páginas se lanzan con
un **marcador** (favorito `javascript:`) que sustituye la página de MENSADEF abierta por la de la herramienta,
en el mismo servidor. Para instalarlo se abre el `marcador-….html` correspondiente en el ordenador y se arrastra
su botón a la barra de favoritos.

`generar-marcador.py` genera los marcadores a partir de las páginas. **Hay que volver a ejecutarlo cada vez
que cambie una página** (y el usuario tiene que volver a arrastrar el favorito).

## Archivos

- `visor-mensadef.html` (marcador: `marcador-visor-mensadef.html`, favorito «Mensajes MENSADEF»): visor de
  mensajes. Lee las listas diarias `SMDMDMensajes_AAAAMMDD` del periodo elegido (y, opcionalmente, las históricas
  `SMDMDMensajes2026…`), con búsqueda, filtros (tipo, estado, canal, órgano, autoridad, con adjuntos), orden por
  columnas, detalle con el texto (se pide al abrir cada mensaje), adjuntos, documentos de `MensajeUrlCarpeta`,
  enlace a la ficha en MENSADEF, «Copiar para Gestor de Tareas» y exportación a CSV.
  **«➜ Crear tarea en Colabora»** abre Tareas Colabora con el alta rellena (asunto, expediente, referencias,
  autoridad, enlace y texto del mensaje). Los datos van en el fragmento de la dirección (`#importar=…`), que no se
  envía a ningún servidor. La primera vez pide la dirección de la página de Colabora. Los mensajes ya pasados se
  marcan con «➜ Tarea». Ver [`SINCRONIZACION.md`](../SINCRONIZACION.md).
  **De momento solo en la copia de pruebas**: `marcador-visor-mensadef-pruebas.html` (favorito «Mensajes MENSADEF
  (pruebas)», `python3 generar-marcador.py --pruebas`), con banda roja, memoria aparte y que solo admite la página de
  Tareas de pruebas. El favorito bueno (`marcador-visor-mensadef.html`) no cambia hasta que se dé por buena.
  La copia de pruebas también **busca las listas de mensajes fuera de la página** desde la que se pulsa (p. ej.
  `SitePages/ambito.aspx#/celula/…`): en el sitio (incluidas las listas ocultas) y, si no hay, en el del ámbito, el raíz y
  sus subsitios (2 niveles, hasta 60). Si no las encuentra, dice qué sitios ha revisado (rutas y nº de listas).
  Pruebas: `CELULA=1` (mensajes en un subsitio) y `NADA=1` (sin mensajes) en `pruebas/visor.mjs`.
  Además (28/10/2026, solo pruebas): lee **todos los sitios con mensajes a los que tiene acceso el usuario** (no se para en
  el primero; también los de otras colecciones con la búsqueda de SharePoint), con filtro «Negociado / sitio»; lee **todas
  las columnas propias de MENSADEF** de cada lista (no solo las conocidas), las muestra en el detalle y el CSV y pone un
  filtro por cada una con 2 a 80 valores; «Ocultar borradores» (marcado por defecto); y «Ver estructura» da un resumen sin
  contenido (sitios, listas, columnas y nº de valores distintos) para ajustar el visor.
- `prueba-mensadef.html` (marcador: `marcador-mensadef.html`, favorito «Prueba MENSADEF»): diagnóstico. Indica
  dónde se ejecuta, lista las listas y bibliotecas del sitio (nombre, tipo, recuento) y analiza la que se elija:
  columnas, tipos de contenido, archivos por tipo, meses y columnas rellenas. El resumen para copiar no incluye
  asuntos, nombres de archivo ni contenido. `prueba-mensadef.aspx` es la misma página con otra extensión.

- `escuchar-mensadef.js` (marcador: `marcador-escuchar-mensadef.html`, favorito «Escuchar MENSADEF»): diagnóstico que **no
  sustituye la página**. Anota las consultas que hace la aplicación de MENSADEF (fetch, XMLHttpRequest, `$batch`, búsqueda)
  mientras el usuario abre su célula y su bandeja, y resume su estructura: ruta, nombres de parámetros, campos y
  propiedades, nº de elementos. Nunca guarda valores. Prueba: `node pruebas/escuchar.mjs`.
  v8 (24/11/2026): de lo que se ENVÍA da la forma completa (objetos dentro de listas, hasta 4 niveles), con sí/no y números
  de 1 o 2 cifras; los textos nunca. Para «Distribuir» desde SENDERO (`mensajeDistribucionInternaEntrada/Crear`).
  (28/10/2026: las listas diarias `SMDMDMensajes_AAAAMMDD` del ámbito solo devuelven borradores con las columnas habituales
  vacías; hay que averiguar de dónde saca la aplicación los mensajes de cada célula.)
  **Hallazgo (28/10/2026):** la bandeja de cada célula la sirve un servicio propio, **`mensadefapi.mdef.es`**:
  `GET /api/buzon/ObtenerBuzonCelula?idCelula&emailUsuario&urlColeccionSitio&indicePagina&tamanoPagina&tipoES&criterioBusqueda&soloPendientes[&filtroEtiquetas]`
  → `{ ListaElementos, ListaAgrupaciones, IndicePagina, TamanoPagina, TotalRegistros }`, y
  `GET /api/usuariovista/UsuarioVistaObtener` (vista del usuario). La escucha ampliada da además los campos de cada
  mensaje, los valores de tipo/página, la consulta de células anterior a la escucha y cómo se identifica el usuario.
  **Visor de pruebas con bandejas** (28/10/2026): si `mensadefapi` responde, el visor lee con la sesión del usuario
  (`credentials: 'include'`, solo GET) `usuario/ConsultaUsuarioDicodefPorCorreo` (correo → idUsuario), `ambito/UsuarioCelulas`
  (`tipoCelula=-1`, más la célula de la dirección) y `buzon/ObtenerBuzonCelula` de cada célula con `tipoES` 1 y 2, en páginas
  de 100 hasta pasar de «Desde» (máx. 20). Los campos se reconocen por su nombre (asunto, fecha, remitente, estado, tipo,
  referencia, adjuntos); el resto se muestran y filtran tal cual. Filtro «Célula / negociado». Si no responde, vuelve a las
  listas. Prueba: `node pruebas/bandejas.mjs` (y `VERBOSE=1`).
  **Células que se cargan**: se piden `tipoCelula=-1` (todas a las que tiene acceso) y `tipoCelula=4` (marcadas ★). Por
  defecto se cargan la célula de la página (`#/celula/…/{id}`), si no las ★, si no todas; el selector «Células que se
  cargan…» permite elegir y se recuerda. El correo y el número de usuario se toman de las consultas que ya hizo la
  aplicación en la página (SharePoint no tiene el correo del usuario), o del contexto, la ficha o el perfil.
  El selector agrupa las células como el perfil de MENSADEF: **OAM**, **Registro** (nombre con «REGISTRO») y **En revisión**
  (nombre con «PORTAFIRMAS»), con un botón por grupo; sin célula en la dirección ni elección guardada se cargan las OAM.
  Ejemplo de célula: `…/SitePages/ambito.aspx#/celula/SETEC%20SEGURIDAD/{id}`.
  **Cabeceras del servicio** (escucha del 28/10/2026): la aplicación llama a `mensadefapi` con `Content-Type: application/json`,
  `passcode` (32 caracteres, no está en la memoria de la página) y `user` (36, dentro de sessionStorage
  `rolesUsuario<ámbito>`); sin ellas, 406. **La clave la da el propio servicio** (análisis del código de la aplicación,
  28/10/2026): una consulta sin clave devuelve en las cabeceras de la respuesta `IdUsuario` (el passcode) y
  `User`. En el real, `MensadefActivo` responde sin clave; se usa `usuario/ValidateUser` tal como la hizo la aplicación en la
  página (del registro del navegador) o, si no está, con la cuenta del usuario (`idUsuario`=cuenta, `useUid` true/false). El visor la pide igual al empezar, la guarda solo en la pestaña (sessionStorage) y,
  si el servicio contesta 406 (caducada), pide otra y repite. Ya no hay que tomarla de la página ni cambiar de célula. Campos reales de la bandeja: `Asunto`, `Cuerpo`, `Fecha`,
  `EstadoMensaje`, `EstadoParaUsuario`, `TipoES` (E/S → Entrada/Salida), `TipoMensaje`, `CodigoPrioridad`, `CelulaRemitente`,
  `CelulaDestinataria`, `NumeroRegistroEntrada/Salida`, `Sref`, `ContieneAnexos`, `Leido`, `Actuacion`…
  **Versión 2026-10-28 · 1 (pruebas)**: autoría (© 2026 Cte. Alfredo Sánchez Sender: aviso en el HTML, meta y pie con la
  versión) y diseño como el Gestor de Tareas: cabecera con el usuario y sus células, tarjetas (mensajes, no leídos,
  entrada, salida, sin revisar, pasados a tarea) que filtran al pulsarlas, píldoras para cambiar de célula, no leídos en
  negrita. Cada usuario ve **sus** células (el servicio las da según su sesión); por defecto se cargan todas las suyas (★,
  si no OAM) y se elige en «Células que se cargan…». **✓ Visto** por mensaje (casilla en la tabla y botón en el detalle),
  «Ocultar vistos», y la marca «➜ Tarea» de lo pasado a Tareas Colabora; ambas se guardan en el navegador de cada uno.
  **Versión 2026-10-29 · 1 (pruebas)**: con las bandejas solo hay filtros de búsqueda, célula, tipo, estado, remitente, prioridad
  y leído (el resto de campos, en el detalle). Tabla por días (Hoy, Ayer…), 📥/📤 entrada y salida, punto y barra azul en los
  no leídos, prioridad urgente en rojo, remitente y nº de registro bajo el asunto, estado y tipo con colores, célula en
  etiqueta; cabecera de color en el detalle con bandeja, tipo, estado y prioridad.
  **Versión 2026-10-29 · 2 (pruebas)**: «📄 Informe» con lo filtrado (periodo, filtros aplicados, resumen por célula, bandeja,
  tipo, estado y prioridad, y relación), para imprimir/PDF, Word (.doc) o copiar como texto. Ficha del mensaje con
  «⛶ Ampliar» (a toda la pantalla) y solo los campos pedidos: Fecha, Nombre autoridad, N.º referencia, Su referencia, Asunto,
  Enviable a rúbrica, Fechas de registro de entrada y salida, Firma, Leído, Prioridad, Tipo de mensaje, Último comentario,
  Usuario remitente y Célula; el resto, plegado en «Otros campos».
  **Versión 2026-10-29 · 3 (pruebas)**: informe como los de Permisos y el Gestor de Tareas: encabezado configurable (título,
  unidad, a la atención de y marca, p. ej. USO OFICIAL; se recuerda), cifras, resumen, relación con un extracto de qué trata
  cada mensaje, detalle de cada uno con sus datos y el texto completo, agrupado por célula, bandeja, tipo, estado,
  prioridad, remitente o día; vista previa al momento y salida a PDF, Word, texto o CSV. Autoría bien visible: cabecera
  con franja dorada y «Desarrollado por el Cte. Alfredo Sánchez Sender», panel de bienvenida, pie, cada informe (también
  el pie del Word) y la página de instalación del favorito.
  **Versión 2026-10-29 · 4 (pruebas)**: banderas de MENSADEF (Urgente, Finalizado…). Cada mensaje trae `IdEtiqueta` y el
  catálogo sale de `GET api/etiqueta/EtiquetasObtener?emailUsuario&urlColeccionSitio` (`[{IdEtiqueta, Nombre, Color}]`).
  Se ven con su color delante del asunto y en la ficha, con filtro «Bandera», y en el informe (columna, resumen y agrupar).
  **Versión 2026-10-29 · 5 (pruebas)**: «Abrir en MENSADEF» abre la célula en otra pestaña y localiza el mensaje: espera a
  que la aplicación pinte la bandeja, busca la fila por su n.º de registro (o el asunto), y si no está a la vista pasa a
  «Salida» si hace falta y usa el buscador de la bandeja; al encontrarla la resalta y la abre. Si no la encuentra, avisa
  con lo que hay que buscar (copiado al portapapeles). Probado con una bandeja simulada; la de verdad puede necesitar ajuste.
  **Versión 2026-10-29 · 6 (pruebas)**: quién firma (`Firma`) y el motivo (`MotivoDistribucion`), las columnas «Firma» y
  «Motivo» de la bandeja de MENSADEF: destacados en la cabecera de la ficha, bajo el asunto en la tabla, en la búsqueda y
  en el informe (columnas, detalle, resumen y agrupar por firma o motivo).
  **Versión 2026-10-29 · 7 (pruebas)**: el informe se imprime en A4 apaisado, a todo el ancho, con letra ajustada, la
  cabecera de la tabla repetida en cada hoja y sin partir filas entre hojas (la prueba deja `pruebas/informe.pdf`).

## Estructura de MENSADEF (ámbito 2SUIGE)

| Qué | Dónde |
|---|---|
| Mensajes del día | Lista `SMDMDMensajes_AAAAMMDD` (tipo de contenido `SMDMDMensajeMetadatos`) |
| Documentos del día | Biblioteca `SMDMDMensajesDocumentos_AAAAMMDD` (carpeta en `MensajeUrlCarpeta`) |
| Históricos | Listas `SMDMDMensajes2026x[_n]` y bibliotecas `SMDMDMensajesDocumentos2026x[_n]` |
| Documentos personales | Bibliotecas `SMDMDDocumentosParticulares_A_C`… (no contienen mensajes) |

Columnas de los mensajes: `MensajeId`, `MensajeFecha`, `MensajeAsunto`, `MensajeCuerpo`, `MensajeTipo_es`,
`MensajeEstado`, `MensajeCanal`, `MensajeAutoridad`, `MensajeNombre_Autoridad`, `MensajeNivel_1_Organico` a
`MensajeNivel_4_Organico`, `MensajeNum_referencia`, `MensajeSu_referencia`, `MensajeNum_expediente`,
`MensajeUrlCarpeta`, `MensajeDireccion`, `MensajeCorreoElectronico`, `MensajeCSV` y adjuntos.

Requiere Edge o Chrome (no modo Internet Explorer). Funciona con JSON ligero y, si el servidor no lo admite,
con el formato *verbose* de SharePoint 2013.

## Versión para instalar (2026-11-04 · 1)

- **Favorito definitivo:** `marcador-visor-mensadef.html` («Mensajes MENSADEF»). Es la página que se reparte a toda la
  estructura SUIGE: cada uno arrastra el botón a su barra de favoritos. Cada persona ve las células de su propia sesión de
  MENSADEF; no hay nada fijo de ningún usuario. La copia de pruebas (`marcador-visor-mensadef-pruebas.html`) sigue aparte.
- **Varios Gestores de Tareas:** la primera vez que se pulsa «➜ Crear tarea en Colabora», el visor pide la dirección y un
  nombre del Gestor: el común de la unidad (`tareas-nlt-colabora.html`, lista «Gestor de Tareas»), el propio (por ejemplo
  `tareas-nlt-colabora-pruebas.html`, lista «Gestor de Tareas PRUEBAS») o el de cualquier unidad. Se guardan varios y se
  elige en cada mensaje («Crear la tarea en…»). Con «gestionar gestores» se añaden o se quitan. La ficha dice a cuál se
  pasó. Todo se guarda en ese navegador.
- Pruebas: `FINAL=1 node mensadef/pruebas/bandejas.mjs` (favorito definitivo, dos gestores) y
  `node mensadef/pruebas/bandejas.mjs` (favorito de pruebas).
- **2026-11-04 · 2:** con la ficha ampliada («⛶ Ampliar»), los botones «◀ Anterior» y «Siguiente ▶» y las teclas ← y →
  pasan al mensaje anterior o siguiente de la lista, en el orden y con los filtros de la tabla («n de N»).
- **2026-11-05 · 1 (diseño):** tema verde bosque, azul marino y oro. Cabecera con franja institucional (Ministerio de
  Defensa · Ejército de Tierra · IGE), emblema con aro dorado y fichas de usuario y versión. Tarjetas con sombra suave,
  recuadros con su color a la izquierda, pestañas de célula en azul, tabla con cabecera azul, fila elegida con barra
  dorada, y ficha e informe en los mismos colores. En el móvil se quita la franja.
- **2026-11-05 · 2:** fuera «Ver estructura (para soporte)» de la versión definitiva; sigue en la de pruebas y, si hace
  falta para soporte, en la definitiva se saca con **Ctrl + Alt + E**.
- **Favorito protegido (05/11/2026):** `generar-marcador.py` protege el visor con `proteger/proteger.mjs` antes de meterlo
  en el favorito. Lo compacta (nombres internos cambiados, sin espacios ni comentarios), lo bloquea a `*.mdef.es` y no
  deja etiquetas de página dentro del código. La primera vez hace falta `cd mensadef/proteger && npm install`. El
  original legible es `visor-mensadef.html`.
- **Escucha versión 6 (05/11/2026):** además de las consultas, anota cómo se abren los anexos: ventanas nuevas, enlaces
  pulsados (o abiertos por código, con descarga o no), archivos creados en la página (`blob`, solo el tipo) y respuestas
  que son archivos (solo el tipo, p. ej. `application/pdf`). Siempre solo la ruta y los nombres de los parámetros, nunca
  los valores, nombres de archivo ni contenido. Es para el punto 1: ver los anexos en el visor.
- **2026-11-06 · 1: anexos en el visor.** Si el mensaje tiene anexos, la ficha los lista: título, archivo, tipo, tamaño,
  firma y si está cifrado. Hay «Abrir» (pestaña nueva, como MENSADEF) y «⬇ Descargar» (con la sesión; los cifrados `.cif`
  solo se descargan), y se indica cuántos anexos hay en papel. Sale de `GET mensaje/ObtenerCuerpo?id&modoVer` (campos
  `AnexosDigitales` y `AnexosFisicos`, vistos con la escucha v6). El valor de `modoVer` se prueba (`true`, `1`, `false`,
  `0`) y se recuerda el que funciona. **Solo se lee:** el visor no llama a `buzon/BuzonCelulaMensajeLeido`, la función con
  la que MENSADEF marca el mensaje como leído al abrirlo.
- **Escucha v7:** tapa los nombres de archivo en las rutas (solo deja la extensión). La v6 los dejaba ver: corregido.
  Enseña los valores cortos de modo o estado (`true`, `false` o un número de 1 o 2 cifras).
- **2026-11-06 · 2:**
  - Los anexos se piden siempre al abrir un mensaje, sin depender de la marca `ContieneAnexos` de la bandeja.
  - Si `ObtenerCuerpo` no da la lista, se prueba `ObtenerCuerpoValidadoCelula` (con `idBuzonCelula`).
  - Si nada funciona, el aviso dice qué respondió cada intento (ruta, `modoVer` y código o campos, sin contenido).
- **2026-11-06 · 3: «✉ Enviar por correo».** Prepara en Outlook un correo nuevo con los datos del mensaje, su texto y sus
  anexos. Es un `.eml` con `X-Unsent: 1`, que Outlook abre como borrador: se ponen los destinatarios y se envía. Se monta
  en el navegador, con los anexos leídos con la sesión. Avisa si pasa de 15 MB. Hay también «Solo texto» (`mailto:`). No
  usa ningún servidor ni cambia nada en MENSADEF. Pendiente, si el usuario lo pide: el envío propio de MENSADEF (hace
  falta escucharlo antes).
- **2026-11-07 · 1: correo rediseñado y sin adjuntos** (así lo quiere el usuario).
  - **Diseño:** tablas y estilos en línea, para Outlook. Cabecera azul con «USO OFICIAL», asunto, fecha y bandeja, y una
    nota opcional del remitente.
  - **Contenido:** etiquetas de prioridad, tipo, bandera y nº de anexos; los datos clave (remitente, nº de registro, su
    referencia, firma, motivo y célula); el texto (hasta 3000 caracteres) y solo los nombres de los anexos.
  - **Botones:** «📂 Abrir los documentos en MENSADEF» lleva a la carpeta del mensaje (`UrlCarpeta` de `ObtenerCuerpo`),
    y «✉ Abrir MENSADEF» a la célula.
  - **Pie:** autoría y aviso de uso oficial.
  - **Versión sin formato:** el `.eml` lleva también el texto plano, y se mantiene «Correo sencillo» (`mailto:`).
- **2026-11-07 · 2:** se quita «✉ Enviar por correo» a petición del usuario. Se queda todo lo demás, también los anexos.
  El código del correo sigue en el historial de git (versiones 2026-11-06 · 3 y 2026-11-07 · 1) por si se recupera.
- **2026-11-07 · 3: SENDERO.** La aplicación pasa a llamarse **SENDERO** («El camino de cada mensaje»).
  - **Cabecera:** emblema con la «S» dorada, «SENDERO» en letra clásica espaciada, el lema en dorado y el subtítulo
    «Visor de mensajes MENSADEF … desarrollado por el Cte. Alfredo Sánchez Sender».
  - **Otros sitios con el nombre:** la bienvenida, la pestaña, el pie, los informes y los favoritos («SENDERO» y
    «SENDERO (pruebas)»).
  - **Autoría:** sin cambios.
- **Cifrado fuerte del favorito.** Textos cifrados en base64, nombres cambiados, *self-defending* y bloqueo a `*.mdef.es`.
  Aquí sí se puede usar: el favorito no pasa por el filtro de la red que partía las páginas de Colabora, y las etiquetas
  de página se escriben igualmente con `\x3c`. `LIGERO=1` vuelve al compactado. El favorito pasa a unos 314 000
  caracteres.
- **Disuasorio:** sin menú del botón derecho (salvo en los campos de texto o con texto seleccionado) y sin F12, Ctrl+U ni
  Ctrl+Mayús+I/J/C. «Ver código fuente» enseña la página de MENSADEF, no la de SENDERO.
- **2026-11-08 · 1: ficha y barra.**
  - **Campos de la ficha:** solo los que pidió el usuario: fecha, nombre de autoridad, nº de referencia, asunto, fechas de
    registro de entrada y salida, firma, leído, último comentario, célula, destinatarios, estado del envío
    (`NombreEstadoUltimaDistribucionSalida`) y nº de registro de salida. Después, los anexos y el texto. Se quita «Otros
    campos».
  - **Barra con la ficha ampliada:** fija bajo la cabecera al desplazarse, con botones redondeados en una línea.
    ◀ «n de N» ▶ va en un bloque azul; «Crear tarea», «Copiar para Gestor», «Visto» y «Abrir en MENSADEF» en medio, y
    «Reducir» y «Cerrar» a la derecha.
- **2026-11-08 · 2:** «↗ Abrir en MENSADEF» destacado (azul marino con filo dorado y sombra) en la ficha normal y en la ampliada.
- **2026-11-08 · 3: destinatarios.** La bandeja trae vacío el campo en los mensajes de entrada. Ahora la lista completa
  sale de `ObtenerCuerpo` (`Destinatarios` y `DestinatariosCopia`), la misma consulta de los anexos: se ve el número, los 6
  primeros, «y N más» desplegable y los «Con copia».
- **2026-11-09 · 1: mejoras de uso.**
  - **Ficha visible siempre:** junto a la tabla se queda bajo la cabecera al bajar, con su barra de botones fija arriba (antes había que volver
    al principio para ver Ampliar, Cerrar, Abrir en MENSADEF…).
  - **«➜ Añadir tarea en META»** en lugar de «Crear tarea en Colabora».
  - **«✉ Enviar por correo»** (botón naranja): correo de Outlook (`mailto:`) con asunto, fecha, autoridad, nº de
    referencia, firma, prioridad, bandera, célula, destinatarios y anexos, el texto (recortado si no cabe) y los enlaces a
    la carpeta de documentos y a MENSADEF. Sin adjuntos.
  - **«✓ Visto»** se pone en verde. Con «Ocultar vistos», el mensaje desaparece de la tabla al momento, también al
    marcarlo en su casilla; con la ficha ampliada se pasa al siguiente.
  - **Tecla V** con la ficha ampliada: marca o quita el visto.
- **2026-11-09 · 2: comentarios en MENSADEF (solo en el favorito de pruebas).**
  - Es lo único que SENDERO escribe en MENSADEF. Lo hace igual que la aplicación (escucha v7):
    `POST mensaje/ComentarioCrear?emailUsuario&urlColeccionSitio` (los dos parámetros repetidos, como ella), cuerpo
    `{ Comentario, IdMensaje, CreadoPor }` y las cabeceras `passcode`/`user`. `CreadoPor` lleva el número de usuario
    (supuesto: la escucha solo da los nombres de los campos).
  - **Caja «💬 Añadir comentario en MENSADEF»** al final de la ficha, después del texto (2026-11-09 · 3). Hay que pulsar dos veces (la segunda
    confirma). Al guardarse, se actualiza «Último comentario» en la ficha.
  - **Al «Añadir tarea en META»** deja el comentario «Añadido como tarea en META (gestor) el fecha · SENDERO», si está
    marcada la casilla (marcada por defecto, se recuerda).
  - En el favorito definitivo no aparece (`ESCRIBIR = PRUEBAS`) hasta que el usuario lo dé por bueno.
- **2026-11-09 · 4:**
  - **Barra de la ficha ampliada siempre a la vista.** En el equipo del usuario el «sticky» no actuaba y había que subir
    para ver los botones. Ahora, al bajar, la barra se fija por código bajo la cabecera, con un hueco que ocupa su sitio.
    Se ha probado también con el «sticky» anulado.
  - **«Ver estructura» oculto en las dos copias** (también en la de pruebas). Para soporte: Ctrl + Alt + E.
  - Los dos favoritos van cifrados y protegidos como siempre.
- **2026-11-09 · 5: cambiar la bandera (solo en el favorito de pruebas).**
  - Desplegable «⚑ Bandera» en la barra de la ficha, con el color de la bandera puesta y las del catálogo
    (`etiqueta/EtiquetasObtener`). Al elegir una se guarda en MENSADEF y se ve al momento en la ficha y en la tabla.
  - Igual que la aplicación (escucha v7 del 09/11): `POST etiqueta/EtiquetaMensajeGuardar?idBuzonCelula&idEtiqueta&emailUsuario&urlColeccionSitio`,
    sin cuerpo, con las cabeceras `passcode`/`user`.
  - «Quitar bandera» manda `idEtiqueta=0`. Es un supuesto, porque la escucha solo recogió el poner una.
  - El comentario y la bandera comparten la misma función de escritura (`escribirApi`).
- **2026-11-09 · 6: comentario y bandera en el favorito definitivo.** El usuario los ha probado y funcionan, así que
  pasan a `ESCRIBIR = true` en las dos copias. El autor del comentario no sale con su nombre; lo deja así.
- **2026-11-09 · 7: rúbrica (solo en el favorito de pruebas).**
  - **«✍ Pasar a rúbrica»** en los mensajes que MENSADEF marca como «Enviable a rúbrica» o que están en validación. Hay
    que pulsar dos veces para confirmar. Lo hace igual que la aplicación (escucha v7 del 09/11):
    `POST mensaje/EnvioAPortafirmas?idMensaje&emailUsuario&buzonPersonal&urlColeccionSitio`, sin cuerpo.
  - Si MENSADEF contesta `Correcto: false`, se muestra su `MensajeInformativo` como texto. Si lo acepta, la tabla marca el
    mensaje con «✍ Rúbrica».
  - Solo se usa ese paso. La aplicación, al validar desde su editor, guardó antes el mensaje (`PUT mensaje/Guardar`) y
    creó la distribución (`mensajeDistribucionInternaSalida/Crear`); SENDERO no edita mensajes.
  - **Filtro «Enviable a rúbrica»** entre los filtros extra.
  - 2026-11-09 · 8: se quita «Firmar en Rúbrica» (abría el portafirmas). No funcionaba y el usuario prefirió quitarlo.
    En su lugar va **«🖋 Ir a Rúbrica»**, un enlace fijo al portafirmas
    (`https://portafirmas.mdef.es/ePortafirmas/Inicio.do?cr=&btnLogout=Entrar`, dado por el usuario). Sale en los mensajes
    enviables a rúbrica, en validación, pendientes de firma o recién pasados.
- **2026-11-09 · 9: versión final con rúbrica y «Actualizar».**
  - El usuario ha probado «Pasar a rúbrica» y funciona. Pasa al favorito definitivo (`RUBRICA = true`) junto con el
    enlace «🖋 Ir a Rúbrica».
  - Si el estado es «Enviado», no sale «Pasar a rúbrica», aunque MENSADEF lo siga marcando como enviable.
  - **«⟳ Actualizar»** junto a «Cargar»: vuelve a leer MENSADEF con las mismas fechas y células y deja abierta la ficha
    que se estaba viendo. Si «Hasta» era el día de la última carga y ya es otro día, pasa a hoy.
  - **Hora de la última actualización** junto a los botones: «Última actualización: HH:MM:SS (hace N min)». Se pone en
    naranja pasada media hora.
- **2026-11-09 · 10: barra de la ficha ampliada en dos pisos** (propuesta B, elegida por el usuario; probada y pasada al definitivo).
  - **Arriba, en azul marino con filo dorado:** ◀ n de N ▶, el asunto del mensaje abierto (con entrada o salida, fecha
    y célula), «Abrir en MENSADEF», «Reducir» y «Cerrar».
  - **Abajo, las acciones:** «Añadir tarea en META», «Pasar a rúbrica» e «Ir a Rúbrica» (cuando proceden); Correo,
    Copiar y Visto juntos en un bloque; la bandera.
  - Sigue fija al bajar. Con la ficha sin ampliar, todo queda como antes.
  - El filtro se llama «Enviable a rúbrica».
- **2026-11-09 · 11:** «Pasar a rúbrica» tampoco sale si el estado es «Pendiente de firma». Lo mismo con «en firma»,
  «firmado», «en rúbrica» o «portafirmas», como ya pasaba con «Enviado». «Ir a Rúbrica» sí sale en esos casos.
- **2026-11-10 · 1: portal de inicio.** SENDERO se puede pulsar en la portada (`/SitePages/Landing.aspx`) o en cualquier
  página de MENSADEF fuera de un ámbito.
  - Comprueba si ya hay sesión en el ámbito (el último usado; la primera vez, 2SUIGE) leyendo `/ambito/X/_api/web`. Si
    la hay, arranca directamente.
  - Si no, muestra «Bienvenido a SENDERO» con el ámbito (se puede cambiar) y el botón «🔑 Entrar en mi ámbito». Abre en
    una ventana pequeña el inicio de sesión de MENSADEF
    (`/_layouts/15/Defensa/Default.aspx?ReturnUrl=/ambito/X/_layouts/15/Authenticate.aspx?Source=/ambito/X&Source=/ambito/X`).
    En cuanto la sesión está abierta, cierra la ventana y carga las bandejas, sin pasar por la página de la célula.
  - Si el navegador bloquea la ventana, el inicio de sesión se abre en la misma pestaña y luego hay que pulsar SENDERO
    otra vez. Si no se abre la sesión en 5 minutos, o se cierra la ventana, se puede reintentar.
  - Dentro de un ámbito arranca como siempre y recuerda ese ámbito. «Abrir en MENSADEF» lleva a la página del ámbito.
  - La clave del servicio se pide con la cuenta del usuario (`ValidateUser`), porque en la portada no hay consultas
    previas de la aplicación.
  - Prueba: `PORTAL=1 node pruebas/bandejas.mjs` (sin sesión) y `PORTAL=1 SESION=1` (con sesión ya abierta).
- **2026-11-10 · 2: versión definitiva con el portal, rediseñado.**
  - **Diseño:** tarjeta grande en azul marino y verde con brillo dorado; escudo grande con la «S»; el nombre una sola
    vez (en el portal se ocultan la cabecera y el pie de la página); lema; texto breve; caja «Tu ámbito» con el botón
    dorado «🔑 Entrar en mi ámbito» y los 3 pasos; recuadro «Así trabaja» (el camino del mensaje, se oculta en pantallas
    estrechas); chips de lo que hace; pie con la autoría y la versión.
  - A petición del usuario, el portal no dice nada de dónde quedan los datos.
  - **Seguridad, igual que antes:** ofuscación fuerte con bloqueo a *.mdef.es y «self-defending»; botón derecho, F12 y
    Ctrl+U/Ctrl+Mayús+I/J/C bloqueados; «Ver estructura» oculto (Ctrl+Alt+E); nunca marca como leído. Las escrituras
    (comentario, bandera, rúbrica) piden confirmación.
- **2026-11-10 · 3: corrección del portal («me sale todo borrador»).**
  - **Causa:** entrando desde la portada no había consultas previas de la aplicación. SENDERO tomaba el número de
    usuario de `ConsultaUsuarioDicodefPorCorreo`, que no es el que sirve para pedir las células. No salían células, el
    servicio de bandejas fallaba y se caía en silencio a las listas del sitio (los borradores).
  - **Arreglo:** al entrar por el portal, SENDERO abre la página del ámbito en un marco oculto. Espera a que la
    aplicación de MENSADEF haga sus consultas (como mucho 15 s) y toma de ellas el número de usuario, la consulta de la
    clave y la colección, igual que dentro de la célula.
  - Entrando por el portal ya no se cae a los borradores. Si algo falla, sale un aviso con la línea «Detalle», sin
    valores.
  - La simulación (`PORTAL=1`) reproduce el fallo: `ConsultaUsuarioDicodef` devuelve un número que no sirve y la página
    del ámbito hace sus consultas al cargar.
- **2026-11-10 · 4 (pruebas): leído en MENSADEF.** A petición del usuario se deja la regla anterior («nunca marcar como
  leído»).
  - Al abrir en SENDERO un mensaje no leído, se marca leído también en MENSADEF, como hace la aplicación (escucha):
    `PUT buzon/BuzonCelulaMensajeLeido?emailUsuario&urlColeccionSitio&idBuzonCelula&estado=true`, sin cuerpo. Desaparece
    la negrita en SENDERO y en MENSADEF.
  - Botón **«📩 Marcar no leído» / «📖 Marcar leído»** en la ficha (`estado=false/true`).
  - «✓ Visto» sigue siendo una marca propia de SENDERO, aparte.
  - `escribirApi` admite el método (POST por defecto; aquí PUT). Abrir o descargar anexos no marca nada.
- **2026-11-10 · 5:**
  - **Leído en el definitivo** (`LEIDO = true`): el usuario lo ha probado y funciona.
  - **Entrada automática (solo pruebas, `AUTOENTRADA = PRUEBAS`).** Desde la portada, si no hay sesión, SENDERO carga el
    inicio de sesión de MENSADEF en un marco oculto y aislado (`sandbox` sin permiso para cambiar la página). Allí pulsa
    el botón de entrar (texto con iniciar, entrar, acceder, aceptar o login) y, en cuanto hay sesión, carga las bandejas.
    Sin ventanas y sin pulsar nada; mientras, el portal dice «Entrando en tu ámbito…». Si en 25 s no lo consigue, queda
    el portal con «Entrar en mi ámbito» (ventana pequeña), como antes.
  - Un favorito no puede arrancar solo: el navegador solo lo ejecuta al pulsarlo, sobre la página abierta. Para un solo
    clic, se pone la portada de MENSADEF como página de inicio de Edge.
- **2026-11-10 · 5 (marcadores regenerados): pulsado fuera de MENSADEF.** Si el favorito se pulsa en otra web (Colabora,
  Outlook en el navegador…), lleva a la portada de MENSADEF (`/SitePages/Landing.aspx#/`); allí se pulsa otra vez. Lo
  hace un `if` al principio del marcador (`generar-marcador.py`), antes del código protegido.
- **2026-11-10 · 6:**
  - **Estado de las salidas como en MENSADEF:** en la tabla, los chips, los filtros y el informe se muestra el estado del
    último envío (`NombreEstadoUltimaDistribucionSalida`, p. ej. «Pendiente de Validar») si lo hay. Antes se veía
    `EstadoMensaje`, que sigue en «Borrador» mientras no sale. Así esos mensajes ya no se ocultan como borradores.
  - **Portal más paciente:** espera hasta 45 s a que la aplicación del ámbito pida sus datos (antes 15 s; con 15 s salía
    «UsuarioCelulas: HTTP 500»). Si aun así falla, vuelve a preparar y lo intenta otra vez. En la entrada automática,
    toma ya esos datos del marco del inicio de sesión.
- **2026-11-10 · 7: «UsuarioCelulas / EtiquetasObtener → 500» entrando por la portada.**
  - **Causa:** la propia portada consulta el servicio con la colección raíz (`urlColeccionSitio=https://mensadef.mdef.es`).
    SENDERO tomaba esas consultas como «datos de la aplicación» y no los sustituía por los del ámbito, así que todo lo
    del ámbito contestaba 500.
  - **Arreglo:** fuera de un ámbito no se toman las consultas de la página. `prepararApp` borra lo que hubiera y lo toma
    todo de la página del ámbito. La colección solo se acepta si es de `/ambito/`.
  - La simulación (`PORTAL=1`) lo reproduce: la portada hace sus consultas con la colección raíz, y el servicio contesta
    500 a lo del ámbito con esa colección. Comprobado que la versión anterior falla y esta no.
- **2026-11-10 · 8:**
  - **Entrada automática en el definitivo** (`AUTOENTRADA = true`), probada por el usuario. Si se quiere la ventana
    pequeña de antes, se puede guardar `sinAutoentrada` (la simulación lo usa con `VENTANA=1`).
  - **«Visto» con «Ocultar vistos» y una tarjeta elegida.** Con una tarjeta elegida («No leídos», «Entrada»…) el mensaje
    marcado no se quitaba de la lista: el filtro solo actuaba sin tarjeta. Al entrar ahora con «No leídos» (porque
    SENDERO ya marca leído), se notaba. Ahora se quita siempre que esté marcado «Ocultar vistos». En la tarjeta «Sin
    revisar» se quita aunque no lo esté.
  - **Batería completa:** `sh mensadef/pruebas/todas.sh` pasa `bandejas.mjs` por las seis formas de entrar (dentro de
    la célula con los dos favoritos; portada con entrada automática, con ventana, con MENSADEF lento y con sesión ya
    abierta). Incluye los casos reales de «Visto». Hay que pasarla antes de entregar cualquier cambio de SENDERO.
- **2026-11-11 · 1: negociado y responsable a META.** En el panel de META de la ficha hay dos campos:
  - **Negociado**: el último usado con esa célula o, la primera vez, el de su nombre («SETEC SEGURIDAD» → «Seguridad»).
  - **Responsable**: el último usado con ese negociado.
  - Los dos tienen lista de los ya usados y se mandan en `#importar` (`negociado`, `responsable`). Se recuerdan por
    célula y por negociado.
- **2026-11-11 · 2: departamento = célula de MENSADEF.** Lo pide el usuario, pensando en llevarlo a todo el Ejército.
  - Se quitan los campos «Negociado» y «Responsable» del panel de META.
  - SENDERO manda la **célula del mensaje** como `departamento` (p. ej. «ET 2SUIGE SEGURIDAD») y lo dice en la ficha
    («Departamento en META: …»).
  - El responsable ya no se manda: en META es quien crea la tarea, y se puede cambiar allí.
- **2026-11-11 · 3:** con cada paso a META, SENDERO manda también todas las células del usuario (`departamentos`), para
  que META las ofrezca como departamentos.
- **2026-11-11 · 4 (pruebas): «📋 Al Punto de Situación».** Botón dorado junto a «➜ Añadir tarea en META». Pasa por
  META con `punto: true`: META crea el asunto marcado ⭐ «Tratar con el General» y abre «Incluir en el Punto de
  Situación». El comentario en MENSADEF dice «Añadido como tarea en META para el Punto de Situación».
- **2026-11-11 · 5:**
  - El botón pasa a llamarse **«Pasar directamente al PSIT»**, sin icono. Queda registrado también en META.
  - **META viene puesto por defecto** como Gestor: `https://colabora.mdef.es/et/SUIGESUR/JSUIGE/aplicaciones/META.html`
    (`META_URL`). La dirección antigua (`…/tareas-nlt-colabora-mensadef.html`) se cambia sola por esta. Se pueden
    añadir otros Gestores en «gestionar gestores». Si alguien quita META, no vuelve a ponerse (`sinMetaPorDefecto`).
  - El favorito de pruebas admite META además de la página de pruebas.
- **2026-11-11 · 6:** «Pasar directamente al PSIT» también en el **definitivo**. El botón es azul marino con filo dorado y
  del mismo tamaño que «Añadir tarea en META». Antes salía aplastado porque usaba la clase `punto`, la del puntito de
  «no leído»; ahora usa `psit`.
- **2026-11-13 · 1:** el comentario que se deja en MENSADEF al añadir la tarea en META lleva el nombre de quien la añade
  («Añadido como tarea en META (META) por NOMBRE el fecha · SENDERO»). El nombre es el de su cuenta de Colabora/MENSADEF.
- **2026-11-13 · 2:** la zona de trabajo ocupa toda la pantalla (sin ancho máximo) y la ficha crece con ella (420–760 px).
  Bajo el asunto ya no sale autoridad · firma · motivo (siempre igual; sigue en la ficha) sino si es de **ACCIÓN** o **INFO**
  (campo `Actuacion` de la bandeja) y el **último comentario**, que se actualiza al comentar o al pasar a META.
- **2026-11-13 · 3:** MENSADEF solo da el texto del último comentario, sin su autor. Los comentarios escritos desde SENDERO
  se firman al final con el nombre de quien los escribe («texto — NOMBRE»), igual que el de «Añadido como tarea en META».
  Para ver el autor de los comentarios hechos en MENSADEF haría falta escuchar qué consulta usa MENSADEF para su historial.
- **2026-11-13 · 4:** en la lista, la columna «Tipo» (casi siempre «Oficio») pasa a ser **«Firma»**: quién firma el
  mensaje (campo `Firma` de la bandeja), y se puede ordenar por ella. El tipo sigue en la ficha y al pasar el ratón.
- **2026-11-13 · 5:** el filtro de **Bandera** tiene «— Sin bandera —» para ver los mensajes sin marca. Igual en los demás
  filtros de columnas de MENSADEF cuando hay mensajes sin valor («— Sin prioridad —»…).
- **2026-11-13 · 6:** «Agrupar» en los filtros: por días (como antes), por meses o sin agrupar. Cada grupo dice cuántos
  mensajes tiene. Se recuerda en el navegador; al agrupar se ordena por fecha.
- **2026-11-13 · 7:** barra de la ficha con la **propuesta A** (elegida por el usuario): cabecera azul con el asunto y
  «↗ MENSADEF», «Ampliar» y «Cerrar» en pequeño; debajo, en grande, «Tarea en META», «Al PSIT» y «Ir a Rúbrica» (o «Pasar a
  rúbrica»), con su explicación; al final, pequeñas, Visto, No leído, Correo, Copiar y la bandera. Ampliada y fija arriba al
  bajar se compacta (sin las explicaciones).
- **2026-11-13 · 8:** botón **«↩ Responder»** en la ficha (mensajes de entrada): abre MENSADEF en otra pestaña, localiza el
  mensaje como «Abrir en MENSADEF», lo abre y pulsa su botón «Responder» (no «Responder a todos» ni «Reenviar»). Si en 15 s
  no encuentra el botón, deja el mensaje abierto y avisa de que se pulse «Responder». La respuesta se escribe y envía en MENSADEF.
- **2026-11-13 · 9:** «Pasar a rúbrica» con icono y explicación, como los demás botones grandes. Siguen las dos acciones de
  rúbrica: «Pasar a rúbrica» (enviables o en validación) e «Ir a Rúbrica» (cuando procede).
- **Explorar Portafirmas (13/11/2026):** favorito de diagnóstico (`explorar-portafirmas.js` → `marcador-explorar-portafirmas.html`)
  para `portafirmas.mdef.es`. Anota solo estructura: ruta y nombres de parámetros, formularios (acción y nombres de campos),
  botones (texto si es corto y sin números), cabeceras de tablas, formas de los enlaces, scripts, y lo que pasa al pulsar
  (envíos, peticiones, ventanas, AutoFirma por protocolo o conexión local). Tapa números e identificadores; no copia asuntos ni
  nombres. Lo anotado se guarda en la pestaña para seguir tras un cambio de página. Objetivo: llevar desde SENDERO a la
  petición en el Portafirmas, lista para firmar.
  - **Primera pasada (13/11/2026):** acceso `Inicio.do` (formLogin) → «Firmante» `Inicio.do?rol` → página de firma
    `Firmantes.do?oa` con «Firmar» (`firmaAutofirma()`), formulario `formFirmantes` → `SelMecFirma.do` (campo `docsAFirmar`) y
    AutoFirma por conexión local (websocket, `autoscript.js`). No salió cómo se marcan los documentos.
  - **v2:** casillas en cualquier sitio (nombre con números tapados, contenedor y atributos), listas repetidas que no son tablas y
    el código de las funciones de los botones con sus textos tapados (solo quedan selectores y nombres de campos).
- **2026-11-13 · 10:** «↩ Responder» abre directamente la pantalla de respuesta de MENSADEF (dirección dada por el usuario):
  `<ámbito>/SitePages/ambito.aspx#/responder_mensaje/<IdMensaje>?idBuzonCelula=<IdBuzonCelula>`. Si faltan los datos, abre el
  mensaje y pulsa «Responder» como en la · 8.
- **2026-11-13 · 11:** «Ir a Rúbrica» sale **siempre** en la ficha (acceso al portafirmas para firmar); «Pasar a rúbrica»
  sigue saliendo solo cuando procede. Orden fijo de los botones grandes también con la ficha ampliada: META, Responder, PSIT, Rúbrica.
- **2026-11-13 · 12:** «Ir a Rúbrica» abre la lista del firmante (`Firmantes.do?operacion=ListaPendientes`, vista con Explorar
  Portafirmas v2) filtrada por el asunto del mensaje (`&titulo=`, sin RE:/SDO., sin comillas, 60 letras). Pendiente de probar en
  real si el Portafirmas acepta el filtro en la dirección y si conserva la dirección tras identificarse. El Portafirmas exige
  abrir («leer») cada documento antes de firmarlo; casillas `chkDoc`, «Firmar» = `firmarServDocs()`, AutoFirma por conexión local.
- **2026-11-13 · 13:**
  - «➜ Tarea» (y «✍ Rúbrica») junto al asunto, siempre a la vista: en la última columna quedaban fuera con la ficha abierta.
    «Pasado a tarea» es lo marcado en este navegador **o** el comentario «Añadido como tarea en META» en MENSADEF, así se ve
    también lo que pasó otra persona u otro ordenador (también en la tarjeta «Pasados a tarea», informes y CSV).
  - Rúbrica: o **«Pasar a rúbrica»** (enviable o en validación, sin pasar) o **«Ir a Rúbrica · firmar»** (ya pendiente de firma:
    pendiente de firma, en firma, en rúbrica, portafirmas o pasado desde SENDERO); nunca los dos.
- **2026-11-14 · 1:** los grupos (días o meses) se **pliegan y despliegan** pulsando su cabecera (▼/▶, con el número de
  mensajes), y hay «⊟ Plegar todo» y «⊞ Desplegar todo» junto a «Agrupar». Se recuerda por fecha en el navegador. El límite de
  300 filas cuenta solo las que se ven («Mostrar más»).
- **2026-11-14 · 2:** filtros más limpios: fuera «Tipo» (casi siempre Oficio) y «Remitente»; nuevo filtro **«Firma»** (quién
  firma). Los sí/no que MENSADEF manda como texto («true»/«false», p. ej. «Enviable a rúbrica») se ven como «Sí»/«No».
- **2026-11-14 · 3:** franja de arriba: «MINISTERIO DE DEFENSA · EJÉRCITO DE TIERRA» en blanco, sin «Inspección General del
  Ejército», y «MENSAJERÍA OFICIAL» más grande. Se mantiene la cabecera de SENDERO (no se copia la de MENSADEF).
- **2026-11-14 · 4:** la franja de arriba con **fondo blanco** (texto en azul marino y «Mensajería oficial» en dorado).
- **2026-11-14 · 5:** letra más grande en la franja («Ministerio de Defensa · Ejército de Tierra» y «Mensajería oficial»).
- **2026-11-14 · 6:** el filtro **Firma** sale siempre que haya alguna firma (sin el límite de 2 a 80 valores distintos).
  Células: botón «📂 Cargar células…», sin la estrella ni «Solo las marcadas ★», «📂 Cargar las células marcadas» y, si no se
  marca ninguna, lo dice en la propia caja (sin ventana); si MENSADEF no da ninguna célula, lo dice en el resumen.
- **2026-11-14 · 7:** franja de arriba con **fondo amarillo** y letras **blancas** (con una sombra suave para que se lean).
- **2026-11-14 · 8:** franja amarilla con las letras en **azul marino** (en blanco no se leían bien).
- **2026-11-15 · 1:** **control de acceso en Colabora** y **caducidad de 30 días**. Quién puede usar SENDERO lo dice la lista
  «SENDERO Autorizados» del sitio `/et/SUIGESUR/colaborativo`, que gestiona la página [`acceso/`](acceso/README.md)
  (`SENDERO-acceso.html`): por **ámbito de MENSADEF** (todos los de ese ámbito), por **persona** y con **bloqueos**. Al
  arrancar, antes de leer nada de MENSADEF, SENDERO pregunta a esa página en un marco oculto (contesta solo a
  mensadef.mdef.es); si el marco no responde, pide un clic en «🔐 Comprobar en Colabora» (ventana pequeña que se cierra
  sola). Una autorización vale un día (se entra sin esperar y se vuelve a preguntar por detrás); si Colabora no contesta,
  se da por buena la última durante 5 días. Quien no está autorizado ve «✉ Solicitar acceso» (abre la página de Colabora
  con su ámbito) y «⟳ Volver a comprobar». La lista también lleva la **versión vigente**: si es más nueva que la de quien
  abre SENDERO, sale una franja con el enlace para descargarla. Caducidad: `DIAS_VALIDEZ` en `generar-marcador.py` (aviso
  los 5 últimos días). `URL_ACCESO` (en `generar-marcador.py`) es la dirección de la página en Colabora; el archivo fuente
  lleva `URL_ACCESO = null` y no comprueba nada (no se reparte). Pruebas: pasadas NOAUT, NOAUT+PORTAL, XFO, NUEVA, DIAS en
  `todas.sh` con Colabora simulado (`pruebas/colabora-simulada.mjs`) y `pruebas/acceso.mjs` para la página.
- **2026-11-15 · 2:** si se retira la autorización en Colabora, SENDERO se bloquea en la misma apertura en cuanto Colabora
  contesta (antes entraba una vez más con la autorización recordada).
- **2026-11-15 · 3:** comprobación **estricta en cada apertura** (fase inicial, acordado con el usuario): sin respuesta de
  Colabora no se entra con lo recordado; sale «🔐 Comprobar en Colabora» (ventana pequeña) con el motivo. Si en un equipo solo
  contesta la ventana, se recuerda 7 días y el botón sale al momento. Más adelante el usuario quiere volver a recordar la
  autorización unos días para no comprobar siempre.
- **2026-11-15 · 4:** **META y Punto de Situación de cada organización**. En la regla de cada ámbito de «SENDERO Autorizados»
  van la dirección de su META y la de su PSIT (`UrlMeta`, `UrlPsit`; las pone el Cte. o los responsables del ámbito en
  `acceso/`); SENDERO las recibe con la autorización. El META de la organización sale el primero en «Crear la tarea en» (ya no
  va fijo el de JSUIGE, salvo en la copia de desarrollo). **«★ Al PSIT» va directo al Punto de Situación** (sin pasar por
  META) con `#importar=` y `origen: 'SENDERO', destino: 'psit'`, y deja en MENSADEF «Añadido al Punto de Situación por
  NOMBRE…». Si la organización no tiene dirección, se pide la primera vez y se guarda en el navegador; si no tiene ni META ni
  PSIT, sale el aviso de que deben crearse. Pendiente: que el PSIT acepte `#importar=` (sesión «[PUNTOS]»).
- **2026-11-15 · 5:** «★ Al PSIT» **vuelve a pasar por META** (el de la organización), que detecta la célula y lo lleva al
  PSIT, porque el PSIT aún no acepta el paso directo (el usuario lo prefiere así hasta entonces). El paso directo queda hecho
  y apagado (`PSIT_DIRECTO = false`); se enciende cuando el PSIT acepte `#importar=` con origen SENDERO.
- **2026-11-16 · 1:** paso directo al PSIT **encendido solo en la copia de pruebas** (`PSIT_DIRECTO = PRUEBAS`), para probarlo
  con el PSIT de pruebas (Puntos de Situación 2026-11-15 · 1 ya lo acepta): la primera vez pide la dirección de
  `puntos-situacion-pruebas.html` (rechaza la buena) y la guarda; «cambiar» en la ficha. El definitivo sigue por META.
- **2026-11-16 · 2:** **«★ Al PSIT» directo también en el definitivo** (asunto cerrado con el usuario). Por defecto va al PSIT
  de SUIGESUR (`PSIT_URL`: `…/JSUIGE/aplicaciones/puntos-situacion.html`); si la regla del ámbito tiene otro, a ese; cada uno
  puede cambiarlo («cambiar» en la ficha; «Quitar» vuelve al de la organización o al de SUIGESUR). **Constancia**: etiqueta
  «★ PSIT» junto al asunto (lo pasado desde este navegador y, para todos, por el comentario de MENSADEF «Añadido al Punto de
  Situación…») y aviso en la ficha. **Filtro «Tarea / PSIT»**: en tareas, en el PSIT, en los dos, en alguno o en ninguno
  (también en el informe).
- **2026-11-16 · 3:** la **caducidad la elige el Cte. en Colabora** (página de acceso 2026-11-16 · 1, pestaña «Versión vigente»):
  30, 60, 90 días o indefinida (elemento «Caducidad» de tipo Versión en «SENDERO Autorizados»; sin anotar, 30). Llega con la
  autorización y cuenta desde `GENERADO`, el día en que se generó el favorito (lo pone `generar-marcador.py`); se aplica al
  momento a todos los favoritos repartidos. Pasadas `CADUCIDAD=60|90|indefinida` y `DIAS` en `todas.sh`.
- **2026-11-16 · 4:** **SENDERO no se descarga** (para no difundirlo): el aviso de versión nueva y la pantalla de caducada dicen
  que hay una versión nueva **en Colabora** y enlazan a su página de instalación (por defecto
  `…/JSUIGE/aplicaciones/SENDERO.html`, o la anotada en «Versión vigente»), donde se arrastra el botón a favoritos.
- **2026-11-16 · 5:** **«✕ Quitar del PSIT» y «✕ Quitar de META»** en la ficha de un mensaje marcado (segundo clic para
  confirmar): quita la marca en SENDERO (etiqueta y filtro), deja en MENSADEF «Quitado del Punto de Situación / de META por
  NOMBRE…» (lo ven los demás) y ofrece «Abrir el PSIT / META» con `#quitar={v,origen:'SENDERO',id,asunto,referencia}` para
  eliminar allí la entrada (SENDERO no puede borrar en Colabora). Gana lo más reciente: si se vuelve a pasar, vuelve la marca.
  Pendiente: que el PSIT (sesión «[PUNTOS]») y META usen `#quitar=` para localizar la entrada.
- **2026-11-16 · 6:** la marca («★ PSIT» / «➜ Tarea») y el comentario en MENSADEF **solo se ponen al confirmar** en la ficha
  «✓ Sí, está guardado» (antes, al abrir la pestaña, aunque luego no se guardase; aviso de la sesión «[PUNTOS]»). «No lo he
  guardado» no marca nada. Pendiente: el enlace «ver el mensaje» que llega al PSIT y a META es el de la célula, no el del
  mensaje; para cambiarlo hace falta saber la dirección de un mensaje en MENSADEF («Escuchar MENSADEF» abriendo uno).
- **2026-11-16 · 7:** la pregunta «¿Lo has guardado…?» queda **pendiente en el mensaje** (memoria del navegador): no se pierde
  al cambiar de pestaña, de mensaje o recargar; en la lista, «⏳ ¿PSIT?» / «⏳ ¿Tarea?» hasta que el usuario decida «Sí» o «No».
- **2026-11-16 · 8:** el control de acceso pasa a **JSUIGE** (`URL_ACCESO` = `…/JSUIGE/aplicaciones/SENDERO-acceso.html`; listas
  «SENDERO Autorizados» y «SENDERO Solicitudes» de JSUIGE): en colaborativo no entraba todo el mundo («No tiene acceso»).
- **2026-11-16 · 9:** **versión obligatoria**: en «Versión vigente» de la página de acceso (2026-11-16 · 9) se marca al anotar
  («Obligatoria», elemento «Mínima»). La página no deja entrar a versiones anteriores, también a los favoritos ya repartidos
  (desde 2026-11-15 · 1, que mandan su versión): los nuevos muestran «Esta versión de SENDERO ya no se puede usar» con el
  botón a la página de instalación; los antiguos, «Comprueba tu autorización» con ese texto en «Detalle». Los favoritos
  anteriores al control de acceso (hasta 2026-11-14 · 8) no consultan nada y no se pueden parar. Los de 2026-11-15 · 1 a
  2026-11-16 · 7 preguntan a la página de colaborativo. Pasada `MINIMA=1` en `todas.sh`.
- **2026-11-17 · 1:** **carga inicial más rápida**: al abrir SENDERO se carga siempre hasta hoy y solo el periodo de «Al abrir»
  (Hoy por defecto; 3 o 7 días si el usuario lo elige). Antes se recuperaba el último periodo usado (quien pulsó una vez
  «30 días» cargaba 30 días cada vez) y «Hasta» se quedaba en aquel día, así que no salían los mensajes de hoy. Mientras se
  trabaja, «Actualizar» respeta el periodo puesto. Pasada `INICIO=2` en `todas.sh`.
- **2026-11-17 · 2:** la primera carga **se enseña según llega** (como mucho cada segundo), **6 bandejas a la vez** (antes 3) y
  **tiempos**: el estado dice cuánto ha tardado y, al pasar el ratón, las bandejas más lentas con sus páginas. Pasada
  `CARGA_LENTA=1` (una célula tarda 4 s) en `todas.sh`.
- **2026-11-18 · 1:** **«🖨 Imprimir / PDF»** en la ficha: el mensaje con formato de oficio en una ventana nueva y la de imprimir
  del navegador («Guardar como PDF»). Pendiente: el PDF original y «Enviar correo» de MENSADEF (sus botones «PDF» y «Enviar
  correo»), cuando el usuario pase «Escuchar MENSADEF» pulsándolos.
- **2026-11-18 · 2:** **«Su referencia» pulsable** (petición del jefe del usuario): abre el mensaje con ese número de registro
  o referencia; si no está en lo cargado, lo busca en MENSADEF con su buscador (`criterioBusqueda`) en todas las células,
  entrada y salida, lo añade a la lista y lo abre. Las pruebas cargan 3 días (`INICIO=sin` comprueba que por defecto es hoy).
- **2026-11-18 · 3:** «Su referencia» con **texto libre** («S/Ref.: …», «escrito n.º … de fecha»): se sacan los trozos que parecen
  referencias (llevan números; sin fechas ni años sueltos) y se busca cada uno en N.º referencia y registros (exacto, contenido
  si tiene 5 o más caracteres, o los mismos dígitos si son 5 o más). Si hay varios, lista para elegir; si no, caja para
  corregir la referencia a mano y «🔎 Buscar».
- **2026-11-18 · 4:** **«N.º referencia» también pulsable**: busca los mensajes que citan ese número en su «Su referencia»
  (respuestas, comparando por trozos: «RE-1» no casa con «SREF-10») y los que llevan ese mismo número.
- **2026-11-18 · 5:** el mensaje encontrado por una referencia se ve en una **ventana encima** (datos, texto, anexos, «🖨 Imprimir /
  PDF», «Abrir en MENSADEF»); «✕ Cerrar y volver», Esc o pulsar fuera la quitan y se sigue en la lista y la ficha de antes. Ya
  no se añade a la lista (antes, uno de hace meses se quedaba en la lista de hoy).
- **2026-11-18 · 6:** «🖨 Imprimir / PDF» con el **formato del oficio de MENSADEF** (modelo dado por el usuario): MINISTERIO DE
  DEFENSA, sellos USO OFICIAL, remitente, recuadro de firma electrónica, registros electrónicos de salida y entrada, bloque
  «O F I C I O» (S/REF., N/REF., FECHA, ASUNTO, ANEXOS, DESTINATARIO, COPIA), texto en letra de oficio y firma. Sin escudo ni
  CSV: en el margen dice que es una copia impresa desde SENDERO y que el original firmado está en MENSADEF.
- **2026-11-18 · 7 (solo pruebas):** **aviso de comentarios nuevos** (`AVISO_COMENT = PRUEBAS`): tras cada lectura se compara el
  último comentario de cada mensaje con el anterior; si cambia y no es de SENDERO («… · SENDERO») ni del usuario, «💬 Nuevo
  comentario» en la fila hasta abrirlo, franja con el número («Ver solo esos», «Marcar todos como vistos») y, si se activa,
  notificación de Windows. La primera vez solo se apunta. «Actualizar solo cada 10 min» (marcado; desde 2026-12-24 · 1, cada 5 min). Límites: solo el último
  comentario y solo con SENDERO abierto.
- **2026-11-18 · 8:** el aviso de comentarios pasa al **definitivo**, **sin la notificación de Windows** (MENSADEF no la permite).
- **2026-11-18 · 9:** **«✉ Enviar con el PDF»** en la ficha: descarga el PDF original (primer anexo .pdf; si no hay, abre el
  oficio de SENDERO para «Guardar como PDF») y abre el correo de Outlook preparado; el navegador no deja adjuntar, así que se
  arrastra el PDF al correo (aviso en la ficha).
- **2026-11-18 · 10:** aviso de comentarios con **SENDERO abierto en varias ventanas**: cada una relee lo guardado antes de comparar
  o marcar (antes se pisaban) y escucha los cambios de las otras (evento `storage`): lo visto en una se quita en todas.
- **2026-11-18 · 11:** el aviso de comentarios salta **aunque el mensaje esté abierto en la ficha** (antes se daba por visto):
  tras «Actualizar» la ficha se reabre sin marcarlo visto y el «Último comentario» sale resaltado con «💬 Nuevo» y «✓ Visto».
  No avisa (a propósito) de los comentarios propios ni de los de SENDERO, ni de mensajes que no estaban en la carga anterior.
- **2026-11-19 · 1 (repartida con el número 2026-11-18 · 11, a petición del usuario, para no obligar a reinstalar):** «✉ Correo»: el enlace a los **documentos del mensaje** daba «Not Found» porque MENSADEF da `UrlCarpeta` sin el
  ámbito (`/SMDMDMensajesDocumentos_…/<id>`): ahora se le pone el ámbito y se abre la vista de la biblioteca en esa carpeta
  (`/ambito/X/SMDMDMensajesDocumentos_…/Forms/AllItems.aspx?RootFolder=…`). El de MENSADEF se llama «Abrir la célula en
  MENSADEF (busca la referencia …)», porque aún no se sabe la dirección de un mensaje concreto.
- **2026-11-19 · 2:** **«🔎 En todo MENSADEF»** junto a «Buscar»: lo escrito va al buscador de MENSADEF (`criterioBusqueda`) en
  todas las células, entrada y salida, de cualquier fecha; resultados en una ventana encima (hasta 50 por bandeja, con aviso),
  pulsar uno lo abre en la ventana del mensaje con «← Resultados»; no toca la lista. **«✍ Firmar en Rúbrica»** (antes «Ir a
  Rúbrica») abre el Portafirmas en una pestaña llamada `SENDEROFIRMA_<asunto>` y el favorito nuevo **«Firmar con SENDERO»**
  (`firmar-portafirmas.js`, `marcador-firmar-portafirmas.html`) localiza la petición, la deja como única marcada, ofrece «📄 Abrir
  el documento» (el usuario lo lee y pulsa «He leído») y «✍ Firmar» (botón Firmar del Portafirmas → AutoFirma, certificado y PIN
  del usuario). No se salta la lectura. Pruebas: `pruebas/firmar.mjs` (Portafirmas simulado) en `todas.sh`.
- **2026-11-19 · 3:** si MENSADEF rechaza una escritura (p. ej. «Pasar a rúbrica» con HTTP 500), se enseña **el motivo que da**
  (MensajeInformativo, Message, ExceptionMessage…) y, en rúbrica, que se pruebe desde MENSADEF. El paso a rúbrica no había
  cambiado; el 500 lo da MENSADEF.
- **2026-11-19 · 4:** el 500 era «No se ha informado la firma.»: MENSADEF no pasa a rúbrica un mensaje sin «Firma» (quién lo
  firma). Si el mensaje no la tiene, el botón dice «⚠ falta la firma» y avisa antes de intentarlo; si MENSADEF lo rechaza por eso,
  explica que hay que ponerla en MENSADEF («Abrir en MENSADEF»). Pasada `RUB500=1` en `todas.sh`.
- **2026-11-19 · 5:** **un solo favorito**: «Firmar con SENDERO» va dentro del favorito SENDERO; pulsado en portafirmas.mdef.es
  hace lo de `firmar-portafirmas.js` (el generador lo pone delante del visor). Ya no hay `marcador-firmar-portafirmas.html`.
- **2026-11-25 · 1: «↪ Distribuir»** (mensajes de entrada): como la aplicación (escucha v8), `GET ambito/DatosEstaticosDistribucionInternaEntrada`
  (motivos y visibilidad del asistente básico, favoritas), `GET ambito/Celula?tipoCelula=4` y `POST mensajeDistribucionInternaEntrada/Crear`
  con `CelulasSeleccionadas: [{ IdTipoMotivoDistribucion, IdDestino, OtroMotivo }]`. Queda siempre quién lo decreta: en el comentario
  de la distribución y en un comentario del mensaje. Prueba en `pruebas/bandejas.mjs`.
- **2026-12-10 · 1: «🧭 Trazabilidad»** (pedida por el usuario: todo el recorrido del mensaje). Plegada bajo «Añadir comentario» y en
  la ventana del mensaje localizado; se recuerda si se deja abierta y solo consulta al abrirla. Consultas de solo lectura de
  «visualizar mensaje» (escucha v7): `mensajeDistribucionInternaEntrada/DistribucionesMensaje` (`Trazas`: de/a célula, quién decreta,
  motivo, visibilidad, estado, fecha tope, comentario, deshecha), `mensaje/MensajeHistoricoRegistroObtener` (`Registros`),
  `mensajevisibilidad/Obtener` (`Visibilidades`) y `geiser/HistorialTrazasGeiser` (`Mensajes`), todas las páginas de 50. Debajo,
  «📋 Más datos de MENSADEF» (los campos sencillos de `ObtenerCuerpo` que no salen en la ficha, sin ids). En el .zip de «Descargar
  todo», «trazabilidad.txt». En las salidas, las distribuciones pueden ir por otra consulta (falta escucharla).
- **2026-12-10 · 2: «✍ Redactar oficio»** (crear y modificar borradores; SENDERO nunca envía, registra ni borra). Consultas de la
  escucha v9: `ambito/DatosEstaticosMensaje`, `ambito/UsuarioFavoritos`, `listadestinatarios/ListasDestinatariosObtener`,
  `estructuraorganica/BuscarAutoridad`, `delegado/DelegadosPorIdAutoridad`; `POST mensaje/Crear` (la prioridad va después con
  `PUT mensaje/Guardar`); anexos en el SharePoint del ámbito (`SMDMDDocumentosTemporales/<carpeta>`: `folders/addUsingPath`,
  `files/add`, MERGE `{AnexoDigitalFirma:false, Title}`) y `PUT mensaje/MoverAnexos?id`; modificar con `ObtenerCuerpo?modoVer=false`
  y `PUT mensaje/Guardar`; «➡ Pasar a la célula» con `ambito/DatosEstaticosDistribucionInternaSalida` y
  `POST mensajeDistribucionInternaSalida/Crear`; «✍ Pasar a firma» = `mensaje/EnvioAPortafirmas`. El texto se limpia en un
  documento inerte (solo p, br, b, i, u, listas). Constancia en comentarios: «✍ Redactado / ✏ Modificado / ➡ Pasado a … con
  SENDERO por NOMBRE el …». Escuchar MENSADEF v9: describe formularios con archivos (sin nombres ni contenido).
- **2026-12-16 · 1: «➦ Remitir»** en la ficha de los mensajes de entrada (escucha v9): `mensaje/MensajeCrearRemisionObtener?idMensaje`
  rellena asunto, S/REF, N/REF y los anexos del original (casilla «incluir»); `POST mensaje/Remitir?idMensajeOrigen&idBuzonCelula`
  (sin plantilla) crea el borrador enlazado; los anexos nuevos se suben a la carpeta temporal sin `MoverAnexos` y
  `PUT mensaje/CopiarAnexosATemporal?idMensajeOriginal&idMensajeRespuesta {ListaGuid}` pega los del original (`ListaGuid` = los que
  se quitan; vacía = todos, confirmado por el usuario el 17/12/2026). Constancia: «➦ Remisión preparada con SENDERO por …».
- **2026-12-24 · 1:** «Actualizar solo» pasa de cada 10 a cada **5 minutos** (pedido por el usuario). SENDERO se actualiza solo
  también al cerrar la ventana de redactar/modificar/responder/remitir tras guardar (2026-12-18 · 2).
