#!/usr/bin/env python3
"""Build the textured pieces of «رمّم بوابة التراث» from the four approved piece photos.

Every option of a task (the right one and the two distractors) is built by the same
procedure from the same photo, at the same scale: the photo's border is mapped along
each edge of the target polygon, and the photo's own interior and motif fill the middle.
So the child cannot tell the answer from texture, sharpness or colour, only from shape.
The placed pieces are built the same way to the exact shape of each recess in the gate.

Usage: python3 tools/build_restore_gate_pieces.py SOURCE_ASSETS_DIR OUT_DIR
"""
import math
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

SRC = Path(sys.argv[1] if len(sys.argv) > 1 else 'assets')
OUT = Path(sys.argv[2] if len(sys.argv) > 2 else 'out')
OUT.mkdir(parents=True, exist_ok=True)
SS = 2  # supersampling


def load(name):
    return np.asarray(Image.open(SRC / name).convert('RGBA')).astype(np.float32)


def bilinear(img, ys, xs):
    """Sample img (H,W,C) at float coordinates with edge clamping."""
    h, w = img.shape[:2]
    xs = np.clip(xs, 0, w - 1.001)
    ys = np.clip(ys, 0, h - 1.001)
    x0 = np.floor(xs).astype(int)
    y0 = np.floor(ys).astype(int)
    fx = (xs - x0)[..., None]
    fy = (ys - y0)[..., None]
    a = img[y0, x0]
    b = img[y0, x0 + 1]
    c = img[y0 + 1, x0]
    d = img[y0 + 1, x0 + 1]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


def remap_len(s, out_len, src_len, keep_a, keep_b, mode='stretch'):
    """Keep both ends of a strip (corners, ornaments) and fit the middle.
    stretch: scale the plain middle (stone). centre: keep the carved middle at its own
    scale around the centre ornament, cutting or mirroring the rest (carved wood)."""
    s = np.asarray(s, dtype=np.float32)
    mid_out = max(out_len - keep_a - keep_b, 1e-3)
    mid_src = src_len - keep_a - keep_b
    if mode == 'centre':
        c_out = keep_a + mid_out / 2
        c_src = keep_a + mid_src / 2
        half = mid_src / 2
        d = s - c_out
        ad = np.abs(d)
        ad = np.where(ad > half, 2 * half - ad, ad)  # mirror when the edge is longer
        mid = c_src + np.sign(d) * ad
    else:
        mid = keep_a + (s - keep_a) * mid_src / mid_out
    r = np.where(s < keep_a, s, np.where(s > out_len - keep_b, src_len - (out_len - s), mid))
    return np.clip(r, 0, src_len - 1)


def strip(img, side, x0, y0, x1, y1):
    """Return a sampler for one border of a rectangular source.
    s runs clockwise along the edge, w runs inward from the outer rim."""
    def sample(w, s):
        if side == 'top':
            return bilinear(img, y0 + w, x0 + s)
        if side == 'right':
            return bilinear(img, y0 + s, x1 - w)
        if side == 'bottom':
            return bilinear(img, y1 - w, x1 - s)
        return bilinear(img, y1 - s, x0 + w)  # left
    length = {'top': x1 - x0, 'bottom': x1 - x0, 'right': y1 - y0, 'left': y1 - y0}[side]
    return sample, length


def polygon_band(poly, size, band, edge_samplers, interior=None, keep=(0, 0), scale=1.0, mode='stretch'):
    """Render a convex polygon (clockwise on screen, in output px) with a textured band.
    edge_samplers[i] = (sampler, src_len) for edge i. Band width `band` in output px;
    the sampler works in source px, `scale` = source px per output px."""
    W, H = size
    W2, H2 = W * SS, H * SS
    yy, xx = np.mgrid[0:H2, 0:W2].astype(np.float32)
    px, py = (xx + .5) / SS, (yy + .5) / SS
    n = len(poly)
    dists, alongs, lens = [], [], []
    for i in range(n):
        ax, ay = poly[i]
        bx, by = poly[(i + 1) % n]
        ex, ey = bx - ax, by - ay
        L = math.hypot(ex, ey)
        ux, uy = ex / L, ey / L
        # inward normal for a clockwise polygon in screen coordinates (y down)
        nx, ny = -uy, ux
        dists.append((px - ax) * nx + (py - ay) * ny)
        alongs.append((px - ax) * ux + (py - ay) * uy)
        lens.append(L)
    D = np.stack(dists)
    inside = (D >= 0).all(axis=0)
    k = np.argmin(D, axis=0)
    dmin = np.take_along_axis(D, k[None], 0)[0]
    out = np.zeros((H2, W2, 4), np.float32)
    inb = inside & (dmin < band)
    for i in range(n):
        m = inb & (k == i)
        if not m.any():
            continue
        sampler, src_len = edge_samplers[i]
        s_out = alongs[i][m]
        s_src = remap_len(s_out * scale, lens[i] * scale, src_len, keep[0], keep[1], mode)
        out[m] = sampler(dmin[m] * scale, s_src)
    if interior is not None:
        mi = inside & ~inb
        out[mi] = interior(px[mi], py[mi])
    out[~inside] = 0
    return finish(out, W, H)


def finish(out, W, H):
    # premultiply, downsample, unpremultiply: no dark fringes
    a = out[..., 3:4] / 255.0
    pm = np.concatenate([out[..., :3] * a, out[..., 3:4]], axis=2)
    pm = cv2.resize(pm, (W, H), interpolation=cv2.INTER_AREA)
    a = np.clip(pm[..., 3:4] / 255.0, 1e-4, 1)
    rgb = np.where(a > 1e-3, pm[..., :3] / a, 0)
    res = np.concatenate([np.clip(rgb, 0, 255), np.clip(pm[..., 3:4], 0, 255)], axis=2)
    return Image.fromarray(res.astype(np.uint8), 'RGBA')


def tiled_patch(img, x0, y0, w, h):
    """Seamless (mirrored) cream/linen background from a clean patch."""
    patch = img[y0:y0 + h, x0:x0 + w]
    def sample(px_src, py_src):
        tx = np.mod(px_src, 2 * w)
        ty = np.mod(py_src, 2 * h)
        tx = np.where(tx >= w, 2 * w - 1 - tx, tx)
        ty = np.where(ty >= h, 2 * h - 1 - ty, ty)
        return bilinear(patch, ty, tx)
    return sample


def motif_layer(img, cx, cy, half, keep_r, max_box):
    """Lift only the stitches of the central motif around (cx,cy): thread components whose
    centre lies within keep_r, that are smaller than max_box and that do not run off the crop
    (so the border line and the corner flowers stay behind). The motif then sits on the new cloth with no patch edge."""
    crop = img[int(cy - half):int(cy + half), int(cx - half):int(cx + half)].copy()
    hh, ww = crop.shape[:2]
    r, g, b = crop[..., 0], crop[..., 1], crop[..., 2]
    ink = (((r - g) > 55) | ((r + g + b) < 360)).astype(np.uint8)
    n, lab, stats, cents = cv2.connectedComponentsWithStats(ink, 8)
    keep = np.zeros(n, bool)
    for i in range(1, n):
        x, y, w, h, area = stats[i]
        d = math.hypot(cents[i][0] - ww / 2, cents[i][1] - hh / 2)
        touches = x <= 1 or y <= 1 or x + w >= ww - 1 or y + h >= hh - 1
        keep[i] = d < keep_r and max(w, h) < max_box and not touches and area >= 60
    m = cv2.dilate(keep[lab].astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32)
    soft = cv2.GaussianBlur(m, (0, 0), 0.8)
    crop[..., 3] = 255 * np.clip(soft * 1.5, 0, 1)
    return crop


def interior_with_motif(bg, motif, centre, motif_px, scale):
    """Background texture plus one motif of fixed size motif_px (output px) at centre."""
    mh = motif.shape[0]
    k = mh / motif_px
    def sample(px, py):
        base = bg(px * scale, py * scale)
        mx = (px - centre[0]) * k + mh / 2
        my = (py - centre[1]) * k + mh / 2
        ok = (mx >= 0) & (mx < mh - 1) & (my >= 0) & (my < mh - 1)
        top = np.zeros_like(base)
        if ok.any():
            top[ok] = bilinear(motif, my[ok], mx[ok])
        a = top[..., 3:4] / 255.0
        res = base.copy()
        res[..., :3] = base[..., :3] * (1 - a) + top[..., :3] * a
        res[..., 3] = 255
        return res
    return sample


def incenter(poly):
    n = len(poly)
    ws, sx, sy = 0, 0, 0
    for i in range(n):
        a = poly[i - 1]
        b = poly[(i + 1) % n]
        L = math.hypot(b[0] - a[0], b[1] - a[1])  # opposite side for triangles only
        ws += L
        sx += L * poly[i][0]
        sy += L * poly[i][1]
    if n == 3:
        return sx / ws, sy / ws
    return sum(p[0] for p in poly) / n, sum(p[1] for p in poly) / n


def fit(poly, box, pad):
    xs = [p[0] for p in poly]
    ys = [p[1] for p in poly]
    w, h = max(xs) - min(xs), max(ys) - min(ys)
    k = min((box[0] - 2 * pad) / w, (box[1] - 2 * pad) / h)
    ox = (box[0] - w * k) / 2 - min(xs) * k
    oy = (box[1] - h * k) / 2 - min(ys) * k
    return [(x * k + ox, y * k + oy) for x, y in poly], k


def save(img, name, q=92):
    img.save(OUT / name, 'WEBP', quality=q, method=6)
    print(name, img.size, (OUT / name).stat().st_size)


# ------------------------------------------------------------------ window (carved wood frame)
WIN = load('window-frame.webp')
WX0, WY0, WX1, WY1, WT = 9, 9, 290, 528, 68  # outer rim and frame width in the photo
win_edges = {s: strip(WIN, s, WX0, WY0, WX1, WY1) for s in ('top', 'right', 'bottom', 'left')}


def window_piece(poly_src, sides, box, pad, name):
    """poly_src in photo px (so the frame keeps the photo's thickness), fitted into box."""
    poly, k = fit(poly_src, box, pad)
    img = polygon_band(poly, box, WT * k, [win_edges[s] for s in sides], None,
                       keep=(WT * 1.02, WT * 1.02), scale=1 / k, mode='centre')
    save(img, name)
    return k


# ------------------------------------------------------------------ tile (cross-stitch stone tile)
TILE = load('square-tile.webp')
TX0, TY0, TX1, TY1, TT = 8, 8, 416, 405, 50
tile_mid = {
    'top': strip(TILE, 'top', TX0, TY0, TX1, TY1),
    'right': strip(TILE, 'right', TX0, TY0, TX1, TY1),
    'bottom': strip(TILE, 'bottom', TX0, TY0, TX1, TY1),
    'left': strip(TILE, 'left', TX0, TY0, TX1, TY1),
}
TILE_BG = tiled_patch(TILE, 56, 233, 28, 28)
TILE_MOTIF = motif_layer(TILE, 212, 206, 175, 400, 400)

# ------------------------------------------------------------------ triangle (linen tatreez)
TRI = load('triangle-tatreez.webp')
TRI_BG = tiled_patch(TRI, 351, 220, 26, 26)
TRI_MOTIF = motif_layer(TRI, 280, 292, 180, 400, 400)


def base_strip(img, y_rim, x_from, x_to, depth):
    """Use the plain middle of the triangle's base as the border for every edge."""
    def sample(w, s):
        span = x_to - x_from
        t = np.mod(s, 2 * span)
        t = np.where(t >= span, 2 * span - t, t)
        return bilinear(img, y_rim - w, x_from + t)
    return sample, 10 ** 6


TRI_EDGE = base_strip(TRI, 474, 150, 410, 40)
TILE_EDGE = None


def stitched_piece(poly_src, box, pad, band_src, edge, bg, motif, motif_src, name):
    poly, k = fit(poly_src, box, pad)
    c = incenter(poly)
    img = polygon_band(poly, box, band_src * k, [edge] * len(poly),
                       interior_with_motif(bg, motif, c, motif_src * k, 1 / k), scale=1 / k)
    save(img, name)


def tile_edge_sampler():
    """Border of the tile: the dashed red rim from the middle of the top edge, repeated."""
    def sample(w, s):
        span = 220
        t = np.mod(s, 2 * span)
        t = np.where(t >= span, 2 * span - t, t)
        return bilinear(TILE, TY0 + w, 100 + t)
    return sample, 10 ** 6


TILE_EDGE = tile_edge_sampler()

# ------------------------------------------------------------------ corner (stone L)
COR = load('right-angle-corner.webp')
CX0, CY0, CT = 8, 8, 145  # outer corner and arm thickness in the photo
CXE, CYE = 545, 553       # arm ends


def corner_piece(len_a, len_b, deg, box, pad, name, exact=None, common=False, ta=CT, tb=CT):
    """Two stone arms from a common outer corner: arm A to the right, arm B turned by deg
    (clockwise on screen). Lengths and thicknesses (ta, tb) in photo px; the photo's arm
    cross-section is scaled to each thickness. The join is mitred on the bisector."""
    th = math.radians(deg)
    d1 = (1.0, 0.0)
    d2 = (math.cos(th), math.sin(th))
    n1 = (0.0, 1.0)                       # inner side of arm A (toward arm B)
    n2 = (math.sin(th), -math.cos(th))    # inner side of arm B (toward arm A)
    pts = [(0, 0), (len_a, 0), (len_a, ta), (0, 0),
           (len_b * d2[0], len_b * d2[1]), (len_b * d2[0] + tb * n2[0], len_b * d2[1] + tb * n2[1])]
    if exact:
        k, ox, oy, W, H = exact
    else:
        xs = [p[0] for p in pts]
        ys = [p[1] for p in pts]
        W, H = box
        k = min((W - 2 * pad) / (max(xs) - min(xs)), (H - 2 * pad) / (max(ys) - min(ys)))
        if common:  # one scale for the three corners: the longest arm fits the box
            k = (W - 2 * pad) / (len_b + tb * 0.2)
        ox = (W - (max(xs) - min(xs)) * k) / 2 - min(xs) * k
        oy = (H - (max(ys) - min(ys)) * k) / 2 - min(ys) * k
    if not exact:
        keep_geom(name.replace('.webp', ''), [(ox, oy), (ox + len_a * k, oy), (ox + len_b * d2[0] * k, oy + len_b * d2[1] * k)])
    W2, H2 = int(W * SS), int(H * SS)
    yy, xx = np.mgrid[0:H2, 0:W2].astype(np.float32)
    x = ((xx + .5) / SS - ox) / k
    y = ((yy + .5) / SS - oy) / k
    s1, w1 = x * d1[0] + y * d1[1], x * n1[0] + y * n1[1]
    s2, w2 = x * d2[0] + y * d2[1], x * n2[0] + y * n2[1]
    both = (w1 >= 0) & (w2 >= 0)  # inside both outer edges: a clean mitred tip at any angle
    in1 = (s1 >= 0) & (s1 <= len_a) & (w1 <= ta) & both
    in2 = (s2 >= 0) & (s2 <= len_b) & (w2 <= tb) & both
    # mitre on the line through the outer and the inner corner of the joint
    ix, iy = inner_corner(th, ta, tb)
    side1 = (ix * y - iy * x) < 0
    use1 = in1 & (~in2 | side1)
    use2 = in2 & ~use1
    out = np.zeros((H2, W2, 4), np.float32)
    # arm A samples the photo's top arm, arm B the photo's left arm (rotated)
    # both arms start after the photo's corner square, so every corner is a plain mitred
    # joint (no ornament that differs between the right piece and the distractors)
    sa = remap_len(s1[use1], len_a, CXE - CX0 - CT, 0, 40)
    out[use1] = bilinear(COR, CY0 + w1[use1] * CT / ta, CX0 + CT + sa)
    sb = remap_len(s2[use2], len_b, CYE - CY0 - CT, 0, 150)
    out[use2] = bilinear(COR, CY0 + CT + sb, CX0 + w2[use2] * CT / tb)
    img = finish(out, int(W), int(H))
    save(img, name)
    return img


def inner_corner(th, ta, tb):
    """Where the inner edges of the two arms meet (outer corner at the origin)."""
    d2 = (math.cos(th), math.sin(th))
    n2 = (math.sin(th), -math.cos(th))
    # inner edge of A: y = ta ; inner edge of B: points p with p·n2 = tb
    # solve x*n2x + ta*n2y = tb
    x = (tb - ta * n2[1]) / n2[0] if abs(n2[0]) > 1e-6 else 0
    return x, ta


# Recesses in gate-background.webp (1672×941), measured on the photo.
SLOTS = {
    'window': [(1117, 195), (1212, 195), (1212, 362), (1117, 362)],
    'tile': [(1136, 467), (1226, 467), (1226, 563), (1136, 563)],
    'triangle': [(822, 109), (894, 211), (751, 211)],
    'corner': (487, 330, 547, 462, 60, 38),  # outer corner, arm A end x, arm B end y, thickness A, B
}
PLACED_SCALE = 4


def centred(poly_src, k, box):
    xs = [p[0] for p in poly_src]; ys = [p[1] for p in poly_src]
    ox = (box[0] - (max(xs) - min(xs)) * k) / 2 - min(xs) * k
    oy = (box[1] - (max(ys) - min(ys)) * k) / 2 - min(ys) * k
    return [(x * k + ox, y * k + oy) for x, y in poly_src]


def extent(poly):
    xs = [p[0] for p in poly]; ys = [p[1] for p in poly]
    return max(max(xs) - min(xs), max(ys) - min(ys))


def local(poly):
    xs = [p[0] for p in poly]; ys = [p[1] for p in poly]
    return [((x - min(xs)) * PLACED_SCALE, (y - min(ys)) * PLACED_SCALE) for x, y in poly], \
        (int(round((max(xs) - min(xs)) * PLACED_SCALE)), int(round((max(ys) - min(ys)) * PLACED_SCALE)))


GEOM = {}


def keep_geom(name, poly):
    GEOM[name] = [[round(x, 1), round(y, 1)] for x, y in poly]


def build():
    BOX = (360, 360)
    PAD = 16
    usable = BOX[0] - 2 * PAD

    # ---- Task 1: window frame (rectangle taller than wide / square / triangle)
    rect = [(0, 0), (WX1 - WX0, 0), (WX1 - WX0, WY1 - WY0), (0, WY1 - WY0)]
    sq = WX1 - WX0
    square = [(0, 0), (sq, 0), (sq, sq), (0, sq)]
    ts = 440
    tri = [(ts / 2, 0), (ts, ts * math.sqrt(3) / 2), (0, ts * math.sqrt(3) / 2)]
    k = usable / max(extent(p) for p in (rect, square, tri))
    for poly, sides, name in [(rect, ['top', 'right', 'bottom', 'left'], 'win-rect'),
                              (square, ['top', 'right', 'bottom', 'left'], 'win-square'),
                              (tri, ['right', 'bottom', 'left'], 'win-tri')]:
        keep_geom(name, centred(poly, k, BOX))
        img = polygon_band(centred(poly, k, BOX), BOX, WT * k, [win_edges[x] for x in sides], None,
                           keep=(WT * 1.02, WT * 1.02), scale=1 / k, mode='centre')
        save(img, name + '.webp')
    poly, size = local(SLOTS['window'])
    kk = size[0] / (WX1 - WX0)
    save(polygon_band(poly, size, WT * kk, [win_edges[x] for x in ['top', 'right', 'bottom', 'left']], None,
                      keep=(WT * 1.02, WT * 1.02), scale=1 / kk, mode='centre'), 'placed-window.webp')

    # ---- Task 2: tile (square / rectangle / rhombus), one motif size for all
    side = 400
    t_square = [(0, 0), (side, 0), (side, side), (0, side)]
    t_rect = [(0, 0), (600, 0), (600, 340), (0, 340)]
    h60 = side * math.sin(math.radians(60))
    t_rhombus = [(0, 0), (side, 0), (side + side / 2, h60), (side / 2, h60)]
    k = usable / max(extent(p) for p in (t_square, t_rect, t_rhombus))
    motif_src = 250
    for poly, name in [(t_square, 'tile-square'), (t_rect, 'tile-rect'), (t_rhombus, 'tile-rhombus')]:
        pp = centred(poly, k, BOX)
        keep_geom(name, pp)
        save(polygon_band(pp, BOX, TT * k, [TILE_EDGE] * len(pp),
                          interior_with_motif(TILE_BG, TILE_MOTIF, incenter(pp), motif_src * k, 1 / k),
                          scale=1 / k), name + '.webp')
    poly, size = local(SLOTS['tile'])
    kk = size[0] / side
    save(polygon_band(poly, size, TT * kk, [TILE_EDGE] * 4,
                      interior_with_motif(TILE_BG, TILE_MOTIF, incenter(poly), motif_src * kk, 1 / kk),
                      scale=1 / kk), 'placed-tile.webp')

    # ---- Task 3: tatreez (triangle shaped like the recess / square / trapezoid)
    ap, br, bl = SLOTS['triangle']
    base = 520
    f = base / (br[0] - bl[0])
    g_tri = [((ap[0] - bl[0]) * f, 0), (base, (br[1] - ap[1]) * f), (0, (br[1] - ap[1]) * f)]
    g_sq = [(0, 0), (380, 0), (380, 380), (0, 380)]
    g_trap = [(140, 0), (380, 0), (520, 300), (0, 300)]
    k = usable / max(extent(p) for p in (g_tri, g_sq, g_trap))
    motif_tri = 250
    for poly, name in [(g_tri, 'tri-good'), (g_sq, 'tri-square'), (g_trap, 'tri-trap')]:
        pp = centred(poly, k, BOX)
        keep_geom(name, pp)
        save(polygon_band(pp, BOX, 36 * k, [TRI_EDGE] * len(pp),
                          interior_with_motif(TRI_BG, TRI_MOTIF, incenter(pp), motif_tri * k, 1 / k),
                          scale=1 / k), name + '.webp')
    poly, size = local(SLOTS['triangle'])
    kk = size[0] / base
    save(polygon_band(poly, size, 36 * kk, [TRI_EDGE] * 3,
                      interior_with_motif(TRI_BG, TRI_MOTIF, incenter(poly), motif_tri * kk, 1 / kk),
                      scale=1 / kk), 'placed-triangle.webp')

    # ---- Task 4: stone corner (right / acute / obtuse), arms shaped like the recess
    x0, y0, xa, yb, tha, thb = SLOTS['corner']
    f = CT / thb  # photo px per gate px: arm B keeps the photo's thickness
    la, lb, ta, tb = (xa - x0) * f, (yb - y0) * f, tha * f, thb * f
    for deg, name in [(90, 'corner-90'), (45, 'corner-45'), (130, 'corner-130')]:
        corner_piece(la, lb, deg, BOX, PAD, name + '.webp', common=True, ta=ta, tb=tb)
    kk = PLACED_SCALE / f
    corner_piece(la, lb, 90, None, 0, 'placed-corner.webp', ta=ta, tb=tb,
                 exact=(kk, 0, 0, round((xa - x0) * PLACED_SCALE), round((yb - y0) * PLACED_SCALE)))


if __name__ == '__main__':
    import json
    build()
    (OUT / 'geometry.json').write_text(json.dumps(GEOM, separators=(',', ':')))
    print(json.dumps(GEOM, separators=(',', ':')))
