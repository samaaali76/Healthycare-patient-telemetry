"""Render a transparent 3D data illustration for the exploration page."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
WIDTH, HEIGHT = 1100, 836
objects = []


def box(center, half, radius, color):
    objects.append(("box", np.array(center), np.array(half), radius, np.array(color)))


def sphere(center, radius, color):
    objects.append(("sphere", np.array(center), radius, 0, np.array(color)))


def distance(points, obj):
    kind, center, size, radius, _ = obj
    delta = points - center
    if kind == "sphere":
        return np.linalg.norm(delta, axis=1) - size
    q = np.abs(delta) - size + radius
    return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(axis=1), 0) - radius


def scene(points):
    best = np.full(len(points), 1e6)
    ids = np.zeros(len(points), dtype=np.int32)
    for i, obj in enumerate(objects):
        d = distance(points, obj)
        closer = d < best
        best[closer], ids[closer] = d[closer], i
    return best, ids


def unit(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)


# Beveled layers and columns form a small, entirely three-dimensional data model.
box((0, -.79, 0), (1.42, .10, 1.08), .10, (.035, .13, .25))
box((0, -.48, 0), (1.39, .075, 1.05), .075, (.035, .47, .57))
box((0, -.19, 0), (1.36, .075, 1.02), .075, (.12, .31, .57))
box((0, .06, 0), (1.33, .085, .99), .085, (.20, .63, .72))
palette = [( .02, .55, .57), (.04, .66, .67), (.08, .48, .73),
           (.19, .37, .76), (.36, .27, .72)]
heights = [.34, .57, .48, .85, 1.12]
for i, (height, color) in enumerate(zip(heights, palette)):
    x = -1.00 + i * .50
    box((x, .15 + height / 2, -.05), (.16, height / 2, .26), .065, color)
    sphere((x, .19 + height, -.05), .047, (.65, .92, 1.0))
for i in range(7):
    box((-.98 + i * .32, .16, .69), (.075, .018, .075), .018,
        (.11, .36 + i * .035, .52 + i * .035))

camera = unit(np.array([4.5, 3.7, 6.3]))
right = unit(np.cross(np.array([0., 1., 0.]), camera))
up = unit(np.cross(camera, right))
xx, yy = np.meshgrid((np.arange(WIDTH) + .5 - WIDTH / 2) / WIDTH * 5.2,
                     (HEIGHT / 2 - np.arange(HEIGHT) - .5) / WIDTH * 5.2)
origins = (xx.ravel()[:, None] * right + yy.ravel()[:, None] * up
           + camera * 8 + np.array([0., .08, 0.]))
travel = np.zeros(len(origins))
active = np.arange(len(origins))
hit = np.zeros(len(origins), dtype=bool)
materials = np.zeros(len(origins), dtype=np.int32)
for _ in range(110):
    if not len(active):
        break
    p = origins[active] - travel[active, None] * camera
    d, ids = scene(p)
    found = d < .0015
    hit[active[found]] = True
    materials[active[found]] = ids[found]
    keep = (~found) & (travel[active] < 16)
    travel[active[keep]] += np.maximum(d[keep], .001)
    active = active[keep]

indices = np.flatnonzero(hit)
p = origins[indices] - travel[indices, None] * camera
eps = .002
normal = unit(np.column_stack([
    scene(p + np.eye(3)[i] * eps)[0] - scene(p - np.eye(3)[i] * eps)[0]
    for i in range(3)
]))
colors = np.array([obj[4] for obj in objects])[materials[indices]]
light = unit(np.array([-3., 5., 4.]))
rim = unit(np.array([3., 2., -4.]))
diffuse = np.maximum(normal @ light, 0)
edge = np.maximum(normal @ rim, 0)
halfway = unit(light + camera)
specular = np.maximum(normal @ halfway, 0) ** 36
fresnel = (1 - np.maximum(normal @ camera, 0)) ** 3
shade = colors * (.33 + .62 * diffuse[:, None] + .20 * edge[:, None])
shade += .34 * specular[:, None] + fresnel[:, None] * np.array([.08, .16, .22])
rgb = (np.clip(shade, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)
rgba = np.zeros((HEIGHT * WIDTH, 4), dtype=np.uint8)
rgba[indices, :3], rgba[indices, 3] = rgb, 255
image = Image.fromarray(rgba.reshape(HEIGHT, WIDTH, 4), "RGBA")
image = image.resize((1000, 760), Image.Resampling.LANCZOS)
bounds = image.getchannel("A").getbbox()
if bounds:
    image = image.crop(bounds)
    image = ImageOps.contain(image, (940, 700), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (1000, 760))
    canvas.alpha_composite(image, ((1000 - image.width) // 2, (760 - image.height) // 2))
    image = canvas
image.save(ROOT / "frontend" / "exploration-data-3d.png", optimize=True)
