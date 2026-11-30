"""Cut the second sheet (tools/source/props_sheet.png: buildings, lamps, signs, doors, furniture, chests, hats, terrain ...)
into game props. All pieces share one scale factor PS so the world has a single pixel density; people are 0.75 of sheet 1,
props 0.85 of sheet 2, so doors/lamps/signs/trees come out taller than people and crates/chests about chest-high."""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageOps
from scipy import ndimage as ndi
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from sheet_cut import cut

PS = 0.85
REG = {'lamp': (1152, 38, 1526, 258), 'door': (930, 38, 1136, 258), 'win': (672, 38, 916, 258), 'sign': (12, 305, 408, 528), 'terr': (420, 305, 788, 528),
       'fence': (804, 305, 1102, 528), 'nature': (1120, 305, 1526, 528), 'crate': (12, 570, 322, 750), 'int': (336, 570, 722, 750), 'books': (738, 570, 948, 750),
       'pots': (960, 570, 1196, 750), 'tools': (1210, 570, 1526, 750), 'hats': (384, 792, 752, 978), 'misc': (1084, 792, 1526, 978), 'roof': (390, 38, 662, 258), 'bld': (12, 38, 378, 258)}

OVR = {'lamp_tall': .7, 'lamp_curved': .7, 'lamp_double': .7, 'banner': .7, 'lantern_hang': .8, 'lantern_bracket': .8, 'lantern_a': .7, 'lantern_b': .7, 'lantern_c': .7,
       'barrel_a': .65, 'barrel_small_a': .65, 'barrel_small_b': .65, 'crates_a': .65, 'crates_b': .65, 'parcel': .65, 'chest_wood': .65, 'chest_iron': .65, 'chest_steel': .65, 'chest_gold': .65,
       'snowman': .7, 'cart': .75, 'hay': .75, 'bonfire': .75, 'well_roof': .8, 'well_open': .8, 'well_stone': .8, 'sled': .7, 'clothesline': .7, 'bench_wood': .8, 'globe': .8, 'candle_stand': .8,
       'table_small': .85, 'desk_small': .85, 'ladder': .9, 'fence_a': .75, 'fence_b': .75, 'fence_c': .75, 'stone_wall': .75, 'fence_posts': .75, 'iron_gate': .75,
       'bush_berry': .7, 'bush_small': .7, 'bush_red': .7, 'bush_c': .7, 'rock_big': .7, 'stump_a': .6, 'stump_b': .6, 'log_a': .6, 'log_b': .6, 'pot_flower': .7, 'pot_poinsettia': .7, 'pot_holly': .7,
       'vase_a': .7, 'vase_b': .7, 'wreath_pot': .7, 'candle_a': .7, 'candle_b': .7, 'snow_pile_a': 1.0, 'snow_pile_b': 1.1, 'snow_mound_a': .7, 'snow_mound_b': .7, 'snow_mound_c': .7, 'snow_mound_d': .7, 'sign_potion': .85, 'sign_bread': .85,
       'books_a': .6, 'books_b': .6, 'book_open': .6, 'scroll_a': .6, 'inkwell': .6, 'quill_ink': .6, 'bucket': .7, 'bell': .7, 'rope': .6}

# key -> (group, index [, scale override])
MAP = {
  # lamps & lights
  'lamp_tall': ('lamp', 4), 'lamp_curved': ('lamp', 5), 'lamp_double': ('lamp', 6), 'lantern_hang': ('lamp', 0), 'lantern_bracket': ('lamp', 12), 'banner': ('lamp', 8),
  'lantern_a': ('lamp', 13), 'lantern_b': ('lamp', 14), 'lantern_c': ('lamp', 15),
  # doors / windows
  'door_wreath': ('door', 1), 'door_plain': ('door', 2), 'door_tall': ('door', 6), 'door_tall_wreath': ('door', 7),
  'window_lit': ('win', 3), 'window_lit_b': ('win', 7), 'window_lit_big': ('win', 8), 'window_dark': ('win', 1), 'window_dark_b': ('win', 2), 'window_dark_c': ('win', 5), 'window_wide': ('win', 9),
  # signs
  'sign_bread': ('sign', 1), 'sign_hammer': ('sign', 6), 'sign_cafe': ('sign', 7), 'sign_bed': ('sign', 8), 'sign_potion': ('sign', 9), 'sign_book': ('sign', 10), 'sign_arrow': ('sign', 16), 'notice_board': ('sign', 17),
  # crates barrels chests
  'barrel_a': ('crate', 0), 'barrel_small_a': ('crate', 5), 'barrel_small_b': ('crate', 6), 'crates_a': ('crate', 2), 'crates_b': ('crate', 3), 'parcel': ('crate', 4),
  'chest_wood': ('crate', 1), 'chest_iron': ('crate', 7), 'chest_steel': ('crate', 8), 'chest_gold': ('crate', 9),
  # interior
  'globe': ('int', 1), 'bookshelf_a': ('int', 2), 'bookshelf_b': ('int', 3), 'desk_small': ('int', 4), 'fireplace': ('int', 5), 'clock': ('int', 6), 'table_small': ('int', 7), 'chair_a': ('int', 8), 'chair_b': ('int', 9),
  'bed_red': ('int', 10), 'rug_red': ('int', 11), 'candle_stand': ('int', 13),
  # misc
  'ladder': ('misc', 1), 'bench_wood': ('misc', 2), 'well_stone': ('misc', 3), 'hay': ('misc', 4), 'bonfire': ('misc', 5), 'well_open': ('misc', 6), 'clothesline': ('misc', 7), 'snowman': ('misc', 10),
  'cart': ('misc', 11), 'well_roof': ('misc', 12), 'bell_post': ('misc', 13), 'sled': ('misc', 15),
  # nature
  'pine_a': ('nature', 0), 'pine_b': ('nature', 1), 'pine_small': ('nature', 2), 'sapling': ('nature', 3), 'dead_big': ('nature', 4), 'pine_c': ('nature', 5),
  'bush_berry': ('nature', 12), 'bush_small': ('nature', 13), 'bush_red': ('nature', 14), 'log_a': ('nature', 15), 'rock_big': ('nature', 16), 'stump_a': ('nature', 17), 'log_b': ('nature', 18), 'stump_b': ('nature', 19), 'bush_c': ('nature', 20),
  # fences
  'fence_a': ('fence', 0), 'fence_b': ('fence', 1), 'fence_c': ('fence', 2), 'stone_wall': ('fence', 3), 'fence_posts': ('fence', 4), 'iron_gate': ('fence', 7), 'pillar_gate': ('fence', 8),
  # pots / books / tools
  'pot_flower': ('pots', 0), 'pot_poinsettia': ('pots', 1), 'pot_holly': ('pots', 3), 'vase_a': ('pots', 5), 'vase_b': ('pots', 6), 'wreath_pot': ('pots', 7), 'candle_a': ('pots', 9), 'candle_b': ('pots', 10),
  'books_a': ('books', 0), 'books_b': ('books', 1), 'book_open': ('books', 2), 'scroll_a': ('books', 4), 'inkwell': ('books', 10), 'quill_ink': ('books', 12),
  'bucket': ('tools', 11), 'bell': ('tools', 15), 'rope': ('tools', 7),
  # snow decor (spilled into houses etc.)
  'snow_pile_a': ('tools', 12), 'snow_pile_b': ('misc', 14), 'snow_mound_a': ('terr', 1), 'snow_mound_b': ('terr', 3), 'snow_mound_c': ('terr', 6), 'snow_mound_d': ('terr', 10),
}
HATS = {'santa_hat': 0, 'winter_hat': 1, 'crown': 2, 'antlers': 3, 'wreath_hat': 4, 'cat_ears': 5, 'top_hat': 6, 'wizard_hat': 7, 'earmuffs': 8, 'beanie': 9, 'elf_hat': 14}
ICONS = {'axe': ('tools', 2), 'pickaxe': ('tools', 1), 'crook': ('tools', 4), 'candy_hook': ('tools', 5), 'scroll': ('books', 4), 'book_green': ('books', 0), 'inkwell_icon': ('books', 10), 'lantern_icon': ('tools', 0), 'hammer_icon': ('tools', 6)}


def groups(S):
    out = {}
    for k, b in REG.items():
        it = cut(S, b, thr=44, min_area=120, close=2); out[k] = [i for _, i in it if i.width < 400 and i.height < 300]
    return out


def shrink_p(im, sc, shrink):
    return shrink(im, sc) if sc != 1 else im


def open_chest(im):
    """Open a closed chest: lid lifted, dark interior with a gleam of coins."""
    w, h = im.size; cut_y = int(h * 0.42); lid = im.crop((0, 0, w, cut_y)); base = im.crop((0, cut_y, w, h))
    gap = 9; out = Image.new('RGBA', (w, h + gap + 2), (0, 0, 0, 0))
    out.paste(base, (0, cut_y + gap + 2), base)
    g = ImageDraw.Draw(out); g.rectangle([3, cut_y + 2, w - 4, cut_y + gap + 3], fill=(28, 16, 12, 255))
    for x, y, c in [(w // 2 - 6, cut_y + 5, (240, 200, 70)), (w // 2 + 2, cut_y + 4, (250, 220, 100)), (w // 2 - 1, cut_y + 7, (220, 170, 50))]: g.rectangle([x, y, x + 2, y + 1], fill=c + (255,))
    out.paste(lid, (0, -1 + 0), lid); return out


def sign_stand(plank, shrink):
    """A plank sign on two posts (compose)."""
    w, h = plank.size; post = 38; out = Image.new('RGBA', (w, h + post), (0, 0, 0, 0)); g = ImageDraw.Draw(out)
    for x in (int(w * 0.16), int(w * 0.78)): g.rectangle([x, h - 6, x + 4, h + post - 1], fill=(96, 66, 46, 255)); g.rectangle([x, h - 6, x, h + post - 1], fill=(130, 92, 62, 255))
    out.alpha_composite(plank, (0, 0)); return out


def build(S, ROOT, save_prop, shrink, MAN, A):
    G = groups(S)
    for key, v in MAP.items():
        grp, i = v[0], v[1]
        try: im = G[grp][i]
        except IndexError: print('missing', key); continue
        save_prop(key, shrink(im, PS * OVR.get(key, 1)))
    # composed / derived props
    chest_open = {}
    for k in ('chest_wood', 'chest_iron', 'chest_steel', 'chest_gold'):
        base = Image.open(A('props', k + '.png')).convert('RGBA'); save_prop(k + '_open', open_chest(base))
    G_sign = G['sign']; save_prop('sign_stand_a', sign_stand(shrink(G_sign[13], PS * .8), shrink)); save_prop('sign_stand_b', sign_stand(shrink(G_sign[14], PS * .8), shrink))
    save_prop('sign_stand_c', sign_stand(shrink(G_sign[12], PS * .7), shrink))
    save_prop('trunk', shrink(G['crate'][1], PS * 1.15))                                     # old attic trunk
    save_prop('paper', shrink(G['books'][7], 0.45))                                          # letter lying on the desk
    # hats (cosmetic overlays on the small overworld sprites): ~13-15px wide
    for k, i in HATS.items():
        h = G['hats'][i]; sc = 14.0 / h.width; hh = shrink(h, sc); hh.save(A('actors', f'hat_{k}.png'))
    # item icons from this sheet
    for k, (grp, i) in ICONS.items(): G[grp][i].save(A('items', k + '.png')); MAN['items'].append(k)
    for k, i in HATS.items(): G['hats'][i].save(A('items', f'hat_{k}.png')); MAN['items'].append(f'hat_{k}')
    MAN['hats'] = list(HATS.keys())
    # --- terrain tiles (snow / cobble / ice) from the big terrain block
    T0 = G['terr'][0].convert('RGBA'); tw, th = T0.width / 6.0, T0.height / 3.0
    def tile(ci, ri):
        cx, cy = int((ci + 0.5) * tw), int((ri + 0.5) * th)           # native-resolution 32x32 window from the tile's interior (no stretching)
        c = np.array(T0.crop((cx - 16, cy - 16, cx + 16, cy + 16)).convert('RGB')).astype(np.float32)
        w = np.sin(np.linspace(0, np.pi, 32)) ** 2; mask = (w[:, None] * w[None, :])[..., None]
        out = c * mask + np.roll(c, (16, 16), (0, 1)) * (1 - mask)        # offset-blend => tiles seamlessly in both directions
        return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).convert('RGBA')
    tiles = {'snow': [tile(0, 0), tile(1, 0), tile(2, 0), tile(3, 0), tile(0, 1), tile(1, 1)], 'cobble': [tile(5, 0), tile(2, 1)], 'ice': [tile(3, 1), tile(4, 1)]}
    return tiles
