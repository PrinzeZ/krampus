#!/usr/bin/env python3
"""ui_postmail_portrait_frame.png had an OPAQUE dark interior, so in the dark (post-letter) dialogue theme the speaker's portrait
(drawn underneath the frame) was hidden. This cuts the interior out (flood fill from the centre) so the portrait shows through,
exactly like the winter frame. Idempotent: reads the pristine copy in tools/source/."""
import numpy as np, os, shutil
from PIL import Image
from scipy import ndimage
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
P, O = 'assets/ui/ui_postmail_portrait_frame.png', 'tools/source/ui_postmail_portrait_frame_original.png'
if not os.path.exists(O): shutil.copy(P, O)
a = np.array(Image.open(O).convert('RGBA')); h, w = a.shape[:2]; c = a[h // 2, w // 2, :3].astype(int)
close = (np.abs(a[:, :, :3].astype(int) - c).sum(2) < 40) & (a[:, :, 3] > 200)
lab, _ = ndimage.label(close); inner = lab == lab[h // 2, w // 2]
inner = ndimage.binary_erosion(inner, iterations=1) if False else inner
a[inner, 3] = 0; Image.fromarray(a).save(P); print('interior px made transparent:', int(inner.sum()), f'({inner.mean() * 100:.0f}% of the image)')
