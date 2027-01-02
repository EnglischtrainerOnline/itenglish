"""Jackpot-Automat (automat/): Symbole der Walzen als 3D-Bilder. Braucht Blender als Python-Modul (pip install bpy).
Aufruf: python3 tools/automat/symbole.py <Zielordner>   -> ein PNG je Symbol, danach tools/automat/bilder.py"""
import bpy, math, sys, pathlib
from mathutils import Vector
OUT = pathlib.Path(sys.argv[1]); ROOT = pathlib.Path(__file__).resolve().parents[2]; ONLY = sys.argv[2:]
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    S = bpy.context.scene; S.render.engine = "CYCLES"; S.cycles.samples = 96; S.cycles.use_denoising = True
    S.render.film_transparent = True; S.render.resolution_x = S.render.resolution_y = 420; S.view_settings.view_transform = "Standard"
    w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.75,.85,1,1); w.node_tree.nodes["Background"].inputs[1].default_value = .26
    c = bpy.data.cameras.new("c"); o = bpy.data.objects.new("c", c); S.collection.objects.link(o); o.location = (0,-12,.9); o.rotation_euler = (math.radians(85.7),0,0); c.lens = 85; S.camera = o
    for loc, e, s, col in [((-4,-6,6),400,3,(1,1,1)),((5,-5,2),170,2,(1,.95,.9)),((0,-4,-5),90,3,(.8,.9,1)),((0,5,5),300,4,(1,1,1))]:
        l = bpy.data.lights.new("l","AREA"); l.energy = e; l.size = s; l.color = col; b = bpy.data.objects.new("l", l); S.collection.objects.link(b); b.location = loc; b.rotation_euler = (-Vector(loc)).to_track_quat("-Z","Y").to_euler()
def mat(c, metal=0, rough=.18, coat=1, emit=0):
    m = bpy.data.materials.new("m"); m.use_nodes = True; p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*c,1); p.inputs["Metallic"].default_value = metal; p.inputs["Roughness"].default_value = rough; p.inputs["Coat Weight"].default_value = coat; p.inputs["Coat Roughness"].default_value = .04
    if emit: p.inputs["Emission Color"].default_value = (*c,1); p.inputs["Emission Strength"].default_value = emit
    return m
RED=(.72,.008,.012); GOLD=(1,.5,.06); CYAN=(0,.42,.62); DARK=(.012,.018,.028); WHITE=(.85,.9,.95); GREEN=(.01,.42,.1)
def use(o, m, smooth=True):
    o.data.materials.clear(); o.data.materials.append(m)
    if smooth and o.type == "MESH":
        for p in o.data.polygons: p.use_smooth = True
    return o
def text(t, m, size=1, ext=.16, off=0, loc=(0,0,0), bev=.05):
    c = bpy.data.curves.new("t","FONT"); c.body = t; c.font = bpy.data.fonts.load(FONT); c.size = size; c.extrude = ext; c.bevel_depth = bev; c.bevel_resolution = 5; c.offset = off; c.align_x = "CENTER"; c.align_y = "CENTER"
    o = bpy.data.objects.new("t", c); bpy.context.collection.objects.link(o); o.rotation_euler = (math.pi/2,0,0); o.location = loc; c.materials.append(m); return o
def box(s, loc, m, bev=.08):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.object; o.scale = s; bpy.ops.object.transform_apply(scale=True)
    b = o.modifiers.new("b","BEVEL"); b.width = bev; b.segments = 6; return use(o, m)
def ball(r, loc, m, sc=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=64, ring_count=32); o = bpy.context.object; o.scale = sc; return use(o, m)
def shape(pts, m, ext=.18, bev=.07, loc=(0,0,0), smooth=False):
    c = bpy.data.curves.new("s","CURVE"); c.dimensions = "2D"; c.fill_mode = "BOTH"; c.extrude = ext; c.bevel_depth = bev; c.bevel_resolution = 5
    sp = c.splines.new("BEZIER" if smooth else "POLY")
    if smooth:
        sp.bezier_points.add(len(pts)-1)
        for b, p in zip(sp.bezier_points, pts): b.co = (p[0],p[1],0); b.handle_left_type = b.handle_right_type = p[2] if len(p) > 2 else "AUTO"
    else:
        sp.points.add(len(pts)-1)
        for b, p in zip(sp.points, pts): b.co = (p[0],p[1],0,1)
    sp.use_cyclic_u = True; o = bpy.data.objects.new("s", c); bpy.context.collection.objects.link(o); o.rotation_euler = (math.pi/2,0,0); o.location = loc; c.materials.append(m); return o
def tube(pts, r, m):
    c = bpy.data.curves.new("t","CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 8; c.use_fill_caps = True
    sp = c.splines.new("NURBS"); sp.points.add(len(pts)-1)
    for b, p in zip(sp.points, pts): b.co = (*p,1)
    sp.use_endpoint_u = True; sp.order_u = 3; o = bpy.data.objects.new("t", c); bpy.context.collection.objects.link(o); c.materials.append(m); return o
def tilt(rz=-14, rx=0):
    e = bpy.data.objects.new("e", None); bpy.context.collection.objects.link(e)
    for o in list(bpy.context.scene.objects):
        if o.type in ("MESH","CURVE","FONT","META") and o is not e: o.parent = e
    e.rotation_euler = (math.radians(rx),0,math.radians(rz))
def sieben():
    g = mat(GOLD,1,.16); r = mat(RED,.25,.16)
    text("7",g,3.9,.16,.13,(0,.12,0),.07); text("7",r,3.9,.26,0,(0,-.16,0),.07); tilt(-16)
def kirsche():
    r = mat((.62,.004,.012),0,.1); g = mat((.05,.3,.02),0,.35); 
    for x, z in ((-.62,-.72),(.68,-.5)):
        ball(.76,(x,0,z),r,(1,1,.95))
    tube([(-.6,0,-.05),(-.5,0,.6),(-.05,0,1.15),(.25,.05,1.5)],.06,g); tube([(.66,0,.18),(.62,0,.8),(.4,0,1.2),(.25,.05,1.5)],.06,g)
    shape([(.2,1.42,"VECTOR"),(-.35,1.75),(-1.05,1.45),(-1.35,.98,"VECTOR"),(-.75,.92),(-.15,1.12)],mat((.03,.42,.03),0,.25),.02,.045,(0,-.05,0),True); tilt(-8)
def glocke():
    g = mat(GOLD,1,.13); pr = [(0,1.28),(.2,1.26),(.42,1.14),(.6,.9),(.7,.55),(.78,.1),(.9,-.35),(1.12,-.7),(1.3,-.88),(1.33,-1.0),(1.25,-1.08),(1.1,-1.06),(0,-1.0)]
    me = bpy.data.meshes.new("b"); me.from_pydata([(x,0,z) for x,z in pr],[(i,i+1) for i in range(len(pr)-1)],[]); o = bpy.data.objects.new("b",me); bpy.context.collection.objects.link(o)
    s = o.modifiers.new("s","SCREW"); s.steps = s.render_steps = 96; s.use_smooth_shade = True; s.use_normal_calculate = True; u = o.modifiers.new("u","SUBSURF"); u.levels = u.render_levels = 2; me.materials.append(g)
    ball(.3,(0,-.02,-1.16),mat((.55,.2,.03),1,.2)); bpy.ops.mesh.primitive_torus_add(location=(0,0,1.42),rotation=(math.pi/2,0,0),major_radius=.2,minor_radius=.07,major_segments=64,minor_segments=24); use(bpy.context.object,g)
    bpy.ops.mesh.primitive_torus_add(location=(0,0,-.42),major_radius=.96,minor_radius=.055,major_segments=96,minor_segments=24); use(bpy.context.object,mat(RED,.3,.15)); tilt(0,9)
def chip():
    g = mat(GOLD,1,.2); box((2.1,.3,2.1),(0,0,0),mat((.004,.2,.16),0,.25),.1); box((1.5,.3,1.5),(0,-.18,0),mat((.5,.56,.62),1,.22),.1); box((1.12,.1,1.12),(0,-.33,0),mat(DARK,0,.15),.05)
    for i in range(5):
        for s in (-1,1): box((.16,.14,.46),((i-2)*.4,0,s*1.2),g,.03); box((.46,.14,.16),(s*1.2,0,(i-2)*.4),g,.03)
    text("CPU",mat((.1,.9,1),0,.3,0,1.6),.5,.01,0,(0,-.4,0),.006); tilt(-18,10)
def wolke():
    m = mat((.18,.62,.92),.1,.16); pts = [(0,.2,.86),(-.8,-.12,.66),(.82,-.1,.68),(-1.3,-.4,.45),(1.32,-.38,.46),(-.45,-.35,.62),(.45,-.35,.62)]; os = []
    for x,z,r in pts: os.append(ball(r,(x,0,z),m,(1,.7,1)))
    bpy.ops.object.select_all(action="DESELECT"); [o.select_set(True) for o in os]; bpy.context.view_layer.objects.active = os[0]; bpy.ops.object.join(); o = bpy.context.object; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    r = o.modifiers.new("r","REMESH"); r.mode = "VOXEL"; r.voxel_size = .035; r.use_smooth_shade = True; s = o.modifiers.new("s","SMOOTH"); s.factor = .6; s.iterations = 22
    w = mat(WHITE,0,.2); shape([(-.17,-.62),(-.17,-.12),(-.45,-.12),(0,.42),(.45,-.12),(.17,-.12),(.17,-.62)],w,.05,.04,(0,-.72,0)); tilt(-10)
def schild():
    P = lambda k: [(0,1.45*k,"VECTOR"),(.6*k,1.2*k),(1.2*k,1.08*k,"VECTOR"),(1.16*k,.1*k),(.72*k,-.85*k),(0,-1.45*k,"VECTOR"),(-.72*k,-.85*k),(-1.16*k,.1*k),(-1.2*k,1.08*k,"VECTOR"),(-.6*k,1.2*k)]
    shape(P(1),mat((.6,.66,.72),1,.16),.14,.1,(0,.05,0),True); shape(P(.8),mat((.01,.08,.55),.2,.15),.16,.08,(0,-.16,0),True)
    shape([(-.55,.02),(-.33,.24),(-.1,.0),(.42,.56),(.64,.34),(-.1,-.45)],mat(WHITE,0,.2),.05,.04,(0,-.42,0)); tilt(-16)
def server():
    d = mat((.035,.05,.075),.5,.25); s = mat((.55,.6,.66),1,.25)
    for i in range(3):
        z = (i-1)*.86; box((2.5,1.1,.74),(0,.2,z),d,.1); box((2.2,.1,.5),(0,-.36,z),s,.05); box((1.12,.06,.3),(-.42,-.43,z),mat(DARK,0,.3),.02)
        for k in range(5): box((.05,.05,.24),(-.86+k*.22,-.47,z),s,.01)
        for k, c in enumerate([(.05,1,.2),(0,.7,1),(1,.5,.02)]): ball(.085,(.42+k*.25,-.42,z),mat(c,0,.3,1,2.2))
    tilt(-22,10)
def stern():
    P = lambda R, r: [((R if i%2==0 else r)*math.sin(i*math.pi/5),(R if i%2==0 else r)*math.cos(i*math.pi/5)) for i in range(10)]
    shape(P(1.62,.78),mat(GOLD,1,.14),.14,.1,(0,.08,-.08)); shape(P(1.25,.6),mat((.3,.01,.55),.3,.13),.16,.09,(0,-.16,-.08)); tilt(-14)
def extra():
    g = mat((.01,.5,.14),.2,.15); w = mat(WHITE,0,.18)
    bpy.ops.mesh.primitive_cylinder_add(radius=1.5,depth=.4,rotation=(math.pi/2,0,0),vertices=128); o = bpy.context.object; b = o.modifiers.new("b","BEVEL"); b.width = .12; b.segments = 8; use(o,g)
    bpy.ops.mesh.primitive_torus_add(location=(0,-.12,0),rotation=(math.pi/2,0,0),major_radius=1.5,minor_radius=.11,major_segments=128,minor_segments=24); use(bpy.context.object,mat(GOLD,1,.15))
    text("+3",w,1.5,.08,0,(0,-.3,.2),.03).data.space_character = 1.12; text("EXTRA",mat((1,.72,.1),.1,.2),.5,.05,0,(0,-.3,-.72),.01).data.space_character = 1.12; tilt(-14)
FONT = str(OUT/"Outfit.ttf")
from fontTools.ttLib import TTFont
f = TTFont(ROOT/"fonts/outfit-latin-700-normal.woff2"); f.flavor = None; f.save(FONT)
for n, fn in dict(sieben=sieben,stern=stern,glocke=glocke,kirsche=kirsche,chip=chip,wolke=wolke,schild=schild,server=server,extra=extra).items():
    if ONLY and n not in ONLY: continue
    reset(); fn(); bpy.context.scene.render.filepath = str(OUT/f"s-{n}.png"); bpy.ops.render.render(write_still=True)
