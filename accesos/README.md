# [ACCESOS] Consola central de accesos

Página única para gestionar, desde un solo sitio, el acceso de las personas a las aplicaciones de seguridad de Colabora.
Va en `JSUIGE/aplicaciones`, como Custodia, y trabaja sobre el sitio de las aplicaciones, `/et/jige/colaborativo`.
**Solo la usa el administrador**: hace falta Control total en ese sitio. Sin él, la página dice «Solo para el
administrador» y no lee nada.

- Original legible: `accesos.html`.
- **Copia que se sube a Colabora:** `colabora/accesos.html`, cifrada entera. Se regenera con
  `cd accesos/proteger && npm ci && node proteger.mjs`.
- Prueba simulada (formato ligero y *verbose*): `node accesos/pruebas/simulacion.mjs`. Para la copia cifrada:
  `ACC_HTML=accesos/colabora/accesos.html PROXY=1 node accesos/pruebas/simulacion.mjs`.

## Aplicaciones que gestiona (2026-12-29 · 1)

| Aplicación | Grupo de unidades | DIACU propio | Otros | Solicitudes |
|---|---|---|---|---|
| Incidentes | INCIDENTES_UNIDADES | DIACU_INCIDENTES | — | INCIDENTES |
| Pérdidas | INCIDENTES_UNIDADES (el mismo de Incidentes) | DIACU_PERDIDAS | — | las de Incidentes |
| VSA | VSA_BAE | DIACU_VSA | — | VSA |
| CECONSEG | CECONSEG_UNIDADES | DIACU_CECONSEG | — | CECONSEG |
| Cesión | CESION_UNIDADES | DIACU_CESION | SINTSEG_CESION | CESION |
| MESEINS | MESEINS_UNIDADES | DIACU_MESEINS | — | MESEINS |

Todas comparten los grupos de cada SUIGE (`SEGURIDAD_SUIGESUR`, `…NOR`, `…CAN`, `…PIR`, `…SECORCEN`, `…DIIN`,
`…DIAPER`) y el de IGE (`SEGURIDAD_IGE`). Si una aplicación no tiene su grupo DIACU propio, hace de DIACU
`SEGURIDAD_IGE`.

Para añadir otra aplicación (Permisos, Cuadrante, META, PSIT…) se añade su fila a `APPS`, al principio del código.
Si está en otro sitio, hay que preparar la consola para varios sitios.

## Qué hace

- **📊 Resumen:** personas con acceso, solicitudes pendientes, alertas y bajas. Por cada aplicación, sus unidades, su
  DIACU y sus solicitudes pendientes.
- **📥 Solicitudes:** todas las de la lista común «SOLICITUDES ACCESO APLICACIONES», de cualquier aplicación.
  - Propone el grupo según el papel pedido: unidad, SUIGE (por su mando de 2.º nivel), DIACU, IGE o SINTSEG.
  - También propone la unidad pedida.
  - **Dar acceso:** entra en el grupo, se le asignan sus unidades en USUARIOS UNIDADES (obligatorio si es de unidad),
    la solicitud pasa a APROBADA, se crea o actualiza su ficha y se le avisa por correo.
  - **Denegar:** exige el motivo y se le envía.
- **👥 Personas:** reúne a cada persona con sus grupos, sus unidades, su ficha y sus solicitudes.
  - Se puede buscar en todos los campos y filtrar por aplicación, papel (incluido «de unidad sin unidad asignada») y
    situación.
  - Exporta a CSV.
  - Se pueden marcar personas para escribirles.
- **Ficha de la persona:**
  - Datos editables: empleo, teléfono y observaciones.
  - Unidades.
  - Accesos con una casilla por grupo: los de cada aplicación y los comunes. «Guardar los accesos» mete y saca de los
    grupos, avisa a la persona si quieres y lo anota en el historial.
  - **Dar de baja**, en una aplicación o en todas: le quita los grupos y, si es baja total, también las unidades. La
    ficha queda como BAJA con fecha y motivo y se le avisa. Desde ahí se la puede volver a dar de alta.
  - Escribirle un correo.
- **＋ Dar de alta:** busca a la persona en el directorio por su correo o su cuenta y abre su ficha para darle accesos y
  unidades.
- **✉ Correo:** a las personas marcadas, a los usuarios de una aplicación (con o sin filtro de papel), a los
  integrantes de un grupo, a los de una unidad o a todos. Los destinatarios van en copia oculta y tú en «Para». Usa el
  envío robusto: va a la cuenta de cada persona, no a su dirección.
- **🔔 Alertas:**
  - solicitudes pendientes de más de 3 días;
  - personas de baja que siguen en algún grupo;
  - personas de unidad sin unidad asignada;
  - personas en varias SUIGE;
  - personas con unidad pero sin acceso;
  - personas sin correo;
  - solicitudes aprobadas cuya persona no está en el grupo;
  - grupos cuyos integrantes no se pueden leer.
- **⚙ Ajustes:**
  - crea la lista **«PERSONAL APLICACIONES»**, con la ficha de cada persona y su historial, con permisos **solo para
    ti y los propietarios** (contiene datos personales);
  - crea las fichas iniciales con los datos de las solicitudes;
  - muestra la tabla de aplicaciones.

## Listas

- `SOLICITUDES ACCESO APLICACIONES` y `USUARIOS UNIDADES`: comunes. Las crean las aplicaciones.
- `PERSONAL APLICACIONES`: nueva, de la consola. Columnas: Persona, EMPLEO, TELEFONO, CORREO, UNIDADTXT, SITUACION,
  FECHAALTA, FECHABAJA, MOTIVOBAJA, OBSERVACIONES e HISTORIALP.
- `M2N` y `M3N`: para los nombres de las unidades y su SUIGE.

## 2026-12-29 · 2: pestaña «🧩 Por aplicación»

- Eliges una aplicación, o todas, y para cada una ves sus grupos de SharePoint con las personas que hay en cada uno:
  unidad, DIACU propio, SINTSEG y cada SUIGE (comunes), e IGE (común; hace también de DIACU si la aplicación no tiene DIACU
  propio).
- Cada fila lleva la persona (con enlace a su ficha), el empleo, las unidades, el correo y la situación. Se puede
  incluir a quien está de baja.
- **⬇ CSV (Excel)** con estas columnas: Aplicación, Papel, Grupo de SharePoint, Persona, Empleo, Unidades, Correo,
  Cuenta, Teléfono y Situación.
- **🖨 Imprimir / PDF** saca el listado apaisado con «USO OFICIAL».

## 2026-12-29 · 3: menú en horizontal

- Las pestañas van en una fila, como en las demás aplicaciones; antes salían una debajo de otra.

## 2026-12-29 · 4: alertas revisadas

- Cuando corriges algo y guardas (por ejemplo, le pones la unidad), la alerta desaparece sola.
- Si la situación es correcta tal como está (varias SUIGE, sin correo…), **«✔ Revisado»** la quita.
  - Queda anotado en su ficha (columna `ALERTASREV`, que se crea sola la primera vez) y en su historial, con quién y
    cuándo.
  - Si la situación cambia, la alerta vuelve a salir.
- «Ver también las revisadas» las muestra atenuadas.
- El número del menú y del resumen cuenta solo las alertas sin revisar.
