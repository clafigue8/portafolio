#!/usr/bin/env python3
"""Genera assets/compartir.png: la imagen que aparece al compartir el enlace
del portafolio (WhatsApp, LinkedIn, X…). Tamaño 1200×630, el recomendado
por Open Graph.

Uso:
    python3 herramientas/compartir.py

Necesita Python 3 con Pillow. Usa las fuentes de herramientas/fuentes.
Los textos salen de data/portafolio.json, así que si cambias tu nombre o
título allí, vuelve a ejecutar este script.
"""
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
FUENTES = RAIZ / "herramientas" / "fuentes"
SALIDA = RAIZ / "assets" / "compartir.png"

ANCHO, ALTO = 1200, 630
FONDO = (251, 246, 255)
TINTA = (34, 17, 45)
TINTA_2 = (87, 66, 95)
VIOLETA = (139, 63, 217)
ROSA = (236, 76, 149)


def mancha(img, centro, radio, color, opacidad):
    """Un círculo de color muy difuminado, como las luces del sitio."""
    # Se difumina solo la máscara (no el color) para que el borde no se ensucie de gris.
    mascara = Image.new("L", img.size, 0)
    x, y = centro
    ImageDraw.Draw(mascara).ellipse((x - radio, y - radio, x + radio, y + radio), fill=opacidad)
    mascara = mascara.filter(ImageFilter.GaussianBlur(radio // 2))
    capa = Image.new("RGBA", img.size, color + (255,))
    capa.putalpha(mascara)
    img.alpha_composite(capa)


def degradado_texto(texto, fuente, colores):
    """Texto con degradado horizontal de violeta a rosa."""
    caja = fuente.getbbox(texto)
    ancho, alto = caja[2], caja[3]
    mascara = Image.new("L", (ancho, alto), 0)
    ImageDraw.Draw(mascara).text((0, 0), texto, font=fuente, fill=255)
    grad = Image.new("RGBA", (ancho, alto))
    (r1, g1, b1), (r2, g2, b2) = colores
    for x in range(ancho):
        t = x / max(1, ancho - 1)
        col = (round(r1 + (r2 - r1) * t), round(g1 + (g2 - g1) * t), round(b1 + (b2 - b1) * t), 255)
        ImageDraw.Draw(grad).line([(x, 0), (x, alto)], fill=col)
    grad.putalpha(mascara)
    return grad


def main():
    datos = json.loads((RAIZ / "data" / "portafolio.json").read_text(encoding="utf-8"))
    perfil = datos["perfil"]

    img = Image.new("RGBA", (ANCHO, ALTO), FONDO + (255,))
    mancha(img, (1050, 80), 260, VIOLETA, 70)
    mancha(img, (1120, 560), 220, ROSA, 60)

    grande = ImageFont.truetype(str(FUENTES / "Bricolage-ExtraBold.ttf"), 92)
    media = ImageFont.truetype(str(FUENTES / "Bricolage-SemiBold.ttf"), 31)
    peque = ImageFont.truetype(str(FUENTES / "Bricolage-SemiBold.ttf"), 26)

    d = ImageDraw.Draw(img)
    x = 80
    d.text((x, 92), f"{perfil['nombre']}  ·  {perfil['titulo']}", font=peque, fill=TINTA_2)
    d.text((x, 160), "Construyo", font=grande, fill=TINTA)
    d.text((x, 262), "herramientas que", font=grande, fill=TINTA)
    linea = degradado_texto("se pueden tocar.", grande, (VIOLETA, ROSA))
    img.alpha_composite(linea, (x, 364))
    d.text((x, 520), "Energía solar · Simulación · Telecomunicaciones · Machine learning", font=media, fill=TINTA_2)

    SALIDA.parent.mkdir(parents=True, exist_ok=True)
    img.convert("RGB").save(SALIDA, optimize=True)
    print(f"Escribí {SALIDA.relative_to(RAIZ)} ({SALIDA.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
