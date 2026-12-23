// Portadas dibujadas para los proyectos que no tienen imagen.
// Cada proyecto puede elegir un "motivo": ondas, medidor, letras, burbujas, disco, codigo, circuito o sol.

const TINTA = '#22112D';

function mezclar(hex, conBlanco) {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const m = c => Math.round(c + (255 - c) * conBlanco);
  return `rgb(${m(r)}, ${m(g)}, ${m(b)})`;
}

function redondeado(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function cargarImagen(src) {
  return new Promise((ok, falla) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => ok(img);
    img.onerror = falla;
    img.src = src;
  });
}

function dibujarMotivo(ctx, motivo, W, H, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const cx = W * 0.66, cy = H * 0.42;

  switch (motivo) {
    case 'ondas': {
      const amplitudes = [70, 48, 30, 16];
      amplitudes.forEach((a, k) => {
        ctx.globalAlpha = 1 - k * 0.2;
        ctx.lineWidth = 7 - k * 1.3;
        ctx.beginPath();
        for (let x = W * 0.28; x <= W * 1.02; x += 4) {
          const f = (x - W * 0.28) / (W * 0.74);
          const y = cy + Math.sin(f * Math.PI * (4 + k * 1.5)) * a * Math.sin(f * Math.PI);
          x === W * 0.28 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
      [[0.36, -1], [0.62, 1], [0.86, -1]].forEach(([f, s]) => {
        ctx.beginPath(); ctx.arc(W * f, cy + s * 40, 9, 0, Math.PI * 2); ctx.fill();
      });
      break;
    }
    case 'medidor': {
      const r = H * 0.34;
      ctx.lineWidth = 16; ctx.globalAlpha = 0.18;
      ctx.beginPath(); ctx.arc(cx, cy + r * 0.45, r, Math.PI * 0.85, Math.PI * 2.15); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(cx, cy + r * 0.45, r, Math.PI * 0.85, Math.PI * 1.75); ctx.stroke();
      ctx.lineWidth = 4;
      for (let i = 0; i <= 10; i++) {
        const a = Math.PI * 0.85 + (Math.PI * 1.3) * (i / 10);
        const r1 = r - 30, r2 = r - (i % 5 === 0 ? 58 : 44);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r1, cy + r * 0.45 + Math.sin(a) * r1);
        ctx.lineTo(cx + Math.cos(a) * r2, cy + r * 0.45 + Math.sin(a) * r2);
        ctx.stroke();
      }
      const a = Math.PI * 1.62;
      ctx.lineWidth = 7; ctx.strokeStyle = TINTA;
      ctx.beginPath(); ctx.moveTo(cx, cy + r * 0.45); ctx.lineTo(cx + Math.cos(a) * (r - 70), cy + r * 0.45 + Math.sin(a) * (r - 70)); ctx.stroke();
      ctx.fillStyle = TINTA; ctx.beginPath(); ctx.arc(cx, cy + r * 0.45, 14, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'letras': {
      ctx.font = `700 ${H * 0.52}px "Bricolage Grotesque", sans-serif`;
      ctx.lineWidth = 4; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
      ctx.strokeText('Aa', cx - 40, cy);
      ctx.globalAlpha = 0.9;
      ['B1', 'B2', 'C1'].forEach((t, i) => {
        const x = W * 0.56 + i * 118, y = H * 0.72;
        redondeado(ctx, x - 50, y - 30, 100, 60, 30);
        i === 2 ? ctx.fill() : (ctx.lineWidth = 3, ctx.stroke());
        ctx.fillStyle = i === 2 ? '#fff' : color;
        ctx.font = `600 30px "Inter", sans-serif`;
        ctx.fillText(t, x, y + 1);
        ctx.fillStyle = color;
      });
      break;
    }
    case 'burbujas': {
      const burbuja = (x, y, w, h, texto, lleno, colaIzq) => {
        redondeado(ctx, x, y, w, h, 40);
        ctx.lineWidth = 5;
        lleno ? ctx.fill() : ctx.stroke();
        ctx.beginPath();
        const bx = colaIzq ? x + 50 : x + w - 50;
        ctx.moveTo(bx - 18, y + h - 2); ctx.lineTo(bx + (colaIzq ? -30 : 30), y + h + 36); ctx.lineTo(bx + 18, y + h - 2);
        lleno ? ctx.fill() : ctx.stroke();
        ctx.fillStyle = lleno ? '#fff' : color;
        ctx.font = `700 64px "Bricolage Grotesque", sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(texto, x + w / 2, y + h / 2 + 2);
        ctx.fillStyle = color;
      };
      burbuja(W * 0.42, H * 0.12, 260, 150, 'ES', false, true);
      burbuja(W * 0.6, H * 0.4, 260, 150, 'EN', true, false);
      break;
    }
    case 'disco': {
      const r = H * 0.36;
      for (let i = 0; i < 9; i++) {
        ctx.globalAlpha = i === 0 ? 1 : 0.22 + (i % 2) * 0.12;
        ctx.lineWidth = i === 0 ? 6 : 2;
        ctx.beginPath(); ctx.arc(cx, cy + 20, r - i * 15, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(cx, cy + 20, r * 0.32, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy + 20, 10, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = TINTA; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(cx + r + 40, cy - r * 0.7); ctx.lineTo(cx + r * 0.75, cy + r * 0.2); ctx.stroke();
      break;
    }
    case 'codigo': {
      const anchos = [0.34, 0.22, 0.4, 0.18, 0.3, 0.26];
      anchos.forEach((w, i) => {
        const sangria = [0, 1, 1, 2, 1, 0][i] * 46;
        ctx.globalAlpha = i === 2 ? 1 : 0.35;
        redondeado(ctx, W * 0.44 + sangria, H * 0.13 + i * 50, W * w, 22, 11);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      ctx.font = `700 ${H * 0.3}px "Bricolage Grotesque", sans-serif`;
      ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = TINTA;
      ctx.fillText('</>', W * 0.93, H * 0.62);
      break;
    }
    case 'circuito': {
      const x1 = W * 0.42, x2 = W * 0.92, top = H * 0.1, bot = H * 0.62;
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(x1, top); ctx.lineTo(x1, bot); ctx.moveTo(x2, top); ctx.lineTo(x2, bot); ctx.stroke();
      [0.2, 0.5, 0.8].forEach((f, i) => {
        const y = top + (bot - top) * f;
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x1 + 70, y); ctx.moveTo(x1 + 100, y); ctx.lineTo(x2 - 130, y); ctx.moveTo(x2 - 60, y); ctx.lineTo(x2, y); ctx.stroke();
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(x1 + 70, y - 26); ctx.lineTo(x1 + 70, y + 26); ctx.moveTo(x1 + 100, y - 26); ctx.lineTo(x1 + 100, y + 26); ctx.stroke();
        if (i === 1) { ctx.beginPath(); ctx.moveTo(x1 + 66, y + 26); ctx.lineTo(x1 + 104, y - 26); ctx.stroke(); }
        ctx.beginPath(); ctx.arc(x2 - 95, y, 32, Math.PI * 0.7, Math.PI * 1.3); ctx.stroke();
        ctx.beginPath(); ctx.arc(x2 - 95, y, 32, -Math.PI * 0.3, Math.PI * 0.3); ctx.stroke();
      });
      break;
    }
    default: { // sol
      const r = H * 0.16;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 6;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (r + 24), cy + Math.sin(a) * (r + 24));
        ctx.lineTo(cx + Math.cos(a) * (r + 54), cy + Math.sin(a) * (r + 54));
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

/**
 * Dibuja la portada de un proyecto.
 * @param {object} p  proyecto del JSON
 * @param {object} o  { ancho, alto, img (Image ya cargada o null), redondeo, conTitulo }
 */
export function dibujarCartel(p, o = {}) {
  const W = o.ancho || 1024, H = o.alto || 640, R = o.redondeo ?? 0;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const color = p.color || '#8B3FD9';

  ctx.save();
  if (R) { redondeado(ctx, 0, 0, W, H, R); ctx.clip(); }

  if (o.img) {
    const ir = o.img.width / o.img.height, cr = W / H;
    let sw = o.img.width, sh = o.img.height, sx = 0, sy = 0;
    if (ir > cr) { sw = sh * cr; sx = (o.img.width - sw) / 2; } else { sh = sw / cr; }
    ctx.drawImage(o.img, sx, sy, sw, sh, 0, 0, W, H);
  } else {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, mezclar(color, 0.86));
    g.addColorStop(1, '#FFFFFF');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const halo = ctx.createRadialGradient(W * 0.7, H * 0.45, 0, W * 0.7, H * 0.45, W * 0.5);
    halo.addColorStop(0, mezclar(color, 0.55));
    halo.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha = 0.55; ctx.fillStyle = halo; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
    // cuadrícula fina, como papel de ingeniería
    ctx.strokeStyle = 'rgba(34,17,45,0.05)'; ctx.lineWidth = 1;
    for (let x = 32; x < W; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 32; y < H; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.save();
    if (o.conTitulo === false) ctx.translate(-W * 0.16, H * 0.07); // sin título, el dibujo va al centro
    dibujarMotivo(ctx, p.motivo, W, H, color);
    ctx.restore();
  }

  if (o.conTitulo !== false) {
    if (o.img) {
      const g = ctx.createLinearGradient(0, H * 0.45, 0, H);
      g.addColorStop(0, 'rgba(34,17,45,0)');
      g.addColorStop(1, 'rgba(34,17,45,0.78)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    const s = W / 1024;
    ctx.fillStyle = o.img ? '#FFFFFF' : TINTA;
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.font = `600 ${22 * s}px "Inter", sans-serif`;
    ctx.globalAlpha = 0.75;
    ctx.fillText((p.categoria || '').toUpperCase(), 52 * s, H - 128 * s);
    ctx.globalAlpha = 1;
    let tam = 74 * s;
    ctx.font = `700 ${tam}px "Bricolage Grotesque", sans-serif`;
    while (ctx.measureText(p.nombre).width > W - 104 * s && tam > 36 * s) {
      tam -= 4 * s; ctx.font = `700 ${tam}px "Bricolage Grotesque", sans-serif`;
    }
    ctx.fillText(p.nombre, 50 * s, H - 56 * s);
  }
  ctx.restore();

  if (R) { // borde fino para que la pieza se lea definida
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3;
    redondeado(ctx, 1.5, 1.5, W - 3, H - 3, R - 1.5); ctx.stroke();
  }
  return c;
}

export async function prepararFuentes() {
  if (!document.fonts) return;
  try {
    await Promise.race([
      Promise.all([
        document.fonts.load('700 40px "Bricolage Grotesque"'),
        document.fonts.load('600 20px "Inter"')
      ]),
      new Promise(r => setTimeout(r, 2500))
    ]);
  } catch { /* se usa la fuente del sistema */ }
}
