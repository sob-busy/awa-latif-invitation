# -*- coding: utf-8 -*-
"""Optimise les photos du mariage pour le web (JPEG progressif + WebP)."""
import os
from PIL import Image, ImageOps

SRC = r"F:\seri\site dinvit\assets\img"
DST = r"F:\seri\invite mar\assets\img"
os.makedirs(DST, exist_ok=True)

# (source, nom de sortie, largeur max)
JOBS = [
    ("img_erwzqerwz.jpg", "hero", 2200),
    ("img_ahtu63.jpg",    "ceremonie", 1800),
    ("img_mgtecb.jpg",    "couple", 1400),
    ("img_2ehacd2eha.jpg", "save-the-date", 1400),
]

for src, name, maxw in JOBS:
    path = os.path.join(SRC, src)
    im = Image.open(path)
    im = ImageOps.exif_transpose(im).convert("RGB")
    if im.width > maxw:
        h = round(im.height * maxw / im.width)
        im = im.resize((maxw, h), Image.LANCZOS)
    im.save(os.path.join(DST, name + ".jpg"), "JPEG", quality=84, optimize=True, progressive=True)
    im.save(os.path.join(DST, name + ".webp"), "WEBP", quality=82, method=6)
    print(name, im.size)

# Image Open Graph 1200x630 (recadrage centre sur la photo hero)
hero = Image.open(os.path.join(DST, "hero.jpg"))
tw, th = 1200, 630
scale = max(tw / hero.width, th / hero.height)
h2 = hero.resize((round(hero.width * scale), round(hero.height * scale)), Image.LANCZOS)
left = (h2.width - tw) // 2
top = int((h2.height - th) * 0.32)
og = h2.crop((left, top, left + tw, top + th))
og.save(os.path.join(DST, "og.jpg"), "JPEG", quality=86, optimize=True, progressive=True)
print("og", og.size)
