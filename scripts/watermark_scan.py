import sys, glob, os
from PIL import Image
import numpy as np

base = "C:/Users/Holive Hu/mind-astro/content"
slugs = {
    "astrology/astrology-101-sun-moon-rising": "astrology-101-sun-moon-rising",
    "energy/energy-body-101": "energy-body-101",
    "tarot/fools-journey-complete-guide": "fools-journey-complete-guide",
}

def region_stats(gray, x0, y0, x1, y1):
    r = gray[y0:y1, x0:x1].astype(np.float32)
    gx = np.abs(np.diff(r, axis=1)).mean()
    gy = np.abs(np.diff(r, axis=0)).mean()
    edge = (gx + gy) / 2.0
    dark = float((r < 128).mean() * 100)   # % dark pixels
    return edge, dark

print(f"{'file':42} {'size':>12}  {'BR_edge':>7} {'BR_dark%':>8}  TL/TR/BL_edge  flag")
print("-" * 110)
for folder, slug in slugs.items():
    for p in sorted(glob.glob(os.path.join(base, folder, f"{slug}-*.png"))):
        im = Image.open(p).convert("L")
        W, H = im.size
        gray = np.asarray(im)
        cw, ch = W // 4, H // 4          # quarter-width / quarter-height corner box
        # corners
        TL = region_stats(gray, 0, 0, cw, ch)
        TR = region_stats(gray, W - cw, 0, W, ch)
        BL = region_stats(gray, 0, H - ch, cw, H)
        BR = region_stats(gray, W - cw, H - ch, W, H)
        others = [TL[0], TR[0], BL[0]]
        med = float(np.median(others))
        flag = "BR>ahead" if BR[0] > med * 1.35 else "ok"
        print(f"{os.path.basename(p):42} {W}x{H:>7}  {BR[0]:7.1f} {BR[1]:7.1f}%  "
              f"TL{TL[0]:5.1f}/TR{TR[0]:5.1f}/BL{BL[0]:5.1f}  {flag}")
