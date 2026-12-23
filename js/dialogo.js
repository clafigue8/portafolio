// Comportamiento común de las ventanas modales (elegir acción y visor 3D).
// Mientras una ventana está abierta, el resto de la página queda "inerte":
// el teclado y los lectores de pantalla no pueden salir de la ventana.

const FOCALIZABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';

const fondo = () => document.querySelectorAll('body > header, body > main, body > footer, body > .salto');
let abierto = null;

function atraparTab(e) {
  if (e.key !== 'Tab' || !abierto) return;
  const items = [...abierto.querySelectorAll(FOCALIZABLE)].filter(el => el.offsetParent !== null || el === document.activeElement);
  if (!items.length) return;
  const primero = items[0];
  const ultimo = items[items.length - 1];
  if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
  else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
}

export function abrirDialogo(el) {
  abierto = el;
  el.hidden = false;
  fondo().forEach(n => { n.inert = true; });
  document.addEventListener('keydown', atraparTab);
}

export function cerrarDialogo(el) {
  el.hidden = true;
  if (abierto === el) abierto = null;
  // Solo se libera el fondo si no queda otra ventana abierta.
  if (!document.querySelector('[role="dialog"]:not([hidden])')) {
    fondo().forEach(n => { n.inert = false; });
    document.removeEventListener('keydown', atraparTab);
  }
}
