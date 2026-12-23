# Publicar el portafolio

El sitio se publica solo con **GitHub Actions** (archivo `.github/workflows/publicar.yml`).

## Qué pasa en cada cambio

| Cuándo | Qué hace |
|---|---|
| Abres un pull request | Valida los datos, corre las pruebas y construye. **No publica.** Si algo falla, el PR muestra una ✗ roja. |
| Se fusiona o se edita algo en `main` | Lo mismo y, si todo pasa, publica `_site/` en GitHub Pages. |
| Lo lanzas a mano | Pestaña **Actions → Revisar y publicar → Run workflow**. |

Si la validación o las pruebas fallan, **no se publica nada** y el sitio queda como estaba.

## Activarlo (una sola vez)

1. Fusiona el pull request que agrega el flujo de trabajo.
2. En el repositorio: **Settings → Pages → Build and deployment → Source** y elige
   **GitHub Actions**.
3. Ve a **Actions → Revisar y publicar → Run workflow** (rama `main`) para publicar enseguida.
4. En uno o dos minutos el sitio se ve en `https://clafigue8.github.io/portafolio/`.

Mientras no hagas el paso 2, GitHub Pages sigue publicando como antes, directo desde la rama
`main`. El sitio funciona igual en ese modo, pero sin el contenido escrito dentro del HTML, sin
`robots.txt` y sin `sitemap.xml`.

## Si algo falla

1. Abre la pestaña **Actions** y entra en la ejecución con ✗.
2. Abre el paso en rojo. Los mensajes están en español y dicen el archivo y el campo, por ejemplo:
   `proyectos[3] (teleclau).demo: "http://…" debe empezar con https://`.
3. Corrige, guarda (commit) y se vuelve a ejecutar solo.

## Después de publicar

- **Google Search Console** (opcional, gratis): agrega la propiedad
  `https://clafigue8.github.io/portafolio/` y envía `sitemap.xml` para que Google la encuentre
  antes.
- **Vista previa al compartir**: pega el enlace en WhatsApp o en el
  [inspector de LinkedIn](https://www.linkedin.com/post-inspector/) para ver la imagen
  `assets/compartir.png`. Si cambias tu nombre o título, vuelve a generarla con
  `python3 herramientas/compartir.py`.
