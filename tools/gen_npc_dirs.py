#!/usr/bin/env python3
"""Builds turned LEFT / RIGHT walk rows for NPC sheets that only have a front view (rows 0-2 identical).
Sheet layout (128x176): 4 cols x 4 rows of 32x44 frames, rows = down, left, right, up.
Method (no new art is drawn - this derives a plausible 3/4 turn from the front frames):
  * torso/legs narrowed to ~76% width (a body seen from the side is slimmer)
  * head narrowed to ~90% and pushed 2px toward the facing side, so the face sits on the leading edge
  * the far-side eye is painted over with the neighbouring skin colour, the near-side eye is kept
  * the right row is the mirrored left row
Re-run:  python3 tools/gen_npc_dirs.py   (only touches sheets whose left row is a copy of the front row; heroes/siblings are skipped)"""
import numpy as np, os, sys
from PIL import Image
FW, FH = 32, 44
NPCS = ['mother', 'stepfather', 'grandma', 'baker', 'guard', 'merchant', 'postman', 'priest', 'villager_a', 'villager_b']

def squash(a, x0, x1, y0, y1, scale, shift, cx):
    """resample columns of region rows y0:y1 around centre cx by `scale`, then shift by `shift` px"""
    out = np.zeros_like(a[y0:y1]); reg = a[y0:y1]
    for x in range(FW):
        sx = int(round(cx + (x - shift - cx) / scale))
        if 0 <= sx < FW: out[:, x] = reg[:, sx]
    return out

def side_frame(f):
    f = f.copy(); al = f[:, :, 3] > 0
    if not al.any(): return f
    ys, xs = np.where(al); top, bot = ys.min(), ys.max() + 1; h = bot - top
    cx = (xs.min() + xs.max()) / 2.0
    head_end = top + int(h * 0.46)
    out = np.zeros_like(f)
    out[head_end:bot] = squash(f, 0, FW, head_end, bot, 0.76, 0, cx)
    head = f[top:head_end].copy()
    # eyes: find the dark eye pixels in the face band, then repaint everything eye-like (dark pupil AND white highlight)
    # on the far (right-hand) side with the face's skin colour, so only the near eye remains
    band = slice(int(h * 0.20), int(h * 0.40)); sub = head[band]
    lum = sub[:, :, :3].astype(int).sum(2); op = sub[:, :, 3] > 0
    r, g, b_ = sub[:, :, 0].astype(int), sub[:, :, 1].astype(int), sub[:, :, 2].astype(int)
    skin_m = op & (r > g) & (g > b_) & (lum > 430) & (lum < 640) & (r > 170)
    # face interior = pixels with plenty of skin in their 5x5 neighbourhood (keeps hat, hair and outline untouched)
    pad = np.pad(skin_m.astype(int), 2); dens = sum(pad[dy:dy + sub.shape[0], dx:dx + FW] for dy in range(5) for dx in range(5))
    eyeish = op & ((lum < 150) | (lum > 620)) & (dens >= 7)
    dark = eyeish & (lum < 150); cols = np.where(dark.any(0))[0]
    if len(cols) >= 3 and skin_m.sum() > 6:
        skin = np.median(sub[skin_m][:, :3], axis=0).astype(np.uint8); mid = (cols.min() + cols.max()) / 2.0
        for x in range(int(mid) + 1, FW):
            for y in range(sub.shape[0]):
                if eyeish[y, x]: sub[y, x, :3] = skin
        head[band] = sub
    hh = np.zeros_like(f); hh[top:head_end] = head
    out[top:head_end] = squash(hh, 0, FW, top, head_end, 0.92, -2, cx)
    return out

def build(name, root='assets/actors'):
    p = f'{root}/{name}.png'; im = np.array(Image.open(p).convert('RGBA'))
    if im.shape[:2] != (176, 128): return 'skip (size)'
    fr = lambda r, c: im[r * FH:(r + 1) * FH, c * FW:(c + 1) * FW]
    if not all(np.array_equal(fr(0, c), fr(1, c)) for c in range(4)): return 'skip (already has side art)'
    for c in range(4):
        L = side_frame(fr(0, c)); im[1 * FH:2 * FH, c * FW:(c + 1) * FW] = L; im[2 * FH:3 * FH, c * FW:(c + 1) * FW] = L[:, ::-1]
    Image.fromarray(im).save(p); return 'rebuilt left/right rows'

def fix_grandma(root='assets/actors'):
    """Grandma's sheet: row 0 is an odd 3/4 pose, rows 1-2 are front views, and the back row has brown hair (she is grey).
    -> row 0 := front view (row 1), left/right rebuilt from it, back-of-head recoloured grey."""
    p = f'{root}/grandma.png'; im = np.array(Image.open(p).convert('RGBA')); fr = lambda r, c: im[r * FH:(r + 1) * FH, c * FW:(c + 1) * FW]
    if np.array_equal(fr(1, 0), fr(0, 0)): return 'skip (already fixed)'
    for c in range(4):
        F = fr(1, c).copy(); im[0:FH, c * FW:(c + 1) * FW] = F
        L = side_frame(F); im[FH:2 * FH, c * FW:(c + 1) * FW] = L; im[2 * FH:3 * FH, c * FW:(c + 1) * FW] = L[:, ::-1]
        B = fr(3, c).copy(); al = B[:, :, 3] > 0
        if al.any():
            ys = np.where(al.any(1))[0]; top = ys.min(); h = ys.max() + 1 - top; reg = B[top:top + int(h * 0.5)]
            lum = reg[:, :, :3].astype(int).sum(2) / 3.0; m = (reg[:, :, 3] > 0) & (lum > 60)
            gv = np.clip(lum * 1.7 + 35, 0, 235).astype(np.uint8)
            for ch, k in ((0, 0), (1, 0), (2, 6)): reg[:, :, ch] = np.where(m, np.clip(gv.astype(int) + k, 0, 255), reg[:, :, ch])
            B[top:top + int(h * 0.5)] = reg; im[3 * FH:4 * FH, c * FW:(c + 1) * FW] = B
    Image.fromarray(im).save(p); return 'rebuilt (front, side, grey back)'

if __name__ == '__main__':
    os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
    for n in (sys.argv[1:] or NPCS): print(f'{n:12s}', fix_grandma() if n == 'grandma' else build(n))
