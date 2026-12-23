// Galería 3D de la portada: los proyectos interactivos en un carrusel curvo.
// Se arrastra para girar, tiene inercia y se detiene de frente a un proyecto.
import * as THREE from 'three';
import { dibujarCartel, cargarImagen } from './carteles.js';

export async function crearGaleria({ canvas, proyectos, alElegir, alCambiar }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const raiz = new THREE.Group();
  const anillo = new THREE.Group();
  raiz.add(anillo);
  escena.add(raiz);

  const n = proyectos.length;
  const ANCHO = 1.6, ALTO = 1.0, HUECO = 0.42;
  const RADIO = Math.max(1.9, (n * (ANCHO + HUECO)) / (Math.PI * 2));
  const paso = (Math.PI * 2) / n;

  // Geometría curva: la tarjeta se dobla un poco hacia quien la mira.
  const geo = new THREE.PlaneGeometry(ANCHO, ALTO, 40, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / (ANCHO / 2);
    pos.setZ(i, -0.13 * x * x);
  }
  geo.computeVertexNormals();

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const piezas = [];
  // Las imágenes se piden todas a la vez (antes se esperaban una por una).
  const imagenes = await Promise.all(proyectos.map(p => {
    const foto = p.portada ? p.portada + '.jpg' : p.imagen;
    return foto ? cargarImagen(foto).catch(() => null) : Promise.resolve(null);
  }));
  for (let i = 0; i < n; i++) {
    const p = proyectos[i];
    const img = imagenes[i];
    // La portada ya trae su título; las demás imágenes lo reciben dibujado.
    const cartel = dibujarCartel(p, { ancho: 1024, alto: 640, img, redondeo: 40, conTitulo: !(p.portada && img) });
    const tex = new THREE.CanvasTexture(cartel);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.FrontSide, depthWrite: true });
    const malla = new THREE.Mesh(geo, mat);
    const pivote = new THREE.Group();
    const a = i * paso;
    pivote.rotation.y = a;
    malla.position.z = RADIO;
    malla.userData = { indice: i };
    pivote.add(malla);
    anillo.add(pivote);
    piezas.push({ malla, mat, tex, angulo: a, fase: Math.random() * Math.PI * 2 });
  }

  // ---------- video en la pieza de frente ----------
  // Un solo video para toda la galería: corre en la pieza que queda de frente y, al girar,
  // pasa a la siguiente. Las demás muestran su imagen fija (el primer cuadro del mismo video).
  const vid = document.createElement('video');
  vid.muted = true; vid.defaultMuted = true; vid.loop = true; vid.playsInline = true;
  vid.setAttribute('muted', ''); vid.setAttribute('playsinline', ''); vid.setAttribute('webkit-playsinline', '');
  vid.preload = 'auto';
  const texVideo = new THREE.VideoTexture(vid);
  texVideo.colorSpace = THREE.SRGBColorSpace;
  // esquinas redondeadas también para el video
  const mascara = document.createElement('canvas');
  mascara.width = 512; mascara.height = 320;
  const mc = mascara.getContext('2d');
  mc.fillStyle = '#000'; mc.fillRect(0, 0, 512, 320);
  mc.fillStyle = '#fff'; mc.beginPath();
  if (mc.roundRect) mc.roundRect(0, 0, 512, 320, 20); else mc.rect(0, 0, 512, 320);
  mc.fill();
  const texMascara = new THREE.CanvasTexture(mascara);
  let conVideo = -1, pidiendo = -1;
  function quitarVideo() {
    if (conVideo >= 0) {
      const p = piezas[conVideo];
      p.mat.map = p.tex; p.mat.alphaMap = null; p.mat.needsUpdate = true;
    }
    conVideo = -1;
  }
  function ponerVideo(i) {
    if (i === conVideo || i === pidiendo) return;
    quitarVideo();
    const p = proyectos[i];
    if (!p.portada) { vid.pause(); return; }
    pidiendo = i;
    vid.src = p.portada + '.mp4';
    vid.addEventListener('playing', () => {
      if (pidiendo !== i) return;
      pidiendo = -1;
      const pz = piezas[i];
      pz.mat.map = texVideo; pz.mat.alphaMap = texMascara; pz.mat.needsUpdate = true;
      conVideo = i;
    }, { once: true });
    vid.play().catch(() => {
      // bloqueado (por ejemplo en bajo consumo): arranca con el primer toque
      const arrancar = () => { if (pidiendo === i) vid.play().catch(() => {}); };
      document.addEventListener('touchend', arrancar, { once: true, passive: true });
      document.addEventListener('click', arrancar, { once: true });
    });
  }

  // Sombra suave bajo el carrusel
  const sombraCanvas = document.createElement('canvas');
  sombraCanvas.width = sombraCanvas.height = 256;
  const sc = sombraCanvas.getContext('2d');
  const g = sc.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(91,31,166,0.32)');
  g.addColorStop(0.55, 'rgba(236,76,149,0.10)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  sc.fillStyle = g; sc.fillRect(0, 0, 256, 256);
  const sombraTex = new THREE.CanvasTexture(sombraCanvas);
  const sombra = new THREE.Mesh(
    new THREE.PlaneGeometry(RADIO * 3.4, RADIO * 3.4),
    new THREE.MeshBasicMaterial({ map: sombraTex, transparent: true, depthWrite: false })
  );
  sombra.rotation.x = -Math.PI / 2;
  sombra.position.y = -ALTO * 0.78;
  raiz.add(sombra);

  // ---------- estado del giro ----------
  let giro = 0, velocidad = 0, objetivo = null;
  let arrastrando = false, movido = 0, ultimoX = 0, ultimoT = 0, inicioX = 0, inicioY = 0, decidido = false, horizontal = false;
  let inactivo = 0, frente = -1;
  const puntero = { x: 0, y: 0, sx: 0, sy: 0 };
  let desplazamiento = 0;
  const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function ajustar() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camara.aspect = w / h;
    // Que el proyecto de frente y un poco de sus vecinos quepan a lo ancho
    const anchoVisible = camara.aspect < 0.9 ? ANCHO * 1.45 : ANCHO * 2.55;
    const fovH = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(camara.fov) / 2) * camara.aspect);
    const distancia = (anchoVisible / 2) / Math.tan(fovH / 2);
    camara.position.set(0, 0.55, RADIO + Math.max(distancia, 2.6));
    camara.lookAt(0, 0.02, RADIO * 0.8);
    camara.updateProjectionMatrix();
  }
  ajustar();
  new ResizeObserver(ajustar).observe(canvas);

  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function piezaEn(ev) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camara);
    const hit = ray.intersectObjects(piezas.map(p => p.malla), false)[0];
    return hit ? hit.object.userData.indice : -1;
  }

  canvas.addEventListener('pointerdown', ev => {
    arrastrando = true; movido = 0; decidido = ev.pointerType === 'mouse'; horizontal = decidido;
    inicioX = ultimoX = ev.clientX; inicioY = ev.clientY; ultimoT = performance.now();
    velocidad = 0; objetivo = null;
  });
  window.addEventListener('pointermove', ev => {
    const r = canvas.getBoundingClientRect();
    puntero.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
    puntero.y = ((ev.clientY - r.top) / r.height) * 2 - 1;
    if (!arrastrando) {
      if (ev.pointerType === 'mouse') canvas.style.cursor = piezaEn(ev) >= 0 ? 'pointer' : 'grab';
      return;
    }
    if (!decidido) { // en el celular, decidir si el gesto es para girar o para bajar la página
      const dx = Math.abs(ev.clientX - inicioX), dy = Math.abs(ev.clientY - inicioY);
      if (dx + dy < 8) return;
      decidido = true; horizontal = dx > dy;
      if (!horizontal) { arrastrando = false; return; }
    }
    const ahora = performance.now();
    const dx = ev.clientX - ultimoX;
    const dt = Math.max(1, ahora - ultimoT);
    const factor = 3.2 / Math.max(canvas.clientWidth, 1);
    giro += dx * factor;
    velocidad = (dx * factor) / dt * 16;
    movido += Math.abs(dx);
    ultimoX = ev.clientX; ultimoT = ahora;
    inactivo = 0;
  });
  window.addEventListener('pointerup', ev => {
    if (!arrastrando) return;
    arrastrando = false;
    if (movido < 6 && ev.target === canvas) {
      const i = piezaEn(ev);
      if (i >= 0) {
        if (i === frente) alElegir?.(proyectos[i]);
        else irA(i);
      }
    }
  });
  window.addEventListener('pointercancel', () => { arrastrando = false; });
  canvas.addEventListener('touchmove', ev => { if (arrastrando && horizontal) ev.preventDefault(); }, { passive: false });

  function irA(i) {
    // giro necesario para que la pieza i quede de frente (ángulo total = 0)
    let destino = -piezas[i].angulo;
    const vueltas = Math.round((giro - destino) / (Math.PI * 2));
    destino += vueltas * Math.PI * 2;
    objetivo = destino; velocidad = 0; inactivo = 0;
  }

  // Avisar qué proyecto está al frente
  function revisarFrente() {
    let mejor = -1, mejorCos = -2;
    piezas.forEach((p, i) => {
      const c = Math.cos(p.angulo + giro);
      if (c > mejorCos) { mejorCos = c; mejor = i; }
    });
    if (mejor !== frente) { frente = mejor; alCambiar?.(proyectos[frente], frente); }
    // el video entra cuando la pieza ya está casi quieta de frente
    if (mejorCos > 0.995 && !arrastrando) ponerVideo(frente);
    else if (mejorCos < 0.97 && conVideo >= 0) { quitarVideo(); vid.pause(); pidiendo = -1; }
  }

  // Pausar cuando no se ve
  let visible = true;
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (!visible) vid.pause();
    else if (conVideo >= 0) vid.play().catch(() => {});
  }).observe(canvas);
  window.addEventListener('scroll', () => {
    desplazamiento = Math.min(1, window.scrollY / Math.max(window.innerHeight, 1));
  }, { passive: true });

  const reloj = new THREE.Clock();
  function cuadro() {
    requestAnimationFrame(cuadro);
    const dt = Math.min(reloj.getDelta(), 0.05);
    if (!visible || document.hidden) return;
    const t = reloj.elapsedTime;

    if (!arrastrando) {
      if (objetivo !== null) {
        giro += (objetivo - giro) * (1 - Math.pow(0.0009, dt));
        if (Math.abs(objetivo - giro) < 0.0005) { giro = objetivo; objetivo = null; }
      } else if (Math.abs(velocidad) > 0.0008) {
        giro += velocidad * dt * 60;
        velocidad *= Math.pow(0.04, dt);
      } else {
        velocidad = 0;
        inactivo += dt;
        // detenerse de frente a la pieza más cercana
        const cercano = Math.round(giro / paso) * paso;
        giro += (cercano - giro) * (1 - Math.pow(0.02, dt));
        // tras un rato quieto, pasar solo al siguiente proyecto
        if (!reducir && inactivo > 4.5) { inactivo = 0; objetivo = cercano - paso; }
      }
    }
    anillo.rotation.y = giro;

    puntero.sx += (puntero.x - puntero.sx) * (1 - Math.pow(0.02, dt));
    puntero.sy += (puntero.y - puntero.sy) * (1 - Math.pow(0.02, dt));
    raiz.rotation.x = 0.06 + puntero.sy * 0.05 + desplazamiento * 0.25;
    raiz.rotation.z = -puntero.sx * 0.025;
    raiz.position.y = desplazamiento * 0.5;

    for (const p of piezas) {
      const c = Math.cos(p.angulo + giro);          // 1 = de frente, -1 = atrás
      p.mat.opacity = THREE.MathUtils.clamp((c + 0.35) / 0.9, 0, 1);
      p.malla.visible = p.mat.opacity > 0.01;
      p.malla.position.y = reducir ? 0 : Math.sin(t * 0.9 + p.fase) * 0.025;
      const s = 0.92 + 0.08 * Math.max(c, 0);
      p.malla.scale.setScalar(s);
    }
    revisarFrente();
    renderer.render(escena, camara);
  }
  cuadro();

  return { irA, siguiente: () => irA((frente + 1) % n), anterior: () => irA((frente - 1 + n) % n) };
}
