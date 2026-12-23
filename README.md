# Portafolio · Claudia I. Figueroa

Sitio web con mis desarrollos y mis habilidades. Los proyectos interactivos se muestran en 3D:
una galería que se gira con el dedo en la portada, y un visor que abre cada proyecto en vivo
dentro de un celular o una pantalla en 3D.

Es un sitio estático (HTML, CSS y JavaScript, sin frameworks). Antes de publicarse, un script
pequeño revisa los datos, corre las pruebas y escribe el contenido dentro del HTML para que lo
lean los buscadores. GitHub Actions hace todo eso solo cada vez que cambia `main`.

Documentación más detallada en [`docs/`](docs/):
[arquitectura](docs/arquitectura.md) · [publicar](docs/publicar.md) · [pruebas](docs/pruebas.md).

## Qué hay en cada archivo

| Archivo | Qué es |
|---|---|
| `data/portafolio.json` | **Todo el contenido**: tu perfil, tus proyectos y tus habilidades. Es lo único que necesitas editar. |
| `assets/proyectos/` | Imágenes de los proyectos (capturas). |
| `assets/portadas/` | Las portadas en video: una grabación `.mp4` y su imagen fija `.jpg` por proyecto. |
| `herramientas/portadas.py` | El programa que arma las portadas en video a partir de las grabaciones de `herramientas/grabaciones/`. |
| `data/sitio.json` | Datos del sitio para buscadores: dirección pública, nombre completo, imagen para compartir y qué carpetas se publican. |
| `index.html` | Estructura de la página y el titular de la portada. |
| `css/estilos.css` | Diseño. Los colores están al inicio, en `:root`. |
| `css/fuentes.css` | Carga las tipografías desde `assets/fuentes/`. |
| `js/app.js` | Pinta los proyectos, los filtros, las habilidades, el visor 3D y las animaciones. |
| `js/plantillas.js` | Convierte los datos en HTML. Lo usan el navegador y el script de construcción. |
| `js/utilidades.js` | Funciones pequeñas: escapar texto, filtrar enlaces, calcular contraste. |
| `js/dialogo.js` | Ventanas modales accesibles (el foco no se escapa mientras están abiertas). |
| `js/galeria3d.js` | La galería 3D de la portada (Three.js). |
| `js/carteles.js` | Dibuja la portada de los proyectos que no tienen imagen. |
| `vendor/` | Copias de Three.js y Motion, con sus licencias. |
| `herramientas/validar.mjs` | Revisa `data/portafolio.json` y explica qué está mal. |
| `herramientas/construir.mjs` | Construye la versión publicada en `_site/`. |
| `herramientas/compartir.py` | Genera `assets/compartir.png`, la imagen que sale al compartir el enlace. |
| `pruebas/` | Pruebas automáticas. |
| `.github/workflows/publicar.yml` | Revisa, prueba y publica en GitHub Pages. |
| `LICENSE` | Aviso de derechos: todos los derechos reservados. |
| `CREDITOS.md` | Licencias de lo que es de terceros (three.js, Motion, tipografías y datos de mapas). |

Librerías que usa, guardadas en `vendor/` (no se descargan de otro servidor):
[Three.js](https://threejs.org) para el 3D y [Motion](https://motion.dev) para las animaciones.

## Agregar un proyecto

1. En GitHub abre `data/portafolio.json` y toca el lápiz (✏️) para editar.
2. Dentro de `"proyectos": [ ... ]`, copia un proyecto completo (desde `{` hasta `}`), pégalo
   donde quieras que aparezca y pon una coma entre proyectos.
3. Cambia los datos:

```json
{
  "id": "mi-nuevo-proyecto",
  "nombre": "Mi nuevo proyecto",
  "categoria": "Energía",
  "interactivo": true,
  "destacado": false,
  "anio": 2027,
  "resumen": "Una o dos frases de qué hace.",
  "detalles": ["Algo que lo hace especial", "Otra cosa"],
  "tecnologias": ["JavaScript", "Three.js"],
  "imagen": "assets/proyectos/mi-nuevo-proyecto.jpg",
  "motivo": "sol",
  "color": "#F2A33A",
  "demo": "https://...",
  "repo": "https://github.com/clafigue8/..."
}
```

- **id**: una palabra sin espacios ni tildes, distinta para cada proyecto.
- **interactivo**: `true` para que salga en la galería 3D y tenga el botón «Probar en 3D».
- **destacado**: `true` para que la tarjeta salga más grande.
- **categoria**: usa una de la lista `"categorias"` o escribe una nueva (se agrega sola a los filtros).
- **tecnologias**: si escribes el nombre igual que una habilidad, la habilidad cuenta ese proyecto
  y al tocarla filtra los proyectos que la usan.
- **imagen**: una captura de pantalla (mejor horizontal, unos 1440 × 900). Súbela a
  `assets/proyectos/` con «Add file → Upload files». Si la dejas vacía (`""`), el sitio dibuja una
  portada con el color y el **motivo** que elijas: `ondas`, `medidor`, `letras`, `burbujas`,
  `disco`, `codigo`, `circuito` o `sol`.
- **color**: el color del proyecto, en formato `#RRGGBB`.
- **demo** y **repo**: enlaces al sitio en vivo y al código. Puedes dejar cualquiera vacío.
- **portada** (opcional): la ruta de su portada animada sin extensión, por ejemplo
  `"assets/portadas/mi-nuevo-proyecto"`. Si la tiene, la tarjeta muestra la grabación en lugar
  de la imagen.

Campos opcionales (si no los pones, no pasa nada):

- **grupo**: escribe `"otros"` para que el proyecto salga en la lista corta de «Otros proyectos»
  y no en la rejilla principal. Sirve para trabajos que no son de ingeniería, como las tiendas.
- **nota**: una frase que aparece en la tarjeta, por ejemplo
  `"Trabajo en desarrollo: los resultados todavía no están publicados."`
- **validacion**: si el proyecto es una simulación, di qué modelo usa, qué pruebas pasa y sus
  límites. Así aparece en la sección «Simulaciones» con su nivel. Está explicado en
  [docs/simulaciones.md](docs/simulaciones.md).

4. Toca **Commit changes**. GitHub Actions revisa el archivo y, si todo está bien, lo publica
   en uno o dos minutos. Si algo está mal (una coma, un enlace sin `https://`, una imagen que no
   existe), no publica y en la pestaña **Actions** aparece en rojo con el problema explicado.
   El sitio publicado sigue como estaba hasta que lo corrijas.

## Portadas en video

Cada proyecto tiene una grabación corta de la app o del sitio en uso, a pantalla completa y sin
marco, que se repite sin cortes. Se arma con capturas reales tomadas mientras se usaba el sitio:
entre una y otra la pantalla baja como al hacer scroll o cambia con un fundido, como al tocar un
botón, y un círculo marca dónde se tocó. Los videos solo corren mientras la tarjeta se ve en
pantalla. En la galería 3D de arriba, el proyecto que queda de frente también muestra su video.

La portada de la investigación de machine learning es una ilustración con sus cifras, porque no
tiene sitio público.

Las del simulador cardiovascular 3D y del mapa 3D de Tegucigalpa son grabaciones cuadro por cuadro
del sitio funcionando en un navegador, porque sus escenas 3D se mueven solas: el corazón late, se
amplía y se corta; en el mapa se gira la ciudad y se vuela a «Las gradas más largas». Esos videos se
graban aparte y no los rehace `herramientas/portadas.py`.

Para hacer o rehacer portadas (necesita Python con Pillow y numpy, y ffmpeg):

1. Usa el sitio en una ventana de 1280 × 800 y toma una captura en cada paso. Guárdalas como
   `herramientas/grabaciones/mi-nuevo-proyecto/01.jpg`, `02.jpg`, etc.
2. En `herramientas/portadas.py`, agrega el proyecto a `GUIONES`: cada paso dice si se llega a él
   con `scroll` o con `fundido` y, si quieres, el punto que se tocó.
3. Corre `python3 herramientas/portadas.py mi-nuevo-proyecto` (sin nombre, rehace todas).
4. Agrega `"portada": "assets/portadas/mi-nuevo-proyecto"` al proyecto en `data/portafolio.json`.

## Agregar una habilidad

En `"habilidades"` hay grupos. Agrega una línea dentro del grupo que quieras:

```json
{ "nombre": "MATLAB", "estado": "aprendiendo" }
```

Los estados deciden en qué columna sale la habilidad:

| estado | Columna |
|---|---|
| `uso` | Tecnologías aplicadas |
| `practicando` | En práctica |
| `aprendiendo` | En aprendizaje |
| `nativo` | (solo para idiomas) Lengua materna |

Cuando subas de nivel, solo cambia la palabra (por ejemplo de `aprendiendo` a `uso`).
Para un grupo nuevo, copia un grupo completo con su `"grupo"` e `"items"`.
El grupo de idiomas lleva `"tipo": "idiomas"`: así sale en «Formación» y no entre las habilidades.

Para mostrar una columna de **Fundamentos académicos** (las materias de la carrera que sostienen
tus proyectos), agrega al nivel principal del archivo, junto a `"habilidades"`:

```json
"fundamentos": ["Circuitos eléctricos", "Máquinas eléctricas", "Sistemas de potencia"]
```

> Ojo con las comas: entre dos elementos va una coma, y después del último no. Si te equivocas,
> GitHub Actions no publica y te dice en qué parte está el problema. En tu computadora puedes
> revisarlo con `node herramientas/validar.mjs`.

## Tu perfil y tu contacto

En `"perfil"` cambias tu nombre, tu título, tu presentación y tus estudios.

- **propuesta**: la frase debajo del titular de la portada. Si la quitas, se usa `"presentacion"`.
- **intereses**: la lista de temas que salen en «Formación».
- **correo**: hace aparecer el botón «Escríbeme» y el correo escrito en «Contacto».
- **telefono** (opcional, hoy vacío a propósito): si algún día lo pones, sale en «Contacto».
  Recuerda que cualquiera puede verlo y que hay programas que recogen números de páginas públicas.
 Para agregar LinkedIn u otra red,
agrega una línea en `"enlaces"`:

```json
{ "nombre": "LinkedIn", "url": "https://www.linkedin.com/in/..." }
```

El titular grande de la portada («Construyo herramientas que se pueden tocar.») está en `index.html`.

## Publicarlo con GitHub Pages

Se publica solo con GitHub Actions. Hay que activarlo una vez:
**Settings → Pages → Build and deployment → Source: GitHub Actions**.
Los pasos completos, y qué hacer si algo falla, están en [docs/publicar.md](docs/publicar.md).

## Verlo en tu computadora

Necesitas [Node.js](https://nodejs.org) 20 o más nuevo (y Python para el servidor local).
Desde la carpeta del proyecto:

```bash
node herramientas/validar.mjs        # revisa los datos
node --test pruebas/*.test.mjs       # corre las pruebas
node herramientas/construir.mjs      # construye el sitio en _site/
python3 -m http.server 8000 --directory _site
```

y abre `http://localhost:8000`. No hay nada que instalar con `npm install`: el proyecto no tiene
dependencias.

## Notas

- Respeta «reducir movimiento» del sistema: si está activado, el sitio no anima.
- Si un navegador no tiene 3D (WebGL), la portada muestra las capturas en lugar de la galería.
- Algunos proyectos, como el panel OBD por Bluetooth, funcionan mejor abiertos en su propia pestaña
  (botón ↗ del visor).

## Derechos

Copyright (c) 2026 Claudia Isabel Figueroa. Todos los derechos reservados. Consulta [LICENSE](LICENSE).
Que el código se pueda ver no da permiso para copiarlo ni usarlo. Los componentes de terceros
conservan sus propias licencias, listadas en [CREDITOS.md](CREDITOS.md).
