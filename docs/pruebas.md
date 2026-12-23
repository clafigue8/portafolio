# Pruebas

Las pruebas usan el corredor que ya trae Node.js (`node:test`), así que no hay nada que instalar.

```bash
node --test pruebas/*.test.mjs
```

GitHub Actions las corre en cada pull request y antes de cada publicación.

## Qué revisa cada archivo

| Archivo | Qué comprueba |
|---|---|
| `pruebas/utilidades.test.mjs` | Que el texto se escape bien, que `urlSegura` bloquee `javascript:`, `data:`, `http://` y rutas con `..`, y que el color del texto de cada tarjeta llegue a 4.5:1 de contraste. |
| `pruebas/datos.test.mjs` | Que `data/portafolio.json` pase el validador, y que el validador detecte errores típicos (id repetido, enlace inseguro, color o estado desconocido, archivo que no existe). |
| `pruebas/construir.test.mjs` | Que el HTML construido traiga todos los proyectos, las etiquetas de SEO, datos estructurados válidos, un solo `h1`, ningún "undefined" visible, y ningún script o fuente de otro servidor. |
| `pruebas/contraste.test.mjs` | Que los colores de texto de `css/estilos.css` lleguen a 4.5:1 sobre los fondos, y que los botones con texto blanco usen el degradado oscuro. |

## Agregar una prueba

Crea un archivo `pruebas/algo.test.mjs`:

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { esc } from '../js/utilidades.js';

test('describe en una frase lo que debe pasar', () => {
  assert.equal(esc('<b>'), '&lt;b&gt;');
});
```

## Qué todavía NO se prueba

- **Velocidad real** (Lighthouse, LCP, INP, CLS): hay que medirla en un navegador con el sitio
  publicado. Todavía no se ha medido.
- **Cómo se ve** en distintos tamaños de pantalla: se revisa a mano.
- **Lectores de pantalla**: conviene probar con VoiceOver en el iPhone (Ajustes → Accesibilidad).
- **Las simulaciones**: cada una tendrá sus propias pruebas matemáticas en la etapa 3.
