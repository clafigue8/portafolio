// Pruebas de js/utilidades.js: escape de HTML, filtro de enlaces y contraste.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { esc, urlSegura, correoSeguro, rgb, contraste, textoLegible } from '../js/utilidades.js';

test('esc convierte los caracteres especiales de HTML', () => {
  assert.equal(esc('<img src=x onerror="alert(1)">'), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
  assert.equal(esc("O'Neil & Co"), 'O&#39;Neil &amp; Co');
  assert.equal(esc(undefined), '');
});

test('urlSegura deja pasar https y rutas del sitio', () => {
  assert.equal(urlSegura('https://github.com/clafigue8'), 'https://github.com/clafigue8');
  assert.equal(urlSegura('assets/portadas/glowin'), 'assets/portadas/glowin');
  assert.equal(urlSegura('  https://x.com/a  '), 'https://x.com/a');
});

test('urlSegura bloquea esquemas peligrosos y rutas raras', () => {
  for (const malo of [
    'javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'data:text/html,<b>', 'vbscript:x',
    'http://sin-cifrar.com', '//otro-sitio.com', '../../secreto', 'https://a.com/"onmouseover="x', ''
  ]) {
    assert.equal(urlSegura(malo), '', `debería bloquear: ${malo}`);
  }
});

test('correoSeguro acepta correos y rechaza lo demás', () => {
  assert.equal(correoSeguro('nombre@dominio.com'), 'nombre@dominio.com');
  assert.equal(correoSeguro('no es correo'), '');
  assert.equal(correoSeguro('a@b.com?subject=x"'), '');
  assert.equal(correoSeguro(''), '');
});

test('contraste da los valores conocidos de WCAG', () => {
  assert.equal(Math.round(contraste([0, 0, 0], [255, 255, 255])), 21);
  assert.equal(contraste([120, 120, 120], [120, 120, 120]), 1);
});

test('textoLegible da 4.5:1 o más sobre blanco para cualquier color de proyecto', () => {
  for (const color of ['#F2A33A', '#FFFF00', '#00FFFF', '#8B3FD9', '#FFFFFF', 'no-es-color']) {
    const c = textoLegible(color);
    assert.ok(contraste(c, [255, 255, 255]) >= 4.5, `${color} → ${c}`);
  }
  assert.deepEqual(rgb('mal'), rgb('#8B3FD9'));
});
