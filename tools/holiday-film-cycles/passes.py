# Reads the separate lights of a shot, cleans each one, and hands them on.
import ctypes, glob, os, sys, numpy as np, OpenEXR
L = os.path.dirname(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'v/lib/python3.11/site-packages/bpy/lib/libOpenImageDenoise.so.2'))[0])
for n in ('libtbb.so.12', 'libOpenImageDenoise_core.so.2.3.3'):
    p = os.path.join(L, n)
    if os.path.exists(p): ctypes.CDLL(p, ctypes.RTLD_GLOBAL)
O = ctypes.CDLL(os.path.join(L, 'libOpenImageDenoise.so.2')); V = ctypes.c_void_p; Z = ctypes.c_size_t
O.oidnNewDevice.restype = O.oidnNewFilter.restype = V; O.oidnNewFilter.argtypes = [V, ctypes.c_char_p]; O.oidnCommitDevice.argtypes = O.oidnCommitFilter.argtypes = O.oidnExecuteFilter.argtypes = O.oidnReleaseFilter.argtypes = [V]
O.oidnSetSharedFilterImage.argtypes = [V, ctypes.c_char_p, V, ctypes.c_int, Z, Z, Z, Z, Z]; O.oidnSetFilterBool.argtypes = [V, ctypes.c_char_p, ctypes.c_bool]; O.oidnGetDeviceError.argtypes = [V, ctypes.POINTER(ctypes.c_char_p)]
D = O.oidnNewDevice(1); O.oidnCommitDevice(D)
def clean(x, alb, nor):
    x, alb, nor = (np.ascontiguousarray(a, np.float32) for a in (x, alb, nor)); out = np.zeros_like(x); h, w, _ = x.shape; f = O.oidnNewFilter(D, b'RT')
    for n, a in ((b'color', x), (b'albedo', alb), (b'normal', nor), (b'output', out)): O.oidnSetSharedFilterImage(f, n, a.ctypes.data, 3, w, h, 0, 0, 0)
    O.oidnSetFilterBool(f, b'hdr', True); O.oidnCommitFilter(f); O.oidnExecuteFilter(f); m = ctypes.c_char_p()
    if O.oidnGetDeviceError(D, ctypes.byref(m)): print('denoise:', m.value)
    O.oidnReleaseFilter(f); return out
def load(path):
    g = {}
    for p in OpenEXR.File(path, separate_channels=True).parts:
        for k, v in p.channels.items():
            k = k if '.' in k else p.name() + '.' + k; g[k.split('.', 1)[-1] if k.startswith('ViewLayer') else k] = v.pixels
    def rgb(n, c='RGB'): return np.stack([g[f'{n}.{q}'] for q in c], -1)
    return g, rgb
G = ['sky', 'village', 'bulbsA', 'bulbsB', 'script', 'star']
if __name__ == '__main__':
    import post
    for p in sys.argv[1:]:
        g, rgb = load(p); 
        if p == sys.argv[1]: print(sorted({k.rsplit('.', 1)[0] for k in g}))
        a, n = rgb('Denoising Albedo'), rgb('Denoising Normal', 'XYZ'); x = sum(clean(rgb('Combined_' + q), a, n) for q in G); post.save(post.finish(x, exposure=1.25), p[:-4] + '.png')
