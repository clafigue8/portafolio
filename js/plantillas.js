// Plantillas: convierten los datos de data/portafolio.json en HTML (texto).
// Las usan dos lugares:
//   1. herramientas/construir.mjs, para escribir el contenido dentro del HTML publicado
//      (así lo leen buscadores, vistas previas de enlaces y quien no tiene JavaScript);
//   2. js/app.js, que vuelve a pintar lo mismo en el navegador y le agrega la interactividad.
// No usan `window` ni `document`: son funciones puras de datos → texto.
import { esc, urlSegura, correoSeguro, telefonoSeguro, clave, mezcla, aCss, textoLegible } from './utilidades.js';

export const ICONO = {
  flecha: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
  codigo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 7-5 5 5 5M16 7l5 5-5 5"/></svg>',
  cubo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/></svg>',
  cerrar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'
};

/** Proyectos de la lista principal (todos menos los marcados con "grupo": "otros"). */
export const principales = datos => (datos.proyectos || []).filter(p => p.grupo !== 'otros');
/** Proyectos que van en la lista corta "Otros proyectos". */
export const otros = datos => (datos.proyectos || []).filter(p => p.grupo === 'otros');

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
      ${p.validacion ? htmlInsignia(p.validacion.nivel) : ''}
      ${detalles}
      ${p.nota ? `<p class="tarjeta-nota">${esc(p.nota)}</p>` : ''}
      <div class="chips">${chips}</div>
      <div class="tarjeta-acciones">${acciones.join('')}</div>
    </div>
  </article>`;
}

/** Categorías que tienen al menos un proyecto, en el orden de la lista y luego las nuevas. */
export function categoriasUsadas(datos) {
  const proyectos = principales(datos);
  const cats = (datos.categorias || []).filter(c => proyectos.some(p => p.categoria === c));
  proyectos.forEach(p => { if (p.categoria && !cats.includes(p.categoria)) cats.push(p.categoria); });
  return cats;
}

export function htmlFiltros(datos, filtro = { tipo: 'todos', valor: '' }) {
  const proyectos = principales(datos);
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

// ---------- simulaciones: niveles de validación ----------
// La escala es la misma para todas las simulaciones. Un nivel solo se sube cuando existen las
// pruebas que lo respaldan (ver docs/simulaciones.md).
export const NIVELES = [
  { n: 1, nombre: 'Ilustrativa', texto: 'Muestra la idea. No tiene pruebas automáticas.' },
  { n: 2, nombre: 'Con pruebas de coherencia', texto: 'Pruebas automáticas de física y matemática que pasan.' },
  { n: 3, nombre: 'Comparada con referencia', texto: 'Coincide con resultados publicados, con el error medido.' },
  { n: 4, nombre: 'Validada con mediciones', texto: 'Comparada con datos reales medidos.' }
];
const nivel = n => NIVELES.find(x => x.n === n) || NIVELES[0];

/** Medidor de 4 segmentos con el nivel escrito (el color nunca va solo). */
export function htmlInsignia(n) {
  const nv = nivel(n);
  const segmentos = NIVELES.map(x => `<i${x.n <= nv.n ? ' class="lleno"' : ''}></i>`).join('');
  return `<p class="validacion" data-nivel="${nv.n}"><span class="validacion-medidor" aria-hidden="true">${segmentos}</span>Nivel ${nv.n} de 4 · ${esc(nv.nombre)}</p>`;
}

export function htmlEscala() {
  return NIVELES.map(x => `<li><strong>${x.n} · ${esc(x.nombre)}</strong><span>${esc(x.texto)}</span></li>`).join('');
}

/** Ficha técnica de cada proyecto que tiene "validacion". */
export function htmlFichas(datos) {
  return (datos.proyectos || []).filter(p => p.validacion).map(p => {
    const v = p.validacion;
    const demo = urlSegura(p.demo), repo = urlSegura(p.repo), pruebas = urlSegura(v.enlacePruebas);
    const estilo = `--c: ${esc(p.color || '#8B3FD9')}; --c-claro: ${mezcla(p.color, 0.86)}; --c-texto: ${aCss(textoLegible(p.color))}`;
    const filas = [['Modelo', v.modelo], ['Pruebas', v.pruebas], ['Límites', v.limites]]
      .filter(([, t]) => t).map(([k, t]) => `<div><dt>${k}</dt><dd>${esc(t)}</dd></div>`).join('');
    const acciones = [];
    if (p.interactivo && demo) acciones.push(`<button class="boton-peq lleno" type="button" data-abrir>${ICONO.cubo}Probar</button>`);
    if (repo) acciones.push(`<a class="boton-peq borde" href="${esc(repo)}" target="_blank" rel="noopener">${ICONO.codigo}Código</a>`);
    if (pruebas) acciones.push(`<a class="boton-peq borde" href="${esc(pruebas)}" target="_blank" rel="noopener">Ver las pruebas${ICONO.flecha}</a>`);
    return `<article class="ficha" data-id="${esc(p.id)}" style="${estilo}">
      <p class="tarjeta-cat">${esc(p.categoria)}${p.anio ? ` · ${esc(p.anio)}` : ''}</p>
      <h3>${esc(p.nombre)}</h3>
      ${htmlInsignia(v.nivel)}
      <dl class="ficha-datos">${filas}</dl>
      <div class="tarjeta-acciones">${acciones.join('')}</div>
    </article>`;
  }).join('');
}

// ---------- habilidades ----------
// Se agrupan por nivel (no por área), para que se distinga lo que ya uso de lo que aprendo.
// Cada columna toma los estados de data/portafolio.json; los grupos con "tipo": "idiomas" van
// en la sección de formación.
const COLUMNAS = [
  { estado: 'uso', titulo: 'Tecnologías aplicadas' },
  { estado: 'practicando', titulo: 'En práctica' },
  { estado: 'aprendiendo', titulo: 'En aprendizaje' }
];

const gruposTecnicos = datos => (datos.habilidades || []).filter(g => g.tipo !== 'idiomas');

function htmlHabilidad(h, datos) {
  const n = principales(datos).filter(p => usa(p, h.nombre)).length;
  return n
    ? `<li><button class="habilidad" type="button" data-tec="${esc(h.nombre)}" title="Ver los proyectos donde uso ${esc(h.nombre)}">${esc(h.nombre)}<small><span class="solo-lector">, proyectos: </span>${n}</small></button></li>`
    : `<li><span class="habilidad">${esc(h.nombre)}</span></li>`;
}

export function htmlNiveles(datos) {
  const estados = datos.estados || {};
  const grupos = gruposTecnicos(datos);
  const columnas = [...COLUMNAS];
  // Un estado nuevo que agregues en "estados" aparece como columna propia.
  Object.keys(estados).forEach(k => {
    if (k !== 'nativo' && !columnas.some(c => c.estado === k)) columnas.push({ estado: k, titulo: estados[k] });
  });
  const html = [];
  const fundamentos = (datos.fundamentos || []).filter(Boolean);
  if (fundamentos.length) {
    html.push(`<div class="grupo nivel-col">
      <div class="grupo-cabeza"><h3>Fundamentos académicos</h3><span class="grupo-cuenta">${fundamentos.length}</span></div>
      <ul class="habilidades-lista">${fundamentos.map(f => `<li><span class="habilidad">${esc(f)}</span></li>`).join('')}</ul>
    </div>`);
  }
  for (const c of columnas) {
    const areas = grupos.map(g => ({ grupo: g.grupo, items: (g.items || []).filter(h => h.estado === c.estado) }))
      .filter(a => a.items.length);
    if (!areas.length) continue;
    const total = areas.reduce((s, a) => s + a.items.length, 0);
    // Una columna con muchas habilidades ocupa doble ancho y reparte sus áreas en dos.
    const amplia = total > 12 ? ' amplia' : '';
    html.push(`<div class="grupo nivel-col${amplia}" data-estado="${esc(c.estado)}">
      <div class="grupo-cabeza"><h3><i class="estado estado-${esc(c.estado)}" aria-hidden="true"></i>${esc(c.titulo)}</h3><span class="grupo-cuenta">${total}</span></div>
      <div class="nivel-areas">${areas.map(a => `<div class="nivel-bloque"><h4 class="nivel-area">${esc(a.grupo)}</h4><ul class="habilidades-lista">${a.items.map(h => htmlHabilidad(h, datos)).join('')}</ul></div>`).join('')}</div>
    </div>`);
  }
  return html.join('');
}

export function htmlCinta(datos) {
  const nombres = gruposTecnicos(datos).flatMap(g => g.items.map(i => i.nombre));
  const una = nombres.map(n => `<span>${esc(n)}</span>`).join('');
  return una + una; // dos veces para que la cinta se repita sin corte
}

export function cifras(datos) {
  const proyectos = principales(datos);
  return {
    proyectos: proyectos.length,
    interactivos: proyectos.filter(p => p.interactivo).length,
    simulaciones: (datos.proyectos || []).filter(p => p.validacion).length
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

export function htmlIntereses(perfil) {
  return (perfil.intereses || []).filter(Boolean).map(i => `<li class="chip">${esc(i)}</li>`).join('');
}

export function htmlIdiomas(datos) {
  const estados = datos.estados || {};
  return (datos.habilidades || []).filter(g => g.tipo === 'idiomas')
    .flatMap(g => g.items)
    .map(h => `<li><strong>${esc(h.nombre)}</strong> <span>${esc(estados[h.estado] || h.estado)}</span></li>`).join('');
}

export function htmlOtros(datos) {
  return otros(datos).map(p => {
    const enlace = urlSegura(p.demo) || urlSegura(p.repo);
    const nombre = enlace ? `<a href="${esc(enlace)}" target="_blank" rel="noopener">${esc(p.nombre)}${ICONO.flecha}</a>` : esc(p.nombre);
    return `<li><span class="otros-cat">${esc(p.categoria)}</span><h3>${nombre}</h3><p>${esc(p.resumen)}</p></li>`;
  }).join('');
}

export function htmlContacto(perfil) {
  const botones = (perfil.enlaces || [])
    .filter(e => urlSegura(e.url))
    .map(e => `<a class="boton boton-borde iman" href="${esc(urlSegura(e.url))}" target="_blank" rel="noopener"><span>${esc(e.nombre)}</span>${ICONO.flecha}</a>`);
  const correo = correoSeguro(perfil.correo);
  if (correo) botones.unshift(`<a class="boton boton-lleno iman" href="mailto:${esc(correo)}"><span>Escríbeme</span>${ICONO.flecha}</a>`);
  return botones.join('');
}

/** Correo y teléfono escritos, para poder copiarlos (los botones solo abren la app). */
export function htmlContactoDatos(perfil) {
  const partes = [];
  const correo = correoSeguro(perfil.correo);
  if (correo) partes.push(`<li><span>Correo</span><a href="mailto:${esc(correo)}">${esc(correo)}</a></li>`);
  const tel = telefonoSeguro(perfil.telefono);
  if (tel) partes.push(`<li><span>Teléfono</span><a href="tel:${esc(tel)}">${esc(String(perfil.telefono).trim())}</a></li>`);
  return partes.join('');
}

/** Textos del perfil para los elementos con data-perfil. Si falta "propuesta", usa la presentación. */
export function textosPerfil(perfil) {
  return { ...perfil, propuesta: perfil.propuesta || perfil.presentacion };
}

export function iniciales(nombre) {
  const letras = String(nombre || '').split(/\s+/).filter(Boolean).map(w => w[0]).filter(c => /[A-ZÁÉÍÓÚÑ]/.test(c));
  return (letras[0] || '') + (letras[letras.length - 1] || '');
}
