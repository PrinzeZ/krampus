"""Tileset generator: 32x32 tiles, 16 per row. Indices are mirrored in js/data/tiles.js."""
from PIL import Image, ImageDraw
import random, os

SNOW, SNOW2, SNOWSH = (216, 230, 244), (200, 218, 238), (170, 192, 222)
TILES = {}


def reg(i):
    def deco(fn):
        TILES[i] = fn
        return fn
    return deco


def base_snow(g, seed=0, col=SNOW):
    rnd = random.Random(seed)
    g.rectangle([0, 0, 31, 31], fill=col)
    for _ in range(18):
        x, y = rnd.randrange(32), rnd.randrange(32)
        g.rectangle([x, y, x + rnd.randrange(1, 4), y], fill=rnd.choice([SNOW2, SNOWSH, (232, 242, 252)]))


def base_floor(g, col, seed=1):
    rnd = random.Random(seed)
    g.rectangle([0, 0, 31, 31], fill=col)
    for y in range(0, 32, 8):
        g.line([(0, y), (31, y)], fill=tuple(int(c * .78) for c in col))
    for y in range(0, 32, 8):
        x = rnd.randrange(4, 28); g.line([(x, y), (x, y + 7)], fill=tuple(int(c * .85) for c in col))
        g.point([(rnd.randrange(32), y + 3)], fill=tuple(min(255, int(c * 1.15)) for c in col))


@reg(0)
def t_snow(g): base_snow(g, 1)
@reg(1)
def t_snow2(g):
    base_snow(g, 2); g.point([(6, 8), (20, 22), (25, 5), (10, 26)], fill=(255, 255, 255)); g.rectangle([12, 14, 14, 14], fill=(240, 248, 255))
@reg(2)
def t_path(g):
    base_snow(g, 3, (190, 180, 178)); rnd = random.Random(5)
    for _ in range(30): g.point([(rnd.randrange(32), rnd.randrange(32))], fill=rnd.choice([(160, 150, 150), (206, 198, 196), (140, 132, 134)]))
@reg(3)
def t_ice(g):
    g.rectangle([0, 0, 31, 31], fill=(150, 198, 230)); g.line([(2, 6), (14, 12), (30, 8)], fill=(210, 236, 252)); g.line([(8, 26), (20, 20)], fill=(210, 236, 252)); g.rectangle([22, 24, 26, 25], fill=(230, 246, 255))
@reg(4)
def t_pine(g):
    base_snow(g, 4, SNOW2)
    g.rectangle([14, 26, 17, 31], fill=(72, 46, 36))
    for i, (y0, w) in enumerate([(2, 8), (10, 11), (18, 14)]):
        g.polygon([(16, y0), (16 - w, y0 + 11), (16 + w, y0 + 11)], fill=(22, 62, 56))
        g.polygon([(16, y0), (16 - w // 2, y0 + 5), (16 + w // 2, y0 + 5)], fill=(34, 86, 74))
        g.line([(16 - w, y0 + 11), (16 - w + 4, y0 + 9)], fill=(226, 238, 250)); g.line([(16 + w, y0 + 11), (16 + w - 4, y0 + 9)], fill=(226, 238, 250))
        g.line([(16 - w // 2, y0 + 4), (16 + w // 3, y0 + 4)], fill=(232, 242, 252))
@reg(5)
def t_dead(g):
    base_snow(g, 5)
    g.rectangle([15, 14, 17, 31], fill=(60, 44, 44))
    for a, b in [((16, 18), (6, 8)), ((16, 14), (26, 4)), ((16, 22), (27, 16)), ((10, 12), (6, 16)), ((22, 9), (28, 11))]: g.line([a, b], fill=(60, 44, 44), width=2)
    g.line([(6, 8), (12, 8)], fill=(235, 243, 252))
@reg(6)
def t_roof(g):
    g.rectangle([0, 0, 31, 31], fill=(84, 56, 52))
    for y in range(8, 32, 8): g.line([(0, y), (31, y)], fill=(54, 36, 36))
    for y in range(0, 32, 8):
        for x in range((y // 8 % 2) * 6, 32, 12): g.line([(x, y), (x, y + 7)], fill=(54, 36, 36))
    g.rectangle([0, 0, 31, 9], fill=(228, 240, 252)); g.rectangle([0, 9, 31, 11], fill=(180, 200, 226))
    for x in range(0, 32, 7): g.rectangle([x, 11, x + 3, 13], fill=(228, 240, 252))
@reg(7)
def t_roof_edge(g):
    g.rectangle([0, 0, 31, 31], fill=(70, 46, 44))
    for x in range(0, 32, 8): g.line([(x, 0), (x, 20)], fill=(48, 32, 32))
    g.rectangle([0, 0, 31, 4], fill=(214, 228, 244)); g.rectangle([0, 20, 31, 31], fill=(110, 76, 52))
    for y in range(22, 32, 5): g.line([(0, y), (31, y)], fill=(78, 54, 38))
    for x in (3, 11, 20, 27): g.polygon([(x, 20), (x + 3, 20), (x + 1, 27)], fill=(200, 226, 248))
@reg(8)
def t_wall(g):
    g.rectangle([0, 0, 31, 31], fill=(120, 82, 54))
    for y in range(0, 32, 8): g.line([(0, y + 7), (31, y + 7)], fill=(72, 46, 32)); g.line([(0, y), (31, y)], fill=(148, 104, 70))
    g.rectangle([0, 28, 31, 31], fill=(222, 234, 248))
@reg(9)
def t_wall_win(g):
    t_wall(g); g.rectangle([6, 4, 25, 22], fill=(60, 40, 30)); g.rectangle([8, 6, 23, 20], fill=(255, 196, 96)); g.rectangle([8, 6, 15, 12], fill=(255, 224, 140))
    g.line([(16, 6), (16, 20)], fill=(70, 46, 30)); g.line([(8, 13), (23, 13)], fill=(70, 46, 30)); g.rectangle([5, 22, 26, 24], fill=(226, 238, 250))
@reg(10)
def t_door(g):
    t_wall(g); g.rectangle([6, 2, 25, 31], fill=(60, 38, 28)); g.rectangle([8, 5, 23, 31], fill=(98, 62, 40))
    g.line([(16, 5), (16, 31)], fill=(60, 38, 28)); g.rectangle([19, 18, 20, 19], fill=(240, 200, 80)); g.rectangle([5, 0, 26, 2], fill=(226, 238, 250))
@reg(11)
def t_fence(g):
    base_snow(g, 6)
    for x in (3, 15, 27): g.rectangle([x, 10, x + 3, 28], fill=(100, 70, 48)); g.rectangle([x, 8, x + 3, 10], fill=(228, 240, 252))
    g.rectangle([0, 14, 31, 16], fill=(120, 84, 56)); g.rectangle([0, 21, 31, 23], fill=(120, 84, 56))
@reg(12)
def t_well(g):
    base_snow(g, 7); g.ellipse([3, 10, 28, 30], fill=(110, 110, 124)); g.ellipse([7, 13, 24, 24], fill=(24, 34, 56))
    g.rectangle([4, 2, 6, 18], fill=(100, 70, 48)); g.rectangle([25, 2, 27, 18], fill=(100, 70, 48)); g.rectangle([3, 1, 28, 5], fill=(84, 56, 52)); g.rectangle([3, 0, 28, 2], fill=(228, 240, 252))
@reg(13)
def t_rock(g):
    base_snow(g, 8); g.polygon([(4, 28), (8, 12), (18, 8), (28, 16), (27, 28)], fill=(104, 108, 124)); g.polygon([(8, 12), (18, 8), (22, 12), (10, 16)], fill=(226, 238, 250)); g.line([(14, 18), (20, 26)], fill=(78, 82, 96))
@reg(14)
def t_postbox(g):
    base_snow(g, 9); g.rectangle([14, 20, 17, 31], fill=(60, 46, 40)); g.rectangle([6, 4, 25, 22], fill=(176, 36, 44)); g.rectangle([6, 4, 25, 8], fill=(222, 232, 246))
    g.rectangle([9, 12, 22, 14], fill=(30, 10, 14)); g.rectangle([10, 17, 21, 19], fill=(240, 220, 150))
@reg(15)
def t_lamp(g):
    base_snow(g, 10); g.rectangle([14, 10, 17, 31], fill=(40, 40, 52)); g.rectangle([9, 2, 22, 11], fill=(44, 44, 56)); g.rectangle([11, 4, 20, 10], fill=(255, 210, 110)); g.rectangle([8, 0, 23, 2], fill=(226, 238, 250))
@reg(16)
def t_floor(g): base_floor(g, (166, 114, 72), 1)
@reg(17)
def t_floor_dark(g): base_floor(g, (112, 78, 54), 2)
@reg(18)
def t_rug(g):
    base_floor(g, (166, 114, 72), 3); g.rectangle([3, 3, 28, 28], fill=(148, 36, 50)); g.rectangle([6, 6, 25, 25], fill=(196, 150, 70)); g.rectangle([8, 8, 23, 23], fill=(148, 36, 50)); g.polygon([(16, 10), (21, 16), (16, 22), (11, 16)], fill=(230, 200, 120))
@reg(19)
def t_wall_int(g):
    g.rectangle([0, 0, 31, 31], fill=(98, 68, 56)); g.rectangle([0, 0, 31, 3], fill=(60, 42, 36))
    for x in range(0, 32, 10): g.line([(x, 4), (x, 31)], fill=(80, 54, 44))
    g.rectangle([0, 20, 31, 31], fill=(122, 86, 62)); g.rectangle([0, 19, 31, 20], fill=(70, 48, 40))
@reg(20)
def t_bed(g):
    base_floor(g, (166, 114, 72), 4); g.rectangle([3, 1, 28, 30], fill=(92, 60, 42)); g.rectangle([5, 3, 26, 28], fill=(236, 232, 224)); g.rectangle([5, 12, 26, 28], fill=(70, 98, 150)); g.rectangle([8, 4, 23, 10], fill=(250, 248, 244)); g.line([(5, 12), (26, 12)], fill=(220, 224, 240))
@reg(21)
def t_table(g):
    base_floor(g, (166, 114, 72), 5); g.rectangle([2, 6, 29, 24], fill=(128, 84, 52)); g.rectangle([2, 6, 29, 9], fill=(158, 108, 68)); g.rectangle([4, 24, 7, 30], fill=(90, 58, 40)); g.rectangle([24, 24, 27, 30], fill=(90, 58, 40)); g.ellipse([11, 10, 20, 16], fill=(240, 236, 226))
@reg(22)
def t_fireplace(g):
    g.rectangle([0, 0, 31, 31], fill=(98, 68, 56)); g.rectangle([2, 2, 29, 31], fill=(120, 116, 128)); g.rectangle([6, 10, 25, 31], fill=(24, 16, 16))
    g.polygon([(8, 31), (12, 18), (15, 24), (17, 12), (20, 24), (23, 31)], fill=(255, 120, 40)); g.polygon([(12, 31), (16, 20), (20, 31)], fill=(255, 220, 100)); g.rectangle([1, 6, 30, 9], fill=(84, 58, 44))
@reg(23)
def t_shelf(g):
    g.rectangle([0, 0, 31, 31], fill=(98, 68, 56)); g.rectangle([2, 2, 29, 31], fill=(84, 54, 38))
    cols = [(160, 50, 50), (60, 90, 140), (200, 170, 70), (70, 120, 80), (140, 80, 150)]
    for y0 in (4, 17):
        g.rectangle([3, y0 + 10, 28, y0 + 11], fill=(60, 38, 28))
        for i, x in enumerate(range(4, 27, 4)): g.rectangle([x, y0 + (i % 3), x + 2, y0 + 9], fill=cols[i % 5])
@reg(24)
def t_stairs(g):
    base_floor(g, (112, 78, 54), 6); g.rectangle([6, 0, 9, 31], fill=(150, 104, 66)); g.rectangle([22, 0, 25, 31], fill=(150, 104, 66))
    for y in range(3, 32, 6): g.rectangle([6, y, 25, y + 2], fill=(180, 130, 84))
@reg(25)
def t_mat(g):
    base_floor(g, (166, 114, 72), 7); g.rectangle([4, 8, 27, 24], fill=(80, 60, 56)); g.rectangle([6, 10, 25, 22], fill=(110, 84, 70)); g.line([(8, 16), (23, 16)], fill=(70, 50, 46))
@reg(26)
def t_counter(g):
    base_floor(g, (166, 114, 72), 8); g.rectangle([0, 6, 31, 26], fill=(84, 56, 40)); g.rectangle([0, 6, 31, 11], fill=(150, 104, 68)); g.rectangle([2, 14, 29, 24], fill=(70, 46, 34))
@reg(27)
def t_chest(g):
    base_snow(g, 11); g.rectangle([4, 12, 27, 28], fill=(128, 82, 44)); g.rectangle([4, 8, 27, 14], fill=(156, 104, 56)); g.rectangle([4, 17, 27, 18], fill=(70, 46, 30)); g.rectangle([14, 15, 17, 21], fill=(240, 200, 80)); g.rectangle([4, 7, 27, 8], fill=(226, 238, 250))
@reg(28)
def t_drift(g):
    base_snow(g, 12); g.polygon([(0, 31), (4, 16), (12, 8), (22, 10), (31, 20), (31, 31)], fill=(232, 242, 252)); g.line([(4, 22), (14, 14), (26, 22)], fill=SNOWSH)
@reg(29)
def t_bell(g):
    base_snow(g, 13); g.rectangle([14, 8, 17, 31], fill=(100, 70, 48)); g.rectangle([6, 4, 25, 8], fill=(100, 70, 48)); g.polygon([(12, 10), (20, 10), (23, 20), (9, 20)], fill=(222, 170, 60)); g.rectangle([8, 20, 23, 21], fill=(180, 130, 40)); g.point([(16, 23)], fill=(60, 40, 20))
@reg(30)
def t_sign(g):
    base_snow(g, 14); g.rectangle([14, 14, 17, 31], fill=(90, 62, 44)); g.rectangle([4, 3, 27, 16], fill=(150, 104, 64)); g.rectangle([4, 3, 27, 5], fill=(228, 240, 252)); g.line([(8, 9), (23, 9)], fill=(70, 46, 32)); g.line([(8, 12), (19, 12)], fill=(70, 46, 32))
@reg(31)
def t_hoof(g):
    base_snow(g, 15, (204, 214, 232))
    for x, y in [(6, 4), (18, 14), (8, 22), (20, 28)]:
        g.polygon([(x, y), (x + 4, y), (x + 5, y + 6), (x + 3, y + 5), (x + 1, y + 6)], fill=(110, 90, 100))
@reg(32)
def t_ginger_wall(g):
    g.rectangle([0, 0, 31, 31], fill=(176, 108, 58))
    for y in range(0, 32, 10): g.line([(0, y), (31, y)], fill=(130, 76, 40))
    for x, y in [(4, 4), (16, 4), (10, 14), (24, 14), (4, 24), (16, 24)]: g.ellipse([x, y, x + 5, y + 4], fill=(250, 244, 236))
    g.rectangle([0, 28, 31, 31], fill=(240, 232, 222))
@reg(33)
def t_cane(g):
    base_snow(g, 16); g.rectangle([14, 8, 17, 31], fill=(250, 244, 236))
    for y in range(10, 31, 6): g.polygon([(14, y), (17, y), (17, y + 2), (14, y + 4)], fill=(210, 40, 50))
    g.arc([8, 1, 20, 14], 180, 360, fill=(250, 244, 236), width=3)
@reg(34)
def t_grave(g):
    base_snow(g, 17); g.rectangle([9, 8, 22, 28], fill=(112, 116, 130)); g.ellipse([9, 3, 22, 14], fill=(112, 116, 130)); g.line([(16, 10), (16, 18)], fill=(70, 74, 88)); g.line([(13, 13), (19, 13)], fill=(70, 74, 88)); g.rectangle([8, 26, 23, 30], fill=(228, 240, 252))
@reg(35)
def t_bush(g):
    base_snow(g, 18); g.ellipse([3, 10, 28, 30], fill=(34, 70, 62)); g.ellipse([7, 6, 24, 20], fill=(44, 90, 76)); g.ellipse([8, 5, 22, 11], fill=(226, 238, 250)); g.point([(12, 18), (20, 22)], fill=(200, 50, 60))
@reg(36)
def t_crate(g):
    base_floor(g, (166, 114, 72), 9); g.rectangle([3, 4, 28, 29], fill=(150, 104, 62)); g.rectangle([3, 4, 28, 29], outline=(82, 54, 34), width=2); g.line([(4, 5), (27, 28)], fill=(100, 68, 42)); g.line([(27, 5), (4, 28)], fill=(100, 68, 42))
@reg(37)
def t_desk(g):
    base_floor(g, (166, 114, 72), 10); g.rectangle([1, 8, 30, 26], fill=(110, 72, 46)); g.rectangle([1, 8, 30, 11], fill=(146, 100, 64)); g.polygon([(5, 12), (17, 12), (16, 21), (4, 21)], fill=(244, 236, 212)); g.line([(7, 15), (14, 15)], fill=(120, 100, 90)); g.rectangle([22, 3, 24, 11], fill=(240, 232, 210)); g.polygon([(23, 0), (25, 3), (21, 3)], fill=(255, 200, 80))
@reg(38)
def t_floor_attic(g): base_floor(g, (96, 66, 48), 11)
@reg(39)
def t_wall_int_win(g):
    t_wall_int(g); g.rectangle([7, 4, 24, 18], fill=(48, 64, 112)); g.rectangle([9, 6, 22, 16], fill=(70, 92, 148)); g.line([(15, 6), (15, 16)], fill=(70, 46, 36)); g.line([(9, 11), (22, 11)], fill=(70, 46, 36)); g.point([(12, 8), (19, 13), (11, 14)], fill=(240, 246, 255))
@reg(40)
def t_stove(g):
    base_floor(g, (166, 114, 72), 12); g.rectangle([3, 3, 28, 29], fill=(48, 48, 56)); g.rectangle([5, 5, 26, 12], fill=(70, 70, 82)); g.ellipse([8, 6, 14, 11], fill=(30, 30, 38)); g.ellipse([17, 6, 23, 11], fill=(30, 30, 38)); g.rectangle([8, 17, 23, 25], fill=(30, 30, 38)); g.rectangle([8, 17, 23, 18], fill=(150, 150, 160))
@reg(41)
def t_oven(g):
    base_floor(g, (238, 214, 224), 13); g.rectangle([2, 2, 29, 30], fill=(176, 108, 58)); g.rectangle([6, 10, 25, 26], fill=(40, 20, 16)); g.polygon([(8, 26), (12, 17), (16, 23), (20, 15), (23, 26)], fill=(255, 130, 40)); g.rectangle([2, 2, 29, 6], fill=(250, 244, 236))
@reg(42)
def t_candy_floor(g):
    for i in range(2):
        for j in range(2): g.rectangle([i * 16, j * 16, i * 16 + 15, j * 16 + 15], fill=(244, 222, 230) if (i + j) % 2 == 0 else (206, 130, 150))
@reg(43)
def t_chest_open(g):
    t_chest(g); g.rectangle([4, 7, 27, 14], fill=(60, 36, 24)); g.rectangle([6, 4, 25, 8], fill=(156, 104, 56)); g.rectangle([8, 9, 23, 13], fill=(30, 18, 12))
@reg(44)
def t_trunk(g):
    base_floor(g, (96, 66, 48), 14); g.rectangle([3, 8, 28, 28], fill=(110, 72, 46)); g.rectangle([3, 8, 28, 13], fill=(146, 100, 64)); g.rectangle([3, 17, 28, 18], fill=(60, 40, 30)); g.rectangle([14, 14, 17, 20], fill=(200, 160, 70))
@reg(45)
def t_stump(g):
    base_snow(g, 19); g.ellipse([6, 14, 26, 30], fill=(90, 62, 44)); g.ellipse([6, 10, 26, 24], fill=(150, 108, 70)); g.ellipse([11, 13, 21, 20], fill=(120, 84, 56)); g.ellipse([6, 8, 26, 14], fill=(228, 240, 252))
@reg(46)
def t_boxes(g):
    base_floor(g, (96, 66, 48), 15); g.rectangle([2, 12, 17, 29], fill=(140, 98, 60), outline=(70, 46, 30)); g.rectangle([15, 4, 29, 20], fill=(122, 84, 54), outline=(70, 46, 30)); g.rectangle([15, 20, 29, 29], fill=(150, 104, 64), outline=(70, 46, 30))
@reg(47)
def t_shelf_goods(g):
    g.rectangle([0, 0, 31, 31], fill=(98, 68, 56)); g.rectangle([2, 2, 29, 31], fill=(84, 54, 38)); g.rectangle([3, 12, 28, 13], fill=(60, 38, 28)); g.rectangle([3, 24, 28, 25], fill=(60, 38, 28))
    for x, c in [(5, (200, 60, 60)), (12, (230, 200, 90)), (19, (90, 160, 210)), (25, (240, 240, 240))]: g.rectangle([x, 5, x + 3, 11], fill=c); g.rectangle([x, 17, x + 3, 23], fill=c)
@reg(48)
def t_throne(g):
    base_floor(g, (238, 214, 224), 16); g.rectangle([4, 0, 27, 12], fill=(150, 24, 40)); g.rectangle([4, 0, 27, 3], fill=(240, 200, 60)); g.rectangle([2, 12, 29, 28], fill=(160, 30, 46)); g.rectangle([2, 12, 6, 28], fill=(240, 200, 60)); g.rectangle([25, 12, 29, 28], fill=(240, 200, 60))
@reg(49)
def t_frosted_wall(g):
    t_ginger_wall(g); g.rectangle([8, 6, 23, 20], fill=(255, 196, 96)); g.rectangle([8, 6, 23, 20], outline=(250, 244, 236), width=2)


def build(root):
    d = f"{root}/assets/tiles"; os.makedirs(d, exist_ok=True)
    n = max(TILES) + 1
    sheet = Image.new("RGBA", (32 * 16, 32 * ((n + 15) // 16)), (0, 0, 0, 0))
    for i in range(n):
        t = Image.new("RGBA", (32, 32), (255, 0, 255, 255)); g = ImageDraw.Draw(t)
        if i in TILES: TILES[i](g)
        sheet.paste(t, ((i % 16) * 32, (i // 16) * 32))
    sheet.save(f"{d}/tileset.png")
    # light + snowflake helper textures
    import numpy as np
    s = 256; yy, xx = np.mgrid[0:s, 0:s]; r = np.sqrt((xx - s / 2) ** 2 + (yy - s / 2) ** 2) / (s / 2)
    a = np.clip(1 - r, 0, 1) ** 0.8
    im = np.zeros((s, s, 4), np.uint8); im[..., :3] = 255; im[..., 3] = (a * 255).astype(np.uint8)
    Image.fromarray(im).save(f"{d}/light.png")
