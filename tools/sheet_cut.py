"""Cut individual sprites/objects out of the concept sheet (dark panel background -> transparency)."""
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

def cut(sheet, box, thr=34, min_area=60, close=2, pad=1, bg=None, grow=1):
    """Return list of (bbox, RGBA image) for each separate object inside box, in reading order (rows, then x)."""
    im = sheet.convert('RGB').crop(box); a = np.asarray(im).astype(np.float32)
    if bg is None:
        edge = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]); bg = np.median(edge, axis=0)
    # local background: heavily blurred copy handles the panel's vignette
    d = np.sqrt(((a - bg) ** 2).sum(-1))
    fg = d > thr
    fg = ndi.binary_closing(fg, iterations=close)
    lab, n = ndi.label(fg)
    objs = []
    for i, sl in enumerate(ndi.find_objects(lab), 1):
        m = lab[sl] == i
        if m.sum() < min_area: continue
        objs.append((sl, i))
    # alpha: solid inside (holes filled), soft at edge
    out = []
    for sl, i in objs:
        y0, y1, x0, x1 = max(sl[0].start - pad, 0), min(sl[0].stop + pad, a.shape[0]), max(sl[1].start - pad, 0), min(sl[1].stop + pad, a.shape[1])
        m = ndi.binary_fill_holes(lab[y0:y1, x0:x1] == i)
        m = ndi.binary_dilation(m, iterations=grow) if grow else m
        rgb = a[y0:y1, x0:x1]
        alpha = (m * 255).astype(np.uint8)
        rgba = np.dstack([rgb.astype(np.uint8), alpha])
        out.append(((box[0] + x0, box[1] + y0, box[0] + x1, box[1] + y1), Image.fromarray(rgba, 'RGBA')))
    # reading order: bucket rows by y-centre
    out.sort(key=lambda o: ((o[0][1] + o[0][3]) // 2 // 28, o[0][0]))
    return out

def contact(items, path, scale=3, cols=10):
    cw = max(i.width for _, i in items) * scale + 8; ch = max(i.height for _, i in items) * scale + 22
    rows = (len(items) + cols - 1) // cols; sh = Image.new('RGB', (cw * min(cols, len(items)), ch * rows), (70, 90, 110)); g = ImageDraw.Draw(sh)
    for k, (b, im) in enumerate(items):
        x, y = (k % cols) * cw, (k // cols) * ch; big = im.resize((im.width * scale, im.height * scale), Image.NEAREST)
        sh.paste(big, (x + 4, y + 18), big); g.text((x + 4, y + 2), f"{k} {im.width}x{im.height}", fill=(255, 255, 0))
    sh.save(path)
