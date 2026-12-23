#!/usr/bin/env python3
"""Genera las portadas animadas del portafolio.

Cada portada es un mini video de 4 segundos que se repite sin cortes:
un teléfono o una ventana de navegador inclinados en 3D, con capturas
reales del proyecto desplazándose dentro, sobre un fondo de color en
movimiento. Todas usan la misma letra (Bricolage Grotesque) y el mismo
acomodo, para que el portafolio se vea como una sola colección.

Uso:
    python3 herramientas/portadas.py            # todas
    python3 herramientas/portadas.py glowin     # solo una

Necesita Python 3 con Pillow y numpy, y ffmpeg con libx264.
Escribe assets/portadas/<id>.mp4 y assets/portadas/<id>.jpg.
"""
import json
import math
import random
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
CAPTURAS = RAIZ / "herramientas" / "capturas"
FUENTES = RAIZ / "herramientas" / "fuentes"
SALIDA = RAIZ / "assets" / "portadas"

ANCHO, ALTO = 960, 600
FPS, SEGUNDOS = 30, 4
CUADROS = FPS * SEGUNDOS

VIOLETA = (139, 63, 217)
ROSA = (236, 76, 149)
LILA = (201, 167, 245)
TINTA = (34, 17, 45)

# Qué capturas usa cada proyecto y en qué aparato se muestran.
PROYECTOS = {
    "simulador-fotovoltaico": {"aparato": "navegador", "capturas": ["simulador-1.jpg"], "titulo": "Simulador Fotovoltaico", "url": "simuladorfotovoltaico.online"},
    "investigacion-ml-fv": {"aparato": "navegador", "capturas": ["@investigacion"], "titulo": "Machine learning solar", "url": "investigación · machine learning"},
    "teleclau": {"aparato": "telefono", "capturas": ["teleclau-1.jpg", "teleclau-2.jpg"]},
    "tegucigalpa-3d": {"aparato": "navegador", "capturas": ["tegucigalpa-1.jpg"], "url": "clafigue8.github.io/tegucigalpa-3d"},
    "civic-obd": {"aparato": "telefono", "capturas": ["civic-1.jpg", "civic-2.jpg"]},
    "learningall": {"aparato": "telefono", "capturas": ["learningall-1.jpg", "learningall-2.jpg"]},
    "traductor-tecnico": {"aparato": "telefono", "capturas": ["traductor-1.jpg"]},
    "mi-musica": {"aparato": "telefono", "capturas": ["mimusica-1.jpg"]},
    "code-arbiter": {"aparato": "telefono", "capturas": ["codearbiter-1.jpg"]},
    "sweetie-and-psycho": {"aparato": "navegador", "capturas": ["sweetie-1.jpg", "sweetie-2.jpg"], "url": "sweetieandpsycho.shop", "sin_barra": 72},
    "glowin": {"aparato": "navegador", "capturas": ["glowin-1.jpg", "glowin-2.jpg"], "url": "glowinhn.shop", "sin_barra": 72},
    "guia-plc": {"aparato": "navegador", "capturas": ["plc-1.jpg", "plc-2.jpg"], "titulo": "Guía de Control de Máquinas", "url": "guía de Control de Máquinas"},
}


def hex_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def mezcla(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


def fuente(nombre, tam):
    return ImageFont.truetype(str(FUENTES / nombre), tam)


# ---------------------------------------------------------------- fondo

def fondo(t, color):
    """Degradado de color con manchas que giran en círculo (ciclo exacto)."""
    w, h = 192, 120
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
    base = np.array(mezcla(color, (255, 255, 255), 0.55), np.float32)
    img = np.ones((h, w, 3), np.float32) * base
    a = 2 * math.pi * t
    manchas = [
        (color, 0.30 + 0.10 * math.cos(a), 0.35 + 0.12 * math.sin(a), 0.42),
        (VIOLETA, 0.85 + 0.08 * math.cos(a + 2.1), 0.25 + 0.10 * math.sin(a + 2.1), 0.38),
        (ROSA, 0.65 + 0.12 * math.cos(-a + 4.2), 0.90 + 0.08 * math.sin(-a + 4.2), 0.40),
        (mezcla(color, (255, 255, 255), 0.2), 0.05 + 0.06 * math.sin(a), 0.95 + 0.05 * math.cos(a), 0.35),
        (LILA, 0.50 + 0.15 * math.sin(a + 1.0), 0.05 + 0.05 * math.cos(a + 1.0), 0.30),
    ]
    for c, cx, cy, r in manchas:
        d2 = ((xs / w - cx) * 1.6) ** 2 + (ys / h - cy) ** 2
        peso = np.exp(-d2 / (r * r))[..., None] * 0.85
        img = img * (1 - peso) + np.array(c, np.float32) * peso
    imagen = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), "RGB")
    return imagen.resize((ANCHO, ALTO), Image.BICUBIC).filter(ImageFilter.GaussianBlur(6))


# ------------------------------------------------------------- pantallas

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
    # gráfica de grupos (PCA + k-means), puntos de ilustración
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
    # tarjetas con cifras de la investigación
    tarjetas = [("0.976", "R² del modelo k-NN", (139, 63, 217)), ("97.6 %", "exactitud del random forest", (236, 76, 149)), ("2,100", "simulaciones de entrenamiento", (242, 163, 58))]
    y = 170
    for valor, texto, c in tarjetas:
        d.rounded_rectangle((780, y, 1216, y + 174), 28, fill=(255, 255, 255), outline=(233, 220, 245), width=2)
        d.rounded_rectangle((780, y, 796, y + 174), 8, fill=c)
        d.text((826, y + 30), valor, font=num, fill=c)
        d.text((828, y + 112), texto, font=sub, fill=(87, 66, 95))
        y += 198
    return im


def cargar(nombre):
    if nombre == "@investigacion":
        return pantalla_investigacion()
    return Image.open(CAPTURAS / nombre).convert("RGB")


def tira(capturas, ancho):
    """Une las capturas una debajo de otra al ancho de la pantalla."""
    piezas = []
    for im in capturas:
        alto = round(im.height * ancho / im.width)
        piezas.append(im.resize((ancho, alto), Image.LANCZOS))
    total = sum(p.height for p in piezas)
    t = Image.new("RGB", (ancho, total), (255, 255, 255))
    y = 0
    for p in piezas:
        t.paste(p, (0, y))
        y += p.height
    return t


def suave(t):
    """0 → 1 → 0 en un ciclo, con pausas suaves en los extremos."""
    x = 0.5 - 0.5 * math.cos(2 * math.pi * t)
    return x * x * (3 - 2 * x)


# ---------------------------------------------------------------- aparatos

ESC = 2  # se dibuja al doble y se reduce al proyectar, para que se vea nítido


def mascara_redondeada(tam, radio):
    m = Image.new("L", tam, 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, tam[0] - 1, tam[1] - 1), radio, fill=255)
    return m


def brillo(tam, t):
    """Reflejo diagonal que cruza la pantalla una vez por ciclo."""
    w, h = tam
    capa = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(capa)
    pos = -0.6 + 2.2 * ((t + 0.15) % 1.0)
    x0 = pos * w
    d.polygon([(x0, 0), (x0 + w * 0.22, 0), (x0 + w * 0.22 - h * 0.5, h), (x0 - h * 0.5, h)], fill=46)
    return capa.filter(ImageFilter.GaussianBlur(18))


def telefono(contenido, t):
    sw, sh = 270 * ESC, 486 * ESC
    borde = 11 * ESC
    tira_im = contenido
    maximo = max(0, min(tira_im.height - sh, 420 * ESC))
    y = round(maximo * suave(t))
    pantalla = tira_im.crop((0, y, sw, y + sh))
    W, H = sw + 2 * borde, sh + 2 * borde
    ap = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(ap).rounded_rectangle((0, 0, W - 1, H - 1), 46 * ESC, fill=(24, 14, 32, 255))
    ap.paste(pantalla, (borde, borde), mascara_redondeada((sw, sh), 36 * ESC))
    d = ImageDraw.Draw(ap)
    d.rounded_rectangle((W // 2 - 42 * ESC, borde + 9 * ESC, W // 2 + 42 * ESC, borde + 33 * ESC), 12 * ESC, fill=(10, 6, 14, 255))
    luz = Image.new("RGBA", (sw, sh), (255, 255, 255, 0))
    luz.putalpha(brillo((sw, sh), t))
    ap.alpha_composite(luz, (borde, borde))
    return ap


def navegador(contenido, t, url):
    sw, sh = 600 * ESC, 375 * ESC
    barra = 36 * ESC
    maximo = max(0, min(contenido.height - sh, 300 * ESC))
    y = round(maximo * suave(t))
    pantalla = contenido.crop((0, y, sw, y + sh))
    W, H = sw, sh + barra
    ap = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ap.paste((255, 255, 255, 255), (0, 0, W, H), mascara_redondeada((W, H), 18 * ESC))
    d = ImageDraw.Draw(ap)
    d.rectangle((0, barra - 1, W, barra), fill=(236, 226, 245, 255))
    for i, c in enumerate([(236, 76, 149), (242, 163, 58), (63, 163, 122)]):
        cx = (22 + i * 18) * ESC
        d.ellipse((cx - 5 * ESC, barra // 2 - 5 * ESC, cx + 5 * ESC, barra // 2 + 5 * ESC), fill=c + (255,))
    d.rounded_rectangle((90 * ESC, 8 * ESC, W - 90 * ESC, barra - 8 * ESC), 10 * ESC, fill=(246, 240, 251, 255))
    f = fuente("Bricolage-SemiBold.ttf", 12 * ESC)
    tw = d.textlength(url, font=f)
    d.text(((W - tw) / 2, barra / 2), url, font=f, fill=(87, 66, 95, 255), anchor="lm")
    abajo = mascara_redondeada((W, H), 18 * ESC).crop((0, barra, W, H))
    ap.paste(pantalla, (0, barra), abajo)
    luz = Image.new("RGBA", (sw, sh), (255, 255, 255, 0))
    luz.putalpha(brillo((sw, sh), t))
    ap.alpha_composite(luz, (0, barra))
    return ap


# -------------------------------------------------------------- 3D simple

def coeficientes(destino, origen):
    """Coeficientes de Image.PERSPECTIVE que llevan destino → origen."""
    filas = []
    for (x, y), (u, v) in zip(destino, origen):
        filas.append([x, y, 1, 0, 0, 0, -u * x, -u * y])
        filas.append([0, 0, 0, x, y, 1, -v * x, -v * y])
    A = np.array(filas, dtype=np.float64)
    B = np.array([c for p in origen for c in p], dtype=np.float64)
    return np.linalg.solve(A, B).tolist()


def proyectar(w, h, cx, cy, giro_y, giro_x, focal=1150.0):
    esquinas = [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]
    cy_, sy_ = math.cos(giro_y), math.sin(giro_y)
    cx_, sx_ = math.cos(giro_x), math.sin(giro_x)
    puntos = []
    for x, y in esquinas:
        X, Z = x * cy_, -x * sy_
        Y, Z = y * cx_ - Z * sx_, y * sx_ + Z * cx_
        k = focal / (focal + Z)
        puntos.append((cx + X * k, cy + Y * k))
    return puntos


def sombra(puntos):
    capa = Image.new("L", (ANCHO, ALTO), 0)
    xs = [p[0] for p in puntos]
    base = max(p[1] for p in puntos)
    d = ImageDraw.Draw(capa)
    d.ellipse((min(xs) + 20, base - 14, max(xs) - 20, base + 30), fill=120)
    return capa.filter(ImageFilter.GaussianBlur(22))


# ---------------------------------------------------------------- figuras

def figuras(t, color):
    capa = Image.new("RGBA", (ANCHO, ALTO), (0, 0, 0, 0))
    d = ImageDraw.Draw(capa)
    a = 2 * math.pi * t
    blanco = (255, 255, 255, 210)
    tono = mezcla(color, TINTA, 0.25) + (170,)
    lista = [
        ("aro", 455, 110, 26, 0.0, blanco),
        ("punto", 905, 520, 9, 1.3, blanco),
        ("mas", 880, 90, 14, 2.4, tono),
        ("aro", 560, 548, 14, 3.1, tono),
        ("punto", 410, 300, 6, 4.0, tono),
        ("cuadro", 930, 300, 11, 5.0, blanco),
    ]
    for tipo, x, y, r, fase, c in lista:
        x += 10 * math.cos(a + fase)
        y += 12 * math.sin(a + fase)
        if tipo == "aro":
            d.ellipse((x - r, y - r, x + r, y + r), outline=c, width=max(3, r // 5))
        elif tipo == "punto":
            d.ellipse((x - r, y - r, x + r, y + r), fill=c)
        elif tipo == "mas":
            d.rounded_rectangle((x - r, y - 3, x + r, y + 3), 3, fill=c)
            d.rounded_rectangle((x - 3, y - r, x + 3, y + r), 3, fill=c)
        else:
            ang = a + fase
            pts = [(x + r * math.cos(ang + k * math.pi / 2), y + r * math.sin(ang + k * math.pi / 2)) for k in range(4)]
            d.polygon(pts, outline=c, width=3)
    return capa


# ------------------------------------------------------------------ texto

def partir(texto, letra, ancho, d):
    palabras, lineas, actual = texto.split(), [], ""
    for p in palabras:
        prueba = (actual + " " + p).strip()
        if d.textlength(prueba, font=letra) <= ancho or not actual:
            actual = prueba
        else:
            lineas.append(actual)
            actual = p
    lineas.append(actual)
    return lineas


def rotulos(nombre, categoria):
    capa = Image.new("RGBA", (ANCHO, ALTO), (0, 0, 0, 0))
    d = ImageDraw.Draw(capa)
    tam = 50
    while True:
        letra = fuente("Bricolage-ExtraBold.ttf", tam)
        lineas = partir(nombre, letra, 300, d)
        if len(lineas) <= 3 or tam <= 34:
            break
        tam -= 4
    alto_linea = round(tam * 1.02)
    y = ALTO - 56 - alto_linea * len(lineas)
    sombra_txt = Image.new("RGBA", (ANCHO, ALTO), (0, 0, 0, 0))
    ds = ImageDraw.Draw(sombra_txt)
    for i, l in enumerate(lineas):
        ds.text((52, y + i * alto_linea + 3), l, font=letra, fill=(40, 10, 60, 120))
    capa.alpha_composite(sombra_txt.filter(ImageFilter.GaussianBlur(6)))
    for i, l in enumerate(lineas):
        d.text((50, y + i * alto_linea), l, font=letra, fill=(255, 255, 255, 255))
    chico = fuente("Bricolage-SemiBold.ttf", 17)
    texto = categoria.upper()
    tw = d.textlength(texto, font=chico) + 2 * len(texto) * 0.6
    d.rounded_rectangle((50, 46, 50 + tw + 32, 82), 18, fill=(255, 255, 255, 225))
    x = 66
    for letra_c in texto:
        d.text((x, 64), letra_c, font=chico, fill=TINTA + (255,), anchor="lm")
        x += d.textlength(letra_c, font=chico) + 1.2
    return capa


# ---------------------------------------------------------------- cuadros

def cuadro(p, conf, contenido, letreros, t):
    color = hex_rgb(p.get("color", "#8B3FD9"))
    im = fondo(t, color).convert("RGBA")
    a = 2 * math.pi * t
    if conf["aparato"] == "telefono":
        ap = telefono(contenido, t)
        cx, cy = 700, 300 + 8 * math.sin(a)
        gy = math.radians(-27 + 10 * math.sin(a))
        gx = math.radians(5 + 3 * math.cos(a))
    else:
        ap = navegador(contenido, t, conf.get("url", ""))
        cx, cy = 735, 280 + 7 * math.sin(a)
        gy = math.radians(-22 + 7 * math.sin(a))
        gx = math.radians(8 + 3 * math.cos(a))
    w, h = ap.width / ESC, ap.height / ESC
    pts = proyectar(w, h, cx, cy, gy, gx)
    som = Image.new("RGBA", (ANCHO, ALTO), mezcla(color, TINTA, 0.6) + (0,))
    som.putalpha(sombra(pts))
    im.alpha_composite(som)
    origen = [(0, 0), (ap.width, 0), (ap.width, ap.height), (0, ap.height)]
    proyectado = ap.transform((ANCHO, ALTO), Image.PERSPECTIVE, coeficientes(pts, origen), Image.BICUBIC)
    im.alpha_composite(proyectado)
    im.alpha_composite(figuras(t, color))
    im.alpha_composite(letreros)
    return im.convert("RGB")


def generar(p):
    conf = PROYECTOS[p["id"]]
    capturas = [cargar(n) for n in conf["capturas"]]
    # La barra fija del sitio sale en cada captura: se quita de la segunda en adelante.
    corte = conf.get("sin_barra", 0)
    capturas = [c if i == 0 or not corte else c.crop((0, corte, c.width, c.height)) for i, c in enumerate(capturas)]
    ancho = (270 if conf["aparato"] == "telefono" else 600) * ESC
    contenido = tira(capturas, ancho)
    letreros = rotulos(conf.get("titulo", p["nombre"]), p.get("categoria", ""))
    SALIDA.mkdir(parents=True, exist_ok=True)
    video = SALIDA / f"{p['id']}.mp4"
    cmd = [
        "ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
        "-s", f"{ANCHO}x{ALTO}", "-r", str(FPS), "-i", "-", "-an",
        "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-pix_fmt", "yuv420p",
        "-profile:v", "high", "-movflags", "+faststart", str(video),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i in range(CUADROS):
        im = cuadro(p, conf, contenido, letreros, i / CUADROS)
        if i == 0:
            im.save(SALIDA / f"{p['id']}.jpg", quality=84, optimize=True, progressive=True)
        proc.stdin.write(im.tobytes())
    proc.stdin.close()
    if proc.wait() != 0:
        raise SystemExit(f"ffmpeg falló con {p['id']}")
    print(f"listo {p['id']}: {video.stat().st_size // 1024} KB")


def main():
    datos = json.loads((RAIZ / "data" / "portafolio.json").read_text(encoding="utf-8"))
    pedidos = set(sys.argv[1:])
    for p in datos["proyectos"]:
        if pedidos and p["id"] not in pedidos:
            continue
        if p["id"] not in PROYECTOS:
            print(f"sin capturas para {p['id']}, se queda con su cartel dibujado")
            continue
        generar(p)


if __name__ == "__main__":
    main()
