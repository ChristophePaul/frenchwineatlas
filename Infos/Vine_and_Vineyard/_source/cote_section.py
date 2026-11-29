"""Bilingual Côte d'Or cross-section plate -> img/terroir/cote_dor_section.webp

Source: the layered PSD « Cote d'Or - coupe des sols.psd » (Wine Maps Old).
The English soil labels are baked into its background: they are erased by
continuing each stratum's own texture, then every term is redrawn EN + FR.
The flat duplicate « Hautes Côtes de Beaune or Nuits » layer is dropped.

    python3 cote_section.py [--preview out.png]
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from psd_tools import PSDImage
from scipy import ndimage

HERE = Path(__file__).resolve().parent
PSD = Path.home() / ("Library/CloudStorage/Dropbox/Wines Files InfoComplete/Wine List/"
                     "A quick Glance at French Wine/Wine Maps Old/Cote d'Or - coupe des sols.psd")
OUT = HERE.parent / 'img/terroir/cote_dor_section.webp'
OUT_W = 1600

FONTS = '/System/Library/Fonts/Supplemental/'
def font(style, size):
    return ImageFont.truetype(FONTS + {'r': 'Arial.ttf', 'b': 'Arial Bold.ttf',
                                       'i': 'Arial Italic.ttf', 'bi': 'Arial Bold Italic.ttf'}[style], size)

INK, FR_INK = (20, 20, 20), (122, 38, 52)              # labels on white: black EN, wine-red FR
PALE, FR_PALE = (255, 255, 255), (255, 236, 196)        # labels on the strata
COL, FR_COL = (40, 40, 36), (110, 40, 52)               # appellation columns
GREY, FR_GREY = (95, 95, 95), (122, 38, 52)             # Hautes-Côtes pointer


# ---------- erasing the baked labels ----------

def glyphs(rgb, box, kind):
    """Glyph pixels (white or dark) inside box, thin lines (strata boundaries, ~2 px) removed."""
    x0, y0, x1, y1 = box
    sub = rgb[y0:y1, x0:x1]
    m = sub.min(-1) > 225 if kind == 'white' else sub.max(-1) < 80
    m = ndimage.binary_opening(m, np.ones((3, 3)))
    full = np.zeros(rgb.shape[:2], bool)
    full[y0:y1, x0:x1] = m
    return full


def rotated_rect(shape, pts, angle, margin):
    """Mask of the rectangle, tilted by angle (deg, text rising to the left), enclosing pts + margin."""
    ys, xs = pts
    t = np.radians(angle)
    u = xs * np.cos(t) + ys * np.sin(t)               # along the text baseline
    v = -xs * np.sin(t) + ys * np.cos(t)              # across it
    yy, xx = np.mgrid[:shape[0], :shape[1]]
    U = xx * np.cos(t) + yy * np.sin(t)
    V = -xx * np.sin(t) + yy * np.cos(t)
    return ((U >= u.min() - margin) & (U <= u.max() + margin) &
            (V >= v.min() - margin) & (V <= v.max() + margin))


def text_mask(rgb, box, kind, angle, margin, keep=None):
    m = rotated_rect(rgb.shape[:2], np.nonzero(glyphs(rgb, box, kind)), angle, margin)
    return m if keep is None else m & keep


def nearest_fill(rgb, mask):
    """Give each masked pixel the colour of the nearest unmasked one (flat backgrounds)."""
    idx = ndimage.distance_transform_edt(mask, return_distances=False, return_indices=True)
    rgb[mask] = rgb[idx[0][mask], idx[1][mask]]


def best_shift(rgb, mask, box, sxs, sys_):
    """Shift (sx, sy) along the stratum that best maps the texture onto itself."""
    x0, y0, x1, y1 = box
    a = rgb.astype(np.float32)
    best = None
    for sx in sxs:
        for sy in sys_:
            tgt = a[y0:y1, x0:x1]
            src = a[y0 - sy:y1 - sy, x0 - sx:x1 - sx]
            ok = ~mask[y0:y1, x0:x1] & ~mask[y0 - sy:y1 - sy, x0 - sx:x1 - sx]
            if ok.sum() < 500:
                continue
            err = ((tgt - src) ** 2).sum(-1)[ok].mean()
            if best is None or err < best[0]:
                best = (err, sx, sy)
    return best


def continue_texture(rgb, mask, sx, sy):
    """Fill masked pixels left to right by copying from (x - sx, y - sy)."""
    xs = np.nonzero(mask.any(0))[0]
    for x in xs:
        ys = np.nonzero(mask[:, x])[0]
        rgb[ys, x] = rgb[ys - sy, x - sx]


def tile_fill(rgb, mask, sources, tile=20, seed=7):
    """Fill masked pixels tile by tile from random clean spots of a random texture."""
    rng = np.random.default_rng(seed)
    ys, xs = np.nonzero(mask)
    for ty in range(ys.min() // tile * tile, ys.max() + 1, tile):
        for tx in range(xs.min() // tile * tile, xs.max() + 1, tile):
            m = mask[ty:ty + tile, tx:tx + tile]
            if not m.any():
                continue
            for _ in range(200):
                sx, sy = sources[rng.integers(len(sources))]
                sx += int(rng.integers(-40, 41)); sy += int(rng.integers(-6, 7))
                if not mask[sy:sy + tile, sx:sx + tile].any():
                    break
            src = rgb[sy:sy + m.shape[0], sx:sx + m.shape[1]]
            rgb[ty:ty + tile, tx:tx + tile][m] = src[m]


# ---------- drawing bilingual labels ----------

def runs_size(runs):
    w = h = 0
    for text, f, dy in runs:
        b = f.getbbox(text)
        w += f.getlength(text)
        h = max(h, f.size)
    return w, h


def label(img, center, lines, angle=0, align='left', gap=4, shadow=None):
    """lines: [(runs, fill)], runs: [(text, font, dy)]. Drawn centred on `center`, rotated by angle (deg, CCW)."""
    sizes = [runs_size(r) for r, _ in lines]
    W = int(max(w for w, _ in sizes)) + 24
    H = int(sum(h for _, h in sizes) + gap * (len(lines) - 1)) + 24
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    y = 12
    for (runs, fill), (w, h) in zip(lines, sizes):
        x = 12 + {'left': 0, 'center': (W - 24 - w) / 2, 'right': W - 24 - w}[align]
        for text, f, dy in runs:
            d.text((x, y + dy), text, font=f, fill=fill)
            x += f.getlength(text)
        y += h + gap
    layer = layer.rotate(angle, resample=Image.BICUBIC, expand=True)
    pos = (int(center[0] - layer.width / 2), int(center[1] - layer.height / 2))
    if shadow:
        col, off, blur = shadow
        a = layer.split()[3].filter(ImageFilter.GaussianBlur(blur))
        sh = Image.new('RGBA', layer.size, col + (0,))
        sh.putalpha(a.point(lambda v: int(v * 0.85)))
        img.alpha_composite(sh, (pos[0] + off, pos[1] + off))
    img.alpha_composite(layer, pos)


def L(text, style, size, dy=0):
    return [(text, font(style, size), dy)]


def build():
    psd = PSDImage.open(PSD)
    rgb = np.array(psd[0].topil().convert('RGB'))

    # 1. erase the baked English labels
    # labels sitting on the white margin (leader lines start right after them)
    yy, xx = np.mgrid[:rgb.shape[0], :rgb.shape[1]]
    bottom = 1012 + 0.256 * (xx - 240)                                        # the block's bottom edge
    for box in [(20, 495, 222, 590), (24, 655, 212, 786), (500, 1084, 624, 1176)]:
        keep = (yy > bottom + 4) | (xx < 236)                                 # never into the block
        pts = np.nonzero(glyphs(rgb, box, 'dark'))
        halo = rotated_rect(rgb.shape[:2], pts, 6, 16) & keep & (rgb.max(-1) > 80)  # shadows, not the leader line
        rgb[rotated_rect(rgb.shape[:2], pts, 6, 5) & keep] = 255
        rgb[halo] = 255
    rgb[ndimage.binary_dilation(glyphs(rgb, (318, 345, 346, 367), 'dark') | (rgb.max(-1) < 200) &
                                (yy >= 345) & (yy < 367) & (xx >= 318) & (xx < 346), iterations=1)] = 255
    c = rgb.astype(int)
    grey = (c.max(-1) < 212) & (abs(c[..., 0] - c[..., 1]) < 14) & (abs(c[..., 1] - c[..., 2]) < 18)
    m = grey & (yy >= 552) & (yy < 584) & (xx >= 1262) & (xx < 1314)
    nearest_fill(rgb, ndimage.binary_dilation(m, iterations=2))              # stray « 1 » of 1er

    # strata with a regular pattern: continue the band from the left
    for box, kind, angle, sxs, sys_ in [
        ((338, 700, 446, 784), 'dark', 5, range(60, 110), range(0, 30)),      # Marl
        ((296, 812, 724, 966), 'white', 13.5, range(18, 50), range(0, 15)),   # Limestone and Shale
    ]:
        m = text_mask(rgb, box, kind, angle, 7)
        ys, xs = np.nonzero(m)
        err, sx, sy = best_shift(rgb, m, (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1), sxs, sys_)
        print('shift', box, sx, sy, round(float(err), 1))
        continue_texture(rgb, m, sx, sy)

    # sandy limestone: random speckle, refill from the clean front face of the block
    inside = yy < bottom
    m = text_mask(rgb, (256, 915, 642, 1076), 'white', 13.5, 8, keep=inside)
    sources = [(x, int(1012 + 0.256 * (x - 240)) - d) for x in range(1150, 1420, 10) for d in (70, 95, 120)]
    tile_fill(rgb, m, sources)

    # 2. only the background is kept (its arrow included): the PSD's text layers, both
    #    « Hautes Côtes de Beaune or Nuits » among them, are all redrawn below as one label
    img = Image.fromarray(rgb).convert('RGBA')

    # 3. bilingual labels
    dark_sh = ((0, 0, 0), 2, 2.2)
    soft_sh = ((150, 150, 150), 2, 2)
    label(img, (118, 543), [(L('Limestone', 'r', 40), INK), (L('Calcaire', 'i', 32), FR_INK)],
          angle=-6, shadow=soft_sh)
    label(img, (118, 722), [(L('Fossilized', 'r', 38), INK), (L('limestone', 'r', 38), INK),
                            (L('Calcaire', 'i', 31), FR_INK), (L('fossilifère', 'i', 31), FR_INK)],
          angle=-6, gap=0, shadow=soft_sh)
    label(img, (560, 1138), [(L('Loess', 'r', 40), INK), (L('Lœss', 'i', 32), FR_INK)],
          angle=-6, shadow=soft_sh)
    label(img, (392, 744), [(L('Marl', 'r', 34), INK), (L('Marne', 'i', 28), FR_INK)],
          angle=-8, gap=0, align='center', shadow=((255, 255, 255), 1, 1.5))
    label(img, (502, 866), [(L('Limestone and Shale', 'r', 30), PALE), (L('Calcaire et schiste argileux', 'i', 25), FR_PALE)],
          angle=-13.5, gap=0, shadow=dark_sh)
    label(img, (450, 1000), [(L('Sandy Limestone', 'r', 40), PALE), (L('Calcaire sableux', 'i', 33), FR_PALE)],
          angle=-13.5, gap=2, shadow=dark_sh)
    label(img, (322, 268), [(L('Hautes Côtes de Beaune', 'b', 30), GREY), (L('or Nuits', 'b', 30), GREY),
                            (L('Hautes-Côtes de Beaune', 'bi', 26), FR_GREY), (L('ou de Nuits', 'bi', 26), FR_GREY)],
          angle=-17, gap=2, align='center', shadow=((255, 255, 255), 1, 1))

    # appellation columns: text runs bottom -> top, EN line then FR line
    def column(cx, bottom, lines):
        lay = []
        for runs, fill in lines:
            lay.append((runs, fill))
        w = max(runs_size(r)[0] for r, _ in lines)
        label(img, (cx, bottom - w / 2 - 12), lines, angle=90, gap=6)
    sup = font('b', 24)
    column(1110, 470, [(L('Village Appellation', 'b', 42), COL), (L('Appellation Village', 'i', 34), FR_COL)])
    column(1232, 590, [([('1', font('b', 44), 0), ('er', sup, -2), (' Crus and Grands Crus', font('b', 44), 0)], COL),
                       (L('Premiers Crus et Grands Crus', 'i', 36), FR_COL)])
    column(1652, 500, [(L('Village Appellation', 'b', 44), COL), (L('Appellation Village', 'i', 36), FR_COL)])
    column(1846, 580, [(L('Bourgogne Regional', 'b', 44), COL), (L('Appellations', 'b', 44), COL),
                       (L('Appellations régionales', 'i', 36), FR_COL), (L('Bourgogne', 'i', 36), FR_COL)])
    return img


def color_to_alpha(img):
    """White -> transparent, so the plate blends onto the page's paper colour."""
    a = np.array(img.convert('RGB')).astype(np.float32)
    alpha = (255 - a).max(-1) / 255
    out = np.zeros(a.shape[:2] + (4,), np.float32)
    nz = alpha > 0
    out[nz, :3] = 255 - (255 - a[nz]) / alpha[nz, None]
    out[..., 3] = alpha * 255
    return Image.fromarray(np.clip(out + 0.5, 0, 255).astype(np.uint8))


if __name__ == '__main__':
    img = build()
    img = Image.alpha_composite(Image.new('RGBA', img.size, 'white'), img)
    img = img.resize((OUT_W, round(img.height * OUT_W / img.width)), Image.LANCZOS)
    if '--preview' in sys.argv:
        img.convert('RGB').save(sys.argv[sys.argv.index('--preview') + 1])
    else:
        color_to_alpha(img).save(OUT, 'WEBP', quality=90, method=6)
        print(OUT, img.size)
