"""Opcional: recorte de fondo de alta calidad (la app ya recorta sola, esto solo mejora el borde).
Uso (desde la raíz del proyecto):
    pip install "rembg[cpu]" pillow
    python tools/cutout.py
"""
from pathlib import Path
from PIL import Image
from rembg import remove

src = Path("frontend/public/products")
dst = src / "cutout"
dst.mkdir(exist_ok=True)
for f in sorted(src.glob("*.png")):
    out = dst / f.name
    if out.exists():
        continue
    remove(Image.open(f).convert("RGBA")).save(out)
    print("ok", out.name)
