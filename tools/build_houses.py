"""Assemble modular houses from the props sheet (wall modules + roofs) -> assets/props/house_*.png.
Usage: python3 tools/build_houses.py   (run after build_from_sheet.py; writes PNGs + appends to the manifest JS)"""
import os, sys, json, re
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
S = Image.open(os.path.join(HERE, 'source', 'props_sheet.png')).convert('RGB')
PS = 0.85

def keyout(box, thr=46):
    """crop a box and make the dark panel background transparent by flood-filling from the border (keeps dark interior pixels)."""
    im = S.crop(box); a = np.asarray(im).astype(np.float32)
    edge = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]); bg = np.median(edge, axis=0)
    near = np.sqrt(((a - bg) ** 2).sum(-1)) < thr
    lab, n = ndi.label(near); border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    outside = np.isin(lab, list(border))
    alpha = np.where(outside, 0, 255).astype(np.uint8)
    alpha = ndi.binary_opening(alpha > 0, iterations=1).astype(np.uint8) * 255
    out = Image.fromarray(np.dstack([a.astype(np.uint8), alpha]), 'RGBA')
    bb = out.getbbox(); return out.crop(bb) if bb else out

def sc(im, f): return im.resize((max(1, round(im.width * f)), max(1, round(im.height * f))), Image.NEAREST if f >= 1 else Image.LANCZOS)

# manual boxes in sheet pixels (found from 2x crops of the building / roof panels)
WALL = {'window': (20, 44, 118, 148), 'door': (129, 44, 192, 148), 'brace': (208, 44, 283, 148), 'beams': (295, 44, 366, 148),
        'plain': (24, 156, 117, 254), 'gable': (132, 156, 240, 254), 'slats': (249, 156, 308, 254)}

def wall(name):
    """wall modules are rectangles: take the tight bbox of the keyed piece and keep EVERYTHING inside it opaque (dark timber == panel colour)."""
    k = keyout(WALL[name]); im = S.crop(WALL[name]); a = np.asarray(im)
    # re-derive bbox from the keyed alpha on the original crop
    edge = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]).astype(np.float32); bg = np.median(edge, axis=0)
    fg = np.sqrt(((a.astype(np.float32) - bg) ** 2).sum(-1)) > 46
    ys, xs = np.where(ndi.binary_opening(fg, iterations=1)); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    return im.crop((x0, y0, x1, y1)).convert('RGBA')

ROOFBOX = {'gable': (396, 41, 495, 136), 'chimney': (503, 30, 592, 92), 'slab': (398, 139, 484, 194), 'slab2': (398, 199, 482, 243)}

def roofs():
    out = {}
    for k, b in ROOFBOX.items():
        im = S.crop(b); a = np.asarray(im).astype(np.float32); edge = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]); bg = np.median(edge, axis=0)
        fg = np.sqrt(((a - bg) ** 2).sum(-1)) > 46; fg = ndi.binary_closing(fg, iterations=2); fg = ndi.binary_opening(fg, iterations=1)
        lab, n = ndi.label(fg); sizes = ndi.sum(fg, lab, range(1, n + 1)); keep = lab == (1 + int(np.argmax(sizes)))
        if k != 'gable': keep = ndi.binary_fill_holes(keep)
        rgba = Image.fromarray(np.dstack([a.astype(np.uint8), (keep * 255).astype(np.uint8)]), 'RGBA'); out[k] = rgba.crop(rgba.getbbox())
    return out

def fill_gable(r):
    """fill the open triangle under a gable roof with dark timber so it reads as the attic wall"""
    a = np.array(r); H, W = a.shape[:2]
    for x in range(W):
        col = np.where(a[:, x, 3] > 0)[0]
        if len(col) == 0: continue
        for y in range(col[0], H):
            if a[y, x, 3] == 0 and y < H - 8: a[y, x] = (58, 38, 30, 255) if (x // 6) % 2 else (50, 32, 26, 255)
    return Image.fromarray(a, 'RGBA')

def row(mods, width=None):
    W = sum(m.width for m in mods); H = max(m.height for m in mods); out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); x = 0; centers = []
    for m in mods: out.alpha_composite(m, (x, H - m.height)); centers.append(x + m.width / 2); x += m.width
    if width and W > width: cx = (W - width) // 2; out = out.crop((cx, 0, cx + width, H)); centers = [c - cx for c in centers]
    return out, centers

def stack(roof, walls, overlap=10, roof_w=None):
    w = walls.width; r = roof
    if roof.width < w: r = roof.resize((w, roof.height), Image.NEAREST)
    W = max(w, r.width); out = Image.new('RGBA', (W, r.height + walls.height - overlap), (0, 0, 0, 0))
    out.alpha_composite(walls, ((W - w) // 2, r.height - overlap)); out.alpha_composite(r, ((W - r.width) // 2, 0)); return out

def tint(im, rgb):
    a = np.array(im).astype(np.float32); m = np.array(rgb, np.float32) / 255
    a[..., :3] = np.clip(a[..., :3] * m, 0, 255); return Image.fromarray(a.astype(np.uint8), 'RGBA')

def gables(g, n, step=None):
    step = step or g.width - 20; out = Image.new('RGBA', (g.width + (n - 1) * step, g.height), (0, 0, 0, 0))
    for i in range(n): out.alpha_composite(g, (i * step, 0))
    return out

def build_all():
    R = roofs(); G = fill_gable(R['gable']); Wm = {k: wall(k) for k in WALL}; houses = {}
    w, c = row([Wm['window'], Wm['door']]); houses['house_small'] = (stack(gables(G, 2), w, 12), c[1] + (gables(G, 2).width - w.width) // 2)
    w, c = row([Wm['window'], Wm['door'], Wm['window']]); houses['house_inn'] = (stack(gables(G, 3), w, 12), c[1] + (gables(G, 3).width - w.width) // 2)
    w, c = row([Wm['plain'], Wm['door'], Wm['plain']]); houses['house_hall'] = (stack(gables(G, 3, 70), w, 12), c[1] + (gables(G, 3, 70).width - w.width) // 2)
    w, c = row([Wm['brace'], Wm['door']]); houses['house_shed'] = (stack(G.resize((w.width + 10, int(G.height * .8)), Image.NEAREST), w, 8), c[1] + 5)
    return houses

if __name__ == '__main__':
    out = os.path.join(ROOT, 'assets', 'props'); H = build_all(); meta = {}; man = open(os.path.join(ROOT, 'js', 'data', 'assets_manifest.js')).read()
    j = json.loads(man[man.index('{'):man.rindex('}') + 1]); os.makedirs('/tmp/hz', exist_ok=True)
    for k, (im, door_cx) in H.items():
        f = PS; im2 = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS); dcx = round(door_cx * f)
        im2.save(os.path.join(out, k + '.png')); j['props'][k] = [im2.width, im2.height]; meta[k] = {'doorDx': dcx - im2.width // 2}
        bg = Image.new('RGBA', im2.size, (90, 120, 150, 255)); bg.alpha_composite(im2); bg.resize((im2.width * 2, im2.height * 2), Image.NEAREST).save(f'/tmp/hz/{k}.png'); print(k, im2.size, meta[k])
    open(os.path.join(ROOT, 'js', 'data', 'assets_manifest.js'), 'w').write('/* generated by tools/build_from_sheet.py (+ build_houses.py) */\nconst ASSETS = ' + json.dumps(j, indent=1) + ';\n')
    open(os.path.join(ROOT, 'js', 'data', 'houses.js'), 'w').write('/* generated by tools/build_houses.py: door offset (px from sprite centre) per house sprite */\nconst HOUSES = ' + json.dumps(meta) + ';\n')
