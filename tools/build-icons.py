"""Every LiarHunt icon, cut from the real logo (assets/story/whiteout/logo.webp). Run: python tools/build-icons.py
Small icons (browser tab, Google results, about 16 to 48 px) carry the logo's own L and H, because the whole word can't be
read there. App icons (180 px and up) carry the whole word on two lines. Needs Pillow, numpy and scipy."""
import base64, io, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
P = lambda *a: os.path.join(R, *a)
a = np.array(Image.open(P("assets", "story", "whiteout", "logo.webp")).convert("RGBA")).astype(int)
red = (a[..., 0] > 150) & (a[..., 1] < 120) & (a[..., 3] > 120)
lab, n = nd.label(red)
size = nd.sum(red, lab, range(1, n + 1))
big = sorted((int(i) + 1 for i in np.argsort(size)[::-1][:8]), key=lambda i: nd.find_objects(lab)[i - 1][1].start)
LETTER = dict(zip("LIARHUNT", big))  # the eight red shapes, left to right

def letters(move):
    """{letter: (dx, dy)} -> one mask with room around it for the outline and the shadow"""
    m = np.zeros((1400, 1600), bool)
    for ch, (dx, dy) in move.items():
        g = nd.binary_closing(np.pad(lab == LETTER[ch], 6), iterations=3)[6:-6, 6:-6]
        y, x = np.nonzero(g); m[y + dy + 200, x + dx + 100] = True
    y, x = np.nonzero(m)
    return m[y.min() - 150:y.max() + 190, x.min() - 80:x.max() + 190]

def icon(m, box, line, depth, dots=True, S=1024):
    fat = nd.binary_dilation(m, iterations=line); ink = fat.copy(); steps = max(depth)
    for i in range(1, steps + 1, 2):
        dx, dy = round(depth[0] * i / steps), round(depth[1] * i / steps)
        ink[dy:, dx:] |= fat[:fat.shape[0] - dy, :fat.shape[1] - dx]
    t = Image.new("RGBA", (S, S), (250, 238, 208, 255))
    if dots:
        d, st = ImageDraw.Draw(t), S / 22
        for i in range(24):
            for j in range(26):
                r = st * 0.36 * max(0, (i + j - 20) / 26); x, y = (i + 0.5 * (j % 2)) * st, j * st * 0.9
                if r > 0.4: d.ellipse((x - r, y - r, x + r, y + r), fill=(231, 190, 92, 255))
    y, x = np.nonzero(ink); cut = (x.min() - 2, y.min() - 2, x.max() + 3, y.max() + 3); k = box * S / max(cut[2] - cut[0], cut[3] - cut[1])
    for mask, col in ((ink, (11, 12, 16)), (m, (236, 54, 60))):
        g = Image.fromarray((mask * 255).astype("uint8")).crop(cut); g = g.resize((round(g.width * k), round(g.height * k)), Image.LANCZOS)
        t.paste(Image.new("RGBA", g.size, col + (255,)), ((S - g.width) // 2, (S - g.height) // 2), g)
    return t

LH = letters({"L": (0, 0), "H": (-385, 95)})
WORD = letters({**{c: (0, 0) for c in "LIAR"}, **{c: (-385, 470) for c in "HUNT"}})
at = lambda im, s: im.resize((s, s), Image.LANCZOS).convert("RGB")
small, tiny = icon(LH, 0.74, 20, (44, 62)), icon(LH, 0.86, 22, (30, 42), dots=False)
word, safe = icon(WORD, 0.88, 16, (46, 64)), icon(WORD, 0.66, 16, (46, 64))

sizes = {16: at(tiny, 16), 32: at(tiny, 32), 48: at(small, 48), 96: at(small, 96)}
sizes[96].save(P("favicon.ico"), sizes=[(s, s) for s in sizes], append_images=[sizes[s] for s in (16, 32, 48)])
buf = io.BytesIO(); at(small, 192).quantize(64).save(buf, "PNG", optimize=True)
open(P("assets", "favicon.svg"), "w", newline="\n").write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><title>LiarHunt</title><image width="192" height="192" href="data:image/png;base64,%s"/></svg>\n' % base64.b64encode(buf.getvalue()).decode())
for im, s, f in ((word, 180, "apple-touch-icon"), (word, 192, "icon-192"), (word, 512, "icon-512"), (safe, 512, "icon-maskable-512")):
    at(im, s).quantize(128).save(P("assets", f + ".png"), optimize=True)
print("icons:", {f: os.path.getsize(P(*f.split("/"))) for f in ("favicon.ico", "assets/favicon.svg", "assets/apple-touch-icon.png", "assets/icon-192.png", "assets/icon-512.png", "assets/icon-maskable-512.png")})
