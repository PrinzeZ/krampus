#!/usr/bin/env python3
"""Krampus's portrait was nearly black against the dark post-letter dialogue frame. Lifts the shadows of the *character only*
(gamma on luminance, hue kept) and leaves the flat backdrop colour alone. Idempotent: always starts from the pristine copy
tools/source/portrait_krampus_original.png (created on first run)."""
import numpy as np, os, shutil
from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
P, O = 'assets/ui/portrait_krampus.png', 'tools/source/portrait_krampus_original.png'
if not os.path.exists(O): shutil.copy(P, O)
a = np.array(Image.open(O).convert('RGBA')).astype(float); rgb = a[:, :, :3] / 255.0
cols, cnt = np.unique(a[:, :, :3].reshape(-1, 3), axis=0, return_counts=True); bg = cols[cnt.argmax()]
dist = np.sqrt(((a[:, :, :3] - bg) ** 2).sum(2)); fg = (dist > 34)[:, :, None]            # character pixels
lum = (rgb * [0.3, 0.59, 0.11]).sum(2, keepdims=True)
newl = np.power(lum, 0.58) * 1.06; ratio = np.where(lum > 1e-3, newl / np.maximum(lum, 1e-3), 1.0)
lifted = np.clip(rgb * ratio, 0, 1); lifted = np.where(lum < 0.05, np.clip(rgb * 1.5 + 0.02, 0, 1), lifted)
out = np.where(fg, lifted, rgb); res = a.copy(); res[:, :, :3] = out * 255; Image.fromarray(res.astype(np.uint8)).save(P)
print('bg colour', bg.astype(int), 'lifted', int(fg.sum()), 'px')
