"""The S. Two identical hooks, one turned 180 degrees, separated by one clean slanted cut.
Everything (emblem, engraving, website logo) is drawn from this one definition."""
import numpy as np
W, T, SL, GAP = 1.36, 0.19, 0.30, 0.07      # width, stroke, slant, cut (height is 1)
R = (1 - T) / 4                             # radius of the bend, on the centre of the stroke
def half(which, n=28):
    """Closed outline, centred on 0,0, height 1."""
    a = np.linspace(np.pi / 2, 3 * np.pi / 2, n); cx, cy = R + T / 2, 1 - T / 2 - R
    ro, ri = R + T / 2, R - T / 2; k = 0.62 * T; m = W / 2 - GAP / 2
    outer = [(W, 1)] + [(cx + ro * np.cos(t), cy + ro * np.sin(t)) for t in a] + [(m - k, .5 - T / 2)]
    inner = [(m + k, .5 + T / 2)] + [(cx + ri * np.cos(t), cy + ri * np.sin(t)) for t in a[::-1]] + [(W, 1 - T)]
    p = np.array(outer + inner) - [W / 2, .5]
    p[:, 0] += SL * p[:, 1]
    return p if which == 0 else -p
def edges(which, n=28):
    """The two long sides, point for point, so a surface can be stretched between them."""
    p = half(which, n); m = len(p) // 2
    return p[:m], p[m:][::-1]
def svg(w, sc=100):
    return 'M' + 'L'.join(f'{x*sc:.1f} {-y*sc:.1f}' for x, y in half(w)) + 'Z'
