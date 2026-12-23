# Portafolio · Claudia I. Figueroa

Sitio web con mis desarrollos y mis habilidades. Los proyectos interactivos se muestran en 3D:
una galería que se gira con el dedo en la portada, y un visor que abre cada proyecto en vivo
dentro de un celular o una pantalla en 3D.

Es un sitio estático (HTML, CSS y JavaScript sin compilar). Funciona en GitHub Pages tal cual,
sin instalar nada.

## Qué hay en cada archivo

| Archivo | Qué es |
|---|---|
| `data/portafolio.json` | **Todo el contenido**: tu perfil, tus proyectos y tus habilidades. Es lo único que necesitas editar. |
| `assets/proyectos/` | Imágenes de los proyectos (capturas). |
| `assets/portadas/` | Las portadas en video: una grabación `.mp4` y su imagen fija `.jpg` por proyecto. |
| `herramientas/portadas.py` | El programa que arma las portadas en video a partir de las grabaciones de `herramientas/grabaciones/`. |
| `index.html` | Estructura de la página y el titular de la portada. |
| `css/estilos.css` | Diseño. Los colores están al inicio, en `:root`. |
| `js/app.js` | Pinta los proyectos, los filtros, las habilidades, el visor 3D y las animaciones. |
| `js/galeria3d.js` | La galería 3D de la portada (Three.js). |
| `js/carteles.js` | Dibuja la portada de los proyectos que no tienen imagen. |
| `LICENSE` | Aviso de derechos: todos los derechos reservados. |
| `CREDITOS.md` | Licencias de lo que es de terceros (three.js, Motion, tipografías y datos de mapas). |

Librerías que usa (se cargan solas desde jsDelivr): [Three.js](https://threejs.org) para el 3D y
[Motion](https://motion.dev) para las animaciones.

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

4. Toca **Commit changes**. En un minuto se ve en el sitio.

## Portadas en video

Cada proyecto tiene una grabación corta de la app o del sitio en uso, a pantalla completa y sin
marco, que se repite sin cortes. Se arma con capturas reales tomadas mientras se usaba el sitio:
entre una y otra la pantalla baja como al hacer scroll o cambia con un fundido, como al tocar un
botón, y un círculo marca dónde se tocó. Los videos solo corren mientras la tarjeta se ve en
pantalla. En la galería 3D de arriba, el proyecto que queda de frente también muestra su video.

Dos portadas son distintas: la del mapa de Tegucigalpa recorre una captura real del mapa, y la de la
investigación de machine learning es una ilustración con sus cifras, porque no tiene sitio público.

La del simulador cardiovascular 3D es una grabación cuadro por cuadro del simulador funcionando en un
navegador, porque su escena 3D se mueve sola: el corazón late, se amplía, se corta y se ven las curvas.
Ese video se graba aparte y no lo rehace `herramientas/portadas.py`.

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

Los estados son:

| estado | Se muestra como |
|---|---|
| `uso` | Lo uso en mis proyectos |
| `practicando` | Practicando |
| `aprendiendo` | Aprendiendo ahora |
| `nativo` | Lengua materna |

Cuando subas de nivel, solo cambia la palabra (por ejemplo de `aprendiendo` a `uso`).
Para un grupo nuevo, copia un grupo completo con su `"grupo"` e `"items"`.

> Ojo con las comas: entre dos elementos va una coma, y después del último no. Si el sitio deja
> de mostrar los proyectos, casi siempre es una coma de más o de menos. Puedes revisar el
> archivo pegándolo en [jsonlint.com](https://jsonlint.com).

## Tu perfil y tu contacto

En `"perfil"` cambias tu nombre, tu título, tu presentación y tus estudios.
Para que aparezca el botón «Escríbeme», pon tu correo en `"correo"`. Para agregar LinkedIn u otra red,
agrega una línea en `"enlaces"`:

```json
{ "nombre": "LinkedIn", "url": "https://www.linkedin.com/in/..." }
```

El titular grande de la portada («Construyo herramientas que se pueden tocar.») está en `index.html`.

## Publicarlo con GitHub Pages

1. GitHub Pages gratis necesita que el repositorio sea **público**:
   **Settings → General → Danger Zone → Change visibility → Public**.
2. **Settings → Pages → Build and deployment → Source: Deploy from a branch**,
   rama `main`, carpeta `/ (root)` → **Save**.
3. En uno o dos minutos queda en `https://clafigue8.github.io/portafolio/`.

## Verlo en tu computadora

El sitio lee `data/portafolio.json`, así que no abre con doble clic en `index.html`.
Usa un servidor local desde la carpeta del proyecto:

```bash
python3 -m http.server 8000
```

y abre `http://localhost:8000`.

## Notas

- Respeta «reducir movimiento» del sistema: si está activado, el sitio no anima.
- Si un navegador no tiene 3D (WebGL), la portada muestra las capturas en lugar de la galería.
- Algunos proyectos, como el panel OBD por Bluetooth, funcionan mejor abiertos en su propia pestaña
  (botón ↗ del visor).

## Derechos

Copyright (c) 2026 Claudia Isabel Figueroa. Todos los derechos reservados. Consulta [LICENSE](LICENSE).
Que el código se pueda ver no da permiso para copiarlo ni usarlo. Los componentes de terceros
conservan sus propias licencias, listadas en [CREDITOS.md](CREDITOS.md).
