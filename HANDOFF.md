# Handoff: catálogo y volantes de TEC Emprende Lab

Actualizado el 10 de diciembre de 2026.

> El repositorio es público: no anotés acá claves, tokens ni datos personales.

## 1. Objetivo del proyecto

- **Catálogo web** de servicios de TEC Emprende Lab (Costa Rica), para usar en ferias y dentro de Google Sites. Tiene que ser llamativo sin saturar, funcionar bien en celular y poder editarse sin tocar código.
- **Volantes impresos** para entregar en la feria cuando se acaben los brochures. Van en papel bond, por un solo lado, varios por hoja, y alineados con el estilo del brochure.

## 2. Estado actual

### Catálogo web

- Publicado en https://catalogo-tecemprende.vercel.app, versión de archivos `?v=48`.
- Incluye lo último: tarjetas que se deslizan de lado en celular.
- Rama de trabajo `voseo`. El sitio en `main` está al día.
- Tema navideño activo (`"navidad": true` en `content/sitio.json`).
- El administrador `/admin` **no permite iniciar sesión**: faltan las variables de entorno en Vercel.

### Volantes

- Diseño en https://claude.ai/artifact/5LwBEXTEDUC3huxvpb8GdG (privado).
- Dos piezas: hoja carta horizontal con 8 volantes (12,7 x 5 cm cada uno) y un volante individual.
- Ya tienen logo, QR con borde de 1 px, contactos con íconos, mancha naranja y el fondo de células del brochure.
- **La hoja y el individual no coinciden.** Los cambios hechos a mano en el individual no están en la hoja:

| Elemento | Volante individual | Hoja de 8 |
| --- | --- | --- |
| Titular | "Creemos en una cultura emprendedora" | "Tu idea ya puede ser un negocio." |
| Cuarto servicio | "Espacio de Coworking" (y otro orden) | "Alquiler de espacio" |
| Texto bajo el QR | "Escaneá y conocé nuestro catálogo" | "…el catálogo" en 7 de los 8 |
| Posiciones y opacidad de la mancha | Ajustadas a mano | Las anteriores |

- No se ha impreso ni se ha escaneado el QR desde papel.

## 3. Archivos con los que trabajo

### Repositorio

- GitHub: `TEC-Emprende-Lab/catalogo-tecemprende`

| Archivo | Para qué |
| --- | --- |
| `CLAUDE.md` | Reglas del proyecto. Leerlo primero |
| `README.md` | Estructura y uso |
| `content/sitio.json`, `content/secciones.json` | Textos generales, contacto, galería, secciones |
| `content/servicios/*.json` | Un archivo por servicio (10) |
| `src/plantilla.html` | Estructura de la página y número `?v=` |
| `tools/render.mjs`, `tools/build.mjs` | Arman la página y validan datos y fotos |
| `css/*.css`, `js/main.js` | Estilos y comportamiento |
| `css/navidad.css` | Tema navideño |
| `admin/config.yml`, `api/auth.js`, `api/callback.js` | Administrador Decap CMS |
| `404.html`, `robots.txt`, `sitemap.xml`, `vercel.json` | Error, buscadores y despliegue |

### Volantes (dentro del diseño, no en el repositorio)

- `project/Main.dc.html`: hoja de 8.
- `project/Volante.dc.html`: volante individual.
- `project/canvas.json`: disposición del lienzo.
- Originales usados desde Descargas: `qr-code 4.svg` (QR), `Vector 48.svg` (mancha naranja), `Vector.svg` (células del brochure) y `assets/logo-tec-emprende-lab.svg` del repositorio.

## 4. Cambios hechos en estas sesiones

El detalle completo está en `git log`.

### Del 26 al 28 de noviembre: base del sitio

- Logo en el encabezado, favicon, ícono para iPhone y página 404.
- Metadatos para compartir y control de caché con `?v=`.
- `CLAUDE.md` con las reglas.
- Contenido pasado a archivos de datos, página armada al publicar y administrador `/admin`.
- Encabezado rediseñado, galería en carrusel, textos corregidos y fotos en mayor resolución.

### 7 y 8 de diciembre: rediseño y revisiones

- Redacción en voseo y título de portada con el lema del Lab.
- Técnico destacado, con solo la información esencial (sin plan de estudios) y sin el bloque de módulos.
- Tarjetas en cuadrícula, buscador y filtros en una fila, encabezado de catálogo con triángulos.
- Galería renovada, fotos del espacio en Alquiler y visor con zoom y deslizamiento.
- Animación de entrada con el logo.
- Accesibilidad: contrastes AA, estructura, teclado, tamaños táctiles y botones de pausa.
- Rendimiento, SEO y seguridad: fotos más livianas, `robots.txt`, `sitemap.xml` e integridad del script del administrador.
- Tema navideño y botón flotante de secciones.
- Auditoría y ortografía ("Preincubación" sin guion), jerarquía de textos y página más liviana.

### 8 y 9 de diciembre: celular

- Tarjetas de cada categoría deslizables de lado, publicado.

### 9 de diciembre: volantes

- Diseño creado y ajustado en varias vueltas hasta la hoja de 8 por carta.
- Logo, contactos (correo, teléfono 2550-9270, WhatsApp 8748-6464), QR, mancha naranja y fondo de células.

## 5. Lo que se intentó y no funcionó

### Descartado en el sitio

- Ruta de dos pasos para la incubación: se quitó.
- Árbol de Navidad en la portada: se quitó.
- Botón flotante con datos de contacto: repetía información y quedó como accesos a secciones.
- Fondo animado del Técnico: se dejó quieto y quedó solo el aura.
- Guirnaldas en varias secciones: quedaron solo en portada y pie.

### Problemas técnicos

- `/api/auth` responde error 500 porque faltan las variables de entorno.
- No hay Node ni Python en la computadora. La página se prueba armándola desde el navegador en `__prueba.html`.
- Con el panel del navegador oculto, las animaciones se pausan y las tarjetas se ven en blanco. No es un error del sitio.
- Un `cat >` en Bash sin entrada dejó colgada la terminal.
- En el carrusel, reducir las tarjetas a 0,90 ocultaba las vecinas; quedó en 0,94.
- El video del espacio estaba demasiado comprimido para hacer el recorrido 3D.

### Volantes

- Primeras propuestas descartadas: frente y reverso, y la tarjeta naranja de un solo servicio.
- No se pueden subir archivos al diseño directamente desde Descargas: hay que copiarlos antes a la carpeta temporal.
- Los recuadros para arrastrar imágenes no se pueden repetir 8 veces de forma cómoda; se colocan las imágenes por código.
- El fondo de células dibujado a mano era solo una aproximación; se reemplazó por el vector real.
- Di una medida equivocada del volante (10,8 x 6,8 cm cuando era 10,2 x 6,4 cm). La medida vigente es 12,7 x 5 cm.
- Ningún volante se revisó renderizado por mi parte.

## 6. Próximos pasos exactos

### Volantes (lo más urgente)

1. Decidir si manda el volante individual. Si es así, copiarlo 8 veces en la hoja (`project/Main.dc.html`), releyendo antes ambos archivos para no pisar ediciones a mano.
2. Decidir el nombre del servicio: "Espacio de Coworking" o "Alquiler de espacio", y usar el mismo que el catálogo web.
3. Borrar la imagen vacía "Vector 40" que quedó fuera del volante individual.
4. Confirmar que `tecemprendelab@itcr.ac.cr` recibe correos.
5. Exportar la hoja a PDF e imprimir **una** de prueba en carta horizontal, a tamaño real (100 %), sin "ajustar a la página".
6. Escanear el QR desde el papel y confirmar que abre el catálogo.
7. Revisar en la prueba el borde del QR, el degradado de la mancha, el fondo de células y la línea punteada de corte.
8. Imprimir el tiraje.

### Catálogo web: datos por confirmar

1. Conversatorios Catalíticos: dice "para proyectos incubados". ¿Es así o es abierto?
2. Reunión de 30 minutos: ¿es "Sin costo"?
3. Preincubación: ¿cómo mostrar el IVA? Hoy dice "₡20.000 + IVA", distinto de los cursos.
4. Probar el deslizamiento de tarjetas con el dedo en un celular real.

### Configuración

1. Cargar `OAUTH_CLIENT_ID` y `OAUTH_CLIENT_SECRET` en Vercel (nunca en el repositorio) y probar `/admin`.
2. Decidir si se borran las ramas viejas: `encabezado`, `favicon-te`, `fotos-hd`, `galeria-carrusel`, `panel-admin`, `textos`.

### Más adelante

- En enero: poner `"navidad": false` en `content/sitio.json`.
- Recorrido 3D: escanear un cuarto vacío con Scaniverse (modo Splat), subirlo como no listado y agregar el botón "Ver el espacio en 3D" en Alquiler.

## Cómo publicar cambios del sitio

1. Hacer el cambio en `voseo`, un commit por cambio, en español.
2. Subir `?v=` en `src/plantilla.html` si cambia CSS o JS.
3. Pedir confirmación antes de publicar.
4. Unir `voseo` a `main` con `--no-ff`, subir y comprobar el sitio publicado.

## Reglas que no hay que romper

- Voseo, sin emojis y sin datos inventados.
- Contraste WCAG AA y que funcione sin JavaScript.
- Del Técnico, solo lo esencial: nunca cursos, códigos, temas, objetivos ni estándar de cualificación.
- No usar fotos de personas reconocibles sin autorización de imagen, ni documentos con datos personales.
