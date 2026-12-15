#!/usr/bin/env python3
"""
Génère le QR code définitif de l'affiche (SVG vectoriel + PNG haute définition)
puis le TESTE : il est décodé à plusieurs tailles et le script échoue si le
contenu lu n'est pas exactement l'URL donnée.

Usage :
    pip install segno pillow opencv-python-headless pyzbar
    python3 generer-qr.py https://ton-site.pages.dev/ [dossier_sortie]
"""
import sys, os, io
import segno
from PIL import Image, ImageDraw

DARK = (13, 11, 11)        # modules : quasi noir
LIGHT = (236, 226, 208)    # fond : ivoire (comme la plaque de l'affiche)
RED = (196, 30, 42)        # croix centrale
PNG_PX = 4724              # 40 cm à 300 dpi : largement assez pour un QR de ~15 cm
QUIET = 4                  # marge blanche réglementaire (en modules)


def matrix(url):
    qr = segno.make(url, error="h", micro=False)   # correction H : 30 % récupérable
    return qr, [list(r) for r in qr.matrix]


def cross_box(n):
    """Zone centrale réservée à la croix : ~15 % du côté (sûr avec la correction H)."""
    size = max(5, round(n * 0.15)) | 1
    start = (n - size) // 2
    return start, size


def cross_path(cx, cy, s):
    a, b = s * 0.13, s * 0.42
    return [(cx - a, cy - b), (cx + a, cy - b), (cx + a, cy - a), (cx + b, cy - a), (cx + b, cy + a),
            (cx + a, cy + a), (cx + a, cy + b * 1.15), (cx - a, cy + b * 1.15), (cx - a, cy + a),
            (cx - b, cy + a), (cx - b, cy - a), (cx - a, cy - a)]


def render_png(m, px):
    n = len(m)
    total = n + 2 * QUIET
    mod = px / total
    img = Image.new("RGB", (px, px), LIGHT)
    d = ImageDraw.Draw(img)
    cs, csz = cross_box(n)
    for y, row in enumerate(m):
        for x, v in enumerate(row):
            if v and not (cs <= x < cs + csz and cs <= y < cs + csz):
                x0, y0 = (x + QUIET) * mod, (y + QUIET) * mod
                d.rectangle([round(x0), round(y0), round((x0 + mod)) - 1, round((y0 + mod)) - 1], fill=DARK)
    c = (QUIET + cs + csz / 2) * mod
    d.polygon(cross_path(c, c, csz * mod), fill=RED)
    return img


def render_svg(m):
    n = len(m)
    total = n + 2 * QUIET
    cs, csz = cross_box(n)
    rects = []
    for y, row in enumerate(m):
        for x, v in enumerate(row):
            if v and not (cs <= x < cs + csz and cs <= y < cs + csz):
                rects.append(f"M{x + QUIET} {y + QUIET}h1v1h-1z")
    c = QUIET + cs + csz / 2
    pts = " ".join(f"{px:.3f},{py:.3f}" for px, py in cross_path(c, c, csz))
    hexc = lambda t: "#%02x%02x%02x" % t
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {total} {total}" shape-rendering="crispEdges">'
            f'<rect width="{total}" height="{total}" fill="{hexc(LIGHT)}"/>'
            f'<path fill="{hexc(DARK)}" d="{"".join(rects)}"/>'
            f'<polygon fill="{hexc(RED)}" points="{pts}" shape-rendering="geometricPrecision"/></svg>')


def decode_all(img):
    """Retourne l'ensemble des textes lus par zbar et OpenCV."""
    found = set()
    try:
        from pyzbar.pyzbar import decode
        for r in decode(img.convert("L")):
            found.add(r.data.decode("utf-8"))
    except Exception as e:
        print("  (zbar indisponible :", e, ")")
    try:
        import cv2, numpy as np
        arr = cv2.cvtColor(np.array(img), cv2.COLOR_RGB2BGR)
        txt, _, _ = cv2.QRCodeDetector().detectAndDecode(arr)
        if txt:
            found.add(txt)
    except Exception as e:
        print("  (OpenCV indisponible :", e, ")")
    return found


def main():
    if len(sys.argv) < 2 or not sys.argv[1].startswith("https://"):
        sys.exit("Donne l'URL complète du site, en https://")
    url = sys.argv[1]
    out = sys.argv[2] if len(sys.argv) > 2 else "."
    os.makedirs(out, exist_ok=True)

    qr, m = matrix(url)
    print(f"URL : {url}\nVersion QR : {qr.version} ({len(m)}×{len(m)} modules), correction H")

    png = render_png(m, PNG_PX)
    png.save(os.path.join(out, "qr-hellfest-HD.png"), dpi=(300, 300))
    with open(os.path.join(out, "qr-hellfest.svg"), "w") as f:
        f.write(render_svg(m))

    # Tests : taille d'impression, puis simulation d'un scan de loin (image réduite) et flou
    ok = True
    for size in (PNG_PX, 1200, 400, 200, 140):
        test = png.resize((size, size), Image.LANCZOS)
        pad = Image.new("RGB", (size + 80, size + 80), (20, 15, 15)); pad.paste(test, (40, 40))
        res = decode_all(pad)
        good = url in res and len(res) == 1
        ok &= good
        print(f"  test {size:>4}px : {'OK' if good else 'ÉCHEC'} {sorted(res)}")
    if not ok:
        sys.exit("❌ Le QR code n'a pas passé tous les tests. Ne pas imprimer.")
    print("✅ QR code fonctionnel et vérifié.")


if __name__ == "__main__":
    main()
