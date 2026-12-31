#!/usr/bin/env python3
"""Genera las portadas en video del portafolio.

Cada portada es una grabación corta de la app o del sitio en uso, a
pantalla completa y sin marco: las imágenes son capturas reales tomadas
mientras se usaba el sitio (herramientas/grabaciones/<id>/01.jpg,
02.jpg, …). Entre una y otra la pantalla se desplaza hacia abajo, como
al hacer scroll, o cambia con un fundido, como al tocar un botón. Un
círculo marca dónde se tocó. El video se repite sin cortes.

Uso:
    python3 herramientas/portadas.py            # todas
    python3 herramientas/portadas.py glowin     # solo una

Necesita Python 3 con Pillow y numpy, y ffmpeg con libx264.
Escribe assets/portadas/<id>.mp4 y assets/portadas/<id>.jpg (póster).
"""
import json
import math
import random
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
GRABACIONES = RAIZ / "herramientas" / "grabaciones"
CAPTURAS = RAIZ / "herramientas" / "capturas"
FUENTES = RAIZ / "herramientas" / "fuentes"
SALIDA = RAIZ / "assets" / "portadas"

ANCHO, ALTO = 960, 600
FPS = 30
QUIETO = 0.85      # segundos que se ve cada pantalla
CAMBIO = 0.5       # segundos que dura el paso a la siguiente
ACERCAR = 0.035    # cuánto se acerca la cámara durante cada pantalla

TINTA = (34, 17, 45)

# Pasos de cada grabación. "scroll": la página baja hasta esa pantalla.
# "fundido": la pantalla cambia (se tocó algo). "toque": dónde se tocó,
# en píxeles de la captura (1280 × 800), justo antes de ese cambio.
GUIONES = {
    "simulador-fotovoltaico": ["01", ("02", "scroll"), ("03", "scroll"), ("04", "fundido")],
    "teleclau": ["01", ("02", "scroll"), ("03", "fundido"), ("04", "fundido"), ("05", "fundido")],
    "civic-obd": ["01", ("02", "fundido"), ("03", "fundido", (157, 614)), ("04", "fundido"), ("05", "scroll")],
    "learningall": ["01", ("02", "fundido"), ("03", "fundido"), ("04", "fundido")],
    "traductor-tecnico": ["01", ("02", "fundido"), ("03", "fundido")],
    "mi-musica": ["03", ("04", "fundido", (120, 708)), ("05", "fundido")],
    "code-arbiter": ["01", ("02", "fundido"), ("03", "fundido"), ("04", "fundido"), ("05", "fundido", (1046, 63)), ("06", "scroll")],
    "sweetie-and-psycho": ["01", ("02", "fundido", (620, 670)), ("03", "scroll"), ("04", "fundido", (188, 560))],
    "glowin": ["01", ("02", "fundido", (639, 670)), ("03", "scroll"), ("04", "fundido", (437, 560))],
    "guia-plc": ["01", ("02", "fundido", (120, 486)), ("03", "scroll")],
    "calculadora-pro": ["01", ("02", "scroll"), ("03", "fundido", (464, 141)), ("04", "fundido", (640, 469)), ("05", "fundido"), ("06", "fundido"), ("07", "scroll")],
    "mirador": ["01", ("02", "scroll"), ("03", "fundido", (776, 457)), ("04", "fundido", (632, 600)), ("05", "scroll"), ("06", "fundido", (201, 83)), ("07", "fundido", (308, 83)), ("08", "fundido", (405, 83)), ("09", "fundido", (491, 83))],
    "corriente": ["01", ("02", "fundido", (640, 243)), ("03", "fundido", (372, 20)), ("04", "fundido", (640, 391)), ("05", "fundido", (156, 665)), ("06", "fundido"), ("07", "fundido", (168, 466)), ("08", "fundido")],
}

# Proyectos con una sola imagen: la cámara recorre la imagen ida y vuelta.
RECORRIDOS = {
    # la investigación no tiene sitio público: es una ilustración con sus cifras
    "investigacion-ml-fv": {"imagen": "@investigacion", "desde": (0.38, 0.52, 1.12), "hasta": (0.62, 0.52, 1.12)},
    # la ruta profesional es un repositorio de planes y cursos: también es una ilustración
    "ruta-profesional": {"imagen": "@ruta", "desde": (0.38, 0.52, 1.12), "hasta": (0.62, 0.52, 1.12)},
}


def mezcla(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


def fuente(nombre, tam):
    return ImageFont.truetype(str(FUENTES / nombre), tam)


def suave(t):
    t = min(max(t, 0.0), 1.0)
    return t * t * (3 - 2 * t)


def pantalla_investigacion():
    """Pantalla ilustrativa para la investigación de ML (no tiene sitio público)."""
    W, H = 1280, 800
    im = Image.new("RGB", (W, H), (251, 246, 255))
    d = ImageDraw.Draw(im)
    titulo = fuente("Bricolage-ExtraBold.ttf", 46)
    sub = fuente("Bricolage-SemiBold.ttf", 24)
    num = fuente("Bricolage-ExtraBold.ttf", 58)
    d.text((64, 50), "Sistemas fotovoltaicos aislados", font=titulo, fill=TINTA)
    d.text((64, 110), "Seis funciones de machine learning en un simulador", font=sub, fill=(87, 66, 95))
    d.rounded_rectangle((64, 170, 740, 740), 28, fill=(255, 255, 255), outline=(233, 220, 245), width=2)
    d.text((96, 196), "Zonas solares · PCA y k-means", font=sub, fill=TINTA)
    rnd = random.Random(7)
    grupos = [((250, 420), (236, 76, 149)), ((520, 340), (139, 63, 217)), ((430, 600), (242, 163, 58)), ((620, 560), (14, 165, 164))]
    for (gx, gy), c in grupos:
        for _ in range(42):
            x = gx + rnd.gauss(0, 42)
            y = gy + rnd.gauss(0, 34)
            r = rnd.uniform(5, 9)
            d.ellipse((x - r, y - r, x + r, y + r), fill=mezcla(c, (255, 255, 255), rnd.uniform(0, 0.35)))
        d.ellipse((gx - 13, gy - 13, gx + 13, gy + 13), outline=TINTA, width=4)
    d.line((96, 712, 712, 712), fill=(220, 205, 235), width=3)
    d.line((96, 712, 96, 250), fill=(220, 205, 235), width=3)
    tarjetas = [("0.976", "R² del modelo k-NN", (139, 63, 217)), ("97.6 %", "exactitud del random forest", (236, 76, 149)), ("2,100", "simulaciones de entrenamiento", (242, 163, 58))]
    y = 170
    for valor, texto, c in tarjetas:
        d.rounded_rectangle((780, y, 1216, y + 174), 28, fill=(255, 255, 255), outline=(233, 220, 245), width=2)
        d.rounded_rectangle((780, y, 796, y + 174), 8, fill=c)
        d.text((826, y + 30), valor, font=num, fill=c)
        d.text((828, y + 112), texto, font=sub, fill=(87, 66, 95))
        y += 198
    return im


def pantalla_ruta():
    """Pantalla ilustrativa de la ruta profesional: las fases del plan y sus cifras."""
    W, H = 1280, 800
    im = Image.new("RGB", (W, H), (251, 246, 255))
    d = ImageDraw.Draw(im)
    titulo = fuente("Bricolage-ExtraBold.ttf", 46)
    sub = fuente("Bricolage-SemiBold.ttf", 24)
    peq = fuente("Bricolage-SemiBold.ttf", 21)
    num = fuente("Bricolage-ExtraBold.ttf", 58)
    d.text((64, 50), "Mi ruta profesional", font=titulo, fill=TINTA)
    d.text((64, 110), "ML · IA · Telecomunicaciones · Fotovoltaica", font=sub, fill=(87, 66, 95))
    d.rounded_rectangle((64, 170, 740, 740), 28, fill=(255, 255, 255), outline=(233, 220, 245), width=2)
    fases = [
        ("Fase 0", "Python, matemáticas e inglés", (14, 165, 164)),
        ("Fase 1", "Primeros modelos de ML y redes", (139, 63, 217)),
        ("Fase 2", "Deep learning y 5G", (236, 76, 149)),
        ("Fase 3", "IA generativa y MLOps", (242, 163, 58)),
        ("Fase 4", "Certificaciones", (34, 17, 45)),
    ]
    x0, y = 132, 222
    d.line((x0, y, x0, y + 4 * 116), fill=(220, 205, 235), width=6)
    for nombre, texto, c in fases:
        d.ellipse((x0 - 20, y - 20, x0 + 20, y + 20), fill=c)
        d.ellipse((x0 - 8, y - 8, x0 + 8, y + 8), fill=(255, 255, 255))
        d.text((x0 + 44, y - 32), nombre, font=sub, fill=c)
        d.text((x0 + 44, y + 2), texto, font=peq, fill=(87, 66, 95))
        y += 116
    tarjetas = [("38", "cursos gratuitos", (139, 63, 217)), ("6", "ramas de estudio", (236, 76, 149)), ("5", "fases con metas", (14, 165, 164))]
    y = 170
    for valor, texto, c in tarjetas:
        d.rounded_rectangle((780, y, 1216, y + 174), 28, fill=(255, 255, 255), outline=(233, 220, 245), width=2)
        d.rounded_rectangle((780, y, 796, y + 174), 8, fill=c)
        d.text((826, y + 30), valor, font=num, fill=c)
        d.text((828, y + 112), texto, font=sub, fill=(87, 66, 95))
        y += 198
    return im


def a_16x10(im):
    """Recorta al centro para que quede en 16:10, como la portada."""
    w, h = im.size
    if abs(w / h - 1.6) < 0.01:
        return im.convert("RGB")
    if w / h > 1.6:
        nw = int(h * 1.6)
        return im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h)).convert("RGB")
    nh = int(w / 1.6)
    return im.crop((0, 0, w, nh)).convert("RGB")


def vista(im, cx, cy, zoom):
    """La parte de la imagen que ve la cámara, ya al tamaño de la portada."""
    w, h = im.size
    vw, vh = w / zoom, h / zoom
    x0 = min(max(cx * w - vw / 2, 0), w - vw)
    y0 = min(max(cy * h - vh / 2, 0), h - vh)
    return im.resize((ANCHO, ALTO), Image.BICUBIC, box=(x0, y0, x0 + vw, y0 + vh)), (x0, y0, vw / ANCHO)


def dibujar_toque(lienzo, px, py, transf, avance):
    """Círculo que se abre donde se tocó la pantalla."""
    x0, y0, k = transf
    x, y = (px - x0) / k, (py - y0) / k
    capa = Image.new("RGBA", lienzo.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(capa)
    r = 16 + 26 * avance
    alfa = int(200 * (1 - avance) + 40)
    d.ellipse((x - r, y - r, x + r, y + r), outline=(255, 255, 255, alfa), width=4)
    d.ellipse((x - r - 2, y - r - 2, x + r + 2, y + r + 2), outline=(34, 17, 45, alfa // 3), width=2)
    rp = 13
    d.ellipse((x - rp, y - rp, x + rp, y + rp), fill=(255, 255, 255, 150), outline=(34, 17, 45, 90), width=2)
    base = lienzo.convert("RGBA")
    base.alpha_composite(capa)
    return base.convert("RGB")


def cuadros_guion(id_):
    pasos = []
    for paso in GUIONES[id_]:
        if isinstance(paso, str):
            paso = (paso, "fundido")
        nombre, modo, *resto = paso
        im = a_16x10(Image.open(GRABACIONES / id_ / f"{nombre}.jpg"))
        pasos.append({"im": im, "modo": modo, "toque": resto[0] if resto else None})
    n = len(pasos)
    seg = QUIETO + CAMBIO
    total = int(round(n * seg * FPS))
    # La pantalla i se ve sola de i*seg a i*seg+QUIETO y luego pasa a la siguiente.
    # La última vuelve a la primera con un fundido, así el video se repite sin corte.
    vida = QUIETO + 2 * CAMBIO

    def acercamiento(i, t):
        inicio = i * seg - CAMBIO
        if i == 0 and t > (n - 1) * seg + QUIETO:
            inicio = n * seg - CAMBIO
        return 1.0 + ACERCAR * suave((t - inicio) / vida)

    for f in range(total):
        t = f / FPS
        i = min(int(t // seg), n - 1)
        local = t - i * seg
        sig = (i + 1) % n
        actual = pasos[i]
        img, transf = vista(actual["im"], 0.5, 0.5, acercamiento(i, t))
        toque = pasos[sig]["toque"] if sig != 0 else None
        if local < QUIETO:
            if toque and local > QUIETO - 0.4:
                img = dibujar_toque(img, *toque, transf, (local - (QUIETO - 0.4)) / 0.4)
            yield img
            continue
        a = suave((local - QUIETO) / CAMBIO)
        nueva, transf2 = vista(pasos[sig]["im"], 0.5, 0.5, acercamiento(sig, t))
        if pasos[sig]["modo"] == "scroll" and sig != 0:
            lienzo = Image.new("RGB", (ANCHO, ALTO))
            dy = int(round(a * ALTO))
            lienzo.paste(img, (0, -dy))
            lienzo.paste(nueva, (0, ALTO - dy))
            yield lienzo
        else:
            if toque and a < 0.5:
                img = dibujar_toque(img, *toque, transf, 1.0)
            yield Image.blend(img, nueva, a)


def cuadros_recorrido(id_):
    conf = RECORRIDOS[id_]
    fuente_img = conf["imagen"]
    if fuente_img == "@investigacion":
        im = pantalla_investigacion()
    elif fuente_img == "@ruta":
        im = pantalla_ruta()
    else:
        im = Image.open(RAIZ / "herramientas" / fuente_img)
    im = a_16x10(im)
    total = int(6 * FPS)
    (x1, y1, z1), (x2, y2, z2) = conf["desde"], conf["hasta"]
    for f in range(total):
        w = (1 - math.cos(2 * math.pi * f / total)) / 2
        yield vista(im, x1 + (x2 - x1) * w, y1 + (y2 - y1) * w, z1 + (z2 - z1) * w)[0]


def generar(id_):
    cuadros = cuadros_guion(id_) if id_ in GUIONES else cuadros_recorrido(id_)
    SALIDA.mkdir(parents=True, exist_ok=True)
    video = SALIDA / f"{id_}.mp4"
    cmd = [
        "ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
        "-s", f"{ANCHO}x{ALTO}", "-r", str(FPS), "-i", "-", "-an",
        "-c:v", "libx264", "-preset", "slow", "-crf", "26", "-pix_fmt", "yuv420p",
        "-profile:v", "high", "-movflags", "+faststart", str(video),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i, im in enumerate(cuadros):
        if i == 0:
            im.save(SALIDA / f"{id_}.jpg", quality=84, optimize=True, progressive=True)
        proc.stdin.write(im.tobytes())
    proc.stdin.close()
    if proc.wait() != 0:
        raise SystemExit(f"ffmpeg falló con {id_}")
    print(f"listo {id_}: {video.stat().st_size // 1024} KB")


def main():
    datos = json.loads((RAIZ / "data" / "portafolio.json").read_text(encoding="utf-8"))
    pedidos = set(sys.argv[1:])
    for p in datos["proyectos"]:
        if pedidos and p["id"] not in pedidos:
            continue
        if p["id"] not in GUIONES and p["id"] not in RECORRIDOS:
            print(f"{p['id']}: su video se graba aparte, no se rehace aquí")
            continue
        generar(p["id"])


if __name__ == "__main__":
    main()
