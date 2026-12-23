# A shot's lights, cleaned, as half-float files the compositor can load.
import sys, json, os, numpy as np, passes, post
src, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
g, rgb = passes.load(src); a, n = rgb('Denoising Albedo'), rgb('Denoising Normal', 'XYZ'); h, w, _ = a.shape; K = w / 2112
def grow(x, r):                                   # the largest value nearby
    for ax in (0, 1):
        y = x.copy()
        for d in range(1, r + 1): y = np.maximum(y, np.maximum(np.roll(x, d, ax), np.roll(x, -d, ax)))
        x = y
    return x
t = np.clip(g['t.X'], 0, 1.05).astype(np.float32); r0 = max(2, round(9 * K)); near = grow(t, r0); near = np.where(near > 0, grow(near, r0 + 3), 0)      # a letter's place along the line, and that of its soft edge
hole = (grow((t > 0.004).astype(np.float32), max(1, round(2 * K))) > 0)
def fill(x):                                      # a letter not yet lit is not a black shape: what is behind it shows
    keep = (~hole)[..., None].astype(np.float32); out = x * keep; done = keep.copy()
    for s in (2.5 * K + .5, 6 * K + .5, 14 * K + 1, 40 * K + 1):
        c = post.blur(np.repeat(keep, 3, 2), s); y = post.blur(x * keep, s) / np.maximum(c, 1e-4); ok = (c[..., :1] > 0.12) & (done == 0); out = np.where(ok, y, out); done = np.where(ok, 1, done)
    return np.maximum(out, 0)
tot = 0
for q in passes.G:
    x = passes.clean(rgb('Combined_' + q), a, n)
    if q != 'script': x = fill(x)
    tot = tot + x; np.concatenate([np.minimum(x, 6e4), np.ones((h, w, 1), np.float32)], -1).astype(np.float16)[::-1].tofile(f'{out}/{q}.bin')
p, z = rgb('Position', 'XYZ'), np.minimum(g['Depth.Z'], 300); far = (np.abs(p).sum(-1) < 1e-6) | (z >= 299); p = np.where(far[..., None], np.array([0, 160.0, 60.0]), p)
p = np.stack([post.blur(np.repeat(p[..., i:i + 1], 3, 2).astype(np.float32), 7 * K + .4)[..., 0] for i in range(3)], -1); z = post.blur(np.repeat(z[..., None], 3, 2).astype(np.float32), 7 * K + .4)[..., 0]
np.concatenate([p, z[..., None]], -1).astype(np.float16)[::-1].tofile(f'{out}/pos.bin'); np.stack([near, t, near * 0, near * 0 + 1], -1).astype(np.float16)[::-1].tofile(f'{out}/t.bin')
json.dump({'w': w, 'h': h}, open(f'{out}/meta.json', 'w')); post.save(post.finish(tot, exposure=1.2), f'{out}/still.png'); print(out, w, h)
