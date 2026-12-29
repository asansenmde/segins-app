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

## 2026-12-30 · 1: «🏢 Unidades» (maqueta de las listas propias de unidades)

Las listas de unidades nuevas van en `/et/SUIGESUR/colaborativo`: `UNIDADES_M1N`, `UNIDADES_M2N` y `UNIDADES_M3N`.
Tienen la misma forma que las de IGE y, de momento, ninguna aplicación las usa: las de IGE no se tocan.

- **IDAPP:** es el número que usan las aplicaciones. En las importadas es el mismo que tenían en IGE; en las nuevas es
  100000 + su número. Así los partes y USUARIOS UNIDADES siguen valiendo cuando las aplicaciones pasen a estas listas.
- **Columnas:**
  - en las tres listas: `IDAPP`, `ACTIVA` (SI / NO), `OBSUNI` e `HISTORIALUNI`;
  - en `UNIDADES_M2N` y `UNIDADES_M3N`: `PADREAPP`, el IDAPP del mando superior;
  - solo en `UNIDADES_M3N`: `M1APP` y `FUSIONADAEN`.
- **Botones:**
  - «Crear las listas en SUIGESUR»;
  - «⤓ Importar las unidades de IGE (con su número)»;
  - «👁 Dar lectura a todos los usuarios»: da «Leer» en esas tres listas a todos los usuarios autenticados, para que las
    aplicaciones del sitio de IGE puedan leerlas; no toca el resto del sitio;
  - «⇄ Comparar con las de IGE»: muestra las renombradas, las de baja y las nuevas;
  - «＋ Nueva unidad» y «⬇ CSV».
- **Árbol** M1N › M2N › M3N, con buscador, filtro de activas y de baja, y las personas asignadas a cada unidad.
- **«⚠ Para corregir»:**
  - nombres duplicados;
  - unidades sin mando de 2.º nivel válido;
  - mandos de 2.º nivel sin 1.er nivel;
  - unidades de baja que aún tienen personas.
- **Editar:** cambiar el nombre o el mando superior, dar de baja o reactivar, y **fusionar** una duplicada en la buena.
  La fusionada queda de baja apuntando a la buena. Todo queda en el historial de la unidad.
- Escribe en cada sitio con su propio FormDigest.

**Maqueta de Incidentes:** `incidentes/maqueta/`. Es de solo lectura y lee estas listas para comprobar con los partes
reales que todo encaja.

## 2026-12-30 · 2: la consola usa las unidades propias

- Cuando las listas de SUIGESUR tienen unidades, la consola las usa para los nombres y para asignar unidades a las
  personas: solo ofrece las activas, y las de baja salen marcadas «(de baja)».
- Incidentes ya lee estas listas. Las demás aplicaciones siguen con las de IGE hasta pasarlas.

## 2026-12-30 · 3: la ficha de personal va en SUIGESUR

- La lista «PERSONAL APLICACIONES» se crea y se usa en `/et/SUIGESUR/colaborativo`, como las unidades. Ya no va en
  IGE. Tiene permisos solo para ti y los propietarios de ese sitio.
- Cada sitio numera a las personas a su manera, así que la ficha lleva también la **CUENTA** (et\usuario). Por ella, o
  por el correo, se empareja con los grupos, las solicitudes y USUARIOS UNIDADES del sitio de las aplicaciones.
- Las fichas de personas que ya no están en ningún grupo (por ejemplo, las de baja) siguen saliendo. Al darles accesos
  o unidades, la consola las busca en el sitio de IGE.
- Si queda la lista antigua en IGE, Ajustes ofrece «⇢ Trasladar sus fichas a SUIGESUR», que copia sin borrar.

## 2026-12-30 · 4: activar las unidades en las aplicaciones

- En «🏢 Unidades», cuando las listas tienen unidades, aparece el interruptor **«▶ Activar las unidades de SUIGESUR en las
  aplicaciones»**, y después «Volver a las de IGE».
- Pone o quita la marca `[UNIDADES EN SUIGESUR]` en la descripción de M3N del sitio de IGE, que es lo que miran las
  aplicaciones. Ahora solo Incidentes.
- Actívalo después de «👁 Dar lectura a todos los usuarios».
