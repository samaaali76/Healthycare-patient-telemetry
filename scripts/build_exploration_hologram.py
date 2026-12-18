"""Build the Data Exploration hologram in Blender (bpy 4.3).
Run with Blender's Python or a Python environment containing bpy.
"""
import bpy, math, os
from mathutils import Vector, Matrix
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"frontend"
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
scene.render.engine="CYCLES"
scene.cycles.samples=32
scene.cycles.use_denoising=True
scene.render.resolution_x=1200
scene.render.resolution_y=850
scene.render.resolution_percentage=100
scene.render.film_transparent=True
scene.view_settings.view_transform="AgX"
scene.view_settings.look="AgX - Medium High Contrast"
scene.world.color=(.12,.12,.12)

def material(name,color,metal=0,rough=.3,emit=0,alpha=1):
    m=bpy.data.materials.new(name);m.diffuse_color=(*color,alpha);m.use_nodes=True
    p=m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value=(*color,1)
    p.inputs["Metallic"].default_value=metal
    p.inputs["Roughness"].default_value=rough
    p.inputs["Alpha"].default_value=alpha
    p.inputs["Emission Color"].default_value=(*color,1)
    p.inputs["Emission Strength"].default_value=emit
    if alpha<1:m.surface_render_method="DITHERED"
    return m

navy=material("Anodized indigo",(.025,.07,.23),.7,.23)
blue=material("Cobalt glass",(.025,.19,.55),.35,.23,.45,.83)
cyan=material("Cyan light",(.04,.65,1),.15,.23,3.5)
violet=material("Violet light",(.38,.12,1),.25,.23,3)
lungmat=material("Lung glass",(.035,.37,.82),.25,.2,1.1,.72)
heartmat=material("Heart light",(.95,.13,.58),.15,.22,2)
body=material("Holographic body",(.015,.20,.68),.2,.2,1,.38)
nodes=body.node_tree.nodes;links=body.node_tree.links
p=nodes.get("Principled BSDF")
p.inputs["Coat Weight"].default_value=.55
p.inputs["Transmission Weight"].default_value=.18
p.inputs["IOR"].default_value=1.25

def assign(obj,mat):
    obj.data.materials.clear();obj.data.materials.append(mat)
    return obj
def smooth(obj):
    if obj.type=="MESH":
        for f in obj.data.polygons:f.use_smooth=True
    return obj
def uv(name,loc,scale,mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,location=loc)
    o=bpy.context.object;o.name=name;o.scale=scale
    return smooth(assign(o,mat))
def cylinder(name,loc,r,depth,mat):
    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=r,depth=depth,location=loc)
    o=bpy.context.object;o.name=name;assign(o,mat)
    bevel=o.modifiers.new("Machined edges","BEVEL");bevel.width=.035;bevel.segments=3
    o.modifiers.new("Weighted normals","WEIGHTED_NORMAL")
    return o
def torus(name,loc,r,t,mat,sy=1):
    bpy.ops.mesh.primitive_torus_add(major_segments=112,minor_segments=12,location=loc,major_radius=r,minor_radius=t)
    o=bpy.context.object;o.name=name;o.scale.y=sy
    return smooth(assign(o,mat))
def line(name,pts,r,mat,closed=False):
    c=bpy.data.curves.new(name,"CURVE");c.dimensions="3D";c.resolution_u=16;c.bevel_depth=r;c.bevel_resolution=3
    sp=c.splines.new("BEZIER");sp.bezier_points.add(len(pts)-1)
    for b,co in zip(sp.bezier_points,pts):
        b.co=co;b.handle_left_type="AUTO";b.handle_right_type="AUTO"
    sp.use_cyclic_u=closed
    o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);o.data.materials.append(mat)
    return o
def box(name,loc,scale,mat,bevel=.08):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
    o=bpy.context.object;o.name=name;o.dimensions=scale
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    assign(o,mat)
    b=o.modifiers.new("Rounded edges","BEVEL");b.width=bevel;b.segments=4
    o.modifiers.new("Weighted normals","WEIGHTED_NORMAL")
    return o

# Import the project's human mesh and retain its upper body.
bpy.ops.import_scene.gltf(filepath=str(OUT/"human-anatomy.glb"))
imported=list(bpy.context.selected_objects)
meshes=[o for o in imported if o.type=="MESH"]
coords=[o.matrix_world@Vector(v) for o in meshes for v in o.bound_box]
lo=Vector(tuple(min(v[i] for v in coords) for i in range(3)))
hi=Vector(tuple(max(v[i] for v in coords) for i in range(3)))
center=(lo+hi)/2;factor=5.4/(hi.z-lo.z)
for o in meshes:
    mat=o.matrix_world.copy()
    o.data=o.data.copy();o.data.transform(mat)
    o.parent=None;o.matrix_world=Matrix.Identity(4)
    for v in o.data.vertices:
        v.co=(v.co-center)*factor
        v.co.z+=.9
    assign(o,body);smooth(o)
    # Bisect below the projection platform.
    import bmesh
    bm=bmesh.new();bm.from_mesh(o.data)
    bmesh.ops.bisect_plane(bm,geom=list(bm.verts)+list(bm.edges)+list(bm.faces),
        dist=.0001,plane_co=(0,0,.04),plane_no=(0,0,1),clear_inner=True,clear_outer=False)
    bm.to_mesh(o.data);bm.free();o.data.update()
for o in imported:
    if o.type!="MESH" and o.name in bpy.data.objects:bpy.data.objects.remove(o,do_unlink=True)

cylinder("Main platform",(0,0,-.19),2.14,.22,navy).scale.y=.65
cylinder("Inset platform",(0,0,-.055),1.72,.10,blue).scale.y=.67
torus("Outer luminous rim",(0,0,-.07),2.08,.025,cyan,.65)
torus("Inner luminous rim",(0,0,.012),1.62,.019,violet,.67)
for i in range(11):
    a=math.pi+math.pi*i/10
    uv("Platform indicator",(1.94*math.cos(a),1.23*math.sin(a),-.03),(.052,.052,.052),cyan if i<9 else violet)
# Stylized transparent organs, for illustration only.
for side in (-1,1):
    l=uv("Lung",(side*.29,-.30,1.65),(.25,.18,.56),lungmat)
    l.rotation_euler.y=side*-.16
    for j in range(4):
        z=1.33+j*.19
        line("Bronchial branch",[(side*.08,-.42,2.02),(side*.22,-.47,z+.12),(side*.43,-.40,z)],.012,cyan)
line("Trachea",[(0,-.24,2.43),(0,-.35,2.13),(0,-.40,1.95)],.035,cyan)
h=uv("Heart",(.10,-.48,1.56),(.16,.13,.24),heartmat);h.rotation_euler.y=-.28
line("Aorta",[(.12,-.49,1.72),(.13,-.43,1.98),(.02,-.36,2.05)],.045,heartmat)

# Curved projection orbits.
for z in (.31,.94,1.85):
    pts=[(1.15*math.cos(t*math.tau/32),.54*math.sin(t*math.tau/32),z+.12*math.cos(t*math.tau/32)) for t in range(32)]
    line("Projection orbit",pts,.014,cyan,True)
# Data cylinder.
for i in range(4):
    z=.04+i*.14
    cylinder("Data stack",(-1.35,-.64,z),.28,.12,navy)
    torus("Data light",(-1.35,-.64,z+.055),.26,.012,cyan)
# Panels face toward the camera, with original geometric charts.
def panel(x,z,w,h,kind):
    y=.17
    box("Floating glass frame",(x,y,z),(w,.075,h),blue,.09)
    # Front face is toward negative Y.
    yf=y-.049
    line("Panel header",[(x-w*.38,yf,z+h*.34),(x-w*.10,yf,z+h*.34)],.012,cyan)
    if kind=="pulse":
        pts=[(-.39,0),(-.22,0),(-.15,.10),(-.08,-.13),(.01,.22),(.10,-.16),(.19,.06),(.27,0),(.39,0)]
        line("ECG illustration",[(x+a*w,yf-.015,z+b*h) for a,b in pts],.018,cyan)
        for k in range(2):
            line("Signal trace",[(x-w*.35,yf,z-h*(.22+k*.12)),(x+w*.35,yf,z-h*(.22+k*.12))],.008,blue)
    elif kind=="bars":
        for i,v in enumerate((.25,.42,.35,.57,.50,.71)):
            xx=x-w*.34+i*w*.135
            box("Chart bar",(xx,yf-.01,z-h*.32+h*v/2),(w*.075,.035,h*v),cyan,.018)
    else:
        for i,mat in enumerate((cyan,blue,violet)):
            bpy.ops.mesh.primitive_torus_add(major_segments=48,minor_segments=10,major_radius=h*.22,minor_radius=h*.045,
                location=(x-w*.18,yf-.03,z-.04))
            o=bpy.context.object;o.rotation_euler.x=math.pi/2;o.scale=(1,1,1)
            assign(o,mat);break
        for i in range(4):
            line("Legend line",[(x+w*.06,yf,z+h*(.16-i*.13)),(x+w*.36,yf,z+h*(.16-i*.13))],.014,cyan)
panel(-1.40,1.29,1.12,1.0,"pulse")
panel(1.40,1.95,1.08,.83,"bars")
panel(1.40,.91,1.08,.82,"donut")
# Lighting and camera.
def area(name,loc,color,power,size,target):
    d=bpy.data.lights.new(name,"AREA");d.energy=power;d.color=color;d.shape="DISK";d.size=size
    o=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(o);o.location=loc
    o.rotation_euler=(Vector(target)-o.location).to_track_quat("-Z","Y").to_euler()
area("Cool key",(1,-5,6),(.40,.73,1),800,5,(0,0,1))
area("Violet rim",(-3,1,4),(.30,.18,1),650,3,(0,0,1))
area("Front fill",(3,-4,2),(.13,.65,1),350,3,(0,0,1))
bpy.ops.object.camera_add(location=(2.7,-9,4.1))
cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,1.12))-cam.location).to_track_quat("-Z","Y").to_euler()
cam.data.type="ORTHO";cam.data.ortho_scale=6.0;scene.camera=cam
scene.use_nodes=True
nt=scene.node_tree;nt.nodes.clear()
rl=nt.nodes.new("CompositorNodeRLayers")
gl=nt.nodes.new("CompositorNodeGlare");gl.glare_type="FOG_GLOW";gl.quality="MEDIUM";gl.threshold=1.5
comp=nt.nodes.new("CompositorNodeComposite");nt.links.new(rl.outputs["Image"],gl.inputs["Image"]);nt.links.new(gl.outputs["Image"],comp.inputs["Image"])
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/"exploration-hologram.blend"))
scene.render.image_settings.file_format="PNG"
scene.render.filepath=str(OUT/"exploration-hologram-render.png")
bpy.ops.render.render(write_still=True)
