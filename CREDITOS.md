# Créditos y licencias

Todo lo que no aparece en esta lista es trabajo propio: Copyright (c) 2026 Claudia Isabel Figueroa. Todos los derechos reservados (ver [LICENSE](LICENSE)).

## Código y recursos de terceros que usa la página

Se guardan copias sin modificar dentro del repositorio, cada una con su archivo de licencia:
`vendor/three/`, `vendor/motion/` y `assets/fuentes/`. Las fuentes vienen de los paquetes de
[Fontsource](https://fontsource.org) (solo el subconjunto latino, en formato woff2).
`vendor/motion/index.js` es un archivo propio de tres líneas que expone Motion como módulo.

| Recurso | Uso | Licencia | Fuente |
|---|---|---|---|
| three.js 0.170.0 | Galería y visor 3D | MIT, © 2010-2024 three.js authors | https://github.com/mrdoob/three.js |
| Motion 12.23.12 | Animaciones de la interfaz | MIT, © Motion Division Ltd. | https://github.com/motiondivision/motion |
| Bricolage Grotesque | Tipografía de títulos | SIL Open Font License 1.1 | https://fonts.google.com/specimen/Bricolage+Grotesque |
| Inter | Tipografía del texto | SIL Open Font License 1.1 | https://rsms.me/inter |
| Instrument Serif | Tipografía de acento | SIL Open Font License 1.1 | https://fonts.google.com/specimen/Instrument+Serif |

La licencia MIT permite usar, modificar y distribuir ese código siempre que se conserve su aviso de copyright. La OFL permite usar las fuentes en cualquier sitio; solo prohíbe venderlas por sí solas.

## Datos de terceros que se ven en las portadas

Las portadas son grabaciones de los proyectos de la autora. La de Tegucigalpa en 3D muestra datos de terceros que ese proyecto usa:

- Datos de mapa © colaboradores de OpenStreetMap, con licencia ODbL (https://www.openstreetmap.org/copyright).
- Datos de Overture Maps Foundation, con sus licencias abiertas (https://overturemaps.org).
- Contiene datos modificados de Copernicus Sentinel 2026.
- Datos de edificios de Microsoft y Google, y relieve de Mapzen / SRTM, como indica ese proyecto.

## Herramientas para hacer las portadas

Python, Pillow, NumPy y FFmpeg se usan solo en la computadora para generar los videos; no forman parte del sitio.
