// Portafolio · lógica principal.
// El contenido sale de data/portafolio.json: para agregar proyectos o habilidades, edita ese archivo.
import { dibujarCartel, prepararFuentes } from './carteles.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const tactil = window.matchMedia('(hover: none)').matches;
const SUAVE = [0.22, 1, 0.36, 1];

const ICONO = {
  flecha: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
  codigo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 7-5 5 5 5M16 7l5 5-5 5"/></svg>',
  cubo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/></svg>',
  cerrar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'
};

let M = null; // librería Motion (animaciones)

// ---------- utilidades de color ----------
function rgb(hex) {
  const n = parseInt(String(hex || '#8B3FD9').replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const mezcla = (hex, a, conBlanco = true) => {
  const [r, g, b] = rgb(hex);
  const f = c => Math.round(conBlanco ? c + (255 - c) * a : c * (1 - a));
  return `rgb(${f(r)}, ${f(g)}, ${f(b)})`;
};
const clave = s => String(s || '').trim().toLowerCase();

// ---------- carga ----------
async function cargarMotion() {
  if (reducir) return;
  try {
    M = await Promise.race([
      import('motion'),
      new Promise((_, no) => setTimeout(() => no(new Error('tiempo')), 4000))
    ]);
    document.documentElement.classList.add('con-motion');
  } catch { M = null; }
}

async function cargarDatos() {
  const r = await fetch('data/portafolio.json', { cache: 'no-cache' });
  if (!r.ok) throw new Error('No se pudo leer data/portafolio.json');
  return r.json();
}

// ---------- perfil ----------
function pintarPerfil(perfil) {
  $$('[data-perfil]').forEach(el => {
    const v = perfil[el.dataset.perfil];
    if (v) el.textContent = v;
  });
  document.title = `${perfil.nombre} · Portafolio`;
  const iniciales = perfil.nombre.split(/\s+/).filter(Boolean).map(w => w[0]).filter(c => /[A-ZÁÉÍÓÚÑ]/.test(c));
  $('.marca-logo').textContent = (iniciales[0] || '') + (iniciales[iniciales.length - 1] || '');
  const gh = (perfil.enlaces || []).find(e => /github/i.test(e.nombre));
  if (gh) $('#enlace-github').href = gh.url;

  $('#estudios').innerHTML = (perfil.estudios || []).map(e => `
    <div class="estudio">
      ${e.estado ? `<span class="est-estado">${esc(e.estado)}</span>` : ''}
      <h3>${esc(e.titulo)}</h3>
      <p class="est-lugar">${esc(e.lugar)}</p>
    </div>`).join('');

  const enlaces = [...(perfil.enlaces || [])];
  const botones = enlaces.map(e => `<a class="boton boton-borde iman" href="${esc(e.url)}" target="_blank" rel="noopener"><span>${esc(e.nombre)}</span>${ICONO.flecha}</a>`);
  if (perfil.correo) botones.unshift(`<a class="boton boton-lleno iman" href="mailto:${esc(perfil.correo)}"><span>Escríbeme</span>${ICONO.flecha}</a>`);
  $('#contacto-enlaces').innerHTML = botones.join('');
  $('#anio').textContent = new Date().getFullYear();
}

// ---------- proyectos ----------
const filtro = { tipo: 'todos', valor: '' };
let proyectos = [];

function tarjeta(p) {
  const art = document.createElement('article');
  art.className = 'tarjeta' + (p.destacado ? ' destacada' : '');
  art.dataset.id = p.id;
  art.style.setProperty('--c', p.color || '#8B3FD9');
  art.style.setProperty('--c-claro', mezcla(p.color, 0.86));
  art.style.setProperty('--c-texto', mezcla(p.color, 0.28, false));

  const titulo = esc(p.nombre);
  // Portada: mini video 3D si existe; si no, la imagen o un cartel dibujado.
  const medioInterno = p.portada
    ? `<video class="portada-video" muted loop playsinline preload="none" poster="${esc(p.portada)}.jpg" aria-label="Portada animada de ${titulo}"><source src="${esc(p.portada)}.mp4" type="video/mp4"></video>`
    : p.imagen
      ? `<img src="${esc(p.imagen)}" alt="Vista de ${titulo}" loading="lazy" decoding="async">`
      : '';
  const caja = p.portada ? 'tarjeta-plana' : (p.interactivo ? 'tarjeta-3d' : 'tarjeta-plana');
  const enlace = p.demo || p.repo;
  const medio = p.interactivo
    ? `<div class="tarjeta-medio" data-abrir role="button" tabindex="0" aria-label="Probar ${titulo} en 3D">
         <span class="insignia"><i>3D</i>Interactivo</span>
         <div class="${caja}">${medioInterno}</div>
       </div>`
    : enlace
      ? `<a class="tarjeta-medio" href="${esc(enlace)}" target="_blank" rel="noopener" aria-label="Abrir ${titulo}">
           <div class="${caja}">${medioInterno}</div>
         </a>`
      : `<div class="tarjeta-medio"><div class="${caja}">${medioInterno}</div></div>`;

  const detalles = (p.detalles || []).length
    ? `<ul class="tarjeta-detalles">${p.detalles.map(d => `<li>${esc(d)}</li>`).join('')}</ul>` : '';
  const chips = (p.tecnologias || []).map(t => `<span class="chip">${esc(t)}</span>`).join('');

  const acciones = [];
  if (p.interactivo && p.demo) acciones.push(`<button class="boton-peq lleno" type="button" data-abrir>${ICONO.cubo}Probar en 3D</button>`);
  if (p.demo) acciones.push(`<a class="boton-peq borde" href="${esc(p.demo)}" target="_blank" rel="noopener">${p.interactivo ? 'Sitio' : 'Visitar'}${ICONO.flecha}</a>`);
  if (p.repo) acciones.push(`<a class="boton-peq borde" href="${esc(p.repo)}" target="_blank" rel="noopener">${ICONO.codigo}Código</a>`);

  art.innerHTML = `
    ${medio}
    <div class="tarjeta-cuerpo">
      <p class="tarjeta-cat">${esc(p.categoria)}${p.anio ? ` · ${esc(p.anio)}` : ''}</p>
      <h3>${titulo}</h3>
      <p class="tarjeta-resumen">${esc(p.resumen)}</p>
      ${detalles}
      <div class="chips">${chips}</div>
      <div class="tarjeta-acciones">${acciones.join('')}</div>
    </div>`;

  if (!p.imagen && !p.portada) {
    const lienzo = dibujarCartel(p, { ancho: 960, alto: 600, conTitulo: false });
    lienzo.setAttribute('role', 'img');
    lienzo.setAttribute('aria-label', `Portada de ${p.nombre}`);
    $(p.interactivo ? '.tarjeta-3d' : '.tarjeta-plana', art).appendChild(lienzo);
  }

  $$('[data-abrir]', art).forEach(b => {
    b.addEventListener('click', () => abrirVisor(p));
    b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirVisor(p); } });
  });
  if (p.interactivo && !p.portada && !tactil) inclinarConPuntero($('.tarjeta-medio', art));
  const video = $('.portada-video', art);
  if (video) { observarVideo(video); portadaInteractiva($('.tarjeta-medio', art)); }
  return art;
}

// Los mini videos solo corren mientras se ven en pantalla.
// En iPhone el video tiene que ir silenciado y "en línea" para poder arrancar solo; si el
// teléfono lo bloquea (por ejemplo en modo de bajo consumo), arranca con el primer toque.
let vigiaVideos = null;
const videosEnPantalla = new Set();
let esperandoToque = false;
function reproducir(video) {
  const intento = video.play();
  if (intento && intento.catch) intento.catch(() => {
    if (esperandoToque) return;
    esperandoToque = true;
    const arrancar = () => {
      esperandoToque = false;
      videosEnPantalla.forEach(v => v.play().catch(() => {}));
    };
    document.addEventListener('touchend', arrancar, { once: true, passive: true });
    document.addEventListener('click', arrancar, { once: true });
  });
}
function observarVideo(video) {
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.setAttribute('webkit-playsinline', '');
  if (!('IntersectionObserver' in window)) { video.autoplay = true; reproducir(video); return; }
  vigiaVideos ??= new IntersectionObserver(entradas => {
    entradas.forEach(e => {
      if (e.isIntersecting) { videosEnPantalla.add(e.target); reproducir(e.target); }
      else { videosEnPantalla.delete(e.target); e.target.pause(); }
    });
  }, { threshold: 0.25 });
  vigiaVideos.observe(video);
}

// Portada interactiva: con el dedo (o el mouse) la portada gira en 3D mientras el video corre.
// Deslizar despacio la inclina y al soltar regresa con rebote; un deslizamiento rápido le da
// una vuelta completa. El gesto vertical se deja para bajar la página.
function portadaInteractiva(medio) {
  const caja = $('.tarjeta-plana', medio);
  const video = $('video', medio);
  let activo = false, decidido = false, horizontal = false, x0 = 0, y0 = 0, xa = 0, ta = 0, vx = 0, movido = 0, girando = false;
  const poner = (ry, rx, s = 0.94) => { caja.style.transform = `rotateY(${ry}deg) rotateX(${rx}deg) scale(${s})`; };
  const soltar = () => {
    if (girando) return;
    if (Math.abs(vx) > 0.55 && !reducir) { // vuelta completa
      girando = true;
      caja.style.transition = 'transform 1s cubic-bezier(.2,.8,.25,1)';
      poner(vx > 0 ? 360 : -360, 0, 1);
      caja.addEventListener('transitionend', function fin() {
        caja.removeEventListener('transitionend', fin);
        caja.style.transition = 'none';
        caja.style.transform = '';
        void caja.offsetWidth;
        caja.style.transition = '';
        girando = false;
      });
    } else {
      caja.style.transition = 'transform .9s cubic-bezier(.25,1.55,.4,1)';
      caja.style.transform = '';
    }
    medio.classList.remove('girando');
  };
  medio.addEventListener('pointerdown', e => {
    if (girando) return;
    activo = true; decidido = e.pointerType === 'mouse'; horizontal = decidido;
    x0 = xa = e.clientX; y0 = e.clientY; ta = performance.now(); vx = 0; movido = 0;
    if (video && video.paused) video.play().catch(() => {});
  });
  medio.addEventListener('pointermove', e => {
    const r = medio.getBoundingClientRect();
    if (!activo) {
      if (e.pointerType !== 'mouse' || girando) return;
      // con el mouse, la portada sigue al puntero sin necesidad de arrastrar
      const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      caja.style.transition = 'transform .25s ease-out';
      poner(px * 18, -py * 12, 0.97);
      return;
    }
    const dx = e.clientX - x0, dy = e.clientY - y0;
    if (!decidido) {
      if (Math.abs(dx) + Math.abs(dy) < 8) return;
      decidido = true; horizontal = Math.abs(dx) > Math.abs(dy);
      if (!horizontal) { activo = false; return; }
    }
    const ahora = performance.now();
    vx = (e.clientX - xa) / Math.max(1, ahora - ta);
    xa = e.clientX; ta = ahora;
    movido = Math.max(movido, Math.abs(dx));
    medio.classList.add('girando');
    caja.style.transition = 'none';
    poner(Math.max(-55, Math.min(55, dx * 0.35)), Math.max(-14, Math.min(14, -dy * 0.12)));
  });
  const terminar = () => { if (!activo) return; activo = false; if (movido > 0) soltar(); };
  medio.addEventListener('pointerup', terminar);
  medio.addEventListener('pointercancel', () => { activo = false; soltar(); });
  medio.addEventListener('pointerleave', e => {
    if (e.pointerType === 'mouse') { activo = false; caja.style.transition = ''; caja.style.transform = ''; }
  });
  // si se deslizó para girarla, no abrir el visor ni el enlace
  medio.addEventListener('click', e => {
    if (movido > 10) { e.preventDefault(); e.stopImmediatePropagation(); movido = 0; }
  }, true);
}

function inclinarConPuntero(medio) {
  const pieza = $('.tarjeta-3d', medio);
  medio.addEventListener('pointermove', e => {
    const r = medio.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    pieza.style.setProperty('--ry', `${x * 22}deg`);
    pieza.style.setProperty('--rx', `${4 - y * 14}deg`);
    pieza.style.setProperty('--brillo', `${x * 30}%`);
  });
  medio.addEventListener('pointerleave', () => {
    pieza.style.removeProperty('--ry');
    pieza.style.removeProperty('--rx');
    pieza.style.removeProperty('--brillo');
  });
}

// En el celular las tarjetas 3D giran un poco al bajar por la página.
function inclinarConDesplazamiento() {
  if (!tactil || reducir) return;
  let pendiente = false;
  const mover = () => {
    pendiente = false;
    const h = window.innerHeight;
    $$('.tarjeta:not(.oculta) .tarjeta-3d').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > h) return;
      const p = (r.top + r.height / 2) / h; // 0 arriba, 1 abajo
      el.style.setProperty('--ry', `${(p - 0.5) * -26}deg`);
      el.style.setProperty('--rx', `${4 + (p - 0.5) * 14}deg`);
    });
  };
  window.addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(mover); } }, { passive: true });
  mover();
}

function pintarFiltros(datos) {
  const caja = $('#filtros');
  const cats = (datos.categorias || []).filter(c => proyectos.some(p => p.categoria === c));
  proyectos.forEach(p => { if (p.categoria && !cats.includes(p.categoria)) cats.push(p.categoria); });
  const cuenta = f => proyectos.filter(f).length;
  const botones = [
    { tipo: 'todos', valor: '', texto: 'Todos', n: proyectos.length },
    { tipo: 'interactivos', valor: '', texto: 'Interactivos 3D', n: cuenta(p => p.interactivo) },
    ...cats.map(c => ({ tipo: 'categoria', valor: c, texto: c, n: cuenta(p => p.categoria === c) }))
  ];
  if (filtro.tipo === 'tec') botones.push({ tipo: 'tec', valor: filtro.valor, texto: filtro.valor, n: cuenta(p => usa(p, filtro.valor)), quitar: true });

  caja.innerHTML = botones.map(b => {
    const activo = b.tipo === filtro.tipo && b.valor === filtro.valor;
    return `<button class="filtro${activo ? ' activo' : ''}" role="tab" aria-selected="${activo}" data-tipo="${b.tipo}" data-valor="${esc(b.valor)}">
      ${esc(b.texto)}<small>${b.n}</small>${b.quitar ? ' ✕' : ''}</button>`;
  }).join('');
  $$('.filtro', caja).forEach(b => b.addEventListener('click', () => {
    if (b.dataset.tipo === 'tec' && filtro.tipo === 'tec') aplicarFiltro('todos', '');
    else aplicarFiltro(b.dataset.tipo, b.dataset.valor);
  }));
}

const usa = (p, tec) => (p.tecnologias || []).some(t => clave(t) === clave(tec));

function aplicarFiltro(tipo, valor, datos = window.__datos) {
  filtro.tipo = tipo; filtro.valor = valor;
  pintarFiltros(datos);
  const pasa = p =>
    tipo === 'todos' ? true :
    tipo === 'interactivos' ? p.interactivo :
    tipo === 'categoria' ? p.categoria === valor :
    usa(p, valor);
  const visibles = [];
  $$('#rejilla .tarjeta').forEach(el => {
    const p = proyectos.find(x => x.id === el.dataset.id);
    const ok = p && pasa(p);
    el.classList.toggle('oculta', !ok);
    el.classList.toggle('destacada', ok && tipo === 'todos' && !!p.destacado);
    if (ok) visibles.push(el);
  });
  if (M) {
    M.animate(visibles, { opacity: [0, 1], transform: ['translateY(24px) scale(0.98)', 'translateY(0px) scale(1)'] },
      { duration: 0.7, delay: M.stagger(0.05), ease: SUAVE });
  } else {
    visibles.forEach(el => { el.style.opacity = 1; });
  }
}

// ---------- habilidades ----------
function pintarHabilidades(datos) {
  const estados = datos.estados || {};
  const usados = new Set((datos.habilidades || []).flatMap(g => g.items.map(i => i.estado)));
  $('#leyenda').innerHTML = Object.entries(estados)
    .filter(([k]) => usados.has(k))
    .map(([k, v]) => `<span><i class="estado estado-${esc(k)}"></i>${esc(v)}</span>`).join('');

  const grupos = datos.habilidades || [];
  const resto = grupos.length - 2;
  $('#bento').innerHTML = grupos.map((g, i) => {
    let clase = 'grupo';
    if (i < 2) clase += ' ancho';
    else if (resto % 3 === 2 && i >= grupos.length - 2) clase += ' ancho';
    const estilo = resto % 3 === 1 && i === grupos.length - 1 ? ' style="grid-column: 1 / -1"' : '';
    const items = g.items.map(h => {
      const n = proyectos.filter(p => usa(p, h.nombre)).length;
      const punto = `<i class="estado estado-${esc(h.estado)}" title="${esc(estados[h.estado] || h.estado)}"></i>`;
      return n
        ? `<li><button class="habilidad" type="button" data-tec="${esc(h.nombre)}" title="Ver los proyectos donde uso ${esc(h.nombre)}">${punto}${esc(h.nombre)}<small>${n}</small></button></li>`
        : `<li><span class="habilidad">${punto}${esc(h.nombre)}</span></li>`;
    }).join('');
    return `<div class="${clase}"${estilo}>
      <div class="grupo-cabeza"><h3>${esc(g.grupo)}</h3><span class="grupo-cuenta">${g.items.length}</span></div>
      <ul class="habilidades-lista">${items}</ul>
    </div>`;
  }).join('');

  $$('#bento [data-tec]').forEach(b => b.addEventListener('click', () => {
    aplicarFiltro('tec', b.dataset.tec);
    $('#proyectos').scrollIntoView({ behavior: reducir ? 'auto' : 'smooth' });
  }));

  // cinta con lo que uso y lo que aprendo
  const nombres = grupos.flatMap(g => g.items.map(i => i.nombre));
  const una = nombres.map(n => `<span>${esc(n)}</span>`).join('');
  $('#cinta').innerHTML = una + una;
}

// ---------- cifras ----------
function pintarCifras(datos) {
  const valores = {
    proyectos: proyectos.length,
    interactivos: proyectos.filter(p => p.interactivo).length,
    habilidades: (datos.habilidades || []).reduce((s, g) => s + g.items.length, 0)
  };
  $$('[data-cifra]').forEach(el => {
    const fin = valores[el.dataset.cifra] || 0;
    if (M) M.animate(0, fin, { duration: 1.6, delay: 0.8, ease: SUAVE, onUpdate: v => { el.textContent = Math.round(v); } });
    else el.textContent = fin;
  });
}

// ---------- visor 3D ----------
const visor = {
  p: null, abierto: false, usando: false, vista: 'celular',
  rx: 0, ry: 0, f: 1, vrx: 0, vry: 0, vf: 0,
  trx: 0, try_: 0, tf: 1, escala: 1, bucle: 0, arrastre: null, enfoqueAntes: null
};

const DIMENSION = { celular: [390, 800], escritorio: [1280, 820] };

function ajustarEscala() {
  const caja = $('#visor-escenario').getBoundingClientRect();
  const [w, h] = DIMENSION[visor.vista];
  visor.escala = Math.min((caja.width - 32) / w, (caja.height - 24) / h, 1);
}

function reposo() {
  if (visor.usando) { visor.trx = 0; visor.try_ = 0; }
  else { visor.trx = 7; visor.try_ = visor.vista === 'celular' ? -18 : -12; }
  visor.tf = 1;
}

function pintarDispositivo() {
  const d = $('#dispositivo');
  d.style.transform = `scale(${(visor.escala * visor.f).toFixed(4)}) rotateX(${visor.rx.toFixed(3)}deg) rotateY(${visor.ry.toFixed(3)}deg)`;
}

function cuadroVisor() {
  if (!visor.abierto) { visor.bucle = 0; return; }
  const dt = 1 / 60, k = 140, amort = 17;
  if (!visor.arrastre) {
    for (const [v, vel, t] of [['rx', 'vrx', 'trx'], ['ry', 'vry', 'try_'], ['f', 'vf', 'tf']]) {
      const a = -k * (visor[v] - visor[t]) - amort * visor[vel];
      visor[vel] += a * dt;
      visor[v] += visor[vel] * dt;
    }
  }
  pintarDispositivo();
  visor.bucle = requestAnimationFrame(cuadroVisor);
}

function ponerVista(vista) {
  visor.vista = vista;
  $('#dispositivo').dataset.vista = vista;
  $$('.interruptor button').forEach(b => {
    const on = b.dataset.vista === vista;
    b.classList.toggle('activo', on);
    b.setAttribute('aria-pressed', on);
  });
  ajustarEscala();
  visor.f = 0.9;
  reposo();
}

function usarPantalla() {
  visor.usando = true;
  $('.pantalla-velo')?.remove();
  $('#visor-pista').textContent = 'Ya puedes usarlo · arrastra fuera de la pantalla para girarlo';
  reposo();
}

function abrirVisor(p) {
  if (!p.demo) return;
  visor.p = p;
  visor.usando = false;
  visor.enfoqueAntes = document.activeElement;
  $('#visor-cat').textContent = p.categoria || '';
  $('#visor-titulo').textContent = p.nombre;
  $('#visor-abrir').href = p.demo;
  $('#visor-pista').textContent = 'Arrastra para girarlo en 3D · toca la pantalla para usarlo';

  const pantalla = $('#pantalla');
  pantalla.innerHTML = `<div class="pantalla-carga"><span></span>Cargando ${esc(p.nombre)}…</div>
    <iframe src="${esc(p.demo)}" title="${esc(p.nombre)}" allow="fullscreen; clipboard-write" referrerpolicy="no-referrer-when-downgrade"></iframe>
    <button class="pantalla-velo" type="button" aria-label="Usar ${esc(p.nombre)} aquí"><span>Toca para usarlo</span></button>`;
  const marco = $('iframe', pantalla);
  $('.pantalla-velo', pantalla).addEventListener('click', usarPantalla);
  marco.addEventListener('load', () => $('.pantalla-carga', pantalla)?.remove(), { once: true });
  setTimeout(() => {
    const carga = $('.pantalla-carga', pantalla);
    if (carga && visor.p === p) carga.insertAdjacentHTML('beforeend', `<a class="boton-peq borde" href="${esc(p.demo)}" target="_blank" rel="noopener">¿No carga? Ábrelo aquí${ICONO.flecha}</a>`);
  }, 6000);

  $('#visor').hidden = false;
  document.documentElement.style.overflow = 'hidden';
  visor.abierto = true;
  ponerVista(window.innerWidth < 760 ? 'celular' : 'escritorio');
  // entrada: llega girado desde un lado
  visor.rx = 24; visor.ry = -48; visor.f = 0.7; visor.vrx = visor.vry = visor.vf = 0;
  reposo();
  if (M) M.animate('.visor-caja', { opacity: [0, 1], transform: ['translateY(30px) scale(0.98)', 'translateY(0px) scale(1)'] }, { duration: 0.6, ease: SUAVE });
  if (!visor.bucle) visor.bucle = requestAnimationFrame(cuadroVisor);
  $('.visor-botones [data-cerrar]').focus({ preventScroll: true });
}

function cerrarVisor() {
  if (!visor.abierto) return;
  visor.trx = 18; visor.try_ = 40; visor.tf = 0.75;
  const fin = () => {
    visor.abierto = false;
    $('#visor').hidden = true;
    $('#pantalla').innerHTML = '';
    document.documentElement.style.overflow = '';
    visor.enfoqueAntes?.focus?.({ preventScroll: true });
  };
  if (M) M.animate('.visor-caja', { opacity: [1, 0], transform: ['scale(1)', 'scale(0.97)'] }, { duration: 0.3, ease: SUAVE }).then(fin);
  else fin();
}

function prepararVisor() {
  $$('#visor [data-cerrar]').forEach(b => b.addEventListener('click', cerrarVisor));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarVisor(); });
  $$('.interruptor button').forEach(b => b.addEventListener('click', () => ponerVista(b.dataset.vista)));
  window.addEventListener('resize', () => { if (visor.abierto) ajustarEscala(); });

  const escenario = $('#visor-escenario');
  escenario.addEventListener('pointerdown', e => {
    visor.arrastre = { x: e.clientX, y: e.clientY, rx: visor.rx, ry: visor.ry, movido: 0, velo: !!e.target.closest('.pantalla-velo') };
    visor.vrx = visor.vry = 0;
    escenario.setPointerCapture(e.pointerId);
    escenario.classList.add('arrastrando');
  });
  escenario.addEventListener('pointermove', e => {
    const a = visor.arrastre;
    if (!a) return;
    const dx = e.clientX - a.x, dy = e.clientY - a.y;
    a.movido = Math.max(a.movido, Math.abs(dx) + Math.abs(dy));
    visor.ry = Math.max(-70, Math.min(70, a.ry + dx * 0.3));
    visor.rx = Math.max(-40, Math.min(40, a.rx - dy * 0.2));
  });
  const soltar = () => {
    const a = visor.arrastre;
    if (!a) return;
    visor.arrastre = null;
    escenario.classList.remove('arrastrando');
    if (a.movido < 8 && a.velo) usarPantalla();
    reposo();
  };
  escenario.addEventListener('pointerup', soltar);
  escenario.addEventListener('pointercancel', soltar);
}

// ---------- galería 3D de la portada ----------
async function prepararGaleria() {
  const escena = $('#escena');
  const lista = proyectos.filter(p => p.interactivo && p.demo);
  const nombre = $('#escena-nombre');
  const respaldo = () => {
    escena.classList.add('sin-3d');
    const foto = p => p.portada ? p.portada + '.jpg' : p.imagen;
    const conImagen = proyectos.filter(foto).slice(0, 4);
    escena.insertAdjacentHTML('beforeend', `<div class="escena-respaldo">${conImagen.map(p => `<img src="${esc(foto(p))}" alt="${esc(p.nombre)}">`).join('')}</div>`);
  };
  if (!lista.length) { respaldo(); return; }
  try {
    const { crearGaleria } = await import('./galeria3d.js');
    await crearGaleria({
      canvas: $('#galeria3d'),
      proyectos: lista,
      alElegir: p => abrirVisor(p),
      alCambiar: (p, i) => {
        nombre.innerHTML = `<span>${String(i + 1).padStart(2, '0')} / ${String(lista.length).padStart(2, '0')}</span><b>${esc(p.nombre)}</b>`;
        if (M) M.animate(nombre, { opacity: [0, 1], transform: ['translateY(8px)', 'translateY(0px)'] }, { duration: 0.5, ease: SUAVE });
      }
    });
  } catch (err) {
    console.warn('La vista 3D no está disponible:', err);
    respaldo();
  }
}

// ---------- animaciones de la página ----------
function animarPagina() {
  // barra de progreso al bajar
  const barra = $('.progreso i');
  const progreso = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    barra.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  };
  window.addEventListener('scroll', progreso, { passive: true });
  progreso();

  // menú: marcar la sección visible
  const enlaces = $$('.menu a');
  const io = new IntersectionObserver(entradas => {
    entradas.forEach(e => {
      if (e.isIntersecting) enlaces.forEach(a => a.classList.toggle('activo', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => io.observe(s));

  // botones con efecto imán (solo con mouse)
  if (!tactil && !reducir) {
    $$('.iman').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.32}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  if (!M) return;
  const { animate, inView, stagger } = M;

  animate('.titular .linea > span', { transform: ['translateY(105%)', 'translateY(0%)'] },
    { duration: 1.1, delay: stagger(0.09, { startDelay: 0.1 }), ease: SUAVE });
  animate('.portada .revelar', { opacity: [0, 1], transform: ['translateY(18px)', 'translateY(0px)'] },
    { duration: 0.9, delay: stagger(0.08, { startDelay: 0.45 }), ease: SUAVE });
  animate('#escena', { opacity: [0, 1], transform: ['translateY(30px) scale(0.97)', 'translateY(0px) scale(1)'] },
    { duration: 1.4, delay: 0.3, ease: SUAVE });

  inView('.seccion-cabeza', el => {
    animate(el.children, { opacity: [0, 1], transform: ['translateY(30px)', 'translateY(0px)'] },
      { duration: 0.9, delay: stagger(0.08), ease: SUAVE });
  }, { amount: 0.3 });

  // tarjetas y grupos: aparecen en cascada según entran a la vista
  let lote = 0, reinicio = 0;
  const revelar = el => {
    const retraso = (lote++) * 0.07;
    cancelAnimationFrame(reinicio);
    reinicio = requestAnimationFrame(() => { lote = 0; });
    animate(el, { opacity: [0, 1], transform: ['translateY(40px) scale(0.98)', 'translateY(0px) scale(1)'] },
      { duration: 0.9, delay: retraso, ease: SUAVE });
  };
  inView('.tarjeta', revelar, { amount: 0.12 });
  inView('.grupo', revelar, { amount: 0.15 });
  inView('.estudios, .contacto', revelar, { amount: 0.2 });
}

// ---------- inicio ----------
async function iniciar() {
  const [datos] = await Promise.all([
    cargarDatos().catch(err => { console.error(err); return null; }),
    cargarMotion(),
    prepararFuentes()
  ]);
  if (!datos) {
    document.documentElement.classList.remove('con-motion');
    $('#rejilla').innerHTML = '<p>No pude leer <code>data/portafolio.json</code>. Abre el sitio desde GitHub Pages o con un servidor local (lee el README).</p>';
    return;
  }
  window.__datos = datos;
  proyectos = datos.proyectos || [];

  pintarPerfil(datos.perfil || {});
  const rejilla = $('#rejilla');
  proyectos.forEach(p => rejilla.appendChild(tarjeta(p)));
  pintarFiltros(datos);
  pintarHabilidades(datos);
  pintarCifras(datos);
  prepararVisor();
  inclinarConDesplazamiento();
  animarPagina();
  prepararGaleria();
}

iniciar();
