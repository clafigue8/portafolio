// Pruebas del HTML que genera herramientas/construir.mjs (sin escribir archivos).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { prerenderizar, datosEstructurados, rellenar } from '../herramientas/construir.mjs';
import { leerDatos } from '../herramientas/validar.mjs';

const fuente = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const sitio = JSON.parse(await readFile(new URL('../data/sitio.json', import.meta.url), 'utf8'));
const datos = await leerDatos();
const html = prerenderizar(fuente, datos, sitio);

test('cada proyecto aparece escrito en el HTML', () => {
  const tarjetas = html.match(/<article class="tarjeta/g) || [];
  assert.equal(tarjetas.length, datos.proyectos.length);
  for (const p of datos.proyectos) assert.ok(html.includes(`data-id="${p.id}"`), p.id);
});

test('no quedan textos "undefined" ni "null" visibles', () => {
  const soloTexto = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
  assert.ok(!/\bundefined\b/.test(soloTexto), 'aparece "undefined"');
  assert.ok(!/\bnull\b/.test(soloTexto), 'aparece "null"');
});

test('tiene las etiquetas de SEO y para compartir', () => {
  assert.match(html, new RegExp(`<link rel="canonical" href="${sitio.url}">`));
  assert.match(html, /<meta property="og:image" content="https:\/\/[^"]+compartir\.png">/);
  assert.match(html, /<meta name="twitter:card" content="summary_large_image">/);
  assert.match(html, /<meta name="description" content="[^"]{50,}">/);
  assert.equal((html.match(/<h1\b/g) || []).length, 1, 'debe haber un solo h1');
});

test('los datos estructurados son JSON válido y no pueden cerrar la etiqueta script', () => {
  const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(m, 'falta el JSON-LD');
  const json = JSON.parse(m[1]);
  const persona = json['@graph'].find(n => n['@type'] === 'Person');
  assert.equal(persona.name, sitio.autora.nombreCompleto);
  const lista = json['@graph'].find(n => n['@type'] === 'ItemList');
  assert.equal(lista.itemListElement.length, datos.proyectos.length);

  const trampa = structuredClone(datos);
  trampa.proyectos[0].resumen = '</script><script>alert(1)</script>';
  assert.ok(!datosEstructurados(trampa, sitio).includes('</script><script>'));
});

test('los filtros son botones con aria-pressed, no pestañas', () => {
  assert.ok(!html.includes('role="tablist"'));
  assert.match(html, /<button class="filtro activo" type="button" aria-pressed="true"/);
});

test('no se cargan librerías ni fuentes desde otros servidores', () => {
  assert.ok(!/cdn\.jsdelivr|unpkg\.com|fonts\.googleapis|fonts\.gstatic/.test(html));
});

test('hay enlace para saltar al contenido y el texto está escapado', () => {
  assert.match(html, /<a class="salto" href="#contenido">/);
  assert.match(html, /<main id="contenido"/);
  const trampa = structuredClone(datos);
  trampa.proyectos[0].nombre = '<img src=x onerror=alert(1)>';
  assert.ok(!prerenderizar(fuente, trampa, sitio).includes('<img src=x onerror'));
});

test('rellenar avisa si falta el contenedor', () => {
  assert.throws(() => rellenar('<div></div>', 'no-existe', 'x'), /no-existe/);
});

test('las tarjetas solo tienen los botones «Previsualizar 3D» y «Sitio», sin enlace al código', () => {
  const rejilla = html.match(/<article class="tarjeta[\s\S]*<\/article>/)[0];
  const botones = [...rejilla.matchAll(/<(a|button) class="boton-peq[^>]*>([\s\S]*?)<\/\1>/g)]
    .map(m => m[2].replace(/<[^>]+>/g, '').trim());
  assert.deepEqual([...new Set(botones)].sort(), ['Previsualizar 3D', 'Sitio']);
  for (const p of datos.proyectos) if (p.repo) assert.ok(!rejilla.includes(`href="${p.repo}"`), p.id);
});
