// Plantillas: convierten los datos de data/portafolio.json en HTML (texto).
// Las usan dos lugares:
//   1. herramientas/construir.mjs, para escribir el contenido dentro del HTML publicado
//      (así lo leen buscadores, vistas previas de enlaces y quien no tiene JavaScript);
//   2. js/app.js, que vuelve a pintar lo mismo en el navegador y le agrega la interactividad.
// No usan `window` ni `document`: son funciones puras de datos → texto.
import { esc, urlSegura, correoSeguro, clave, mezcla, aCss, textoLegible } from './utilidades.js';

export const ICONO = {
  flecha: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
  codigo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 7-5 5 5 5M16 7l5 5-5 5"/></svg>',
  cubo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/></svg>',
  cerrar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'
};

/** ¿El proyecto usa esta tecnología? (sin importar mayúsculas) */
export const usa = (p, tec) => (p.tecnologias || []).some(t => clave(t) === clave(tec));

// ---------- proyectos ----------
export function htmlTarjeta(p) {
  const titulo = esc(p.nombre);
  const demo = urlSegura(p.demo), repo = urlSegura(p.repo);
  const imagen = urlSegura(p.imagen), portada = urlSegura(p.portada);
  const estilo = `--c: ${esc(p.color || '#8B3FD9')}; --c-claro: ${mezcla(p.color, 0.86)}; --c-texto: ${aCss(textoLegible(p.color))}`;

  // Portada: video si existe; si no, la imagen. Sin ninguna, app.js dibuja un cartel con el motivo.
  const medioInterno = portada
    ? `<video class="portada-video" muted loop playsinline preload="none" poster="${esc(portada)}.jpg" aria-label="Portada animada de ${titulo}"><source src="${esc(portada)}.mp4" type="video/mp4"></video>`
    : imagen
      ? `<img src="${esc(imagen)}" alt="Vista de ${titulo}" loading="lazy" decoding="async">`
      : '';
  const caja = portada ? 'tarjeta-plana' : (p.interactivo ? 'tarjeta-3d' : 'tarjeta-plana');
  const medio = (demo || repo)
    ? `<div class="tarjeta-medio" data-elegir role="button" tabindex="0" aria-label="Opciones de ${titulo}">
         ${p.interactivo ? '<span class="insignia"><i>3D</i>Interactivo</span>' : ''}
         <div class="${caja}">${medioInterno}</div>
       </div>`
    : `<div class="tarjeta-medio"><div class="${caja}">${medioInterno}</div></div>`;

  const detalles = (p.detalles || []).length
    ? `<ul class="tarjeta-detalles">${p.detalles.map(d => `<li>${esc(d)}</li>`).join('')}</ul>` : '';
  const chips = (p.tecnologias || []).map(t => `<span class="chip">${esc(t)}</span>`).join('');

  const acciones = [];
  if (p.interactivo && demo) acciones.push(`<button class="boton-peq lleno" type="button" data-abrir>${ICONO.cubo}Probar en 3D</button>`);
  if (demo) acciones.push(`<a class="boton-peq borde" href="${esc(demo)}" target="_blank" rel="noopener">${p.interactivo ? 'Sitio' : 'Visitar'}${ICONO.flecha}</a>`);
  if (repo) acciones.push(`<a class="boton-peq borde" href="${esc(repo)}" target="_blank" rel="noopener">${ICONO.codigo}Código</a>`);

  return `<article class="tarjeta${p.destacado ? ' destacada' : ''}" data-id="${esc(p.id)}" style="${estilo}">
    ${medio}
    <div class="tarjeta-cuerpo">
      <p class="tarjeta-cat">${esc(p.categoria)}${p.anio ? ` · ${esc(p.anio)}` : ''}</p>
      <h3>${titulo}</h3>
      <p class="tarjeta-resumen">${esc(p.resumen)}</p>
      ${detalles}
      <div class="chips">${chips}</div>
      <div class="tarjeta-acciones">${acciones.join('')}</div>
    </div>
  </article>`;
}

/** Categorías que tienen al menos un proyecto, en el orden de la lista y luego las nuevas. */
export function categoriasUsadas(datos) {
  const proyectos = datos.proyectos || [];
  const cats = (datos.categorias || []).filter(c => proyectos.some(p => p.categoria === c));
  proyectos.forEach(p => { if (p.categoria && !cats.includes(p.categoria)) cats.push(p.categoria); });
  return cats;
}

export function htmlFiltros(datos, filtro = { tipo: 'todos', valor: '' }) {
  const proyectos = datos.proyectos || [];
  const cuenta = f => proyectos.filter(f).length;
  const botones = [
    { tipo: 'todos', valor: '', texto: 'Todos', n: proyectos.length },
    { tipo: 'interactivos', valor: '', texto: 'Interactivos 3D', n: cuenta(p => p.interactivo) },
    ...categoriasUsadas(datos).map(c => ({ tipo: 'categoria', valor: c, texto: c, n: cuenta(p => p.categoria === c) }))
  ];
  if (filtro.tipo === 'tec') botones.push({ tipo: 'tec', valor: filtro.valor, texto: filtro.valor, n: cuenta(p => usa(p, filtro.valor)), quitar: true });
  // Botones con aria-pressed (no pestañas): cada uno activa o no un filtro.
  return botones.map(b => {
    const activo = b.tipo === filtro.tipo && b.valor === filtro.valor;
    const etiqueta = b.quitar ? ` aria-label="Quitar el filtro ${esc(b.texto)}"` : '';
    return `<button class="filtro${activo ? ' activo' : ''}" type="button" aria-pressed="${activo}" data-tipo="${b.tipo}" data-valor="${esc(b.valor)}"${etiqueta}>
      ${esc(b.texto)}<small>${b.n}</small>${b.quitar ? ' <span aria-hidden="true">✕</span>' : ''}</button>`;
  }).join('');
}

// ---------- habilidades ----------
export function htmlLeyenda(datos) {
  const estados = datos.estados || {};
  const usados = new Set((datos.habilidades || []).flatMap(g => g.items.map(i => i.estado)));
  return Object.entries(estados)
    .filter(([k]) => usados.has(k))
    .map(([k, v]) => `<span><i class="estado estado-${esc(k)}" aria-hidden="true"></i>${esc(v)}</span>`).join('');
}

export function htmlBento(datos) {
  const estados = datos.estados || {};
  const proyectos = datos.proyectos || [];
  const grupos = datos.habilidades || [];
  const resto = grupos.length - 2;
  return grupos.map((g, i) => {
    let clase = 'grupo';
    if (i < 2) clase += ' ancho';
    else if (resto % 3 === 2 && i >= grupos.length - 2) clase += ' ancho';
    const estilo = resto % 3 === 1 && i === grupos.length - 1 ? ' style="grid-column: 1 / -1"' : '';
    const items = g.items.map(h => {
      const n = proyectos.filter(p => usa(p, h.nombre)).length;
      const textoEstado = estados[h.estado] || h.estado;
      // El punto de color se acompaña de texto oculto para lectores de pantalla.
      const punto = `<i class="estado estado-${esc(h.estado)}" title="${esc(textoEstado)}" aria-hidden="true"></i><span class="solo-lector">${esc(textoEstado)}: </span>`;
      return n
        ? `<li><button class="habilidad" type="button" data-tec="${esc(h.nombre)}" title="Ver los proyectos donde uso ${esc(h.nombre)}">${punto}${esc(h.nombre)}<small><span class="solo-lector">, proyectos: </span>${n}</small></button></li>`
        : `<li><span class="habilidad">${punto}${esc(h.nombre)}</span></li>`;
    }).join('');
    return `<div class="${clase}"${estilo}>
      <div class="grupo-cabeza"><h3>${esc(g.grupo)}</h3><span class="grupo-cuenta">${g.items.length}</span></div>
      <ul class="habilidades-lista">${items}</ul>
    </div>`;
  }).join('');
}

export function htmlCinta(datos) {
  const nombres = (datos.habilidades || []).flatMap(g => g.items.map(i => i.nombre));
  const una = nombres.map(n => `<span>${esc(n)}</span>`).join('');
  return una + una; // dos veces para que la cinta se repita sin corte
}

export function cifras(datos) {
  const proyectos = datos.proyectos || [];
  return {
    proyectos: proyectos.length,
    interactivos: proyectos.filter(p => p.interactivo).length,
    habilidades: (datos.habilidades || []).reduce((s, g) => s + g.items.length, 0)
  };
}

// ---------- perfil ----------
export function htmlEstudios(perfil) {
  return (perfil.estudios || []).map(e => `
    <div class="estudio">
      ${e.estado ? `<span class="est-estado">${esc(e.estado)}</span>` : ''}
      <h3>${esc(e.titulo)}</h3>
      <p class="est-lugar">${esc(e.lugar)}</p>
    </div>`).join('');
}

export function htmlContacto(perfil) {
  const botones = (perfil.enlaces || [])
    .filter(e => urlSegura(e.url))
    .map(e => `<a class="boton boton-borde iman" href="${esc(urlSegura(e.url))}" target="_blank" rel="noopener"><span>${esc(e.nombre)}</span>${ICONO.flecha}</a>`);
  const correo = correoSeguro(perfil.correo);
  if (correo) botones.unshift(`<a class="boton boton-lleno iman" href="mailto:${esc(correo)}"><span>Escríbeme</span>${ICONO.flecha}</a>`);
  return botones.join('');
}

export function iniciales(nombre) {
  const letras = String(nombre || '').split(/\s+/).filter(Boolean).map(w => w[0]).filter(c => /[A-ZÁÉÍÓÚÑ]/.test(c));
  return (letras[0] || '') + (letras[letras.length - 1] || '');
}
