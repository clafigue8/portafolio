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
| `assets/portadas/` | Las portadas animadas: un mini video `.mp4` y su imagen fija `.jpg` por proyecto. |
| `herramientas/portadas.py` | El programa que hace las portadas animadas a partir de las capturas de `herramientas/capturas/`. |
| `index.html` | Estructura de la página y el titular de la portada. |
| `css/estilos.css` | Diseño. Los colores están al inicio, en `:root`. |
| `js/app.js` | Pinta los proyectos, los filtros, las habilidades, el visor 3D y las animaciones. |
| `js/galeria3d.js` | La galería 3D de la portada (Three.js). |
| `js/carteles.js` | Dibuja la portada de los proyectos que no tienen imagen. |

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
  `"assets/portadas/mi-nuevo-proyecto"`. Si la tiene, la tarjeta muestra el mini video en lugar
  de la imagen.

4. Toca **Commit changes**. En un minuto se ve en el sitio.

## Portadas animadas

Cada proyecto tiene un mini video de 4 segundos que se repite: un teléfono o una ventana de
navegador en 3D con capturas reales del proyecto, sobre un fondo de color en movimiento, todos con la
misma letra (Bricolage Grotesque). Los videos solo corren mientras la tarjeta se ve en pantalla. Y
al deslizar el dedo sobre una portada, gira en 3D y regresa con rebote; un deslizamiento rápido le
da una vuelta completa. En la galería 3D de arriba, el proyecto que queda de frente también muestra su
video.

Para hacer o rehacer portadas (necesita Python con Pillow y numpy, y ffmpeg):

1. Pon las capturas del proyecto en `herramientas/capturas/` (de teléfono, unos 500 × 900; de
   computadora, unos 1280 × 800).
2. En `herramientas/portadas.py`, agrega el proyecto a `PROYECTOS` con su `id`, el aparato
   (`telefono` o `navegador`) y los nombres de las capturas.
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
