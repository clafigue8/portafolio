// Puente para usar Motion como módulo: el archivo motion.umd.js es la versión oficial
// de Motion 12.23.12 (licencia MIT, ver LICENSE.md) y al cargarse deja la librería en
// globalThis.Motion. Aquí se reexporta lo que usa el sitio.
import './motion.umd.js';

const Motion = globalThis.Motion;
export const { animate, inView, stagger } = Motion;
export default Motion;
