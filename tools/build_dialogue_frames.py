#!/usr/bin/env python3
"""Make short/wide dialogue frames WITHOUT distorting the art.
The source frames are ~2.9:1; the in-game box is ~4:1. Instead of squashing the PNG (which warped the bow and
posts), we cut a band of rows out of the empty interior and stitch the halves together.
Outputs assets/ui/dlg_winter.png and assets/ui/dlg_postletter.png (+ prints the inner text rectangle)."""
from PIL import Image
import numpy as np, os, json
U = os.path.join(os.path.dirname(__file__), '..', 'assets', 'ui')
def cut(src, dst, y0, y1, erase_tail=False):
    im = Image.open(os.path.join(U, src)).convert('RGBA')
    if erase_tail:   # shorten the ribbon tail that would run through the text: paint interior texture over it
        patch = im.crop((430, 135, 540, 218)); im.paste(patch, (540, 135)); im.paste(im.crop((430, 135, 540, 218)), (540, 135))
        im.paste(im.crop((300, 135, 410, 218)), (640, 135)) if False else None
    top = im.crop((0, 0, im.width, y0)); bot = im.crop((0, y1, im.width, im.height))
    out = Image.new('RGBA', (im.width, top.height + bot.height)); out.paste(top, (0, 0)); out.paste(bot, (0, top.height))
    out.save(os.path.join(U, dst)); return out.size
r = {}
r['winter'] = cut('ui_christmas_dialogue_frame.png', 'dlg_winter.png', 160, 160 + 95)
r['postletter'] = cut('ui_postmail_dialogue_frame.png', 'dlg_postletter.png', 196, 196 + 65, True)
print(json.dumps(r))
