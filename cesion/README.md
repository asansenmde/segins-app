# Cesión de imágenes · IGE

> Proyecto independiente. Etiqueta: `[CESION]`. Sustituye al formulario InfoPath «cesion de imagenes.xsn» de SUIGESUR (lista
> «CESION DE IMAGENES» de su sitio) y lo eleva a IGE (26/11/2026). Hecho con el modelo común de las aplicaciones de Colabora
> (base: [CECONSEG](../ceconseg/), que a su vez sigue a [Incidentes](../incidentes/)).

Cuando una FCS (Guardia Civil, Policía, autoridad judicial…) pide a una unidad imágenes de sus cámaras, la unidad registra la
petición y esta sube escalón a escalón hasta SINTSEG, que resuelve; la respuesta baja igual hasta la unidad, que entrega las
imágenes (si se autorizan) y registra la entrega; la SUIGE lo comprueba y cierra.

## Archivos

- `cesion.html`: el original legible (el que se edita).
- `colabora/cesion.html`: **la copia que se sube a Colabora** (cifrada entera, autoría y bloqueo de dominio). Se genera con
  `cd cesion/proteger && npm install && node proteger.mjs`.
- `img/`: escudo y USO OFICIAL de los correos (los mismos que Incidentes; si ya están junto a su página, no hace falta subirlos).
- `pruebas/simulacion.mjs`: prueba completa contra un SharePoint simulado, en ligero y *verbose*
  (`node cesion/pruebas/simulacion.mjs`; `CES_HTML=cesion/colabora/cesion.html PROXY=1` para la copia protegida).

## Decisiones del usuario (26/11/2026)

| Tema | Decisión |
|---|---|
| Sitio | IGE: `/et/jige/colaborativo` (como Incidentes) |
| Circuito | Escalón a escalón: Unidad → SUIGE informa → IGE (se entera en el momento) consulta a SINTSEG → **SINTSEG resuelve** → IGE traslada → SUIGE comunica a la unidad → la unidad entrega las imágenes → la SUIGE comprueba y cierra |
| DIACU | **Solo informada** (27/11/2026): recibe copia cuando la SUIGE remite a IGE y puede añadir su informe en cualquier momento, sin parar la solicitud. Las que estaban «REMITIDO A DIACU» cuentan ya como en IGE |
| SINTSEG | Hoy fuera de Colabora: IGE le consulta por oficio y **registra su resolución** (con su referencia y el oficio adjunto). Objetivo: que se integre; basta con crear el grupo `SINTSEG_CESION` en Accesos y meter a sus personas, y desde ese momento resuelven ellos en la aplicación |
| Histórico | No se importan las solicitudes de la lista antigua |

## Puesta en marcha

1. Sube `colabora/cesion.html` a la biblioteca del sitio de IGE donde está la de Incidentes y ábrela con Control total.
2. La primera vez sale **«Preparar la aplicación»**: crea la lista **CESION DE IMAGENES** con sus 46 columnas.
3. En **Accesos**: crea el grupo `CESION_UNIDADES`, «Permitir que cualquiera solicite acceso» y da a la lista el permiso
   para guardar a las unidades (como en Incidentes). Si quieres, oculta la biblioteca y las listas.
4. Los avisos usan los responsables de cada SUIGE de Incidentes; crea **CESION RESPONSABLES** en Ajustes solo si alguna SUIGE
   tiene otra persona para esto.
5. DIACU propio (`DIACU_CESION`) y SINTSEG (`SINTSEG_CESION`): créalos en Accesos cuando tengas decididas sus personas.

## Lista `CESION DE IMAGENES`

`ESTADO`, cadena de mando (`MANDO1N/2N/3N`, `NOMBRE1N/2N/3N`, `SUIGES`), `ANIO`, `MESCORRESPONDIENTE`, `ResponsableDeLaInformacion`,
`ResponsableDelParte`; **solicitud**: `CUERPOSOLICITANTE`, `ORGANOSOLICITANTE`, `REFSOLICITANTE`, `FECHASOLICITUD`, `REFERENCIADELSMD`,
`URGENTE`, `MOTIVOSOLICITUD`, `IMAGENESDESDE`, `IMAGENESHASTA`, `CAMARAS`, `PRESERVADAS`, `FECHASOBRESCRITURA`, `OBSUNIDAD`;
**informes**: `INFORMESUIGE/OBSSUIGE`, `INFORMEDIACU/OBSDIACU`, `INFORMEIGE/OBSIGE`, `REFCONSULTASINTSEG`, `FECHACONSULTASINTSEG`;
**SINTSEG**: `RESOLUCIONSINTSEG` (AUTORIZADA / AUTORIZADA CON CONDICIONES / DENEGADA), `OBSSINTSEG`, `REFSINTSEG`, `FECHARESOLUCION`,
`RESOLUCIONREGISTRADAPOR`; **entrega**: `INSTRUCCIONESSUIGE`, `FECHAENTREGA`, `RECEPTOR`, `SOPORTE`, `OBSENTREGA`, `FECHACIERRE`;
`ObservacionesDelExpediente` (historial con el resultado de cada correo) y `ModificadoPorTEXTO`.

Estados: `BORRADOR` · `DEVUELTO A LA UNIDAD` · `REMITIDO A SUIGE` · `REMITIDO A DIACU` · `REMITIDO A IGE` · `CONSULTADO A SINTSEG` ·
`RESUELTO POR SINTSEG` · `RESPUESTA EN LA SUIGE` · `COMUNICADO A LA UNIDAD` · `IMAGENES ENTREGADAS` · `CERRADO`.

## Pantallas

- **Solicitudes**: tu papel, lo que espera tu acción, en tramitación, pendientes de SINTSEG, el circuito con sus recuentos y
  aviso en rojo de las **grabaciones que se sobrescriben en 3 días o menos** sin haberse entregado.
- **Pendiente de mi acción**: por papel (unidad, SUIGE, DIACU, IGE, SINTSEG), las urgentes primero.
- **Búsqueda y consulta**: busca en todos los campos; filtros por fase, SUIGE, año, solicitante y resolución; CSV e impresión.
- **Estadísticas**: por SUIGE (solicitudes, en tramitación, cerradas, urgentes, autorizadas, con condiciones, denegadas,
  entregadas, grabaciones en riesgo, días medios hasta la resolución y hasta el cierre) y gráficos.
- **Informe detallado** (como Incidentes): agrupar por SUIGE, mando, unidad, solicitante, resolución, año, mes o situación;
  indicadores, comparativa, evolución mensual, gráficos, plazos, relación y detalle con historial; imprimir / PDF y Excel.
- **Ficha**: datos, pasos del circuito, informes, resolución, entrega, historial, adjuntos, acciones de cada papel e impresión.
- **Accesos** y **Ajustes** (Control total): modelo común (solicitudes de acceso, grupos, DIACU propio, SINTSEG, ocultar
  biblioteca y listas, responsables).

## Pasar a histórico (26/11/2026)

En **Ajustes** (Control total), «🗄️ Pasar a histórico»: elegir año y meses (por la fecha de alta), «Ver qué entra»,
«Exportar» (ZIP con el Excel de todas las columnas, el historial y los datos personales, los adjuntos y `REGISTRO.txt`),
«Informe del periodo» para el PDF que se remite a IGE y «Borrar lo exportado» (escribiendo «BORRAR <año>»; va a la papelera
de reciclaje de Colabora). Por defecto solo los expedientes cerrados; la casilla «Incluir también los abiertos» es para
empezar de cero.

## Cambios del 27/11/2026 (versión 2026-11-27 · 2)

- **IGE puede rechazar sin consultar a SINTSEG** («✕ Rechazar (no pasa a SINTSEG)», con motivo): la denegación baja a la SUIGE,
  que la comunica a la unidad, y se cierra. En la ficha sale «Decisión de IGE» y SINTSEG «no consultado». «Devolver a la SUIGE
  para corregir» sigue para lo que haya que arreglar.
- **La resolución de SINTSEG** (en la aplicación o registrada por IGE desde el oficio) **avisa a la vez a todos**: IGE, SUIGE,
  DIACU y la unidad. Después se sigue escalón a escalón (IGE traslada, SUIGE comunica, la unidad entrega).
- **Al registrar la entrega de las imágenes se cierra el ciclo** y se avisa a todos: «Cesión de imágenes Nº X finalizada».
- **Visionado previo por las FCS**: la solicitud recoge si las FCS ya han visionado las imágenes, cuándo y quién
  (`VISIONADASFCS`, `FECHAVISIONADO`, `VISIONADOPOR`); sale en la ficha, la impresión, los avisos y el Excel.
- **Obligatorio para enviar** (versión 2026-11-27 · 3): adjuntar la **copia de la solicitud de la policía** con su nº de
  expediente (se sube con el prefijo «SOLICITUD-POLICIA - ») y marcar que **la unidad ha comunicado a la policía que lo tramite
  a través de la Dirección General de Coordinación y Estudios** de la Secretaría de Estado de Seguridad (`COMUNICADODGCE`,
  `FECHACOMUNICADODGCE`). El campo de referencia pasa a llamarse «Nº de expediente de la policía».

## Cambios del 30/11/2026 (versión 2026-11-30 · 1)

- **Ventana de contraseña de Windows a IGE al consultar a SINTSEG**: el grupo `SINTSEG_CESION` solo dejaba ver sus miembros a
  quien pertenece a él; al leerlos para el aviso, Colabora respondía 401 y el navegador pedía usuario y contraseña. Ahora la
  página mira antes si el grupo oculta sus miembros y, si es así, no los lee (el historial anota «NO LLEGÓ a …»). Los grupos
  `SINTSEG_CESION` y `DIACU_CESION` se crean ya con los miembros visibles para todos, y en **Accesos** sale el botón
  **«Que todos vean sus miembros»** para los que ya existen (o en Colabora: Personas y grupos › el grupo › Configuración ›
  «Quién puede ver los miembros del grupo»: Todos).
- **2026-11-30 · 2**: quien no gestiona el sitio ya no intenta dar de alta en el sitio a un destinatario desconocido (Colabora
  le respondía 401 y salía también la ventana de contraseña); se le envía por su dirección y el envío robusto sigue.

## Cambios del 01/12/2026 (versión 2026-12-01 · 1)

- **Obligatorio para enviar**: marcar que **la unidad ha extraído y guardado una copia de las imágenes** solicitadas, custodiada
  hasta su entrega (`IMAGENESGUARDADAS`, `FECHAGUARDADO`). Sale en la ficha, la impresión, los avisos y el Excel.
- Al subir esta versión, el administrador pulsa «Crearlas» (2 columnas nuevas). Mientras tanto, lo demás se guarda sin ellas.

## Unidad de cada usuario (01/12/2026, versión 2026-12-01 · 2)

Hay una lista común del sitio, **«USUARIOS UNIDADES»**, con cada persona y su unidad o unidades de M3N. Es la misma para
Incidentes, VSA, Pérdidas, CECONSEG, Cesión y MESEINS. Se activa en **Accesos › Preparación › «Activar: crear la lista»**.
Desde ese momento, quien solo es de unidad (sin papel de SUIGE, DIACU, IGE ni gestor):

- da de alta **solo en sus unidades**: el formulario solo las ofrece y, si tiene una, la deja elegida;
- **ve todo lo de sus unidades**, lo haya dado de alta quien sea, además de lo suyo;
- **sin unidad asignada no puede dar de alta**.

Las unidades se asignan en **Accesos › Unidad de cada usuario** (tabla con quien está sin unidad) o al **aprobar** la
solicitud de acceso; se propone la unidad que escribió el solicitante. Mientras la lista no exista, todo sigue como antes.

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

## SINTSEG fuera del ciclo: IGE registra su oficio en un solo paso (02/12/2026, versión 2026-12-02 · 3)

SINTSEG solo entra en el ciclo si existe el grupo «SINTSEG_CESION» **y tiene a alguien**. Mientras no, el circuito es:

1. **Unidad → SUIGE → IGE.**
2. **IGE consulta a SINTSEG por oficio, fuera de la plataforma.**
3. **IGE registra el oficio de respuesta y traslada a la SUIGE.** Con su respuesta pulsa «Registrar y trasladar a la SUIGE»
   (lo que resuelve SINTSEG, condiciones o motivo, referencia del oficio obligatoria, fecha, el oficio adjunto y un comentario
   opcional para la SUIGE).
4. **SUIGE → unidad.** El expediente pasa directamente a «Respuesta en la SUIGE» y el aviso va a la SUIGE con DIACU en copia.

Desaparecen el paso «Consultado a SINTSEG» y el aviso de IGE a sí misma. IGE puede seguir rechazando sin consultar a SINTSEG.
En Accesos, si el grupo existe pero está vacío, se avisa de que SINTSEG no entra en el ciclo.

## SINTSEG contesta por oficio (02/12/2026, versión 2026-12-02 · 2)

SINTSEG hoy no usa la plataforma: IGE le consulta por oficio, recibe su oficio de respuesta y lo registra en la solicitud
(«Registrar la resolución de SINTSEG»: resolución, condiciones, referencia del oficio obligatoria, fecha y el oficio
adjunto). El expediente sigue igual que si SINTSEG lo hubiera resuelto en la aplicación. Desde esta versión IGE puede
hacerlo **siempre**, aunque se haya creado el grupo «SINTSEG_CESION».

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
