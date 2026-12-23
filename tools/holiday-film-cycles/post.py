# Lens and film: bloom, tone, colour, grain. In: linear float RGB. Out: 8-bit.
import numpy as np
def blur(x, s):
    h, w, _ = x.shape; fy = np.fft.fftfreq(h)[:, None]; fx = np.fft.rfftfreq(w)[None]; g = np.exp(-2 * (np.pi ** 2) * s * s * (fx * fx + fy * fy)).astype(np.float32); p = int(min(h, w, s * 3))
    return np.stack([np.fft.irfft2(np.fft.rfft2(x[..., c]) * g, s=(h, w)) for c in range(3)], -1).astype(np.float32)
def finish(x, seed=0, exposure=1.0, bloom=0.10):
    h, w, _ = x.shape; k = h / 1080; x = np.nan_to_num(x) * exposure; b = np.minimum(x, 40); b = b * np.clip((b.max(-1, keepdims=True) - 0.55) / 1.4, 0, 1)
    x = x + bloom * (0.55 * blur(b, 5 * k) + 0.7 * blur(b, 18 * k) + 0.65 * blur(b, 60 * k) * np.array([1.05, 0.95, 0.85]) + 0.5 * blur(b, 170 * k) * np.array([1.1, 0.92, 0.8]))
    yy, xx = np.mgrid[0:h, 0:w]; r2 = ((xx / w - 0.5) ** 2 + (yy / h - 0.5) ** 2)[..., None]; x = x * (1 - 0.75 * r2)
    l = x @ np.array([0.2126, 0.7152, 0.0722]); l = l[..., None]; peak = x.max(-1, keepdims=True); x = x + (peak - x) * np.clip((peak - 1.2) / 9, 0, 0.75)      # bright light goes pale, as on film
    a = np.maximum(x, 0) * 0.92; y = (a * (2.51 * a + 0.03)) / (a * (2.43 * a + 0.59) + 0.14); y = np.clip(y, 0, 1) ** (1 / 2.2)
    g = y @ np.array([0.3, 0.59, 0.11]); g = g[..., None]; y = g + (y - g) * 1.08; y = y * (1 - (1 - g) ** 2 * np.array([0.06, 0.02, -0.05]))
    n = np.random.default_rng(seed).normal(0, 1, (h, w, 1)); y = y + n * 0.011 * (1 - g * 0.6); return (np.clip(y, 0, 1) * 255 + 0.5).astype(np.uint8)
def save(y8, path):
    import subprocess; h, w, _ = y8.shape
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-i', '-', path], input=y8.tobytes(), check=True)
if __name__ == '__main__':
    import sys; x = np.load(sys.argv[1]).astype(np.float32); print('light', np.percentile(x, [5, 50, 90, 99, 99.9]).round(3)); save(finish(x, exposure=float(sys.argv[3]) if len(sys.argv) > 3 else 1.0), sys.argv[2])
