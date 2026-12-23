// Construye la versión publicada del portafolio en la carpeta _site/.
// Uso:  node herramientas/construir.mjs
//
// Qué hace, en orden:
//   1. Valida data/portafolio.json (si hay errores, se detiene y no construye nada).
//   2. Escribe el contenido (proyectos, habilidades, estudios…) dentro de index.html,
//      usando las mismas plantillas que js/app.js. Así buscadores, vistas previas de enlaces
//      y lectores sin JavaScript ven el contenido real, no una página vacía.
//   3. Agrega los datos estructurados (JSON-LD) para buscadores.
//   4. Cambia los "?v=…" de CSS y JS por una huella del contenido, para que el navegador
//      descargue la versión nueva solo cuando el archivo cambia.
//   5. Copia solo lo que se publica (ver "publicar" en data/sitio.json) y genera
//      robots.txt y sitemap.xml.
//
// No usa dependencias: solo Node.js (versión 20 o más nueva).

import { readFile, writeFile, mkdir, rm, cp, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { validarDatos, leerDatos } from './validar.mjs';
import {
  htmlTarjeta, htmlFiltros, htmlNiveles, htmlCinta, htmlFichas, htmlEscala,
  htmlEstudios, htmlIntereses, htmlIdiomas, htmlOtros, htmlContacto, htmlContactoDatos,
  cifras, iniciales, principales, otros, textosPerfil
} from '../js/plantillas.js';
import { esc, urlSegura } from '../js/utilidades.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SALIDA = path.join(RAIZ, '_site');

// ---------- ayudas para insertar HTML ----------

/** Pone `contenido` dentro del elemento vacío que tiene ese id. Falla si no lo encuentra. */
export function rellenar(html, id, contenido) {
  const re = new RegExp(`(<([a-z0-9]+)\\b[^>]*\\bid="${id}"[^>]*>)(\\s*)(</\\2>)`, 'i');
  if (!re.test(html)) throw new Error(`index.html: no encontré el elemento vacío con id="${id}"`);
  return html.replace(re, (_, abre, _etq, _esp, cierra) => abre + contenido + cierra);
}

/** Cambia el texto de todos los elementos con data-perfil="campo". */
export function rellenarPerfil(html, perfil) {
  return html.replace(/(<([a-z0-9]+)\b[^>]*\bdata-perfil="([a-z]+)"[^>]*>)([^<]*)(<\/\2>)/gi,
    (todo, abre, _etq, campo, _texto, cierra) => (perfil[campo] ? abre + esc(perfil[campo]) + cierra : todo));
}

/** Cambia el número de cada <dd data-cifra="…">. */
export function rellenarCifras(html, valores) {
  return html.replace(/(<dd\b[^>]*\bdata-cifra="([a-z]+)"[^>]*>)[^<]*(<\/dd>)/gi,
    (todo, abre, campo, cierra) => (campo in valores ? abre + valores[campo] + cierra : todo));
}

/** Datos estructurados (schema.org) que describen a la autora, el sitio y sus proyectos. */
export function datosEstructurados(datos, sitio) {
  const perfil = datos.perfil || {};
  const persona = {
    '@type': 'Person',
    '@id': sitio.url + '#autora',
    name: sitio.autora?.nombreCompleto || perfil.nombre,
    alternateName: perfil.nombre,
    jobTitle: sitio.autora?.ocupacion || perfil.titulo,
    description: perfil.presentacion,
    url: sitio.url,
    affiliation: sitio.autora?.universidad ? { '@type': 'CollegeOrUniversity', name: sitio.autora.universidad } : undefined,
    address: perfil.lugar ? { '@type': 'PostalAddress', addressLocality: perfil.lugar } : undefined,
    sameAs: (perfil.enlaces || []).map(e => urlSegura(e.url)).filter(u => /^https:/.test(u))
  };
  const proyectos = (datos.proyectos || []).map((p, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    item: {
      '@type': 'CreativeWork',
      name: p.nombre,
      description: p.resumen,
      genre: p.categoria,
      dateCreated: p.anio ? String(p.anio) : undefined,
      url: urlSegura(p.demo) || urlSegura(p.repo) || undefined,
      codeRepository: urlSegura(p.repo) || undefined,
      keywords: (p.tecnologias || []).join(', ') || undefined,
      author: { '@id': sitio.url + '#autora' }
    }
  }));
  const grafo = {
    '@context': 'https://schema.org',
    '@graph': [
      persona,
      { '@type': 'WebSite', '@id': sitio.url + '#sitio', url: sitio.url, name: sitio.titulo, inLanguage: sitio.idioma, author: { '@id': sitio.url + '#autora' } },
      { '@type': 'ItemList', name: 'Proyectos', itemListElement: proyectos }
    ]
  };
  // "<" escapado para que ningún texto pueda cerrar la etiqueta <script>.
  return `<script type="application/ld+json">${JSON.stringify(grafo).replace(/</g, '\\u003c')}</script>`;
}

/** Escribe todo el contenido dentro del HTML. */
export function prerenderizar(html, datos, sitio) {
  const perfil = datos.perfil || {};
  html = rellenarPerfil(html, textosPerfil(perfil));
  html = rellenar(html, 'filtros', htmlFiltros(datos));
  html = rellenar(html, 'rejilla', principales(datos).map(htmlTarjeta).join(''));
  html = rellenar(html, 'otros', htmlOtros(datos));
  if (otros(datos).length) html = html.replace('id="otros-bloque" hidden', 'id="otros-bloque"');
  html = rellenar(html, 'fichas', htmlFichas(datos));
  html = rellenar(html, 'escala', htmlEscala());
  html = rellenar(html, 'niveles', htmlNiveles(datos));
  html = rellenar(html, 'cinta', htmlCinta(datos));
  html = rellenar(html, 'estudios', htmlEstudios(perfil));
  html = rellenar(html, 'intereses', htmlIntereses(perfil));
  html = rellenar(html, 'idiomas', htmlIdiomas(datos));
  html = rellenar(html, 'contacto-enlaces', htmlContacto(perfil));
  html = rellenar(html, 'contacto-datos', htmlContactoDatos(perfil));
  html = rellenar(html, 'anio', String(new Date().getFullYear()));
  html = rellenarCifras(html, cifras(datos));
  html = html.replace(/(<span class="marca-logo"[^>]*>)[^<]*(<\/span>)/, `$1${esc(iniciales(perfil.nombre))}$2`);
  if (!html.includes('<!-- datos-estructurados -->')) throw new Error('index.html: falta el comentario <!-- datos-estructurados -->');
  html = html.replace('<!-- datos-estructurados -->', datosEstructurados(datos, sitio));
  return html;
}

/** Cambia "archivo.css?v=lo-que-sea" por "archivo.css?v=<huella del archivo>". */
async function ponerHuellas(html) {
  const re = /((?:href|src)=")([a-z0-9/_.-]+\.(?:css|js))\?v=[^"]*"/gi;
  const encontrados = [...html.matchAll(re)];
  for (const [todo, prefijo, ruta] of encontrados) {
    const contenido = await readFile(path.join(RAIZ, ruta));
    const huella = createHash('sha256').update(contenido).digest('hex').slice(0, 10);
    html = html.replace(todo, `${prefijo}${ruta}?v=${huella}"`);
  }
  return html;
}

function robots(sitio) {
  return `User-agent: *\nAllow: /\n\nSitemap: ${sitio.url}sitemap.xml\n`;
}

function sitemap(sitio, fecha) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${sitio.url}</loc>
    <lastmod>${fecha}</lastmod>
  </url>
</urlset>
`;
}

async function construir() {
  const datos = await leerDatos();
  const errores = await validarDatos(datos);
  if (errores.length) {
    console.error(`✗ No se construyó: data/portafolio.json tiene ${errores.length} problema(s):`);
    errores.forEach(e => console.error('  - ' + e));
    process.exit(1);
  }
  const sitio = JSON.parse(await readFile(path.join(RAIZ, 'data/sitio.json'), 'utf8'));

  await rm(SALIDA, { recursive: true, force: true });
  await mkdir(SALIDA, { recursive: true });

  for (const item of sitio.publicar) {
    if (item === 'index.html') continue; // se escribe aparte, ya rellenado
    const origen = path.join(RAIZ, item);
    try { await stat(origen); } catch { console.warn(`  (aviso) ${item} no existe, se omite`); continue; }
    await cp(origen, path.join(SALIDA, item), { recursive: true });
  }

  let html = await readFile(path.join(RAIZ, 'index.html'), 'utf8');
  html = prerenderizar(html, datos, sitio);
  html = await ponerHuellas(html);
  await writeFile(path.join(SALIDA, 'index.html'), html);

  const hoy = new Date().toISOString().slice(0, 10);
  await writeFile(path.join(SALIDA, 'robots.txt'), robots(sitio));
  await writeFile(path.join(SALIDA, 'sitemap.xml'), sitemap(sitio, hoy));

  const tam = Buffer.byteLength(html);
  console.log(`✓ Sitio construido en _site/ (index.html: ${(tam / 1024).toFixed(1)} KB, ${(datos.proyectos || []).length} proyectos).`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  construir().catch(e => { console.error('✗ ' + e.message); process.exit(1); });
}
