# SENDERO · Auditoría visual y propuesta de diseño «Profesional» (14/12/2026)

> Proyecto `[MENSADEF]`. Decidido por el usuario: **tercer diseño aparte**, que se elige con un botón (como «↺ Clásico»).
> El diseño clásico y el diseño nuevo actual **no se tocan**. Maqueta con datos ficticios: `sendero-v3.html`.

## 1. Inventario de funciones (todas se conservan)

| Zona | Funciones |
|---|---|
| Entrada y seguridad | Favorito (marcador) sobre MENSADEF; control de acceso en Colabora (SENDERO-acceso: comprobar, solicitar, caducidad, versión mínima, bloqueo); clave del servicio (ValidateUser, passcode/user); preferencias en Colabora (células, ★ mi célula) |
| Carga | Periodo (Desde/Hasta, Hoy, 3, 7, 30 días, «Al abrir»), Cargar, ⟳ Actualizar (cada 10 min), «Cargar células…» (OAM, Registro, Portafirmas, ☆), carga progresiva |
| Indicadores | Tarjetas: Mensajes, No leídos, Entrada, Salida, Sin revisar, Pasados a tarea (filtran al pulsar); píldoras de célula con ★; chips de estado |
| Filtros y búsqueda | Buscar, 🔎 En todo MENSADEF, Estado, Célula, Bandera, Firma, Leído, Prioridad, Tarea/PSIT, Con adjuntos, Ocultar borradores, Ocultar vistos, columnas de MENSADEF con «— Sin … —», Agrupar (días/meses/no), plegar/desplegar, Quitar filtros, «Filtrando por» |
| Lista | Ordenar por columna, agrupación por día, ✓ Visto (casilla), negrita = no leído, banderas, tarea, comentarios, «Mostrar más», marcar vistos/leídos de la lista |
| Ficha | Datos, destinatarios, anexos (abrir PDF en visor, Office, descargar, cifrados), texto, referencias (🔎 Su referencia / N.º referencia, Buscar más atrás, 📍 Ver en SENDERO), 🧭 Trazabilidad, comentario en MENSADEF, ⚑ bandera, leído/no leído, ✓ visto, ◀ ▶, ampliar, cerrar |
| Gestión | ➜ Tarea en META (gestores, departamento, responsable), ★ Al PSIT, ↩ Responder, ↪ Distribuir (varias células, motivo, constancia De/A), ✍ Pasar a rúbrica / Ir a Rúbrica, ✉ Correo (Colabora), 🖨 Imprimir/PDF, 📦 Descargar todo (.zip con trazabilidad), 📋 Copiar, ↗ Abrir en MENSADEF |
| Redactar | ✍ Redactar oficio (crear y ✏ modificar borradores, anexos, editor con tablas y tamaños), ➡ Pasar a la célula, ✍ Pasar a firma |
| Firma | Bandeja de firma, «Firmar con SENDERO» (Portafirmas: leer, marcar todas, un solo PIN) |
| Informes | Informe del periodo (PDF), CSV, Distribuciones (De/A), barras por célula/estado/firma/motivo… |
| Administración | Solicitudes pendientes, versión vigente (en SENDERO-acceso) |
| Diseño | Clásico, nuevo (menú arriba o lateral), avisos de versión y caducidad, móvil |

## 2. Defectos visuales y de uso encontrados (diseño nuevo actual, 1400×860)

1. **Demasiada cabecera**: franja amarilla + cabecera + menú ocupan ~210 px; el primer mensaje aparece por debajo de los 800 px.
2. **Información repetida**: «136 mensajes del … en 2 células» sale tres veces (chip, bajo el periodo y «Sin filtros»).
3. **Lo urgente no destaca**: pendientes de firma, urgentes sin revisar y no leídos tienen el mismo peso que «Mensajes».
4. **Demasiados controles a la vista**: 11 desplegables y casillas de filtro siempre abiertos; los chips de estado repiten el filtro «Estado».
5. **Tabla con columnas cortadas** cuando la ficha está abierta (la célula se corta).
6. **Botones de gestión de cinco colores** (verde, turquesa, marrón, azul, rojo) y de varios tamaños: cuesta ver cuál es el principal.
7. **Iconos mezclados** (emojis de distintos estilos según el sistema).
8. **Ficha muy larga**: datos, anexos, texto, trazabilidad, META y comentario uno debajo de otro.
9. **Sin gráficas en la pantalla principal** (están solo en Informes).

No se han encontrado funciones duplicadas que se contradigan; sí controles que hacen lo mismo en dos sitios (chips de estado y
filtro «Estado»; «Informe» y «CSV» en dos sitios en el diseño clásico), que se dejan en un solo sitio en el diseño profesional.

## 3. Propuesta «Profesional» (maqueta `sendero-v3.html`)

- **Estética**: cromo oscuro grafito (barra lateral y franja institucional fina con filo dorado), contenido gris muy claro para leer
  mucho rato, un solo color de acción (azul acero), rojo solo para alertas, ámbar para avisos. Cifras, horas y referencias en
  letra monoespaciada para alinear. Iconos de línea propios (SVG), todos del mismo estilo. Sin recursos de internet.
- **Barra lateral plegable** (☰): Panel, Bandejas, Firma, Consultas, Informes, **Redactar oficio**, Administración; abajo, usuario,
  ★ célula y versión. En móvil pasa a barra inferior.
- **Barra superior fija**: búsqueda siempre a mano (tecla «/»), «En todo MENSADEF», periodo en un control segmentado (Hoy · 3 d ·
  7 d · 30 d · fechas), hora de la última actualización y ⟳.
- **Panel** (nuevo, pantalla de inicio): «Requiere atención» (pendientes de tu firma, urgentes sin revisar, sin leer), tarjetas KPI
  con minigráfica, gráficas de mensajes por día, por célula y por estado, y lista de urgentes y con bandera. Todo sale de lo cargado.
- **Bandejas**: píldoras de célula con ★, filtros como chips (los activos se ven y se quitan con ✕; el resto en «Más filtros»), una
  sola línea de resumen con «Marcar vistos / leídos / Quitar filtros», tabla densa con cabecera fija y columnas que se ocultan con
  sentido cuando falta ancho.
- **Ficha** con un botón principal y el resto iguales; pestañas **Resumen · Texto · Anexos · Trazabilidad · Gestión**; «⋯ Más» para
  correo, imprimir, descargar todo, copiar, bandera, visto y no leído. En tablet y móvil se abre encima de la lista.
- **Responsive** comprobado en 1440, 1024 y 390 px sin desplazamiento horizontal.

## 4. Cómo se programaría (cuando el usuario dé el visto bueno)

- Tercer valor del diseño (`diseno = 'pro'`), con su hoja de estilos y su menú, **sobre el mismo código**: no se duplican funciones,
  no cambian identificadores, consultas, nombres de campos ni permisos. Botón para cambiar entre Clásico · Actual · Profesional.
- Se reutiliza el mismo HTML de la lista, filtros y ficha (mismos `id`), reordenado y con otro estilo; las pestañas de la ficha
  agrupan los bloques que ya existen.
- Inventario automático en las pruebas: cada botón y filtro del clásico debe existir y funcionar en el profesional (como ya se hace
  con el diseño nuevo), y la batería completa se pasa en los tres diseños.
- Fases: 1) Bandejas + ficha + barra lateral; 2) Panel con gráficas; 3) Firma, Consultas, Informes, Administración y móvil.
