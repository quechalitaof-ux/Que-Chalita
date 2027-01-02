"""Esculturas de la Plaza 25 de Mayo modeladas a mano como superficies continuas, mirando las fotos (sin copiar ninguna malla ni textura).
Son interpretaciones: la pose y la ropa siguen las fotos, las medidas son estimadas. Salida: public/data/zona/esculturas.json y esculturas_{0,1}.bin (0 = computadora, 1 = celular)
Ejes: x = derecha de quien mira, y = arriba, z = hacia quien mira. Figuras de altura 1; leones y demás, en metros."""
import json, math, os, sys
import numpy as np, fast_simplification
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); V = lambda *a: np.array(a, np.float32)
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
class S:
    def __init__(s, lo, hi, st):
        s.lo, s.st = V(*lo), st; n = [int(math.ceil((b - a) / st)) + 1 for a, b in zip(lo, hi)]; s.x, s.y, s.z = np.meshgrid(*[np.arange(k, dtype=np.float32) * st + a for k, a in zip(n, lo)], indexing='ij'); s.d = np.full(n, 9., np.float32)
    def elip(s, c, r, rot=0, eje='z'):
        x, y, z = s.x - c[0], s.y - c[1], s.z - c[2]
        if rot:
            a, b = math.cos(rot), math.sin(rot)
            if eje == 'z': x, y = x * a + y * b, -x * b + y * a
            elif eje == 'x': y, z = y * a + z * b, -y * b + z * a
            else: x, z = x * a + z * b, -x * b + z * a
        k = np.sqrt((x / r[0]) ** 2 + (y / r[1]) ** 2 + (z / r[2]) ** 2); return (k - 1) * min(r)
    def cap(s, a, b, r0, r1=None, ap=1):                             # cápsula de radio variable; ap < 1 la aplana en z
        r1 = r0 if r1 is None else r1; a, b = V(*a), V(*b); d = b - a; x, y, z = s.x - a[0], s.y - a[1], (s.z - a[2]); t = np.clip((x * d[0] + y * d[1] + z * d[2]) / max(float(d @ d), 1e-9), 0, 1); return np.sqrt((x - t * d[0]) ** 2 + (y - t * d[1]) ** 2 + ((z - t * d[2]) / ap) ** 2) - (r0 + (r1 - r0) * t)
    def caja(s, c, h, r=0): q = [np.abs(v - k) - e + r for v, k, e in zip((s.x, s.y, s.z), c, h)]; return np.sqrt(sum(np.maximum(v, 0) ** 2 for v in q)) + np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0) - r
    def mas(s, f, k=.02): s.d = smin(s.d, f, k); return s
    def menos(s, f, k=.01): s.d = -smin(-s.d, f, k); return s
    def hilo(s, pts, r, k=.01, ap=1):
        for i in range(len(pts) - 1): a = r if np.isscalar(r) else r[i]; b = r if np.isscalar(r) else r[i + 1]; s.mas(s.cap(pts[i], pts[i + 1], a, b, ap), k)
        return s
    def malla(s, tris):
        d = s.d; ins = d < 0; n = d.shape; c = np.zeros([k - 1 for k in n], np.int8)
        for i in (0, 1):
            for j in (0, 1):
                for k in (0, 1): c += ins[i:n[0] - 1 + i, j:n[1] - 1 + j, k:n[2] - 1 + k]
        act = (c > 0) & (c < 8); idx = -np.ones(act.shape, np.int32); I = np.argwhere(act); idx[act] = np.arange(len(I)); P = np.zeros((len(I), 3)); W = np.zeros(len(I)); E = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]
        for a in E:
            for ax in range(3):
                if a[ax]: continue
                b = list(a); b[ax] = 1; da, db = d[tuple((I + a).T)], d[tuple((I + b).T)]; m = (da < 0) != (db < 0); t = np.where(m, da / np.where(m, da - db, 1), 0); q = I + np.array(a, float); q[:, ax] += t; P[m] += q[m]; W[m] += 1
        P /= W[:, None]; F = []
        for ax in range(3):
            u, v = [(1, 2), (2, 0), (0, 1)][ax]; sl = [slice(1, -1)] * 3; sl[ax] = slice(0, -1); sb = list(sl); sb[ax] = slice(1, None); A, B = ins[tuple(sl)], ins[tuple(sb)]; Q = np.argwhere(A != B); of = np.ones(3, int); of[ax] = 0; Q = Q + of; fl = A[tuple((Q - of).T)]
            e = np.eye(3, dtype=int); g = lambda o: idx[tuple((Q - o).T)]; a, b, c2, dd = g(0 * e[0]), g(e[u]), g(e[u] + e[v]), g(e[v]); q1 = np.stack([a, b, c2, a, c2, dd], 1); q2 = np.stack([a, c2, b, a, dd, c2], 1); F.append(np.where(fl[:, None], q1, q2).reshape(-1, 3))
        F = np.concatenate(F).astype(np.int32); P = (P * s.st + s.lo).astype(np.float32); ful = len(F); Pq, Fq = fast_simplification.simplify(P, F, target_count=tris) if ful > tris else (P, F)
        g = np.stack(np.gradient(d, s.st), -1); i = np.clip(np.rint((Pq - s.lo) / s.st).astype(int), 1, np.array(n) - 2); N = np.zeros_like(Pq)
        for o in ((0, 0, 0), (1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)): N += g[tuple((i + o).T)]
        N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; cr = np.cross(Pq[Fq[:, 1]] - Pq[Fq[:, 0]], Pq[Fq[:, 2]] - Pq[Fq[:, 0]]); neg = (cr * N[Fq].mean(1)).sum(1) < 0; Fq = Fq.copy(); Fq[neg] = Fq[neg][:, ::-1]; return Pq, N, Fq, ful
def cabeza(s, c, k=1, pelo=True, gx=0):
    x, y, z = c; e = lambda p, r, **q: s.elip((x + p[0] * k, y + p[1] * k, z + p[2] * k), [v * k for v in r], **q)
    s.mas(e((0, .012, -.006), (.049, .06, .058)), .012); s.mas(e((0, -.022, .014), (.037, .042, .042)), .02); s.mas(e((0, -.052, .03), (.016, .013, .016)), .014); s.mas(e((0, -.006, .057), (.0085, .02, .013), rot=-.25, eje='x'), .008); s.mas(e((0, .015, .046), (.034, .007, .012)), .01)
    s.mas(e((0, -.031, .046), (.016, .0055, .009)), .006)
    for i in (-1, 1): s.menos(e((i * .019, .005, .055), (.011, .0065, .01)), .008); s.mas(e((i * .019, .004, .046), (.008, .006, .007)), .003); s.mas(e((i * .05, -.004, -.006), (.008, .018, .012)), .006)
    if pelo:
        for i in range(46):                                          # rizos
            a = i * 2.399; h = .25 + .75 * ((i * 37) % 46) / 46; q = math.sqrt(1 - min(.98, h * .98) ** 2); px, pz = q * math.cos(a) * .052, q * math.sin(a) * .056 - .008; py = .018 + h * .052
            if not (pz > .03 and py < .05): s.mas(e((px, py, pz), (.014, .012, .014)), .006)
        for i in (-1, 1): s.mas(e((i * .046, -.01, .014), (.007, .024, .012)), .008)
def mano(s, p, d, r=.02, ab=.5):                                     # palma y cuatro dedos en la dirección d
    p, d = V(*p), V(*d); d = d / np.linalg.norm(d); l = np.cross(d, V(0, 1, 0)); l = l / (np.linalg.norm(l) + 1e-6) if np.linalg.norm(l) > .1 else V(1, 0, 0); s.mas(s.cap(p, p + d * .03, r * .85, r * .8), .01)
    for i in range(4): a = p + d * .035 + l * (i - 1.5) * .0105; s.mas(s.cap(a, a + d * (.036 - .005 * abs(i - 1.2)) + l * (i - 1.5) * .005 * ab, .0062, .0048), .004)
    a = p + d * .008 + l * .02; s.mas(s.cap(a, a + d * .024 + l * .012, .0068, .005), .005)
def sucre(st):
    s = S((-.22, -.01, -.2), (.5, 1.03, .2), st)
    # botas y piernas: peso en la derecha (izquierda de quien mira), la otra adelantada
    for hip, kn, an, toe in (((-.05, .5, 0), (-.058, .285, .012), (-.062, .055, -.012), (-.078, .018, .065)), ((.05, .5, 0), (.072, .29, .05), (.082, .055, .03), (.105, .018, .11))):
        s.mas(s.cap(hip, kn, .062, .042), .02); s.mas(s.cap(kn, (an[0], .17, (an[2] + kn[2]) / 2 - .012), .039, .042), .012); s.mas(s.cap((an[0], .17, (an[2] + kn[2]) / 2 - .012), an, .042, .027), .012); s.mas(s.cap((an[0], .022, an[2] - .02), toe, .024, .02), .014); s.mas(s.cap((kn[0], kn[1] - .012, kn[2]), (kn[0], kn[1] + .008, kn[2]), .046), .004)
    s.mas(s.elip((0, .515, -.005), (.098, .06, .075)), .03); s.mas(s.elip((0, .6, 0), (.083, .075, .06)), .03); s.mas(s.elip((0, .705, .004), (.1, .095, .072)), .035); s.mas(s.cap((-.085, .8, -.005), (.085, .8, -.005), .04), .03); s.mas(s.cap((0, .8, 0), (0, .868, .004), .034, .032), .012); s.mas(s.cap((0, .838, .002), (0, .856, .004), .041, .04), .004)
    # casaca: faldones hasta la rodilla, cinturón, banda, botones, charreteras
    for i in (-1, 1): s.mas(s.cap((i * .055, .53, -.05), (i * .07, .31, -.085), .045, .04, .45), .02)
    s.menos(s.caja((0, .36, -.1), (.006, .13, .05)), .01); tor = s.elip((0, .575, 0), (.094, .02, .071)); s.mas(tor, .004); s.mas(s.elip((0, .575, .068), (.018, .016, .008)), .003)
    s.hilo([(-.085, .8, .045), (-.02, .7, .081), (.075, .58, .062)], .011, .003); s.mas(s.elip((-.045, .745, .078), (.014, .016, .007)), .003)
    for i in range(6): s.mas(s.elip((.012, .61 + i * .034, .07 + .008 * math.sin(i * .55)), (.006, .006, .006)), .002)
    for i in (-1, 1):
        s.mas(s.elip((i * .125, .832, -.002), (.045, .014, .042)), .006)
        for j in range(11): a = -math.pi * .6 + j * math.pi * .12; q = (i * (.127 + .036 * math.cos(a)), .825, .036 * math.sin(a)); s.mas(s.cap(q, (q[0] + i * .004, .795, q[2]), .0055), .002)
    # brazo derecho caído con el sombrero junto al muslo; brazo izquierdo tendido, palma arriba
    s.mas(s.cap((-.122, .805, 0), (-.148, .655, -.008), .037, .032), .018); s.mas(s.cap((-.148, .655, -.008), (-.13, .53, .035), .031, .024), .012); s.mas(s.cap((-.134, .55, .028), (-.13, .532, .034), .03), .004); mano(s, (-.128, .515, .038), (.02, -1, .15)); s.mas(s.elip((-.14, .455, .035), (.02, .06, .075), rot=.15), .008)
    s.mas(s.cap((.122, .805, 0), (.235, .745, .05), .037, .032), .018); s.mas(s.cap((.235, .745, .05), (.365, .775, .095), .031, .023), .012); s.mas(s.cap((.335, .767, .085), (.352, .772, .09), .03), .004); mano(s, (.378, .778, .1), (1, .12, .28))
    s.hilo([(.1, .575, .015), (.125, .5, -.02), (.165, .2, -.075), (.172, .09, -.085)], [.009, .009, .008, .006], .003); s.hilo([(.078, .6, .05), (.1, .645, .045), (.118, .615, .03)], .005, .002)
    s.d += .0022 * np.sin(s.x * 95 + s.y * 42 + 2 * np.sin(s.z * 60)) * (s.y < .8) * (s.y > .28)             # pliegues
    cabeza(s, (.004, .93, .006)); s.mas(s.caja((.01, .004, .03), (.145, .012, .12), .004), .004); return s
def procer(st):                                                      # levita larga, brazo extendido con un pliego
    s = S((-.3, -.01, -.19), (.22, 1.03, .24), st)
    for i, z in ((-1, -.01), (1, .045)): s.mas(s.cap((i * .05, .5, 0), (i * .06, .28, z * .6 + .01), .058, .042), .02); s.mas(s.cap((i * .06, .28, z * .6 + .01), (i * .062, .05, z - .01), .04, .027), .012); s.mas(s.cap((i * .062, .022, z - .02), (i * .078, .018, z + .075), .024, .019), .012)
    s.mas(s.elip((0, .6, 0), (.088, .09, .064)), .03); s.mas(s.elip((0, .71, .002), (.104, .095, .07)), .03); s.mas(s.cap((-.09, .8, 0), (.09, .8, 0), .04), .03)
    for i in (-1, 1): s.mas(s.cap((i * .05, .56, -.02), (i * .088, .31, -.035), .062, .066, .62), .03); s.hilo([(i * .03, .84, .05), (i * .055, .74, .073), (i * .02, .63, .066)], .013, .008)
    s.menos(s.caja((0, .37, .07), (.03, .16, .05)), .02); s.mas(s.cap((0, .8, 0), (0, .868, .004), .035, .032), .012); s.mas(s.elip((0, .84, .03), (.03, .02, .02)), .008)
    s.mas(s.cap((.125, .805, 0), (.15, .66, -.02), .037, .032), .018); s.mas(s.cap((.15, .66, -.02), (.085, .56, .06), .031, .025), .012); mano(s, (.072, .55, .07), (-1, .05, .2)); s.mas(s.cap((-.125, .805, 0), (-.19, .69, .05), .037, .032), .018); s.mas(s.cap((-.19, .69, .05), (-.25, .66, .145), .03, .024), .012); mano(s, (-.256, .658, .16), (-.3, -.05, 1)); s.mas(s.cap((-.285, .665, .18), (-.215, .675, .19), .012), .004)
    s.d += .0025 * np.sin(s.x * 80 + s.y * 30 + 2 * np.sin(s.z * 50)) * (s.y < .8) * (s.y > .25); cabeza(s, (0, .93, .004)); s.mas(s.caja((0, .004, .02), (.13, .012, .12), .004), .004); return s
def leon(st):
    s = S((-1.38, -.02, -.62), (1.3, 1.42, .62), st); m = lambda f, k=.06: s.mas(f, k)
    m(s.elip((-.35, .42, 0), (.78, .33, .3)), .1); m(s.elip((.22, .52, 0), (.4, .42, .31)), .12)
    for i in (-1, 1):
        m(s.elip((-.74, .37, i * .2), (.36, .35, .2), rot=.25), .06); m(s.cap((-.82, .11, i * .33), (-.34, .09, i * .38), .1, .085), .05); m(s.elip((-.24, .085, i * .385), (.13, .085, .1)), .03); m(s.cap((.3, .42, i * .24), (.42, .17, i * .25), .15, .115), .06); m(s.cap((.42, .15, i * .25), (1.0, .1, i * .23), .105, .09), .05); m(s.elip((1.08, .095, i * .23), (.15, .095, .115)), .03)
        for j in range(3): s.menos(s.cap((1.17, .12, i * .23 + (j - 1) * .055), (1.24, .03, i * .23 + (j - 1) * .055), .009), .01)
    # cabeza y melena en mechones
    a = np.arctan2(s.z, s.y - .92); b = s.x; mech = .035 * np.sin(a * 11 + b * 9 + 2.2 * np.sin(b * 7)) + .02 * np.sin(a * 23 - s.y * 17)
    mel = np.minimum(s.elip((.44, .92, 0), (.27, .4, .34), rot=.2), s.elip((.36, .66, 0), (.33, .45, .32), rot=.15)) + mech; m(mel, .05); m(s.elip((.68, 1.0, 0), (.2, .19, .165)), .05); m(s.elip((.85, .93, 0), (.145, .105, .105)), .05); m(s.cap((.7, 1.06, 0), (.93, .985, 0), .07, .05), .04); m(s.elip((.965, .975, 0), (.035, .032, .05)), .015); m(s.elip((.84, .835, 0), (.1, .045, .075)), .03); s.menos(s.cap((.82, .872, -.14), (1.0, .872, 0), .012), .012); s.menos(s.cap((.82, .872, .14), (1.0, .872, 0), .012), .012)
    for i in (-1, 1): m(s.elip((.6, 1.185, i * .145), (.045, .07, .055)), .02); s.menos(s.elip((.635, 1.19, i * .15), (.025, .04, .03)), .01); s.menos(s.elip((.835, 1.045, i * .083), (.035, .022, .026)), .02); m(s.elip((.825, 1.04, i * .075), (.02, .017, .02)), .004); m(s.elip((.81, 1.085, i * .08), (.055, .016, .03), rot=-.3), .015)
    s.hilo([(-1.05, .32, .05), (-1.22, .16, .16), (-1.14, .07, .38), (-.8, .065, .5), (-.5, .065, .52)], [.06, .05, .045, .042, .04], .03); m(s.elip((-.42, .07, .52), (.13, .065, .07)), .03)
    for j in range(5): s.menos(s.cap((-.32 + j * .11, .62, -.33), (-.38 + j * .11, .36, -.36), .01), .03); s.menos(s.cap((-.32 + j * .11, .62, .33), (-.38 + j * .11, .36, .36), .01), .03)
    s.mas(s.caja((-.02, .0, 0), (1.27, .035, .6), .01), .004); return s
def angel(st):                                                       # niño arrodillado con las manos juntas y alas cortas
    s = S((-.26, -.01, -.3), (.26, .74, .26), st); m = s.mas; m(s.elip((0, .17, -.05), (.13, .1, .13)), .04); m(s.elip((0, .29, -.01), (.1, .13, .09)), .04)
    for i in (-1, 1):
        m(s.cap((i * .075, .17, -.02), (i * .085, .055, .14), .062, .05), .03); m(s.cap((i * .085, .05, .13), (i * .085, .045, -.15), .048, .034), .02); m(s.cap((i * .1, .385, 0), (i * .145, .29, .04), .036, .032), .02); m(s.cap((i * .145, .29, .04), (i * .02, .37, .125), .03, .022), .015)
        for j in range(5): m(s.cap((i * .04, .37 - j * .02, -.09), (i * (.2 - j * .02), .45 - j * .065, -.16 - j * .008), .026, .012, .6), .012)
    m(s.elip((0, .385, .135), (.022, .035, .022)), .01); m(s.cap((0, .4, 0), (0, .47, .01), .035), .02); cabeza(s, (0, .56, .02), 1.75); m(s.caja((0, .003, 0), (.16, .014, .19), .004), .004); return s
def paloma(st):
    s = S((-.09, -.005, -.2), (.09, .24, .17), st); m = s.mas; m(s.elip((0, .09, 0), (.055, .055, .1), rot=.25, eje='x'), .02); m(s.cap((0, .12, .07), (0, .185, .09), .036, .028), .02); m(s.elip((0, .195, .1), (.027, .027, .032)), .01); m(s.cap((0, .19, .125), (0, .183, .148), .009, .003), .004); m(s.cap((0, .085, -.08), (0, .06, -.17), .034, .03, .4), .02)
    for i in (-1, 1): m(s.elip((i * .05, .095, -.025), (.016, .042, .095), rot=.25, eje='x'), .008); m(s.cap((i * .02, .05, .01), (i * .022, .005, .015), .007), .004)
    return s
def relieve(st):                                                     # panel de bronce: alegoría con figuras sentadas y de pie, y bandera
    s = S((-.66, -.02, -.05), (.66, .92, .13), st); s.mas(s.caja((0, .45, -.01), (.62, .44, .03), .01), .004)
    for a, b in (((-.6, .03), (.6, .03)), ((-.6, .87), (.6, .87)), ((-.6, .03), (-.6, .87)), ((.6, .03), (.6, .87))): s.mas(s.cap((*a, .03), (*b, .03), .022), .006)
    for x, h, sen in ((-.36, .62, 0), (-.16, .46, 1), (.04, .44, 1), (.24, .4, 1), (-.48, .4, 1)):
        y = .07; s.mas(s.elip((x, y + h * .9, .035), (h * .075, h * .09, .045)), .01); s.mas(s.elip((x, y + h * .62, .03), (h * .13, h * .2, .045)), .02); s.mas(s.cap((x - h * .05, y + h * .4, .03), (x + (h * .3 if sen else -.02), y + h * .22, .04), h * .09, h * .07), .02); s.mas(s.cap((x + (h * .3 if sen else .03), y + h * .22, .04), (x + (h * .26 if sen else .04), y, .03), h * .07, h * .05), .02); s.mas(s.cap((x + h * .1, y + h * .7, .04), (x + h * .36, y + h * .62, .05), h * .045, h * .035), .012)
    s.hilo([(-.2, .78, .03), (.1, .72, .035), (.5, .3, .03)], .014, .006); w = s.caja((.28, .62, .02), (.24, .13, .018), .01) + .008 * np.sin(s.x * 40 + s.y * 20); s.mas(w, .01); return s
def escudo(st):                                                      # óvalo con sol y cerro, banderas y laurel alrededor
    s = S((-.62, -.62, -.04), (.62, .62, .13), st); s.mas(s.elip((0, 0, 0), (.33, .42, .07)), .01); a = np.arctan2(s.y / .42, s.x / .33); k = np.sqrt((s.x / .38) ** 2 + (s.y / .47) ** 2); s.mas(np.sqrt(((k - 1) * .4) ** 2 + (s.z - .03) ** 2) - .035 - .014 * np.sin(a * 26), .008)
    for i in range(6): q = (i - 2.5) * .33; s.mas(s.cap((math.sin(q) * .3, math.cos(q) * .3 - .02, .0), (math.sin(q) * .58, math.cos(q) * .55, .01), .055, .03, .5), .01)
    s.mas(s.cap((-.16, -.16, .05), (0, .06, .06), .05, .02), .02); s.mas(s.cap((.17, -.16, .05), (0, .06, .06), .05, .02), .02); s.mas(s.elip((0, .2, .06), (.06, .06, .02)), .01); s.mas(s.elip((0, .53, .03), (.14, .06, .05)), .02); return s
def seto(st):                                                        # león de arbusto podado, de pie sobre las patas delanteras
    s = S((-1.25, -.02, -.6), (.95, 2.3, .6), st); m = s.mas; m(s.elip((-.55, .62, 0), (.55, .55, .42)), .2); m(s.elip((.1, 1.15, 0), (.45, .75, .42), rot=-.25), .2); m(s.elip((.25, 1.78, 0), (.4, .43, .4)), .15); m(s.elip((.55, 1.72, 0), (.2, .16, .18)), .1)
    for i in (-1, 1): m(s.cap((.25, .9, i * .24), (.32, .05, i * .25), .17, .14), .1); m(s.cap((-.5, .2, i * .35), (-.1, .08, i * .36), .17, .12), .1)
    m(s.cap((-1.0, .3, 0), (-1.15, .9, 0), .09, .13), .08); s.d += .03 * np.sin(s.x * 31) * np.sin(s.y * 29) * np.sin(s.z * 33); return s
P = {'sucre': (sucre, .0052, 9000, 3200), 'procer': (procer, .0056, 6000, 2400), 'leon': (leon, .0135, 7000, 2600), 'angel': (angel, .0056, 2200, 900), 'paloma': (paloma, .006, 320, 90), 'relieve': (relieve, .009, 2600, 900), 'escudo': (escudo, .0095, 1900, 700), 'seto': (seto, .03, 900, 500)}
if __name__ == '__main__':
    sel = [] if sys.argv[1:] == ['empacar'] else sys.argv[1:] or list(P); D = os.path.join(R, '.cache', 'esc'); os.makedirs(D, exist_ok=True)
    for k in sel:
        f, st, a, b = P[k]; s = f(st); A = s.malla(a); B_ = s.malla(b); np.savez(os.path.join(D, k + '.npz'), p0=A[0], n0=A[1], f0=A[2], p1=B_[0], n1=B_[1], f1=B_[2]); print(k, A[3], '->', len(A[2]), len(B_[2]), flush=True)
    if sys.argv[1:] and sel: sys.exit()                              # por partes: `esculturas.py leon` y luego `esculturas.py empacar`
    meta = {}; O = os.path.join(R, 'public', 'data', 'zona')
    for l in '01':
        m, out = meta.setdefault(l, {}), bytearray()
        for k in P:
            z = np.load(os.path.join(D, k + '.npz')); p, n, f = z['p' + l], z['n' + l], z['f' + l]; e = float(np.abs(p).max()); m[k] = {'e': round(e, 5), 'v': len(p), 't': len(f), 'o': len(out)}
            out += np.rint(p / e * 32767).astype('<i2').tobytes() + f.astype('<u2').tobytes() + np.rint(n * 127).astype('i1').tobytes() + b'\0' * ((-len(p) * 3) % 2)
        open(os.path.join(O, f'esculturas_{l}.bin'), 'wb').write(out); print(l, len(out) // 1024, 'KB')
    json.dump(meta, open(os.path.join(O, 'esculturas.json'), 'w'), separators=(',', ':'))
