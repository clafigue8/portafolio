// Pruebas del validador de data/portafolio.json.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validarDatos, leerDatos } from '../herramientas/validar.mjs';

test('los datos reales del portafolio pasan la validación', async () => {
  const errores = await validarDatos(await leerDatos());
  assert.deepEqual(errores, []);
});

/** Copia de los datos reales para dañarla en cada prueba. */
async function copia() {
  return structuredClone(await leerDatos());
}

test('detecta un id repetido', async () => {
  const d = await copia();
  d.proyectos[1].id = d.proyectos[0].id;
  const errores = await validarDatos(d);
  assert.ok(errores.some(e => e.includes('repetido')), errores.join('\n'));
});

test('detecta enlaces que no son https', async () => {
  const d = await copia();
  d.proyectos[0].demo = 'javascript:alert(1)';
  d.proyectos[0].repo = 'http://github.com/x';
  const errores = await validarDatos(d);
  assert.equal(errores.filter(e => e.includes('https://')).length, 2, errores.join('\n'));
});

test('detecta color, estado y categoría desconocidos', async () => {
  const d = await copia();
  d.proyectos[0].color = 'naranja';
  d.proyectos[0].categoria = 'Inventada';
  d.habilidades[0].items[0].estado = 'experta';
  const errores = await validarDatos(d);
  assert.ok(errores.some(e => e.includes('.color')));
  assert.ok(errores.some(e => e.includes('.categoria')));
  assert.ok(errores.some(e => e.includes('.estado')));
});

test('detecta archivos de imagen o portada que no existen', async () => {
  const d = await copia();
  d.proyectos[0].imagen = 'assets/proyectos/no-existe.jpg';
  d.proyectos[0].portada = 'assets/portadas/no-existe';
  const errores = await validarDatos(d);
  assert.ok(errores.some(e => e.includes('no-existe.jpg')));
  assert.ok(errores.some(e => e.includes('no-existe.mp4')));
});

test('un proyecto interactivo necesita demo', async () => {
  const d = await copia();
  d.proyectos[0].demo = '';
  d.proyectos[0].interactivo = true;
  const errores = await validarDatos(d);
  assert.ok(errores.some(e => e.includes('interactivo')));
});

test('acepta campos nuevos sin quejarse (la rutina diaria puede agregarlos)', async () => {
  const d = await copia();
  d.proyectos[0].campoNuevo = 'lo que sea';
  assert.deepEqual(await validarDatos(d), []);
});
