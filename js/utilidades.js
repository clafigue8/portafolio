// Funciones pequeñas que usan tanto el navegador (app.js) como el script de construcción
// (herramientas/construir.mjs). No tocan `window` ni `document`, así que también corren en Node.

/** Escapa texto para meterlo dentro de HTML sin que se interprete como etiquetas. */
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/**
 * Devuelve la dirección solo si es segura para un enlace o una imagen; si no, ''.
 * Se aceptan direcciones https:// y rutas del propio sitio (assets/…, data/…).
 * Así un `javascript:` o un `data:` escrito por error en el JSON nunca llega a ejecutarse.
 */
export function urlSegura(url) {
  const u = String(url ?? '').trim();
  if (!u) return '';
  if (/^https:\/\/[^\s"'<>]+$/i.test(u)) return u;
  // Ruta relativa: sin esquema (nada antes de ':'), sin barras dobles al inicio y sin subir carpetas.
  if (!/^[a-z][a-z0-9+.-]*:/i.test(u) && !u.startsWith('//') && !u.includes('..') && !/[\s"'<>\\]/.test(u)) return u;
  return '';
}

/** Correo para un enlace mailto: solo si tiene forma de correo. */
export const correoSeguro = c => (/^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(String(c ?? '').trim()) ? String(c).trim() : '');

// Teléfono: solo dígitos, espacios, guiones, paréntesis y un + inicial. Devuelve el número para tel: o ''.
export const telefonoSeguro = t => {
  const texto = String(t ?? '').trim();
  if (!/^\+?[0-9 ()-]{7,20}$/.test(texto)) return '';
  return (texto.startsWith('+') ? '+' : '') + texto.replace(/\D/g, '');
};

export const clave = s => String(s || '').trim().toLowerCase();

// ---------- color ----------
export function rgb(hex) {
  const limpio = /^#?[0-9a-f]{6}$/i.test(String(hex || '')) ? String(hex).replace('#', '') : '8B3FD9';
  const n = parseInt(limpio, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Mezcla un color con blanco (conBlanco) o con negro. a = cuánto se mezcla, de 0 a 1. */
export function mezclaRgb(hex, a, conBlanco = true) {
  const f = c => Math.round(conBlanco ? c + (255 - c) * a : c * (1 - a));
  return rgb(hex).map(f);
}
export const aCss = ([r, g, b]) => `rgb(${r}, ${g}, ${b})`;
export const mezcla = (hex, a, conBlanco = true) => aCss(mezclaRgb(hex, a, conBlanco));

/** Luminancia relativa según WCAG 2.x. */
export function luminancia([r, g, b]) {
  const lin = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
/** Contraste entre dos colores [r,g,b]: 1 (igual) a 21 (negro sobre blanco). */
export function contraste(a, b) {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

/**
 * Oscurece el color de un proyecto hasta que se lea sobre `fondo` con el contraste pedido
 * (4.5:1 es el mínimo de WCAG AA para texto normal). Así cualquier color nuevo queda legible.
 */
export function textoLegible(hex, fondo = [255, 255, 255], minimo = 4.5) {
  for (let a = 0.28; a <= 0.9; a += 0.02) {
    const c = mezclaRgb(hex, a, false);
    if (contraste(c, fondo) >= minimo) return c;
  }
  return mezclaRgb(hex, 0.9, false);
}
