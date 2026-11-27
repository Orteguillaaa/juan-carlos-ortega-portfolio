# Portafolio personal

Aplicación en React 18 con React Three Fiber, Drei y una escena procedural. Se sirve como sitio estático: no requiere instalar paquetes. El HTML carga React y las dependencias 3D desde esm.sh; por eso la primera visualización necesita conexión a internet.

## Datos editables

- src/data/projects.js: proyectos iniciales, incluidos Gota y Pulso.
- src/data/skills.js: grupos y habilidades técnicas confirmadas.
- src/data/config.js: nombre, usuario GitHub, correo, CV y disponibilidad.
- src/App.js: interfaz y comportamientos.
- styles.css: paleta, tipografía, composición y responsive.
- cv.html: versión pública del CV, lista para imprimir o guardar como PDF desde el navegador.

El modal de proyectos guarda los añadidos en el localStorage de ese navegador. «Exportar JSON» copia los proyectos añadidos para incorporarlos a projects.js. No se envía información a un servidor.

## GitHub y demo

El usuario está en src/data/config.js. «Sincronizar GitHub» consulta los repositorios públicos recientes, sin token. Si GitHub limita o no responde, se conserva la galería local. Pulso enlaza a su demo pública; el código no se enlaza porque no se proporcionó una URL de repositorio.

## Mostrar el sitio

El HTML se entrega en index.html. Para probarlo en Windows, abre `abrir-preview.bat`; iniciará un servidor estático en `http://127.0.0.1:8765/` y abrirá esa dirección en el navegador. Deja abierta la ventana de consola mientras recorres el sitio y ciérrala para detener el servidor. El proyecto no precisa compilación ni gestor de paquetes. La primera carga necesita conexión a internet para descargar React y las dependencias 3D desde esm.sh.
