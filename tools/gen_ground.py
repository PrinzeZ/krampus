"""Ground tiles: clean pixel-art snow (4 variants), packed-snow trail, and 16 trail<->snow edge variants (autotile bitmask).
Post-processes assets/tiles/tileset.png: row 0 tiles 0-4 replaced, row 1 = path variants (index 16 + mask; N=1 E=2 S=4 W=8 = neighbour is snow).
Run after build_from_sheet.py:  python3 tools/gen_ground.py"""
import os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); TS = 32
SNOW = dict(base=(212, 226, 243), light=(234, 243, 252), shade=(188, 207, 233), deep=(165, 188, 222), spark=(255, 255, 255))
PATH = dict(base=(176, 170, 182), light=(198, 193, 205), shade=(150, 144, 160), deep=(122, 116, 134), dirt=(160, 148, 150))

def pnoise(r, sigma=3.2):
    """tileable organic noise in [-1,1]: gaussian-blurred random field with wrap-around"""
    v = ndi.gaussian_filter(r.randn(TS, TS), sigma, mode='wrap'); v -= v.mean(); return v / np.abs(v).max()

def paint(seed, P, kind):
    r = np.random.RandomState(seed); v = pnoise(r, 3.0); w = pnoise(r, 2.0); a = np.zeros((TS, TS, 3), np.uint8); a[:] = P['base']
    hi, lo = (.45, -.42) if kind == 'snow' else (.62, -.6)
    a[v > hi] = P['light']; a[v < lo] = P['shade']
    if kind == 'snow': a[v < -.8] = P['deep']
    for _ in range(2 if kind == 'snow' else 4):                       # short wind-drift / trample dashes
        x, y, L = r.randint(0, TS), r.randint(0, TS), r.randint(3, 7); c = P['shade'] if r.rand() < .6 else P['light']
        for i in range(L): a[y % TS, (x + i) % TS] = c
    if kind == 'snow':
        for _ in range(3): a[r.randint(0, TS), r.randint(0, TS)] = P['spark']
    else:
        for _ in range(5): a[r.randint(0, TS), r.randint(0, TS)] = P['dirt'] if r.rand() < .6 else P['deep']
        for _ in range(3): a[r.randint(0, TS), r.randint(0, TS)] = P['light']
    return Image.fromarray(a, 'RGB').convert('RGBA')

def edge_variant(mask, path, snow, seed):
    r = np.random.RandomState(seed + mask * 13); p = np.array(path.convert('RGB')); s = np.array(snow.convert('RGB'))
    yy, xx = np.mgrid[0:TS, 0:TS]; sm = np.zeros((TS, TS), bool)
    def wob(n): return 3 + np.round(1.6 * np.sin(np.linspace(0, 2 * np.pi * 2, TS) + r.rand() * 6) + r.uniform(-.7, .7, TS)).astype(int)    # irregular 2-5px bank
    if mask & 1: sm |= yy < wob(0)[xx]
    if mask & 4: sm |= (TS - 1 - yy) < wob(0)[xx]
    if mask & 8: sm |= xx < wob(0)[yy]
    if mask & 2: sm |= (TS - 1 - xx) < wob(0)[yy]
    for cx, cy, a_, b_ in ((0, 0, 1, 8), (TS - 1, 0, 2, 1), (TS - 1, TS - 1, 4, 2), (0, TS - 1, 8, 4)):   # round outer corners where two snow sides meet
        if (mask & a_) and (mask & b_): sm |= ((xx - cx) ** 2 + (yy - cy) ** 2) < 49
    out = p.copy(); out[sm] = s[sm]
    ring_snow = sm & ndi.binary_dilation(~sm, iterations=1); ring_path = (~sm) & ndi.binary_dilation(sm, iterations=1); ring_path2 = (~sm) & ndi.binary_dilation(sm, iterations=2) & ~ring_path
    out[ring_snow] = SNOW['light']; out[ring_path] = PATH['deep']; out[ring_path2] = PATH['shade']
    return Image.fromarray(out.astype(np.uint8), 'RGB').convert('RGBA')

def main():
    f = os.path.join(ROOT, 'assets', 'tiles', 'tileset.png'); ts = Image.open(f).convert('RGBA')
    if ts.height < 2 * TS: n = Image.new('RGBA', (ts.width, 2 * TS), (0, 0, 0, 0)); n.paste(ts, (0, 0)); ts = n
    snows = [paint(i + 21, SNOW, 'snow') for i in range(4)]; path = paint(77, PATH, 'path')
    for i, t in enumerate(snows): ts.paste(t, (i * TS, 0))
    ts.paste(path, (4 * TS, 0))
    hp = snows[1].copy(); g = ImageDraw.Draw(hp)
    for x, y in [(6, 4), (19, 15), (8, 23), (21, 28)]: g.polygon([(x, y), (x + 4, y), (x + 5, y + 6), (x + 3, y + 5), (x + 1, y + 6)], fill=(120, 104, 124, 255))
    ts.paste(hp, (15 * TS, 0))
    for m in range(16): ts.paste(edge_variant(m, paint(77, PATH, 'path'), paint(21 + m % 4, SNOW, 'snow'), 5), (m * TS, TS))
    # row 2: floor + snow splatter + hoofprint (snow blown in through the window) for floors FLOOR(6) / FLOOR_DARK(7) / FLOOR_ATTIC(10)
    if ts.height < 3 * TS: n = Image.new('RGBA', (ts.width, 3 * TS), (0, 0, 0, 0)); n.paste(ts, (0, 0)); ts = n
    for k, col in enumerate((6, 7, 10)):
        base = np.array(ts.crop((col * TS, 0, col * TS + TS, TS)).convert('RGB')); r = np.random.RandomState(300 + k)
        v = pnoise(r, 2.6); m = v > .12; m = ndi.binary_opening(m, iterations=1); ring = m & ndi.binary_dilation(~m)
        base[m] = SNOW['base']; base[m & (pnoise(r, 2.0) < -.3)] = SNOW['shade']; base[ring] = SNOW['light']
        im = Image.fromarray(base, 'RGB').convert('RGBA'); g = ImageDraw.Draw(im)
        x, y = 12 + k * 2, 9
        g.polygon([(x, y), (x + 4, y), (x + 5, y + 6), (x + 3, y + 5), (x + 1, y + 6)], fill=(96, 82, 98, 255)); g.polygon([(x + 12, y + 8), (x + 16, y + 8), (x + 17, y + 14), (x + 15, y + 13), (x + 13, y + 14)], fill=(96, 82, 98, 255))
        ts.paste(im, (k * TS, 2 * TS))
    # row 2, cells 8-9: frozen-lake ice (tile ids 40, 41): glassy blue with pale streaks and hairline cracks
    ICE = dict(base=(150, 196, 230), light=(190, 226, 248), shade=(118, 168, 212), deep=(92, 140, 190))
    for k in range(2):
        r = np.random.RandomState(900 + k); v = pnoise(r, 3.4); a = np.zeros((TS, TS, 3), np.uint8); a[:] = ICE['base']
        a[v > .5] = ICE['light']; a[v < -.5] = ICE['shade']
        for _ in range(3):                                            # pale diagonal gloss streaks
            x, y = r.randint(0, TS), r.randint(0, TS)
            for i in range(r.randint(5, 11)): a[(y + i) % TS, (x + i) % TS] = ICE['light']
        for _ in range(2 + k):                                        # hairline cracks
            x, y = r.randint(2, TS - 2), r.randint(2, TS - 2)
            for i in range(r.randint(6, 13)):
                a[y % TS, x % TS] = ICE['deep']; x += r.choice([-1, 0, 1, 1]); y += r.choice([0, 1, 1])
        ts.paste(Image.fromarray(a, 'RGB').convert('RGBA'), ((8 + k) * TS, 2 * TS))

    # ---- row 2, cells 10-12: crypt flagstone floor (ids 42-44)
    STONE = dict(base=(88, 92, 110), light=(108, 113, 132), shade=(70, 74, 92), mortar=(40, 42, 56), moss=(66, 92, 84), chip=(126, 130, 148))
    for k in range(3):
        r = np.random.RandomState(1200 + k); a = np.zeros((TS, TS, 3), np.uint8); a[:] = STONE['base']
        v = pnoise(r, 2.4); a[v > .45] = STONE['light']; a[v < -.45] = STONE['shade']
        yy, xx = np.mgrid[0:TS, 0:TS]
        a[(yy % 16) == 0] = STONE['mortar']
        j0 = 10 + r.randint(0, 8); j1 = (j0 + 14 + r.randint(0, 5)) % TS
        a[1:16, j0] = STONE['mortar']; a[17:TS, j1] = STONE['mortar']
        a[1:16, (j0 + 1) % TS] = np.where((np.arange(1, 16) % 2 == 0)[:, None], STONE['light'], STONE['base'])
        for _ in range(7): a[r.randint(0, TS), r.randint(0, TS)] = STONE['chip']
        if k == 1:
            for _ in range(2):
                x, y = r.randint(4, TS - 4), r.randint(2, 10)
                for i in range(r.randint(8, 15)): a[min(y, TS - 1), x % TS] = STONE['mortar']; x += r.choice([-1, 0, 1]); y += r.choice([0, 1, 1])
        if k == 2:
            m_ = ndi.binary_opening(pnoise(r, 2.2) > .35); a[m_] = STONE['moss']
        a[0, :] = STONE['mortar']
        ts.paste(Image.fromarray(a, 'RGB').convert('RGBA'), ((10 + k) * TS, 2 * TS))
    # ---- row 2, cells 13-14: ice variants (ids 45 frosted, 46 deep)
    for k, kind in enumerate(('frost', 'deep')):
        r = np.random.RandomState(1500 + k); v = pnoise(r, 3.0); a = np.zeros((TS, TS, 3), np.uint8); a[:] = ICE['base']
        if kind == 'frost':
            a[v > .1] = (206, 232, 248); a[v > .5] = (232, 245, 253); a[v < -.55] = ICE['shade']
            for _ in range(14): a[r.randint(0, TS), r.randint(0, TS)] = (250, 253, 255)
            for _ in range(2):
                x, y = r.randint(0, TS), r.randint(0, TS)
                for i in range(r.randint(5, 9)): a[(y + i // 2) % TS, (x + i) % TS] = (240, 250, 255)
        else:
            a[:] = (132, 182, 220); a[v > .35] = (124, 174, 214); a[v < -.3] = (114, 164, 208); a[v < -.65] = (100, 150, 198)
            for _ in range(7):
                x, y = r.randint(2, TS - 2), r.randint(2, TS - 2); a[y, x] = (186, 224, 246); a[y, x + 1] = (150, 196, 232)
            for _ in range(3):
                x, y = r.randint(2, TS - 2), r.randint(2, TS - 2)
                for i in range(r.randint(7, 14)): a[y % TS, x % TS] = (86, 130, 184); x += r.choice([-1, 0, 1, 1]); y += r.choice([0, 1, 1])
        ts.paste(Image.fromarray(a, 'RGB').convert('RGBA'), ((13 + k) * TS, 2 * TS))
    # ---- row 3: ice -> snow shoreline, 16 autotile variants (id 48 + mask; N=1 E=2 S=4 W=8 = neighbour is snow)
    if ts.height < 4 * TS: n = Image.new('RGBA', (ts.width, 4 * TS), (0, 0, 0, 0)); n.paste(ts, (0, 0)); ts = n
    ice0 = np.array(ts.crop((8 * TS, 2 * TS, 9 * TS, 3 * TS)).convert('RGB')); ice1 = np.array(ts.crop((9 * TS, 2 * TS, 10 * TS, 3 * TS)).convert('RGB'))
    for mask in range(16):
        r = np.random.RandomState(2000 + mask * 7); yy, xx = np.mgrid[0:TS, 0:TS]; sm = np.zeros((TS, TS), bool)
        def wob(): return 4 + np.round(1.8 * np.sin(np.linspace(0, 2 * np.pi * 2, TS) + r.rand() * 6) + r.uniform(-.8, .8, TS)).astype(int)
        if mask & 1: sm |= yy < wob()[xx]
        if mask & 4: sm |= (TS - 1 - yy) < wob()[xx]
        if mask & 8: sm |= xx < wob()[yy]
        if mask & 2: sm |= (TS - 1 - xx) < wob()[yy]
        for cx, cy, a_, b_ in ((0, 0, 1, 8), (TS - 1, 0, 2, 1), (TS - 1, TS - 1, 4, 2), (0, TS - 1, 8, 4)):
            if (mask & a_) and (mask & b_): sm |= ((xx - cx) ** 2 + (yy - cy) ** 2) < 64
        out = (ice0 if mask % 2 == 0 else ice1).copy(); snow = np.array(paint(21 + mask % 4, SNOW, 'snow').convert('RGB')); out[sm] = snow[sm]
        rim = sm & ndi.binary_dilation(~sm); sh1 = (~sm) & ndi.binary_dilation(sm); sh2 = (~sm) & ndi.binary_dilation(sm, iterations=2) & ~sh1
        out[rim] = (244, 250, 255); out[sh1] = (96, 144, 196); out[sh2] = (122, 172, 214)
        ts.paste(Image.fromarray(out.astype(np.uint8), 'RGB').convert('RGBA'), (mask * TS, 3 * TS))
    ts.save(f); print('ground tiles written', ts.size)

if __name__ == '__main__': main()
