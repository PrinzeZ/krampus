#!/usr/bin/env python3
"""Build every game asset from the concept sheet (tools/source/concept_sheet.png).

 * actors:    chibi characters cut from the sheet -> 4-direction x 4-frame walk sheets (40x56 cells)
 * monsters:  enemies/bosses/Krampus cut from the sheet
 * props:     trees, cabin, fences, well, interior furniture cut from the sheet (+ a few painted to match)
 * tiles:     ground tiles sampled from the sheet's snow / plank / log textures
 * items:     icons cut from the sheet
 * cinematics: the four illustrated samples + title banner
Everything stays at the sheet's native pixel size; the game renders the world at an integer 2x zoom so
all art shares ONE pixel scale.   Needs: pillow numpy scipy
"""
import os, sys, json, random
import numpy as np
from PIL import Image, ImageDraw, ImageOps, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); sys.path.insert(0, HERE)
from sheet_cut import cut
S = Image.open(os.path.join(HERE, 'source', 'concept_sheet.png')).convert('RGBA')
A = lambda *p: os.path.join(ROOT, 'assets', *p)
for d in ('actors', 'monsters', 'props', 'tiles', 'items', 'ui', 'cinematics'): os.makedirs(A(d), exist_ok=True)
OUT = (20, 14, 30, 255)
SC = 0.75     # overworld scale: people must be SMALLER than signs, lamps and trees
rnd = random.Random(7)
MAN = {'actors': [], 'monsters': {}, 'props': {}, 'items': [], 'portraits': [], 'cinematics': []}

def objs(box, thr=40, min_area=80, maxw=999, maxh=999):
    return [i for _, i in cut(S, box, thr=thr, min_area=min_area) if i.width < maxw and i.height < maxh]

def outline(im, col=OUT):
    a = np.array(im); al = a[..., 3] > 0; g = np.zeros_like(al)
    for dx, dy in [(1, 0), (-1, 0), (0, 1), (0, -1)]: g |= np.roll(np.roll(al, dx, 1), dy, 0)
    a[g & ~al] = col; return Image.fromarray(a)

def shrink(im, sc=SC):
    """Downscale with LANCZOS, then rebuild a crisp 1px outline + binary alpha so it still reads as pixel art."""
    from scipy import ndimage as ndi
    w, h = max(1, round(im.width * sc)), max(1, round(im.height * sc))
    r = np.array(im.resize((w, h), Image.LANCZOS)); r[..., 3] = np.where(r[..., 3] > 110, 255, 0)
    rgb = Image.fromarray(r[..., :3]).filter(ImageFilter.UnsharpMask(0.7, 120, 2)); r[..., :3] = np.array(rgb)
    m = r[..., 3] > 0; edge = m & ~ndi.binary_erosion(m); r[..., :3][edge] = (r[..., :3][edge] * 0.5).astype(np.uint8)
    return Image.fromarray(r, 'RGBA')

_SR = None
def edsr(im):
    """4x super-resolution (EDSR via OpenCV dnn_superres; pip install opencv-contrib-python-headless==4.9.0.80). Falls back to LANCZOS."""
    global _SR
    try:
        import cv2
        from cv2 import dnn_superres
        if _SR is None:
            mp = os.path.join(HERE, 'source', 'EDSR_x4.pb')
            if not os.path.exists(mp):
                import urllib.request; urllib.request.urlretrieve('https://raw.githubusercontent.com/Saafke/EDSR_Tensorflow/master/models/EDSR_x4.pb', mp)
            _SR = dnn_superres.DnnSuperResImpl_create(); _SR.readModel(mp); _SR.setModel('edsr', 4)
        out = _SR.upsample(cv2.cvtColor(np.array(im.convert('RGB')), cv2.COLOR_RGB2BGR)); return Image.fromarray(cv2.cvtColor(out, cv2.COLOR_BGR2RGB))
    except Exception as e:
        print('EDSR unavailable, using LANCZOS:', e); return im.convert('RGB').resize((im.width * 4, im.height * 4), Image.LANCZOS)

def pad(im, n=2):
    c = Image.new('RGBA', (im.width + n * 2, im.height + n * 2), (0, 0, 0, 0)); c.paste(im, (n, n)); return c

def trim(im):
    bb = im.getbbox(); return im.crop(bb) if bb else im

# ------------------------------------------------------------------ actors
CELL = (32, 44)
def walk(base):
    """Synthesised 4-frame walk from one pose: idle, step A, pass (body bob), step B."""
    w, h = base.size; hip = int(h * 0.72); mid = w // 2
    def mk(ll, lr, bob):
        c = Image.new('RGBA', (w, h + 3), (0, 0, 0, 0))
        c.paste(base.crop((0, 0, w, hip + 2)), (0, 3 - bob))
        c.paste(base.crop((0, hip, mid, h)), (0, 3 + hip - ll), base.crop((0, hip, mid, h)))
        c.paste(base.crop((mid, hip, w, h)), (mid, 3 + hip - lr), base.crop((mid, hip, w, h)))
        return c
    return [mk(0, 0, 0), mk(2, 0, 0), mk(0, 0, 1), mk(0, 2, 0)]

def make_back(front):
    """Back view from a front pose: face replaced by hair (outline kept)."""
    from scipy import ndimage as ndi
    a = np.array(front).astype(np.int16); h, w = a.shape[:2]; al = a[..., 3] > 0
    head_rows = int(h * 0.50); top = a[2:7][al[2:7]]; hair = np.median(top[:, :3], axis=0) if len(top) else np.array([90, 60, 50])
    head = np.zeros_like(al); head[:head_rows] = al[:head_rows]
    inner = ndi.binary_erosion(head, iterations=2)
    for y in range(h):
        for x in range(w):
            if inner[y, x]:
                d = np.abs(a[y, x, :3] - hair).sum()
                if d > 70 or rnd.random() < 0.05:
                    k = rnd.uniform(0.78, 1.08); a[y, x, :3] = np.clip(hair * k, 0, 255)
    # neck / collar: darken any remaining skin just below the head (scarf stays)
    return Image.fromarray(a.astype(np.uint8), 'RGBA')

def cellify(frames):
    out = []
    for f in frames:
        c = Image.new('RGBA', CELL, (0, 0, 0, 0)); c.paste(f, ((CELL[0] - f.width) // 2, CELL[1] - f.height), f); out.append(c)
    return out

def actor_sheet(name, down0, side0=None, side_dir='left'):
    side0 = side0 or down0
    back0 = make_back(down0); trim(ImageOps.mirror(side0)).save(A('actors', name + '_back.png')); MAN.setdefault('backs', []).append(name)   # battle pose: your sheet's 3/4 pose, turned toward the enemy (face visible)
    down, side = shrink(down0), shrink(side0)
    rows = {}
    rows['down'] = cellify(walk(down))
    L = walk(side) if side_dir == 'left' else [ImageOps.mirror(x) for x in walk(side)]
    R = [ImageOps.mirror(x) for x in L]
    rows['left'] = cellify(L); rows['right'] = cellify(R); rows['up'] = cellify(walk(shrink(back0)))
    sh = Image.new('RGBA', (CELL[0] * 4, CELL[1] * 4), (0, 0, 0, 0))
    for r, d in enumerate(['down', 'left', 'right', 'up']):
        for c, f in enumerate(rows[d]): sh.paste(f, (c * CELL[0], r * CELL[1]))
    sh.save(A('actors', name + '.png')); MAN['actors'].append(name)
    # dialogue portrait = head of the front pose, 4x
    head = down0.crop((0, 0, down0.width, min(down0.height, 27))); bg = Image.new('RGBA', head.size, (34, 26, 40, 255)); bg.alpha_composite(head)
    edsr(bg).save(A('ui', f'portrait_{name}.png')); MAN['portraits'].append(name)

def build_actors():
    sis = objs((105, 160, 400, 225)); bro = objs((105, 222, 400, 275))
    npc = cut(S, (0, 310, 610, 375), thr=34, min_area=60); npc = [i for _, i in npc]
    alt = [i for _, i in cut(S, (415, 165, 775, 275), thr=34, min_area=60)]
    actor_sheet('player_sister', sis[0], sis[3]); actor_sheet('player_brother', bro[0], bro[3])
    actor_sheet('sibling_sister', alt[0], alt[3]); actor_sheet('sibling_brother', alt[10], alt[13])
    actor_sheet('grandma', alt[4], alt[6])
    for n, i in zip(['mother', 'stepfather', 'villager_a', 'villager_b', 'merchant', 'postman', 'priest', 'baker', 'guard'], npc[1:10]): actor_sheet(n, i)

# ------------------------------------------------------------------ monsters
def strip(name, frames, cw, ch):
    sh = Image.new('RGBA', (cw * len(frames), ch), (0, 0, 0, 0))
    for i, f in enumerate(frames): sh.paste(f, (i * cw + (cw - f.width) // 2, ch - f.height), f)
    sh.save(A('monsters', name + '.png')); MAN['monsters'][name] = {'fw': cw, 'fh': ch, 'n': len(frames)}

def build_monsters():
    e = objs((10, 462, 520, 578), 40, 80, 190, 200)
    groups = {'gingerbread': (list(range(0, 4)), list(range(14, 18))), 'corrupted_elf': (list(range(4, 8)), list(range(18, 22))),
              'nutcracker': ([8, 9, 10, 9], [22, 23, 24, 23]), 'snowman': ([11, 12, 13, 12], [25, 26, 27, 26])}
    for n, (w, b) in groups.items():
        strip(n + '_world', [shrink(e[i]) for i in w], 28, 32); strip(n + '_battle', [e[i] for i in b], 40, 44)
    bo = objs((525, 455, 925, 580), 40, 80, 190, 200)
    for n, i in zip(['gingerbread_king', 'elf_manager', 'flodur'], bo[8:11]):
        strip(n, [i, i], i.width + 4, i.height + 2)
        head = i.crop((0, 0, i.width, int(i.height * 0.6))); bg = Image.new('RGBA', head.size, (44, 28, 30, 255)); bg.alpha_composite(head)
        edsr(bg).save(A('ui', f'portrait_{n}.png')); MAN['portraits'].append(n)
    k = objs((925, 160, 1190, 400), 40, 80, 190, 200)
    strip('krampus_world', [shrink(k[i]) for i in (0, 1, 7, 8)], 40, 50)
    kp = k[3]; kp.save(A('monsters', 'krampus_big.png')); MAN['monsters']['krampus_big'] = {'fw': kp.width, 'fh': kp.height, 'n': 1}
    bg = Image.new('RGBA', kp.size, (30, 12, 16, 255)); bg.alpha_composite(kp); edsr(bg).save(A('ui', 'portrait_krampus.png')); MAN['portraits'].append('krampus')

# ------------------------------------------------------------------ props (sheet cut-outs)
def save_prop(name, im):
    im = trim(im); im.save(A('props', name + '.png')); MAN['props'][name] = [im.width, im.height]

def build_props():
    t = objs((15, 625, 545, 815), 36, 90, 260, 200)
    for n, i in {'fence_rail': 0, 'fence_row': 1, 'pine_a': 2, 'pine_b': 3, 'dead_tree': 4, 'cabin': 5, 'cabin_side': 6, 'door_a': 8, 'door_b': 9, 'gate_fence': 10, 'well': 11,
                 'dead_small_a': 12, 'dead_small_b': 13, 'dead_small_c': 14, 'sapling': 15, 'rock_a': 16, 'rock_b': 17, 'bush_a': 18, 'mound_a': 19, 'mound_b': 20, 'mound_c': 21, 'mound_d': 22,
                 'drift': 23, 'signpost': 24, 'grave_cross': 25, 'stump_a': 26, 'stump_b': 27, 'shrub': 28, 'fence_post_a': 30, 'fence_post_b': 31, 'fence_post_c': 32}.items(): save_prop(n, t[i])
    it = objs((565, 615, 880, 815), 36, 90, 260, 200)
    for n, i in {'table_long': 0, 'barrel_potion_a': 1, 'barrel_potion_b': 2, 'barrel_potion_c': 3, 'shelf_a': 4, 'shelf_bench': 5, 'table_small_a': 6, 'table_small_b': 7, 'table_chairs': 8, 'bed_double': 9,
                 'bed_single': 10, 'plant': 11, 'fireplace': 12, 'desk': 15, 'table_round': 16, 'stand_a': 17, 'stand_b': 18, 'bench': 19, 'xmas_tree': 20, 'planks': 21, 'table_c': 22, 'table_d': 23, 'bench_long': 24,
                 'barrel_a': 25, 'barrel_b': 26}.items(): save_prop(n, it[i])
    return t, it

# ------------------------------------------------------------------ props painted to match (not in the sheet)
def painter(w, h, fn, name, ol=True):
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); g = ImageDraw.Draw(im); fn(g, w, h)
    im = outline(pad(im, 1)) if ol else im
    # light painterly noise so flat fills read as textured like the sheet
    a = np.array(im).astype(np.int16); n = np.random.RandomState(abs(hash(name)) % 9999).randint(-9, 9, a.shape[:2])
    m = a[..., 3] > 0; a[..., :3][m] = np.clip(a[..., :3][m] + n[m][:, None], 0, 255)
    save_prop(name, Image.fromarray(a.astype(np.uint8), 'RGBA'))

def build_painted():
    W, D, SN = (126, 84, 52), (84, 56, 38), (226, 238, 250)
    def lamp(g, w, h):
        g.rectangle([7, 18, 8, h - 4], fill=(48, 48, 60)); g.rectangle([4, h - 5, 11, h - 1], fill=(48, 48, 60)); g.rectangle([3, 3, 12, 18], fill=(52, 50, 62)); g.rectangle([4, 4, 11, 17], fill=(255, 206, 100)); g.rectangle([4, 4, 7, 9], fill=(255, 240, 170)); g.rectangle([2, 0, 13, 3], fill=SN)
    painter(16, 66, lamp, 'lamp_post')
    def pbox(g, w, h):
        g.rectangle([10, 26, 13, h - 1], fill=D); g.rectangle([2, 4, w - 3, 28], fill=(176, 38, 46)); g.rectangle([2, 4, w - 3, 8], fill=SN); g.rectangle([6, 14, w - 7, 15], fill=(30, 10, 14)); g.rectangle([6, 19, w - 7, 21], fill=(240, 220, 150))
    painter(24, 44, pbox, 'postbox')
    def bellp(g, w, h):
        g.rectangle([13, 6, 16, h - 1], fill=D); g.rectangle([2, 3, w - 3, 8], fill=W); g.rectangle([2, 1, w - 3, 3], fill=SN); g.polygon([(8, 10), (21, 10), (25, 27), (4, 27)], fill=(222, 170, 60)); g.rectangle([4, 27, 25, 29], fill=(180, 130, 40)); g.point([(14, 32)], fill=(60, 40, 20))
        g.rectangle([10, h - 4, 19, h - 1], fill=D)
    painter(30, 62, bellp, 'bell_post')
    def ladder(g, w, h):
        g.rectangle([3, 0, 5, h - 1], fill=(150, 104, 66)); g.rectangle([w - 6, 0, w - 4, h - 1], fill=(150, 104, 66))
        for y in range(4, h, 7): g.rectangle([3, y, w - 4, y + 2], fill=(180, 130, 84))
    painter(20, 46, ladder, 'ladder')
    def stove(g, w, h):
        g.rectangle([3, 8, w - 4, h - 1], fill=(52, 52, 62)); g.rectangle([3, 8, w - 4, 12], fill=(78, 78, 92)); g.ellipse([6, 9, 12, 12], fill=(28, 28, 36)); g.ellipse([16, 9, 22, 12], fill=(28, 28, 36)); g.rectangle([7, 18, 22, 28], fill=(26, 26, 34)); g.rectangle([7, 18, 22, 19], fill=(150, 150, 160)); g.rectangle([22, 0, 25, 9], fill=(60, 60, 70))
    painter(30, 34, stove, 'stove')
    def counter(g, w, h):
        g.rectangle([0, 4, w - 1, h - 1], fill=W); g.rectangle([0, 4, w - 1, 9], fill=(170, 120, 76)); g.rectangle([3, 13, w - 4, h - 3], fill=D)
        for x in range(8, w - 6, 14): g.line([(x, 13), (x, h - 3)], fill=(60, 40, 28))
    painter(68, 30, counter, 'counter')
    def chest(g, w, h, op=False):
        g.rectangle([1, 9, w - 2, h - 1], fill=(128, 82, 44)); g.rectangle([1, 12, w - 2, 13], fill=(70, 46, 30))
        if op: g.rectangle([1, 3, w - 2, 9], fill=(40, 24, 16)); g.rectangle([3, 0, w - 4, 4], fill=(156, 104, 56)); g.rectangle([4, 5, w - 5, 8], fill=(240, 200, 80))
        else: g.rectangle([1, 3, w - 2, 10], fill=(156, 104, 56)); g.rectangle([1, 2, w - 2, 3], fill=SN)
        g.rectangle([w // 2 - 2, 8, w // 2 + 1, 13], fill=(240, 200, 80))
    painter(28, 22, chest, 'chest'); painter(28, 22, lambda g, w, h: chest(g, w, h, True), 'chest_open')
    def trunk(g, w, h):
        g.rectangle([1, 8, w - 2, h - 1], fill=(110, 72, 46)); g.rectangle([1, 3, w - 2, 10], fill=(146, 100, 64)); g.rectangle([1, 14, w - 2, 15], fill=(60, 40, 30)); g.rectangle([w // 2 - 2, 9, w // 2 + 2, 17], fill=(200, 160, 70))
        g.rectangle([3, 3, 4, h - 1], fill=(190, 150, 70)); g.rectangle([w - 5, 3, w - 4, h - 1], fill=(190, 150, 70))
    painter(38, 28, trunk, 'trunk')
    def boxes(g, w, h):
        g.rectangle([1, 12, 20, h - 1], fill=(140, 98, 60)); g.rectangle([16, 3, w - 2, 17], fill=(122, 84, 54)); g.rectangle([16, 17, w - 2, h - 1], fill=(150, 104, 64))
        for r in ([1, 12, 20, h - 1], [16, 3, w - 2, 17], [16, 17, w - 2, h - 1]): g.rectangle(r, outline=(70, 46, 30)); g.line([(r[0], r[1]), (r[2], r[3])], fill=(100, 68, 42))
    painter(36, 32, boxes, 'boxes')
    def sign(g, w, h):
        g.rectangle([14, 20, 16, h - 1], fill=D); g.rectangle([1, 2, w - 2, 24], fill=W); g.rectangle([1, 2, w - 2, 5], fill=SN)
        g.line([(5, 11), (w - 6, 11)], fill=(60, 40, 28)); g.line([(5, 16), (w - 11, 16)], fill=(60, 40, 28)); g.line([(5, 20), (w - 8, 20)], fill=(60, 40, 28))
    painter(30, 50, sign, 'sign_board')
    def throne(g, w, h):
        g.rectangle([4, 0, w - 5, 24], fill=(150, 24, 40)); g.rectangle([4, 0, w - 5, 4], fill=(240, 200, 60)); g.rectangle([1, 22, w - 2, h - 1], fill=(160, 30, 46)); g.rectangle([1, 22, 5, h - 1], fill=(240, 200, 60)); g.rectangle([w - 6, 22, w - 2, h - 1], fill=(240, 200, 60)); g.rectangle([6, 30, w - 7, 38], fill=(190, 40, 56))
    painter(40, 54, throne, 'throne')
    def oven(g, w, h):
        g.rectangle([1, 4, w - 2, h - 1], fill=(176, 108, 58)); g.rectangle([1, 4, w - 2, 9], fill=(250, 244, 236)); g.rectangle([6, 16, w - 7, h - 4], fill=(40, 20, 16)); g.polygon([(9, h - 4), (14, 24), (19, h - 10), (23, 22), (28, h - 4)], fill=(255, 130, 40)); g.polygon([(14, h - 4), (19, 28), (24, h - 4)], fill=(255, 220, 100))
    painter(40, 46, oven, 'oven')
    def candy(g, w, h):
        g.rectangle([w // 2 - 2, 6, w // 2 + 1, h - 1], fill=(250, 244, 236))
        for y in range(8, h - 3, 7): g.polygon([(w // 2 - 2, y), (w // 2 + 1, y), (w // 2 + 1, y + 2), (w // 2 - 2, y + 5)], fill=(210, 40, 50))
        g.arc([w // 2 - 6, 0, w // 2 + 4, 12], 180, 360, fill=(250, 244, 236), width=3)
    painter(18, 44, candy, 'candy_cane')
    painter(16, 10, lambda g, w, h: (g.polygon([(1, 2), (w - 2, 0), (w - 1, h - 3), (2, h - 1)], fill=(244, 236, 212)), g.line([(3, 4), (w - 5, 3)], fill=(120, 100, 90)), g.line([(3, 7), (w - 7, 6)], fill=(120, 100, 90))), 'paper', ol=True)
    # hanging windows etc. are handled as tiles

# ------------------------------------------------------------------ tiles
def build_tiles(t, it, terr=None):
    import gen_tiles
    # ground: painterly snow/path tiles in the sheet's palette (sampled colours), brush-stroke dashes, wrap-around so they tile seamlessly
    def stroke_tile(seed, base, cols, n, long=(3, 9)):
        r = np.random.RandomState(seed); a = np.zeros((32, 32, 3), np.float32); a[:] = base
        a += r.randint(-4, 5, (32, 32, 1))
        for _ in range(n):
            x, y = r.randint(0, 32), r.randint(0, 32); L = r.randint(*long); c = np.array(cols[r.randint(0, len(cols))]); d = r.choice([0, 0, 0, 1])
            for i in range(L): a[(y + (i // 3 if d else 0)) % 32, (x + i) % 32] = c
        return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert('RGBA')
    SN = [(207, 225, 243)] * 4
    snow_cols = [(186, 206, 233), (172, 194, 226), (232, 243, 252), (224, 237, 249), (160, 182, 218)]
    tiles = {i: stroke_tile(i + 3, SN[i], snow_cols, 34) for i in range(4)}
    path_cols = [(150, 146, 156), (186, 182, 190), (140, 134, 146), (196, 192, 198), (168, 160, 170)]
    tiles[4] = stroke_tile(11, (170, 166, 176), path_cols, 40, (2, 7))
    if terr:                                    # clean snow + cobblestone from the second sheet
        for i in range(4): tiles[i] = terr['snow'][i].convert('RGBA')
        tiles[4] = terr['cobble'][0].convert('RGBA')
    # hoofprints on snow
    hp = tiles[1].copy(); g = ImageDraw.Draw(hp)
    for x, y in [(6, 4), (19, 15), (8, 23), (21, 28)]: g.polygon([(x, y), (x + 4, y), (x + 5, y + 6), (x + 3, y + 5), (x + 1, y + 6)], fill=(90, 74, 88, 255))
    tiles[15] = hp
    # interior: planks floor + log wall cut from the sheet
    pl = Image.open(A('props', 'planks.png')).convert('RGBA'); fl = pl.crop((2, 18, 34, 50)); tiles[6] = Image.fromarray((np.array(fl).astype(np.float32) * np.array([1.12, 1.1, 1.08, 1])).clip(0, 255).astype(np.uint8))
    tiles[7] = Image.fromarray((np.array(fl).astype(np.float32) * np.array([0.7, 0.66, 0.66, 1])).astype(np.uint8))
    tiles[10] = Image.fromarray((np.array(fl).astype(np.float32) * np.array([0.5, 0.46, 0.5, 1])).astype(np.uint8))
    logw = t[7].crop((2, 66, 58, 94)).resize((32, 32), Image.NEAREST); lw = np.array(logw.convert('RGBA')).astype(np.float32)
    tiles[8] = Image.fromarray((lw * np.array([0.72, 0.68, 0.68, 1])).clip(0, 255).astype(np.uint8))
    win = tiles[8].copy(); g = ImageDraw.Draw(win); g.rectangle([7, 5, 24, 22], fill=(34, 46, 86, 255)); g.rectangle([9, 7, 22, 20], fill=(62, 84, 140, 255)); g.line([(15, 7), (15, 20)], fill=(70, 46, 34, 255)); g.line([(9, 13), (22, 13)], fill=(70, 46, 34, 255)); g.point([(12, 9), (19, 16)], fill=(240, 246, 255, 255)); tiles[9] = win
    for idx, fn in ((11, 42), (12, 32), (13, 25), (14, 18)):
        im = Image.new('RGBA', (32, 32)); gen_tiles.TILES[fn](ImageDraw.Draw(im)); tiles[idx] = im      # candy floor, ginger wall, door mat, rug
    sheet = Image.new('RGBA', (16 * 32, 32), (0, 0, 0, 0))
    for i, im in tiles.items(): sheet.paste(im.convert('RGBA'), (i * 32, 0))
    sheet.save(A('tiles', 'tileset.png'))
    # radial light for the lantern
    s = 256; yy, xx = np.mgrid[0:s, 0:s]; r = np.sqrt((xx - s / 2) ** 2 + (yy - s / 2) ** 2) / (s / 2); a = np.clip(1 - r, 0, 1) ** 0.85
    im = np.zeros((s, s, 4), np.uint8); im[..., :3] = 255; im[..., 3] = (a * 255).astype(np.uint8); Image.fromarray(im).save(A('tiles', 'light.png'))

# ------------------------------------------------------------------ items
def build_items():
    ic = objs((925, 408, 1190, 598), 40, 60, 80, 80)
    named = {'key': ic[3], 'coins': ic[4], 'envelope': ic[5], 'sack': ic[6], 'potion': ic[7], 'book': ic[8], 'hammer': ic[9], 'staff': ic[10], 'cane_hook': ic[12], 'crystal': ic[13], 'gingerbread': ic[14]}
    ln = objs((945, 438, 1072, 480), 40, 60, 60, 60)
    named.update({'lantern_old': ln[0], 'lantern_brass': ln[1], 'lantern_dark': ln[2]})
    for n, im in named.items(): im.save(A('items', n + '.png')); MAN['items'].append(n)
    # items the sheet lacks: small painted icons in the same outline style (replace when art arrives)
    def mk(name, fn, w=16, h=16):
        im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); fn(ImageDraw.Draw(im)); outline(pad(im, 1)).save(A('items', name + '.png')); MAN['items'].append(name)
    mk('crumbs', lambda g: [g.rectangle([x, y, x + 3, y + 3], fill=(190, 120, 60)) for x, y in [(2, 8), (7, 4), (9, 9), (4, 11), (11, 5)]])
    mk('shard', lambda g: g.polygon([(8, 1), (13, 8), (9, 14), (3, 9)], fill=(255, 150, 170)))
    mk('mitten', lambda g: (g.rectangle([4, 5, 11, 13], fill=(70, 110, 170)), g.rectangle([2, 7, 4, 10], fill=(70, 110, 170)), g.rectangle([4, 12, 11, 14], fill=(235, 235, 240))))
    mk('scarf', lambda g: (g.rectangle([3, 3, 12, 6], fill=(190, 40, 50)), g.rectangle([4, 6, 6, 14], fill=(190, 40, 50))))
    mk('frost_cap', lambda g: (g.ellipse([2, 4, 13, 14], fill=(150, 200, 235)), g.rectangle([2, 11, 13, 14], fill=(235, 245, 255)), g.ellipse([6, 1, 9, 4], fill=(240, 250, 255))))
    mk('glop_hat', lambda g: (g.ellipse([2, 3, 13, 14], fill=(120, 220, 90)), g.ellipse([4, 5, 8, 8], fill=(190, 255, 170)), g.rectangle([2, 12, 13, 14], fill=(70, 160, 60))))
    mk('crown', lambda g: (g.polygon([(2, 12), (2, 4), (5, 8), (8, 3), (11, 8), (14, 4), (14, 12)], fill=(240, 200, 60)), g.point([(8, 6)], fill=(220, 40, 60))))
    def hat(kind):
        im = Image.new('RGBA', (18, 11), (0, 0, 0, 0)); g = ImageDraw.Draw(im)
        if kind == 'frost': g.ellipse([1, 1, 16, 10], fill=(150, 200, 235)); g.rectangle([1, 7, 16, 10], fill=(235, 245, 255)); g.ellipse([7, 0, 10, 2], fill=(240, 250, 255))
        elif kind == 'glop': g.ellipse([0, 0, 17, 10], fill=(120, 220, 90)); g.ellipse([3, 1, 8, 4], fill=(200, 255, 180)); g.rectangle([1, 8, 16, 10], fill=(70, 160, 60))
        else: g.polygon([(1, 10), (1, 3), (5, 6), (9, 1), (13, 6), (17, 3), (17, 10)], fill=(240, 200, 60))
        shrink(outline(pad(im, 1))).save(A('actors', f'hat_{kind}.png'))
    for k in ('frost', 'glop', 'crown'): hat(k)

# ------------------------------------------------------------------ cinematics
def build_cinematics():
    boxes = {'cine_envelope': (13, 857, 340, 1000), 'cine_writing': (346, 857, 581, 1000), 'cine_window': (587, 857, 855, 1000), 'cine_siblings': (862, 857, 1181, 1000)}
    for n, b in boxes.items():
        im = edsr(S.convert('RGB').crop((b[0] + 2, b[1] + 2, b[2] - 2, b[3] - 2))).filter(ImageFilter.UnsharpMask(1.2, 60, 3))
        im.save(A('cinematics', n + '.png')); MAN['cinematics'].append(n)
    ban = S.convert('RGB').crop((120, 0, 575, 100)); ban = edsr(ban); ban = ban.resize((ban.width // 2, ban.height // 2), Image.LANCZOS).convert('RGBA')
    a = np.ones((ban.height, ban.width), np.float32); f = 46
    for i in range(f): k = (i / f) ** 1.5; a[:, i] *= k; a[:, -1 - i] *= k; a[i, :] *= k; a[-1 - i, :] *= k
    arr = np.array(ban); arr[..., 3] = (a * 255).astype(np.uint8); Image.fromarray(arr).save(A('cinematics', 'title_logo.png')); MAN['cinematics'].append('title_logo')

def main():
    build_actors(); build_monsters(); t, it = build_props(); build_painted()
    import build_props_sheet2 as P2
    S2 = Image.open(os.path.join(HERE, 'source', 'props_sheet.png')).convert('RGBA')
    terr = P2.build(S2, ROOT, save_prop, shrink, MAN, A)
    build_tiles(t, it, terr); build_items(); build_cinematics()
    js = 'const ASSETS = ' + json.dumps(MAN, indent=1) + ';\n'
    open(os.path.join(ROOT, 'js', 'data', 'assets_manifest.js'), 'w').write('/* generated by tools/build_from_sheet.py */\n' + js)
    print('built:', {k: len(v) for k, v in MAN.items()})

if __name__ == '__main__': main()
