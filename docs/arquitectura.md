# Cómo está armado el portafolio

Este documento explica las piezas del sitio y por qué están así. Está pensado para leerse de
arriba abajo la primera vez.

## La idea general

El sitio es **estático**: no hay servidor propio ni base de datos. GitHub Pages solo entrega
archivos. Todo el contenido vive en un archivo de datos, y el mismo código lo convierte en HTML
en dos momentos distintos:

```
data/portafolio.json ──► js/plantillas.js ──► HTML
                              ▲      ▲
       herramientas/construir.mjs   js/app.js
       (al publicar, en GitHub)     (en el navegador de quien visita)
```

1. **Al publicar**, `herramientas/construir.mjs` lee los datos y escribe los proyectos, las
   habilidades y los estudios dentro de `index.html`. Así el HTML que llega ya trae el contenido
   real. Lo leen Google, las vistas previas de WhatsApp o LinkedIn, los lectores de pantalla y
   quien navega sin JavaScript.
2. **En el navegador**, `js/app.js` vuelve a leer los mismos datos, pinta lo mismo con las mismas
   plantillas y le agrega lo interactivo: filtros, galería 3D, visor, videos y animaciones.

Como las dos partes usan las mismas funciones de `js/plantillas.js`, no pueden quedar distintas.

### Por qué no un framework (React, Astro, Next…)

Se evaluó Astro, que haría lo mismo con menos código propio. Para el tamaño actual (una página, 13
proyectos) agregaría una cadena de dependencias que hay que actualizar, y el código existente ya
funciona sin compilar. El script de construcción tiene unas 200 líneas, sin dependencias, y se lee
completo en una tarde. Si el sitio crece a muchas páginas (artículos, una página por simulación,
cuatro idiomas con sus rutas), conviene revisar esta decisión. Ver "Ruta de evolución" al final.

## Carpetas

```
index.html              estructura de la página (contenedores vacíos que se rellenan)
404.html                página de "no encontrado"
data/
  portafolio.json       TODO el contenido (lo edita también la rutina diaria)
  sitio.json            datos para buscadores y qué se publica
css/
  estilos.css           diseño; colores y medidas en :root
  fuentes.css           @font-face de las tipografías locales
js/
  app.js                interactividad (solo navegador)
  plantillas.js         datos → HTML (navegador y Node)
  utilidades.js         escape, filtro de enlaces, contraste (navegador y Node)
  dialogo.js            ventanas modales accesibles
  galeria3d.js          galería 3D (Three.js)
  carteles.js           portadas dibujadas para proyectos sin imagen
vendor/                 copias de Three.js y Motion con sus licencias
assets/
  fuentes/              tipografías woff2 con sus licencias
  portadas/             videos .mp4 y pósters .jpg
  proyectos/            capturas
  compartir.png         imagen para compartir el enlace (1200×630)
herramientas/           scripts que no se publican
  validar.mjs           revisa data/portafolio.json
  construir.mjs         construye _site/
  compartir.py          genera assets/compartir.png
  portadas.py           genera las portadas en video
pruebas/                pruebas automáticas (node --test)
docs/                   esta documentación
.github/workflows/      revisar y publicar con GitHub Actions
_site/                  resultado de la construcción (no se guarda en git)
```

Lo que se publica está en la lista `publicar` de `data/sitio.json`. `herramientas/` (con sus
grabaciones, varios megas), `pruebas/` y `docs/` quedan fuera del sitio publicado.

## El formato de `data/portafolio.json`

En la etapa 2 solo se **agregaron campos opcionales**; ninguno existente cambió de nombre ni de
forma, así que la rutina diaria que lo actualiza sigue funcionando igual. Si un campo nuevo falta,
el sitio se ve como antes.

| Campo nuevo | Dónde | Para qué |
|---|---|---|
| `perfil.propuesta` | perfil | Frase de la portada (si falta, usa `presentacion`). |
| `perfil.intereses` | perfil | Lista de intereses en «Formación». |
| `perfil.telefono` | perfil | Teléfono en «Contacto» (hoy no se usa). |
| `fundamentos` | nivel principal | Columna «Fundamentos académicos» en «Habilidades». |
| `tipo: "idiomas"` | un grupo de habilidades | Lo saca de «Habilidades» y lo muestra en «Formación». |
| `grupo: "otros"` | un proyecto | Lo manda a «Otros proyectos». |
| `nota` | un proyecto | Frase de aviso en su tarjeta. |
| `validacion` | un proyecto | Ficha en «Simulaciones», ver [simulaciones.md](simulaciones.md). |

El validador revisa estos campos cuando existen y **acepta campos desconocidos** sin quejarse.
Los campos de siempre están explicados en el [README](../README.md#agregar-un-proyecto).

## Seguridad

- **Enlaces**: todo enlace que sale del JSON pasa por `urlSegura()` (`js/utilidades.js`). Solo
  deja pasar `https://` y rutas del propio sitio. Un `javascript:` escrito por error nunca se
  ejecuta. El validador además rechaza al publicar cualquier enlace que no sea `https://`.
- **Texto**: todo texto del JSON pasa por `esc()` antes de entrar al HTML.
- **Librerías**: están copiadas en `vendor/`; el sitio no depende de que un CDN externo siga
  entregando el mismo archivo.
- **Vistas previas en el visor (iframe)**: no se les puso `sandbox`. Las demos están en
  `clafigue8.github.io`, el mismo origen que el portafolio; un `sandbox` que deje correr sus
  scripts tendría que incluir `allow-same-origin`, y esa combinación no protege nada. En cambio sí
  podría romper funciones de las demos (instalación como app, Bluetooth). Si algún día se muestra
  un sitio que no es tuyo, conviene revisarlo.
- **Secretos**: el repositorio no tiene claves. Nunca pongas una clave privada en estos archivos:
  todo lo que está aquí se publica.

## Accesibilidad

- Contraste de los colores de texto revisado con WCAG 2.2 AA (4.5:1); una prueba lo vigila.
- Enlace "Saltar al contenido" al usar Tab.
- Los filtros son botones con `aria-pressed`.
- Las ventanas (elegir acción y visor 3D) atrapan el foco y dejan el resto de la página inerte
  mientras están abiertas; Escape las cierra y el foco vuelve a donde estaba.
- Los puntos de color de las habilidades llevan texto para lectores de pantalla.
- Se respeta "reducir movimiento" del sistema.

## Ruta de evolución

| Cuando necesites… | Haz esto |
|---|---|
| Una página por simulación o por artículo | Agregar rutas al script de construcción, o migrar a Astro si ya son muchas. |
| Cuatro idiomas | Etapa 4 del plan: carpetas `/en/`, `/zh-CN/`, `/ja/` generadas por el mismo script. |
| Un formulario de contacto | Un servicio de formularios o una función sin servidor; nunca una clave en el frontend. |
| Guardar datos de visitantes | Ahí sí hace falta un backend; hoy no hay ninguna necesidad. |
