"""Build the stylized NBDA medical emblem as a self contained glTF binary.

Run with Python and NumPy. All geometry is generated locally.
"""
from pathlib import Path
import json
import math
import struct

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
PARTS = {}
COLORS = {
    "heart": ([.78, .055, .10, 1], .12, .29),
    "artery": ([.88, .10, .16, 1], .16, .25),
    "blue": ([.025, .24, .65, 1], .24, .25),
    "tube": ([.015, .19, .49, 1], .28, .24),
    "metal": ([.64, .74, .84, 1], .72, .23),
    "frame": ([.31, .55, .83, 1], .38, .25),
    "screen": ([.008, .035, .09, 1], .18, .24),
    "cyan": ([.025, .83, .92, 1], .22, .22),
    "white": ([.86, .93, 1, 1], .18, .25),
}


def add(name, vertices, faces, normals=None):
    v, f = np.asarray(vertices, float), np.asarray(faces, np.int32)
    if normals is None:
        normals = np.zeros_like(v)
        cross = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
        for i in range(3):
            np.add.at(normals, f[:, i], cross)
    n = np.asarray(normals, float)
    n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
    PARTS.setdefault(name, []).append((v, f, n))


def surface(name, fn, nu=64, nv=40):
    v = [fn(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]
    f = []
    for j in range(nv):
        for i in range(nu):
            a = j * (nu + 1) + i
            f.extend([(a, a + 1, a + nu + 1), (a + 1, a + nu + 2, a + nu + 1)])
    add(name, v, f)


def ellipsoid(name, center, radii):
    c, r = np.array(center), np.array(radii)
    def point(u, v):
        a, b = 2 * math.pi * u, math.pi * v
        return c + r * [math.sin(b) * math.cos(a), math.cos(b), math.sin(b) * math.sin(a)]
    surface(name, point, 48, 28)


def rounded_box(name, center, size, radius):
    c, half = np.array(center), np.array(size) / 2
    inner = np.maximum(half - radius, 0)
    verts, normals, faces = [], [], []
    steps = 20
    for axis in range(3):
        a, b = (axis + 1) % 3, (axis + 2) % 3
        for sign in (-1, 1):
            start = len(verts)
            for j in range(steps + 1):
                for i in range(steps + 1):
                    p = np.zeros(3)
                    p[axis], p[a], p[b] = sign * half[axis], (2*i/steps-1)*half[a], (2*j/steps-1)*half[b]
                    q = np.clip(p, -inner, inner)
                    n = p - q
                    n /= max(np.linalg.norm(n), 1e-12)
                    verts.append(c + q + radius*n)
                    normals.append(n)
            for j in range(steps):
                for i in range(steps):
                    x = start + j*(steps+1)+i
                    tris = [(x, x+1, x+steps+1), (x+1, x+steps+2, x+steps+1)]
                    faces.extend(tris if sign > 0 else [tuple(reversed(t)) for t in tris])
    add(name, verts, faces, normals)


def tube(name, points, radius, sides=14, samples=12):
    p = np.asarray(points, float)
    ext = np.vstack((p[0], p, p[-1]))
    path = []
    for i in range(len(p)-1):
        a, b, c, d = ext[i:i+4]
        for j in range(samples):
            t = j/samples
            path.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t))
    path.append(p[-1])
    path = np.asarray(path)
    v, n, f = [], [], []
    for i, pos in enumerate(path):
        tangent = path[min(i+1, len(path)-1)] - path[max(i-1, 0)]
        tangent /= max(np.linalg.norm(tangent), 1e-12)
        ref = np.array([0., 0., 1.]) if abs(tangent[2]) < .9 else np.array([0., 1., 0.])
        u = np.cross(tangent, ref); u /= np.linalg.norm(u)
        w = np.cross(tangent, u)
        for j in range(sides):
            angle = 2*math.pi*j/sides
            normal = math.cos(angle)*u + math.sin(angle)*w
            v.append(pos + radius*normal); n.append(normal)
            if i:
                a, b = (i-1)*sides+j, (i-1)*sides+(j+1)%sides
                f.extend([(a, b, a+sides), (b, b+sides, a+sides)])
    add(name, v, f, n)
    ellipsoid(name, p[0], [radius]*3); ellipsoid(name, p[-1], [radius]*3)


def build():
    # Monitor behind the anatomical heart.
    rounded_box("frame", (1.02, .22, -.53), (1.72, 1.25, .28), .14)
    rounded_box("metal", (1.02, .22, -.375), (1.58, 1.11, .08), .04)
    rounded_box("screen", (1.02, .22, -.32), (1.49, 1.02, .07), .035)
    for y in (-.12, .10, .32, .54):
        tube("tube", [(.34,y,-.279),(1.70,y,-.279)], .004, 8, 2)
    tube("cyan", [(.34,.17,-.26),(.62,.17,-.26),(.70,.22,-.26),(.78,.04,-.26),(.87,.53,-.26),(.98,-.02,-.26),(1.07,.28,-.26),(1.16,.17,-.26),(1.69,.17,-.26)], .022)
    # Raised monitor digits.
    segments = {"a":((0,1),(1,1)), "b":((1,1),(1,.5)), "c":((1,.5),(1,0)),
                "d":((0,0),(1,0)), "e":((0,.5),(0,0)), "f":((0,1),(0,.5)), "g":((0,.5),(1,.5))}
    for x, active in ((1.34,"abc"),(1.50,"abged")):
        for segment in active:
            ends = [(x + px*.10, .35 + py*.16, -.255) for px,py in segments[segment]]
            tube("white", ends, .009, 8, 2)
    # Smooth asymmetric heart with a tapered lower apex.
    def heart(u, v):
        a, b = 2*math.pi*u, math.pi*v
        y = math.cos(b)
        width = math.sin(b) * (.78 + .23*y)
        return (-.38 + .72*width*math.cos(a) - .18*(1-y)/2,
                -.12 + .88*y, .08 + .49*math.sin(b)*math.sin(a))
    surface("heart", heart, 88, 56)
    ellipsoid("heart", (-.69,.39,.22), (.28,.29,.27))
    ellipsoid("heart", (-.12,.37,.21), (.24,.25,.23))
    tube("artery", [(-.35,.45,.02),(-.32,.77,.02),(-.20,1.05,.02),(.02,1.10,.02),(.19,.94,.02)], .18)
    tube("artery", [(-.13,1.07,.02),(-.15,1.28,.02),(-.11,1.39,.02)], .075)
    tube("blue", [(-.65,.43,.06),(-.70,.78,.08),(-.84,1.03,.08),(-.95,1.14,.08)], .145)
    tube("blue", [(-.48,.53,.12),(-.34,.72,.20),(-.11,.78,.24),(.12,.74,.24)], .12)
    # Surface vessels follow the heart's forward face.
    for color, points, radius in [
        ("blue",[(-.48,.43,.46),(-.40,.15,.57),(-.52,-.18,.55),(-.54,-.47,.45),(-.56,-.73,.29)],.036),
        ("artery",[(-.31,.40,.46),(-.24,.12,.55),(-.31,-.18,.56),(-.24,-.43,.45),(-.44,-.76,.30)],.030),
        ("blue",[(-.42,.10,.57),(-.70,-.08,.53),(-.86,-.28,.37)],.021),
        ("artery",[(-.28,-.05,.57),(-.02,-.23,.50),(.08,-.44,.32)],.022),
        ("artery",[(-.52,-.27,.52),(-.74,-.39,.45),(-.78,-.55,.33)],.018),
        ("artery",[(-.44,.23,.56),(-.64,.14,.55),(-.79,-.02,.47)],.016),
        ("blue",[(-.51,-.18,.55),(-.72,-.27,.49),(-.83,-.40,.38)],.014),
        ("artery",[(-.25,-.39,.48),(-.05,-.51,.40),(-.18,-.67,.33)],.014),
    ]:
        tube(color, points, radius)
    # Stethoscope and polished chest piece.
    tube("tube", [(-1.12,.96,.03),(-1.36,.58,.01),(-1.48,-.12,.04),(-1.40,-.72,.08),(-.96,-1.03,.10),(-.20,-1.11,.08),(.67,-.96,.06),(1.39,-.72,.03)], .072)
    tube("metal", [(-1.12,.96,.03),(-1.00,1.20,.03),(-.76,1.30,.03)], .043)
    ellipsoid("blue", (-.74,1.30,.03), (.10,.072,.072))
    tube("metal", [(-1.37,-.56,.12),(-1.18,-.73,.27),(-1.04,-.77,.38)], .048)
    ellipsoid("metal", (-.99,-.79,.40), (.28,.16,.072))
    ellipsoid("screen", (-.99,-.79,.46), (.225,.125,.042))
    ellipsoid("metal", (-.99,-.79,.49), (.19,.10,.028))
    # Raised medical cross badge.
    def badge(u, v):
        t, phi = 2*math.pi*u, math.pi*v
        x = math.sin(t)**3
        y = (13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))/17
        r = math.sin(phi)
        return (1.28 + .29*r*x, -.61 + .29*r*y, .19 + .105*math.cos(phi))
    surface("blue", badge, 64, 32)
    rounded_box("white", (1.28,-.63,.287), (.29,.09,.05), .023)
    rounded_box("white", (1.28,-.63,.290), (.09,.29,.05), .023)


def export(path):
    blob = bytearray(); views=[]; accessors=[]; meshes=[]; materials=[]; nodes=[]
    def accessor(array, component, kind, target):
        while len(blob)%4: blob.append(0)
        data = array.tobytes(); offset=len(blob); blob.extend(data)
        views.append({"buffer":0,"byteOffset":offset,"byteLength":len(data),"target":target})
        a={"bufferView":len(views)-1,"componentType":component,"count":len(array),"type":kind}
        if kind == "VEC3":
            a.update(min=array.min(axis=0).tolist(),max=array.max(axis=0).tolist())
        accessors.append(a); return len(accessors)-1
    for name, parts in PARTS.items():
        verts=[]; faces=[]; normals=[]; offset=0
        for v, f, n in parts:
            verts.extend(v); faces.extend(f+offset); normals.extend(n); offset += len(v)
        pos=accessor(np.asarray(verts,dtype="<f4"),5126,"VEC3",34962)
        norm=accessor(np.asarray(normals,dtype="<f4"),5126,"VEC3",34962)
        idx=accessor(np.asarray(faces,dtype="<u4").reshape(-1),5125,"SCALAR",34963)
        color, metal, rough = COLORS[name]
        materials.append({"name":name,"doubleSided":True,"pbrMetallicRoughness":{"baseColorFactor":color,"metallicFactor":metal,"roughnessFactor":rough}})
        meshes.append({"name":name,"primitives":[{"attributes":{"POSITION":pos,"NORMAL":norm},"indices":idx,"material":len(materials)-1}]})
        nodes.append({"mesh":len(meshes)-1,"name":name})
    doc={"asset":{"version":"2.0","generator":"NBDA medical emblem"},"scene":0,"scenes":[{"nodes":list(range(len(nodes)))}],"nodes":nodes,"meshes":meshes,"materials":materials,"buffers":[{"byteLength":len(blob)}],"bufferViews":views,"accessors":accessors}
    js=json.dumps(doc,separators=(",",":")).encode(); js += b" "*((-len(js))%4)
    blob += b"\0"*((-len(blob))%4)
    path.write_bytes(struct.pack("<III",0x46546C67,2,12+8+len(js)+8+len(blob))+struct.pack("<II",len(js),0x4E4F534A)+js+struct.pack("<II",len(blob),0x004E4942)+blob)


if __name__ == "__main__":
    build(); export(ROOT / "frontend" / "nbda-medical-logo.glb")
