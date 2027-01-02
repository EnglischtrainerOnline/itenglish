"""Jackpot-Automat (automat/): das Gehäuse als 3D-Bild, einmal quer (q) und einmal hoch (h, Smartphone).
Aufruf: python3 tools/automat/gehaeuse.py <Zielordner> q|h [Samples] [Breite]
Ergebnis: g-<q|h>.png (Grundbild), g-<q|h>-gold.png g-<q|h>-gold.png (dasselbe mit goldenem Licht, für Gewinne), g-<q|h>-an.png (dasselbe mit leuchtendem Knopf; gebraucht wird nur der Knopf),
g-<q|h>.json (Lage der Bildschirme, Walzen und des Knopfs in Prozent des Bildes; steht danach als LAGE in automat/automat.js). Weiter mit tools/automat/bilder.py."""
import bpy, math, sys, json, pathlib, random
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
OUT = pathlib.Path(sys.argv[1]); V = sys.argv[2]; SMP = int(sys.argv[3]) if len(sys.argv) > 3 else 96; PX = int(sys.argv[4]) if len(sys.argv) > 4 else 0
#       halbe Breite, Fragen (unten, oben), Walzen, Kopf, Bildausschnitt (Breite, Höhe), Bildbreite
if V == "q": HW, Q, R, T, VIEW, PXW = 6.0, (1.78,5.0), (5.34,7.94), (8.28,9.5), (17.2,11.3), 1500
else:        HW, Q, R, T, VIEW, PXW = 4.1, (1.78,8.5), (8.84,11.6), (11.94,13.4), (9.3,15.2), 880
PXW = PX or PXW; IN = HW-.55                      # IN = halbe Breite der Bildschirme
TOPZ = T[1]+.42
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; COL = bpy.context.collection
S.render.engine = "CYCLES"; S.cycles.samples = SMP; S.cycles.use_denoising = True; S.cycles.max_bounces = 7; S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"
S.render.resolution_x = PXW; S.render.resolution_y = round(PXW*VIEW[1]/VIEW[0])
def mat(c, metal=0, rough=.3, coat=0, emit=0, ecol=None, aniso=0):
    m = bpy.data.materials.new("m"); m.use_nodes = True; p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*c,1); p.inputs["Metallic"].default_value = metal; p.inputs["Roughness"].default_value = rough; p.inputs["Coat Weight"].default_value = coat; p.inputs["Coat Roughness"].default_value = .05; p.inputs["Anisotropic"].default_value = aniso
    if emit: p.inputs["Emission Color"].default_value = (*(ecol or c),1); p.inputs["Emission Strength"].default_value = emit
    return m
def setm(o, m, smooth=True):
    o.data.materials.clear(); o.data.materials.append(m)
    if smooth and o.type == "MESH":
        for p in o.data.polygons: p.use_smooth = True
    return o
def box(x0,x1,y0,y1,z0,z1,m,bev=.06,seg=5):
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)); o = bpy.context.object; o.scale = (x1-x0,y1-y0,z1-z0); bpy.ops.object.transform_apply(scale=True)
    b = o.modifiers.new("b","BEVEL"); b.width = bev; b.segments = seg; b.harden_normals = False; w = o.modifiers.new("w","WEIGHTED_NORMAL"); return setm(o,m)
def prism(pts, y, d, m, bev=.1):
    """Fläche in x/z, d tief"""
    c = bpy.data.curves.new("p","CURVE"); c.dimensions = "2D"; c.fill_mode = "BOTH"; c.extrude = d/2; c.bevel_depth = bev; c.bevel_resolution = 6; c.offset = -bev
    for ps in (pts if isinstance(pts[0][0],(list,tuple)) else [pts]):
        s = c.splines.new("POLY"); s.points.add(len(ps)-1); s.use_cyclic_u = True
        for b, p in zip(s.points, ps): b.co = (p[0],p[1],0,1)
    o = bpy.data.objects.new("p",c); COL.objects.link(o); o.rotation_euler = (math.pi/2,0,0); o.location = (0,y+d/2,0); c.materials.append(m); return o
def rr(x0,x1,z0,z1,r,n=10):
    o = []
    for cx,cz,a in ((x1-r,z0+r,-90),(x1-r,z1-r,0),(x0+r,z1-r,90),(x0+r,z0+r,180)):
        for i in range(n+1): t = math.radians(a+90*i/n); o.append((cx+r*math.cos(t),cz+r*math.sin(t)))
    return o
def tube(pts, r, m, cyc=False):
    c = bpy.data.curves.new("t","CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 8; c.use_fill_caps = True; s = c.splines.new("POLY"); s.points.add(len(pts)-1); s.use_cyclic_u = cyc
    for b, p in zip(s.points, pts): b.co = (*p,1)
    o = bpy.data.objects.new("t",c); COL.objects.link(o); c.materials.append(m); return o
def frame(x0,x1,z0,z1,w,m,y=-.02,d=.3,r=.16): return prism([rr(x0-w,x1+w,z0-w,z1+w,r+w),rr(x0,x1,z0,z1,r)[::-1]],y-d/2,d,m,.045)
def outline(g, r=1.05, z0=-.5):
    h, t = HW+g, TOPZ+g; p = [(-h,z0)]
    for a in range(180,89,-6): p.append((-h+r+r*math.cos(math.radians(a)),t-r+r*math.sin(math.radians(a))))
    for a in range(90,-1,-6): p.append((h-r+r*math.cos(math.radians(a)),t-r+r*math.sin(math.radians(a))))
    return p+[(h,z0)]
BODY = mat((.012,.02,.04),.5,.25,1); SIDE = mat((.05,.058,.075),1,.3,.4,aniso=.5); CHROME = mat((.82,.85,.9),1,.09); STEEL = mat((.34,.37,.42),1,.3,0,aniso=.7); BLACK = mat((.003,.004,.006),0,.4); GLASS = mat((.002,.004,.008),0,.04,1); REEL = mat((.5,.48,.43),0,.5)
TUBE = mat((.0,.55,.72),0,.3,0,2.6,(.0,.45,.8)); THIN = mat((.0,.55,.72),0,.3,0,2,(.0,.5,.8)); GOLDL = mat((1,.5,.08),0,.3,0,0)
# ---------- Gehäuse ----------
prism(outline(0),.9,1.5,BODY,.16)
prism(outline(.5,1.45),1.75,1.6,SIDE,.18)                                                    # äußere Schale dahinter
o3 = lambda g,y,r: [(x,y,z) for x,z in outline(g,r)]
tube(o3(.19,.3,1.2),.085,TUBE); tube(o3(.02,-.02,1.06),.05,CHROME); tube(o3(.5,.72,1.46),.06,CHROME)
def screen(z0,z1,m=GLASS,x=IN,w=.13):
    box(-x-.02,x+.02,.02,.1,z0-.02,z1+.02,m,.01,1); frame(-x,x,z0,z1,w,CHROME); frame(-x-.13,x+.13,z0-.13,z1+.13,.035,THIN,.1,.16,.2)
screen(*Q); screen(*T)
# ---------- Walzen ----------
GAP = .1 if V == "q" else .07; CW = (2*IN-.2-4*GAP)/5
frame(-IN,IN,*R,.13,CHROME); frame(-IN-.13,IN+.13,R[0]-.13,R[1]+.13,.035,THIN,.1,.16,.2); box(-IN,IN,.5,.6,R[0],R[1],BLACK,.01,1)
reels = []
for i in range(5):
    x0 = -IN+.1+i*(CW+GAP); reels.append((x0,x0+CW)); H = R[1]-R[0]
    bpy.ops.mesh.primitive_cylinder_add(radius=H*.72,depth=CW,rotation=(0,math.pi/2,0),location=(x0+CW/2,.16+H*.72,(R[0]+R[1])/2),vertices=128); setm(bpy.context.object,REEL)
    if i: box(x0-GAP,x0,-.02,.35,R[0],R[1],CHROME,.03)
# ---------- Kopf und Bedienpult ----------
A, B = (-.16,1.5), (-1.55,.12)                                                                # Pult: hinten oben (y,z) bis vorne unten
def deck(t,x,h=0): n = Vector((0,-(A[1]-B[1]),(A[0]-B[0]))).normalized(); p = Vector((x,A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t)); return p+n*h
DW = HW+.28; me = bpy.data.meshes.new("d"); pr = [(.5,1.62),(-.1,1.58),A,B,(-1.68,-.02),(-1.68,-.32),(-1.5,-.8),(.5,-.8)]
me.from_pydata([(x,y,z) for x in (-DW,DW) for y,z in pr],[],[list(range(8))[::-1],list(range(8,16))]+[[i,(i+1)%8,8+(i+1)%8,8+i] for i in range(8)]); o = bpy.data.objects.new("d",me); COL.objects.link(o)
b = o.modifiers.new("b","BEVEL"); b.width = .07; b.segments = 6; o.modifiers.new("w","WEIGHTED_NORMAL"); setm(o,SIDE)
def onDeck(o,t,x,h=0): o.location = deck(t,x,h); o.rotation_euler = (math.atan2(A[1]-B[1],A[0]-B[0]),0,0); return o
def pad(x0,x1,t0,t1,m,hh=.05,bev=.05):
    L = (Vector(A)-Vector(B)).length; bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.scale = (x1-x0,(t1-t0)*L,hh); bpy.ops.object.transform_apply(scale=True); b = o.modifiers.new("b","BEVEL"); b.width = bev; b.segments = 5; setm(o,m,False); return onDeck(o,(t0+t1)/2,(x0+x1)/2,hh/2)
n = 1.0; pad(-DW+.14,DW-.14,.1,.92,STEEL,.03,.03); BR = .74 if V == "q" else .7
PADX = (DW-.5, BR+.42)
for s in (-1,1): pad(*(sorted((s*PADX[0],s*PADX[1]))),.2,.82,CHROME,.06,.05); pad(*(sorted((s*(PADX[0]-.06),s*(PADX[1]+.06)))),.25,.77,GLASS,.09,.03)
def ring(r,d,m,h,ins=.05):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,vertices=128); o = bpy.context.object; b = o.modifiers.new("b","BEVEL"); b.width = ins; b.segments = 6; o.modifiers.new("w","WEIGHTED_NORMAL"); setm(o,m); return onDeck(o,.5,0,h)
ring(BR+.17,.2,CHROME,.1,.06); ring(BR+.05,.2,BLACK,.14,.02); BTN = mat((.55,.012,.02),0,.14,1); ring(BR,.34,BTN,.2,.1)
# ---------- Raum: unscharfe Nachbargeräte, Wand, Lichter ----------
ROOM = []
def glow(x,y,z,w,h,c,e,rz=0): bpy.ops.mesh.primitive_plane_add(size=1,location=(x,y,z),rotation=(math.pi/2,0,rz)); o = bpy.context.object; o.scale = (w,h,1); setm(o,mat((0,0,0),0,.5,0,e,c)); ROOM.append(o); return o
bpy.ops.mesh.primitive_plane_add(size=90,location=(0,26,0),rotation=(math.pi/2,0,0)); setm(bpy.context.object,mat((.035,.05,.07),0,.8))
random.seed(4)
def room(x0,x1,z0,z1,y,c,e,n,w,h):                                                            # ein Bildschirm aus vielen kleinen Flecken
    for i in range(n): glow(random.uniform(x0,x1),y-.06-random.random()*.05,random.uniform(z0,z1),random.uniform(.5,1)*w,random.uniform(.5,1)*h,random.choice(c),e*random.uniform(.4,1))
for s in (-1,1):
    for k in range(3 if V=="q" else 1):
        x = s*(HW+2.5+k*3.3); y = 9+k*6; c = [(.9,.1,.4),(1,.38,.04),(.02,.5,1)][(k+(s>0))%3]; box(x-1.5,x+1.5,y,y+2,-3,9,BODY,.2)
        room(x-1,x+1,4.6,6.6,y,[(.1,.3,.8),(.8,.5,.15),(.6,.1,.2)],.5,16,.6,.5); room(x-1,x+1,1.6,3.6,y,[(.05,.25,.5),(.3,.15,.5)],.3,10,.9,.6); glow(x,y-.05,8.1,2.1,.6,c,.55)
        tube([(x-1.55,y-.1,-3),(x-1.55,y-.1,8.6),(x-1.0,y-.1,9.2),(x+1.0,y-.1,9.2),(x+1.55,y-.1,8.6),(x+1.55,y-.1,-3)],.07,mat(c,0,.3,0,2.6,c))
for i in range(60): r = random.uniform(.04,.1); glow(random.uniform(-15,15),random.uniform(20,25),random.uniform(1,15),r,r,random.choice([(1,.5,.12),(.05,.6,1),(1,.2,.4),(1,.7,.4)]),22)
# ---------- Licht und Kamera ----------
w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True; BG = w.node_tree.nodes["Background"]; BG.inputs[0].default_value = (.35,.5,.75,1); BG.inputs[1].default_value = .07
LIGHTS = []
def area(loc,to,e,sx,sy,c=(1,1,1)):
    l = bpy.data.lights.new("l","AREA"); l.shape = "RECTANGLE"; l.size = sx; l.size_y = sy; l.energy = e; l.color = c; o = bpy.data.objects.new("l",l); COL.objects.link(o); o.location = loc; o.rotation_euler = (Vector(to)-Vector(loc)).to_track_quat("-Z","Y").to_euler(); LIGHTS.append(o); return o
MZ = (TOPZ-.3)/2
area((-9,-11,MZ+8),(0,0,MZ),900,3,8); area((10,-9,MZ+3),(0,0,MZ),420,2,9,(.75,.88,1)); area((0,-7,MZ+11),(0,0,MZ),700,10,2.5,(1,.96,.9)); area((0,-9,-3.5),(0,-1,1),120,9,1.5,(.6,.85,1)); area((-10,7,MZ+5),(0,1,MZ),500,2,9,(.5,.8,1)); area((10,7,MZ+5),(0,1,MZ),500,2,9,(1,.6,.35))
c = bpy.data.cameras.new("c"); co = bpy.data.objects.new("c",c); COL.objects.link(co); S.camera = co; D = 42; ZC = -.62+VIEW[1]/2-.1; co.location = (0,-D,ZC); co.rotation_euler = (math.pi/2,0,0)
c.sensor_fit = "HORIZONTAL"; c.sensor_width = 36; c.lens = 36*D/VIEW[0]; c.dof.use_dof = True; c.dof.focus_distance = D; c.dof.aperture_fstop = .05
bpy.context.view_layer.update()
def pc(ps):
    q = [world_to_camera_view(S,co,Vector(p)) for p in ps]; x = [a.x*100 for a in q]; y = [100-a.y*100 for a in q]; return [round(min(x),3),round(min(y),3),round(max(x)-min(x),3),round(max(y)-min(y),3)]
rect = lambda x0,x1,z0,z1,y=0: pc([(x0,y,z0),(x1,y,z1)])
pd = lambda a,b: pc([deck(t,x,.09) for t in (.27,.75) for x in (a,b)])
ring_pts = [deck(.5,0,.37)+Vector((BR*math.cos(a/32*math.tau),0,0))+(deck(0,0)-deck(1,0)).normalized()*BR*math.sin(a/32*math.tau) for a in range(32)]
L = {"ar":[PXW,S.render.resolution_y],"frage":rect(-IN,IN,*Q),"kopf":rect(-IN,IN,*T),"walzen":rect(-IN,IN,*R),"rollen":[rect(a,b,*R) for a,b in reels],"links":pd(-PADX[0]+.1,-PADX[1]-.1),"rechts":pd(PADX[1]+.1,PADX[0]-.1),"knopf":pc(ring_pts),"geraet":rect(-HW-.45,HW+.45,-.62,TOPZ+.45)}
(OUT/f"g-{V}.json").write_text(json.dumps(L))
def shot(n): S.render.filepath = str(OUT/f"g-{V}{n}.png"); bpy.ops.render.render(write_still=True)
shot("")
for m, e in ((TUBE,2.6),(THIN,1.8)): m.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = (1,.3,.01,1); m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = e
shot("-gold")
p = BTN.node_tree.nodes["Principled BSDF"]; p.inputs["Emission Color"].default_value = (1,.012,.004,1); p.inputs["Emission Strength"].default_value = .75
for m, e in ((TUBE,2.6),(THIN,2)): m.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = (0,.45,.8,1); m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = e
shot("-an")
