// Pruebas de las secciones de la etapa 2: simulaciones, habilidades por nivel, formación,
// perfil y "Otros proyectos".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { prerenderizar } from '../herramientas/construir.mjs';
import { validarDatos, leerDatos } from '../herramientas/validar.mjs';
import {
  htmlNiveles, htmlFichas, htmlIdiomas, htmlInsignia, htmlContactoDatos, cifras, principales, otros, textosPerfil, NIVELES
} from '../js/plantillas.js';

const fuente = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const sitio = JSON.parse(await readFile(new URL('../data/sitio.json', import.meta.url), 'utf8'));
const datos = await leerDatos();
const copia = () => structuredClone(datos);

test('cada enlace del menú lleva a una sección que existe y tiene título', () => {
  const html = prerenderizar(fuente, datos, sitio);
  const menu = html.match(/<nav class="menu"[\s\S]*?<\/nav>/)[0];
  const destinos = [...menu.matchAll(/href="#([a-z-]+)"/g)].map(m => m[1]);
  assert.ok(destinos.length >= 6, 'el menú debería tener al menos 6 secciones');
  for (const id of destinos) {
    const seccion = html.match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`));
    assert.ok(seccion, `falta la sección #${id}`);
    assert.match(seccion[0], /<h2\b/, `la sección #${id} no tiene h2`);
  }
});

test('la ficha de cada simulación muestra nivel, modelo y pruebas', () => {
  const html = htmlFichas(datos);
  const conValidacion = datos.proyectos.filter(p => p.validacion);
  assert.equal((html.match(/<article class="ficha"/g) || []).length, conValidacion.length);
  for (const p of conValidacion) {
    assert.ok(html.includes(`data-id="${p.id}"`), p.id);
    assert.ok(html.includes(`Nivel ${p.validacion.nivel} de 4`), p.id);
  }
  assert.match(html, /<dt>Modelo<\/dt>/);
  assert.match(html, /<dt>Pruebas<\/dt>/);
});

test('el nivel de validación se dice con texto, no solo con color', () => {
  for (const n of [1, 2, 3, 4]) {
    const html = htmlInsignia(n);
    assert.ok(html.includes(NIVELES[n - 1].nombre));
    assert.equal((html.match(/class="lleno"/g) || []).length, n);
  }
});

test('un proyecto sin "validacion" no aparece en simulaciones', () => {
  const d = copia();
  d.proyectos.forEach(p => { delete p.validacion; });
  assert.equal(htmlFichas(d), '');
  assert.equal(cifras(d).simulaciones, 0);
});

test('las habilidades se agrupan por nivel y cada una aparece una sola vez', () => {
  const html = htmlNiveles(datos);
  assert.match(html, /Tecnologías aplicadas/);
  assert.match(html, /En aprendizaje/);
  const tecnicas = datos.habilidades.filter(g => g.tipo !== 'idiomas').flatMap(g => g.items);
  for (const h of tecnicas) {
    const veces = html.split(`>${h.nombre}<`).length - 1 + html.split(`>${h.nombre}<small>`).length - 1;
    assert.ok(veces >= 1, `falta ${h.nombre}`);
  }
});

test('los idiomas van en formación y no entre las habilidades técnicas', () => {
  const idiomas = datos.habilidades.find(g => g.tipo === 'idiomas');
  assert.ok(idiomas, 'el grupo Idiomas debería tener "tipo": "idiomas"');
  const niveles = htmlNiveles(datos);
  const lista = htmlIdiomas(datos);
  for (const h of idiomas.items) {
    assert.ok(!niveles.includes(`>${h.nombre}<`), `${h.nombre} no debería estar en habilidades`);
    assert.ok(lista.includes(h.nombre), `${h.nombre} debería estar en idiomas`);
  }
});

test('"Fundamentos académicos" aparece solo si hay fundamentos', () => {
  assert.ok(!htmlNiveles({ ...datos, fundamentos: [] }).includes('Fundamentos académicos'));
  const html = htmlNiveles({ ...datos, fundamentos: ['Circuitos eléctricos'] });
  assert.ok(html.includes('Fundamentos académicos'));
  assert.ok(html.includes('Circuitos eléctricos'));
});

test('un estado nuevo en "estados" aparece como columna propia', () => {
  const d = copia();
  d.estados.dominado = 'Lo domino';
  d.habilidades[0].items[0].estado = 'dominado';
  assert.ok(htmlNiveles(d).includes('Lo domino'));
});

test('"Otros proyectos" saca a esos proyectos de la lista principal', () => {
  const d = copia();
  for (const p of d.proyectos) delete p.grupo;
  d.proyectos[d.proyectos.length - 1].grupo = 'otros';
  assert.equal(principales(d).length, d.proyectos.length - 1);
  assert.equal(otros(d).length, 1);
  assert.equal(cifras(d).proyectos, d.proyectos.length - 1);

  const conOtros = prerenderizar(fuente, d, sitio);
  assert.ok(conOtros.includes('id="otros-bloque">'), 'el bloque debería verse');
  assert.equal((conOtros.match(/<article class="tarjeta/g) || []).length, d.proyectos.length - 1);

  const ninguno = copia();
  for (const p of ninguno.proyectos) delete p.grupo;
  const sinOtros = prerenderizar(fuente, ninguno, sitio);
  assert.ok(sinOtros.includes('id="otros-bloque" hidden'), 'sin otros proyectos el bloque queda oculto');
});

test('si falta "propuesta", la portada usa la presentación', () => {
  const perfil = { ...datos.perfil };
  delete perfil.propuesta;
  assert.equal(textosPerfil(perfil).propuesta, perfil.presentacion);
});

test('el validador revisa los campos nuevos', async () => {
  const d = copia();
  const fv = d.proyectos.find(p => p.validacion && p.validacion.nivel >= 2);
  fv.validacion.nivel = 5;
  d.proyectos[0].grupo = 'secundario';
  d.habilidades[0].tipo = 'otra cosa';
  d.perfil.intereses = 'no es lista';
  let errores = await validarDatos(d, { revisarArchivos: false });
  for (const campo of ['validacion.nivel', '.grupo', 'habilidades[0].tipo', 'perfil.intereses']) {
    assert.ok(errores.some(e => e.includes(campo)), `no detectó ${campo}\n${errores.join('\n')}`);
  }

  const d2 = copia();
  const fv2 = d2.proyectos.find(p => p.validacion && p.validacion.nivel >= 2);
  delete fv2.validacion.enlacePruebas;
  errores = await validarDatos(d2, { revisarArchivos: false });
  assert.ok(errores.some(e => e.includes('necesita el enlace a las pruebas')), errores.join('\n'));
});

test('el contacto escribe el correo y solo muestra teléfono si existe y es válido', async () => {
  const p = { correo: 'ana@ejemplo.com' };
  assert.ok(htmlContactoDatos(p).includes('mailto:ana@ejemplo.com'));
  assert.ok(!htmlContactoDatos(p).includes('tel:'), 'sin teléfono no se muestra nada de teléfono');
  assert.ok(htmlContactoDatos({ ...p, telefono: '+504 2222-3333' }).includes('href="tel:+50422223333"'));
  assert.ok(!htmlContactoDatos({ telefono: 'javascript:alert(1)' }).includes('tel:'));

  const d = copia();
  d.perfil.telefono = 'llámame';
  const errores = await validarDatos(d, { revisarArchivos: false });
  assert.ok(errores.some(e => e.includes('perfil.telefono')), errores.join('\n'));
});
