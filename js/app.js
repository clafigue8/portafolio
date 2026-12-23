// Portafolio · lógica principal.
// El contenido sale de data/portafolio.json: para agregar proyectos o habilidades, edita ese archivo.
import { dibujarCartel, prepararFuentes } from './carteles.js';
import { esc, urlSegura } from './utilidades.js';
import {
  ICONO, usa, htmlTarjeta, htmlFiltros, htmlNiveles, htmlCinta, htmlFichas, htmlEscala,
  cifras, htmlEstudios, htmlIntereses, htmlIdiomas, htmlOtros, htmlContacto, htmlContactoDatos, iniciales,
  principales, otros, textosPerfil
} from './plantillas.js';
import { abrirDialogo, cerrarDialogo } from './dialogo.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const tactil = window.matchMedia('(hover: none)').matches;
const SUAVE = [0.22, 1, 0.36, 1];

let M = null; // librería Motion (animaciones)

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
function pintarPerfil(perfil, datos) {
  const textos = textosPerfil(perfil);
  $$('[data-perfil]').forEach(el => {
    const v = textos[el.dataset.perfil];
    if (v) el.textContent = v;
  });
  document.title = `${perfil.nombre} · Portafolio`;
  $('.marca-logo').textContent = iniciales(perfil.nombre);
  const gh = (perfil.enlaces || []).find(e => /github/i.test(e.nombre));
  if (gh && urlSegura(gh.url)) $('#enlace-github').href = urlSegura(gh.url);
  $('#estudios').innerHTML = htmlEstudios(perfil);
  $('#intereses').innerHTML = htmlIntereses(perfil);
  $('#idiomas').innerHTML = htmlIdiomas(datos);
  $('#contacto-enlaces').innerHTML = htmlContacto(perfil);
  $('#contacto-datos').innerHTML = htmlContactoDatos(perfil);
  $('#anio').textContent = new Date().getFullYear();
}

// ---------- proyectos ----------
const filtro = { tipo: 'todos', valor: '' };
let proyectos = [];

// El HTML de cada tarjeta sale de plantillas.js; aquí solo se le agrega lo interactivo.
function prepararTarjeta(art, p) {
  const medio = $('.tarjeta-medio', art);
  if (!p.imagen && !p.portada) {
    const lienzo = dibujarCartel(p, { ancho: 960, alto: 600, conTitulo: false });
    lienzo.setAttribute('role', 'img');
    lienzo.setAttribute('aria-label', `Portada de ${p.nombre}`);
    $(p.interactivo ? '.tarjeta-3d' : '.tarjeta-plana', art).appendChild(lienzo);
  }
  $$('[data-elegir]', art).forEach(b => {
    b.addEventListener('click', () => elegirAccion(p));
    b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); elegirAccion(p); } });
  });
  $$('[data-abrir]', art).forEach(b => b.addEventListener('click', () => abrirVisor(p)));
  if (p.interactivo && !p.portada && !tactil) inclinarConPuntero(medio);
  const video = $('.portada-video', art);
  if (video) observarVideo(video);
}

function pintarProyectos() {
  const rejilla = $('#rejilla');
  rejilla.innerHTML = proyectos.map(htmlTarjeta).join('');
  $$('.tarjeta', rejilla).forEach(art => {
    const p = proyectos.find(x => x.id === art.dataset.id);
    if (p) prepararTarjeta(art, p);
  });
  $('#otros').innerHTML = htmlOtros(window.__datos);
  $('#otros-bloque').hidden = !otros(window.__datos).length;
}

// ---------- simulaciones ----------
function pintarSimulaciones(datos) {
  $('#fichas').innerHTML = htmlFichas(datos);
  $('#escala').innerHTML = htmlEscala();
  $$('#fichas .ficha').forEach(art => {
    const p = (datos.proyectos || []).find(x => x.id === art.dataset.id);
    if (p) $$('[data-abrir]', art).forEach(b => b.addEventListener('click', () => abrirVisor(p)));
  });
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
  caja.innerHTML = htmlFiltros(datos, filtro);
  $$('.filtro', caja).forEach(b => b.addEventListener('click', () => {
    if (b.dataset.tipo === 'tec' && filtro.tipo === 'tec') aplicarFiltro('todos', '');
    else aplicarFiltro(b.dataset.tipo, b.dataset.valor);
  }));
}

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
  $('#niveles').innerHTML = htmlNiveles(datos);
  $$('#niveles [data-tec]').forEach(b => b.addEventListener('click', () => {
    aplicarFiltro('tec', b.dataset.tec);
    $('#proyectos').scrollIntoView({ behavior: reducir ? 'auto' : 'smooth' });
  }));
  $('#cinta').innerHTML = htmlCinta(datos);
}

// ---------- cifras ----------
function pintarCifras(datos) {
  const valores = cifras(datos);
  $$('[data-cifra]').forEach(el => {
    const fin = valores[el.dataset.cifra] || 0;
    if (M) M.animate(0, fin, { duration: 1.6, delay: 0.8, ease: SUAVE, onUpdate: v => { el.textContent = Math.round(v); } });
    else el.textContent = fin;
  });
}

// ---------- elegir: ver simulación o ir al sitio ----------
let enfoqueAntesElegir = null;
function elegirAccion(p) {
  const demo = urlSegura(p.demo);
  if (!demo) { const repo = urlSegura(p.repo); if (repo) window.open(repo, '_blank', 'noopener'); return; }
  enfoqueAntesElegir = document.activeElement;
  $('#elegir-titulo').textContent = p.nombre;
  const sim = $('#elegir-simulacion');
  sim.innerHTML = `${ICONO.cubo}${p.interactivo ? 'Ver simulación en 3D' : 'Ver vista previa'}`;
  sim.onclick = () => { cerrarElegir(false); abrirVisor(p); };
  const ir = $('#elegir-sitio');
  ir.href = demo;
  ir.innerHTML = `Ir al sitio${ICONO.flecha}`;
  ir.onclick = () => cerrarElegir(false);
  abrirDialogo($('#elegir'));
  if (M) M.animate('.elegir-caja', { opacity: [0, 1], transform: ['translateY(24px)', 'translateY(0px)'] }, { duration: 0.35, ease: SUAVE });
  sim.focus();
}
function cerrarElegir(devolver = true) {
  cerrarDialogo($('#elegir'));
  if (devolver && enfoqueAntesElegir) enfoqueAntesElegir.focus();
}
document.addEventListener('click', e => { if (e.target.closest('[data-cerrar-elegir]')) cerrarElegir(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#elegir').hidden) cerrarElegir(); });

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
  const demo = urlSegura(p.demo);
  if (!demo) return;
  visor.p = p;
  visor.usando = false;
  visor.enfoqueAntes = document.activeElement;
  $('#visor-cat').textContent = p.categoria || '';
  $('#visor-titulo').textContent = p.nombre;
  $('#visor-abrir').href = demo;
  $('#visor-pista').textContent = 'Arrastra para girarlo en 3D · toca la pantalla para usarlo';

  const pantalla = $('#pantalla');
  pantalla.innerHTML = `<div class="pantalla-carga"><span></span>Cargando ${esc(p.nombre)}…</div>
    <iframe src="${esc(demo)}" title="${esc(p.nombre)}" allow="fullscreen; clipboard-write" referrerpolicy="no-referrer-when-downgrade"></iframe>
    <button class="pantalla-velo" type="button" aria-label="Usar ${esc(p.nombre)} aquí"><span>Toca para usarlo</span></button>`;
  const marco = $('iframe', pantalla);
  $('.pantalla-velo', pantalla).addEventListener('click', usarPantalla);
  marco.addEventListener('load', () => $('.pantalla-carga', pantalla)?.remove(), { once: true });
  setTimeout(() => {
    const carga = $('.pantalla-carga', pantalla);
    if (carga && visor.p === p) carga.insertAdjacentHTML('beforeend', `<a class="boton-peq borde" href="${esc(demo)}" target="_blank" rel="noopener">¿No carga? Ábrelo aquí${ICONO.flecha}</a>`);
  }, 6000);

  abrirDialogo($('#visor'));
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
    cerrarDialogo($('#visor'));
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
      alElegir: p => elegirAccion(p),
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
  const menu = $('.menu');
  const enlaces = $$('a', menu);
  const io = new IntersectionObserver(entradas => {
    entradas.forEach(e => {
      if (!e.isIntersecting) return;
      enlaces.forEach(a => {
        const activo = a.getAttribute('href') === '#' + e.target.id;
        a.classList.toggle('activo', activo);
        // En celular el menú se desplaza de lado: mantener visible el enlace activo.
        if (activo && menu.scrollWidth > menu.clientWidth) {
          menu.scrollTo({ left: a.offsetLeft - (menu.clientWidth - a.offsetWidth) / 2, behavior: reducir ? 'auto' : 'smooth' });
        }
      });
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
    // Motion no acepta HTMLCollection: hay que pasarle una lista normal.
    animate([...el.children], { opacity: [0, 1], transform: ['translateY(30px)', 'translateY(0px)'] },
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
  inView('.ficha, .escala, .estudios, .formacion-lado, .perfil, .contacto', revelar, { amount: 0.2 });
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
  proyectos = principales(datos);

  pintarPerfil(datos.perfil || {}, datos);
  pintarProyectos();
  pintarFiltros(datos);
  pintarSimulaciones(datos);
  pintarHabilidades(datos);
  pintarCifras(datos);
  prepararVisor();
  inclinarConDesplazamiento();
  animarPagina();
  prepararGaleria();
}

iniciar();
