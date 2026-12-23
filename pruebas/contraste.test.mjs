// Revisa el contraste de los colores de css/estilos.css con el criterio WCAG 2.2 AA
// (4.5:1 para texto normal). Si cambias la paleta, esta prueba te avisa si algo deja de leerse.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { rgb, contraste } from '../js/utilidades.js';

const css = await readFile(new URL('../css/estilos.css', import.meta.url), 'utf8');
const token = nombre => {
  const m = css.match(new RegExp(`--${nombre}:\\s*(#[0-9a-f]{6})`, 'i'));
  assert.ok(m, `no encontré --${nombre}`);
  return rgb(m[1]);
};
const BLANCO = [255, 255, 255];

for (const tinta of ['tinta', 'tinta-2', 'tinta-3']) {
  for (const fondo of ['fondo', 'fondo-2', 'superficie']) {
    test(`--${tinta} sobre --${fondo} llega a 4.5:1`, () => {
      const c = contraste(token(tinta), token(fondo));
      assert.ok(c >= 4.5, `${c.toFixed(2)}:1`);
    });
  }
}

test('texto blanco sobre --degradado-texto llega a 4.5:1 en todos sus colores', () => {
  const m = css.match(/--degradado-texto:\s*linear-gradient\(([^;]+)\);/);
  assert.ok(m, 'falta --degradado-texto');
  const colores = m[1].match(/#[0-9a-f]{6}/gi);
  assert.ok(colores.length >= 2);
  for (const c of colores) {
    const valor = contraste(BLANCO, rgb(c));
    assert.ok(valor >= 4.5, `${c}: ${valor.toFixed(2)}:1`);
  }
});

test('los botones con texto blanco usan --degradado-texto, no --degradado', () => {
  for (const selector of ['.boton-peq.lleno', '.insignia i']) {
    const regla = css.slice(css.indexOf(selector + ' {'));
    const cuerpo = regla.slice(0, regla.indexOf('}'));
    assert.match(cuerpo, /var\(--degradado-texto\)/, selector);
  }
});
