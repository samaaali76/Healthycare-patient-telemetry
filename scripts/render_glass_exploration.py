"""Render a transparent, stylized glass analytics display for the page header."""
from pathlib import Path
import math

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1]
W, H = 2000, 1400


def unit(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)


def rounded_box(p, half, radius):
    q = np.abs(p) - np.array(half) + radius
    return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(axis=-1), 0) - radius


def rim_distance(p):
    outside = rounded_box(p, (1.85, 1.12, .075), .065)
    inside = rounded_box(p, (1.79, 1.06, .22), .065)
    return np.maximum(outside, -inside)


def display_texture():
    """Paint the display content at high resolution before projecting it."""
    size = (1500, 860)
    ink = Image.new("RGBA", size)
    draw = ImageDraw.Draw(ink)
    for x in range(30, 1471, 38):
        draw.line((x, 30, x, 830), fill=(92, 219, 235, 40), width=1)
    for y in range(30, 831, 38):
        draw.line((30, y, 1470, y), fill=(92, 219, 235, 40), width=1)
    draw.rounded_rectangle((28, 27, 1472, 833), radius=28, outline=(90, 220, 240, 130), width=2)
    draw.line((1040, 85, 1040, 775), fill=(96, 205, 226, 95), width=2)
    draw.line((75, 123, 1000, 123), fill=(100, 219, 231, 105), width=2)
    draw.rounded_rectangle((76, 71, 260, 88), radius=8, fill=(87, 229, 222, 185))
    for i in range(7):
        x = 805 + i * 27
        draw.rounded_rectangle((x, 74, x + 13, 87), radius=4, fill=(79, 195, 225, 95 + i * 18))

    # A projected surface with translucent wire curves and sampled data points.
    def surface(u, v):
        z = (math.sin(u * 4.6 + v * 2.2) * .42 +
             math.cos(v * 5.5 - u * 1.8) * .24 +
             math.exp(-((u - .67)**2 + (v - .4)**2) * 13) * .75)
        return (90 + 710 * u + 190 * v, 455 + (590 - 165 * v - 155 * z - 480) * 1.45)

    for j in range(28):
        v = j / 27
        pts = [surface(i / 110, v) for i in range(111)]
        color = (int(35 + 43 * v), int(180 + 48 * v), 245, 155 + int(85 * v))
        draw.line(pts, fill=color, width=3 if j % 4 else 4, joint="curve")
    for i in range(38):
        u = i / 37
        draw.line([surface(u, j / 65) for j in range(66)],
                  fill=(62, 188, 229, 125), width=1)
    rng = np.random.default_rng(17)
    for _ in range(230):
        u, v = rng.random(2)
        x, y = surface(u, v)
        r = float(rng.uniform(1.5, 4.0))
        draw.ellipse((x-r, y-r, x+r, y+r), fill=(119, 246, 242, 220))
    # Small signal trace and circular measurement graphic.
    for radius in (78, 65, 50):
        draw.arc((1250-radius, 260-radius, 1250+radius, 260+radius),
                 20, 315, fill=(54, 210, 224, 160), width=3)
    draw.arc((1192, 202, 1308, 318), 210, 285, fill=(132, 248, 235, 245), width=7)
    pts = []
    for x in range(1080, 1430):
        t = (x - 1080) % 110
        y = 475 + 2 * math.sin(t / 7)
        if 36 < t < 43: y -= (t - 36) * 5
        elif 43 <= t < 49: y += (t - 43) * 10 - 35
        elif 49 <= t < 59: y += 25 - (t - 49) * 2.5
        pts.append((x, y))
    draw.line(pts, fill=(111, 245, 237, 245), width=3)
    for i, length in enumerate((190, 255, 155, 220)):
        y = 575 + i * 42
        draw.rounded_rectangle((1090, y, 1415, y+7), radius=4, fill=(72, 165, 204, 55))
        draw.rounded_rectangle((1090, y, 1090+length, y+7), radius=4, fill=(55, 213, 213, 195))
    halo = ink.getchannel("A").filter(ImageFilter.GaussianBlur(7))
    glow = Image.new("RGBA", size, (34, 202, 250, 0))
    glow.putalpha(halo.point(lambda a: min(255, a * 1.5)))
    glow = Image.alpha_composite(glow, ink.filter(ImageFilter.GaussianBlur(1.5)))
    return np.asarray(Image.alpha_composite(glow, ink), dtype=np.float32) / 255


camera = unit(np.array([.62, .32, 1.0]))
right = unit(np.cross(np.array([0., 1., 0.]), camera))
up = unit(np.cross(camera, right))
xx, yy = np.meshgrid((np.arange(W) + .5 - W / 2) / W * 4.8,
                     (H / 2 - np.arange(H) - .5) / W * 4.8)
origins = xx.ravel()[:, None] * right + yy.ravel()[:, None] * up + camera * 6
travel = np.zeros(len(origins))
active = np.arange(len(origins))
hit = np.zeros(len(origins), dtype=bool)
for _ in range(90):
    if not len(active): break
    p = origins[active] - travel[active, None] * camera
    d = rim_distance(p)
    found = d < .001
    hit[active[found]] = True
    keep = (~found) & (travel[active] < 12)
    travel[active[keep]] += np.maximum(d[keep], .0008)
    active = active[keep]

rgba = np.zeros((len(origins), 4), dtype=np.float32)

# A second, offset pane catches the light behind the display.
rear_t = (origins[:, 2] + .28) / camera[2]
rear = origins - rear_t[:, None] * camera
rear_xy = np.column_stack((rear[:, 0] + .11, rear[:, 1] - .10, np.zeros(len(rear))))
rear_outer = rounded_box(rear_xy, (1.82, 1.09, .08), .07)
rear_inner = rounded_box(rear_xy, (1.79, 1.06, .08), .06)
rear_mask = rear_outer < 0
rear_edge = rear_mask & (rear_inner >= 0)
rgba[rear_mask] = (.13, .48, .65, .13)
rgba[rear_edge] = (.38, .82, .94, .58)

# Project the transparent glass surface and its luminous contents.
plane_t = (origins[:, 2] - .055) / camera[2]
plane = origins - plane_t[:, None] * camera
px, py = plane[:, 0], plane[:, 1]
inside = rounded_box(np.column_stack((px, py, np.zeros_like(px))),
                     (1.79, 1.06, .08), .055) < 0
idx = np.flatnonzero(inside)
x, y = px[idx], py[idx]
tx = np.clip(((x / 3.58 + .5) * 1499).astype(int), 0, 1499)
ty = np.clip(((.5 - y / 2.12) * 859).astype(int), 0, 859)
texture = display_texture()[ty, tx]
stripe = np.exp(-((x * .43 + y * .85 - .62) / .25)**2) * .13
stripe += np.exp(-((x * .43 + y * .85 - .83) / .045)**2) * .11
base = np.column_stack((.018 + stripe*.65, .12 + stripe*.8, .20 + stripe))
alpha = np.clip(.87 + texture[:, 3] * .13, 0, 1)
blend = texture[:, 3:4]
front_color = base * (1-blend) + texture[:, :3] * blend
old = rgba[idx]
out_alpha = alpha + old[:, 3] * (1-alpha)
rgba[idx, :3] = (front_color * alpha[:, None] +
                 old[:, :3] * (old[:, 3] * (1-alpha))[:, None]) / out_alpha[:, None]
rgba[idx, 3] = out_alpha

# Polished beveled frame with softbox reflections.
idx = np.flatnonzero(hit)
p = origins[idx] - travel[idx, None] * camera
e = .001
normal = unit(np.column_stack([
    rim_distance(p + np.eye(3)[i]*e) - rim_distance(p - np.eye(3)[i]*e)
    for i in range(3)
]))
reflected = 2 * (normal @ camera)[:, None] * normal - camera
light = unit(np.array([-.7, .9, 1.3]))
diffuse = np.maximum(normal @ light, 0)
softbox = np.exp(-((reflected[:, 0] + .36) / .15)**4) * .62
softbox += np.exp(-((reflected[:, 1] - .56) / .11)**4) * .43
fresnel = (1 - np.maximum(normal @ camera, 0))**3
color = np.array([.10, .39, .52])[None, :] * (.48 + diffuse[:, None] * .7)
color += softbox[:, None] * np.array([.75, .91, 1.0])
color += fresnel[:, None] * np.array([.13, .38, .48])
color *= (.82 + .18 * np.cos(p[:, 0] * 2 + p[:, 1] * 3))[:, None]
rgba[idx, :3] = np.clip(color, 0, 1) ** (1/2.2)
rgba[idx, 3] = 1

image = Image.fromarray((np.clip(rgba.reshape(H, W, 4), 0, 1)*255).astype(np.uint8), "RGBA")
bounds = image.getchannel("A").getbbox()
image = ImageOps.expand(image.crop(bounds), border=24, fill=(0, 0, 0, 0))
image.save(ROOT / "frontend" / "exploration-glass-display.png", optimize=True)
