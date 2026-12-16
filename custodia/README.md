# [CUSTODIA] Custodia de aplicaciones

Página para el sitio de SUIGESUR (`/et/SUIGESUR/JSUIGE`, biblioteca de aplicaciones) con la que el autor cierra las
bibliotecas donde están las aplicaciones HTML de los dos sitios, sin tocar las aplicaciones.

- **Original legible:** `custodia.html` (es el que se edita).
- **Copia que se sube a Colabora:** `colabora/custodia.html`, cifrada entera (`cd proteger && npm install && node proteger.mjs`).
- **Versión:** 2026-12-17 · 1.

## Qué hace

Por cada biblioteca (siempre «Documentos compartidos» de `/et/jige/colaborativo` y la de la propia página; se pueden
añadir más pegando la dirección de su carpeta):

- **🔒 Cerrar: solo yo veo la carpeta.**
  1. La biblioteca pasa a tener permisos propios.
  2. Tú quedas con Control total propio. Se te da **antes** de quitar nada, para no quedarte fuera.
  3. Todos los demás pasan a «Solo abrir aplicaciones»: grupos Propietarios, Miembros y Visitantes, y también el compañero
     con Control total en el sitio. Ese nivel permite ver y abrir elementos, abrir y ver páginas, pero no «ver páginas de
     aplicación».

  Resultado: abren `cesion.html` con su dirección, pero al quitar el nombre del archivo reciben «Acceso denegado». No
  pueden cambiar los permisos de la biblioteca, porque allí no tienen ese permiso.
- **Vigilancia:**
  - Si alguien añade permisos al nivel «Solo abrir aplicaciones» (lo podría hacer quien tenga Control total en el sitio),
    sale en rojo con el botón «Dejarlo otra vez en solo abrir».
  - Si alguien vuelve a tener más que abrir, sale «Cerrada a medias» con su nombre.
- **🙈 Solo yo** en un archivo: solo tu cuenta puede abrirlo. Sirve para aplicaciones que aún no se usan.
  **Como la biblioteca** lo deshace.
- **🎭 Dirección camuflada:**
  - Crea en el mismo sitio la biblioteca «Portal» (oculta y con los permisos del sitio) con una página puente del mismo
    nombre (`…/Portal/cesion.html`).
  - La puente muestra la aplicación a pantalla completa y le pasa lo que va detrás de «?».
  - En la barra del navegador no aparece la carpeta real, y en el código de la puente la dirección va codificada.
  - Es un disfraz, no una cerradura: lo que protege es «Cerrar». Los correos de cada aplicación siguen llevando su
    dirección real.
- **📂 Archivos de la carpeta** (17/12/2026), para que el autor lo controle todo desde aquí aunque la carpeta esté cerrada:
  - **⬆ Subir o reemplazar archivos** (varios a la vez). Si el nombre ya existe, avisa y reemplaza: SharePoint guarda la
    versión anterior en el historial, y el archivo conserva sus permisos y su dirección camuflada. Lo nuevo sigue la regla
    de la carpeta.
  - Casilla «crear la dirección camuflada de las .html nuevas» (marcada por defecto).
  - Lista de todos los archivos (también los de subcarpetas) con **⬇ Descargar** y **🗑 Papelera**. Si se borra una
    aplicación, también va a la papelera su página puente.
  - **📂 Abrir la carpeta (solo tú)** lleva a la biblioteca.
- **🙈 Ocultar en «Contenido del sitio»** y **🔓 Volver a abrir** (vuelve a heredar los permisos del sitio).

## Límites (SharePoint)

- El **administrador de la colección de sitios** ve todo siempre. La página le nombra con un aviso.
- Quien tenga Control total en el sitio no puede cambiar la biblioteca cerrada. Sí puede modificar los niveles de permiso
  del sitio, y eso lo detecta la página.
- Al cerrar «Documentos compartidos», la regla vale para **todos** sus documentos, no solo los `.html`: se abren con su
  dirección, pero la carpeta no se ve.
- Hace falta poder gestionar permisos en la biblioteca. Si no, la página solo muestra el estado.

## Pruebas

`node custodia/pruebas/simulacion.mjs`: dos sitios simulados con grupos, un compañero con Control total y un
administrador de colección, en formato ligero y *verbose*. Para la copia cifrada:
`CUS_HTML=custodia/colabora/custodia.html PROXY=1 node custodia/pruebas/simulacion.mjs`.

© 2026 Cte. Alfredo Sánchez Sender.
