"""Render a transparent preview of the generated emblem for browsers without WebGL."""
from pathlib import Path
import json
import math
import struct

import numpy as np
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1] / "frontend"
raw = (root / "nbda-medical-logo.glb").read_bytes()
size = struct.unpack_from("<I", raw, 12)[0]
doc = json.loads(raw[20:20+size]); start = 28+size
def read(i):
    a = doc["accessors"][i]; b = doc["bufferViews"][a["bufferView"]]
    dtype = "<f4" if a["componentType"] == 5126 else "<u4"
    count = a["count"] * (3 if a["type"] == "VEC3" else 1)
    data = np.frombuffer(raw, dtype=dtype, count=count, offset=start+b.get("byteOffset",0))
    return data.reshape(-1,3) if a["type"] == "VEC3" else data

size_px = 1200
image = Image.new("RGBA", (size_px, size_px)); draw = ImageDraw.Draw(image)
triangles = []
yaw, pitch = -.16, .06
cy,sy,cx,sx = math.cos(yaw),math.sin(yaw),math.cos(pitch),math.sin(pitch)
rotation = np.array([[cy,sy*sx,sy*cx],[0,cx,-sx],[-sy,cy*sx,cy*cx]])
light = np.array([-.7,1.1,1.6]); light /= np.linalg.norm(light)
for mesh in doc["meshes"]:
    p=mesh["primitives"][0]; v=read(p["attributes"]["POSITION"]) @ rotation.T
    n=read(p["attributes"]["NORMAL"]) @ rotation.T; faces=read(p["indices"]).reshape(-1,3)
    mat=doc["materials"][p["material"]]["pbrMetallicRoughness"]; color=np.array(mat["baseColorFactor"][:3])
    projected=v[:,:2] * (size_px*.5 / math.tan(math.pi/8)) / (5.1-v[:,2,None])
    projected[:,0]+=size_px/2; projected[:,1]=size_px/2-projected[:,1]
    normals=n[faces].mean(axis=1); visible=normals[:,2]>0
    for face, normal in zip(faces[visible],normals[visible]):
        brightness=.32+.67*max(0,float(normal @ light))
        rgb=np.clip((color*brightness)**(1/2.2)*255,0,255).astype(int)
        triangles.append((float(v[face,2].mean()),[tuple(pt) for pt in projected[face]],tuple(rgb)+(255,)))
for _, points, color in sorted(triangles,key=lambda x:x[0]):
    draw.polygon(points,fill=color)
image.resize((800,800),Image.Resampling.LANCZOS).save(root / "nbda-medical-logo-preview.png",optimize=True)
