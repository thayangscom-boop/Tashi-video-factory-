"""Blender (Cycles) test scene: the con man forging the letter at the hotel desk, lit like the reference Shorts:
warm practical lamp against cool window light, a light shaft in haze, bevelled props, dense set dressing, 2D character lit by the scene.
Run: python scene_salon.py <out.png> [samples] [scale%]"""
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, Euler
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = sys.argv[1]; SPP = int(sys.argv[2]) if len(sys.argv) > 2 else 96; PCT = int(sys.argv[3]) if len(sys.argv) > 3 else 100
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
# ---------- materials ----------
def mat(name):
    m = bpy.data.materials.new(name)
    try: m.use_nodes = True
    except Exception: pass
    nt = m.node_tree; b = nt.nodes.get('Principled BSDF')
    if b is None:
        b = nt.nodes.new('ShaderNodeBsdfPrincipled'); o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(b.outputs[0], o.inputs[0])
    return m, nt, b
def rgb(h): h = h.lstrip('#'); return tuple(((int(h[i:i + 2], 16) / 255) ** 2.2) for i in (0, 2, 4)) + (1,)
def plain(name, col, rough=0.6, metal=0.0, bump=0.0, bscale=40):
    m, nt, b = mat(name); b.inputs['Base Color'].default_value = rgb(col); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if bump:
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = bscale; bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump
        nt.links.new(n.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
        mx = nt.nodes.new('ShaderNodeMixRGB'); mx.blend_type = 'MULTIPLY'; mx.inputs['Fac'].default_value = 0.25; mx.inputs['Color1'].default_value = rgb(col); nt.links.new(n.outputs['Fac'], mx.inputs['Color2']); nt.links.new(mx.outputs[0], b.inputs['Base Color'])
    return m
def wood(name, c1, c2, rough=0.45, scale=3.0, axis='X'):
    m, nt, b = mat(name); tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    s = [1.0, 1.0, 1.0]; s['XYZ'.index(axis)] = 0.12; mp.inputs['Scale'].default_value = [v * scale for v in s]
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 6; n.inputs['Detail'].default_value = 8; n.inputs['Distortion'].default_value = 1.6; nt.links.new(mp.outputs[0], n.inputs['Vector'])
    cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = 0.35; cr.color_ramp.elements[0].color = rgb(c1); cr.color_ramp.elements[1].position = 0.7; cr.color_ramp.elements[1].color = rgb(c2)
    nt.links.new(n.outputs['Fac'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.12; nt.links.new(n.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal']); return m
def parquet(name):
    m, nt, b = mat(name); tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); mp.inputs['Rotation'].default_value[2] = math.radians(45)
    br = nt.nodes.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = 3.2; br.inputs['Mortar Size'].default_value = 0.008; br.inputs['Brick Width'].default_value = 0.7; br.inputs['Row Height'].default_value = 0.16
    br.inputs['Color1'].default_value = rgb('#8a5a30'); br.inputs['Color2'].default_value = rgb('#6e4424'); br.inputs['Mortar'].default_value = rgb('#2a1a0e'); nt.links.new(mp.outputs[0], br.inputs['Vector'])
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 30; n.inputs['Detail'].default_value = 6; nt.links.new(mp.outputs[0], n.inputs['Vector'])
    mx = nt.nodes.new('ShaderNodeMixRGB'); mx.blend_type = 'MULTIPLY'; mx.inputs['Fac'].default_value = 0.45; nt.links.new(br.outputs['Color'], mx.inputs['Color1']); nt.links.new(n.outputs['Color'], mx.inputs['Color2']); nt.links.new(mx.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.28; bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.25; nt.links.new(br.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal']); return m
def wallpaper(name, c1, c2):
    m, nt, b = mat(name); tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); mp.inputs['Scale'].default_value = (9, 9, 9)
    w = nt.nodes.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value = 1.6; w.inputs['Distortion'].default_value = 0.0; nt.links.new(mp.outputs[0], w.inputs['Vector'])
    cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.interpolation = 'CONSTANT'; cr.color_ramp.elements[0].color = rgb(c1); cr.color_ramp.elements[1].position = 0.5; cr.color_ramp.elements[1].color = rgb(c2)
    nt.links.new(w.outputs['Fac'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = 0.8; return m
def image(name, path, rough=0.7, emit=0.0, alpha=False):
    m, nt, b = mat(name); t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path); nt.links.new(t.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough
    if emit: nt.links.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emit
    if alpha:
        nt.links.new(t.outputs['Alpha'], b.inputs['Alpha']); b.inputs['Specular IOR Level'].default_value = 0.0
        gm = nt.nodes.new('ShaderNodeGamma'); gm.inputs['Gamma'].default_value = 1.5; nt.links.new(t.outputs['Color'], gm.inputs['Color']); nt.links.new(gm.outputs[0], b.inputs['Base Color']); nt.links.new(gm.outputs[0], b.inputs['Emission Color'])
    return m
def glow(name, col, strength):
    m, nt, b = mat(name); b.inputs['Base Color'].default_value = rgb(col); b.inputs['Emission Color'].default_value = rgb(col); b.inputs['Emission Strength'].default_value = strength; return m
M = dict(floor=parquet('parquet'), oak=wood('oak', '#3a2010', '#6a3e1e'), walnut=wood('walnut', '#22120a', '#4a2a16', 0.35), pine=wood('pine', '#7a5630', '#a87a48', 0.55),
    wall=wallpaper('wallpaper', '#1f4a44', '#255650'), panel=wood('panel', '#2e1a0e', '#55321a', 0.4, 2.0, 'Z'), plaster=plain('plaster', '#d8ccb4', 0.9, 0, 0.1, 25), brass=plain('brass', '#c9a040', 0.25, 1.0),
    iron=plain('iron', '#1a1a1e', 0.4, 0.8, 0.05, 80), paper=plain('paper', '#e9e0c8', 0.85), leather=plain('leather', '#5a3018', 0.5, 0, 0.3, 60), velvet=plain('velvet', '#5a1620', 0.95, 0, 0.2, 90), white=plain('white', '#ece8dc', 0.5),
    green=plain('greenglass', '#1f6a40', 0.15), ivory=plain('ivory', '#e8e2d0', 0.3), black=plain('black', '#101014', 0.3), ink=plain('ink', '#141a3a', 0.1), blue=plain('globe', '#3a6a8a', 0.35, 0, 0.3, 8), cloth=plain('cloth', '#6a7a5a', 0.9, 0, 0.3, 120),
    rug=image('rug', HERE + '/tex/rug.png', 0.95), letter=image('letter', HERE + '/tex/letter.png', 0.8), engr=image('engr', HERE + '/tex/engraving.png', 0.7), note=image('note', HERE + '/tex/note.png', 0.7), cal=image('cal', HERE + '/tex/calendar.png', 0.8),
    shade=glow('shade', '#2f9a5a', 2.2), bulb=glow('bulb', '#ffcf8a', 30), night=glow('night', '#27407a', 0.9), ember=glow('ember', '#ff7a2a', 6))
BOOK = [plain('book%d' % i, c, 0.6) for i, c in enumerate(['#6a1e22', '#1e3a5a', '#2e4a2a', '#7a5a22', '#3a2a4a', '#5a3a22', '#8a7a5a', '#22404a'])]
# ---------- geometry helpers ----------
def add(o, m=None, smooth=False):
    if m: o.data.materials.append(m)
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    return o
def box(name, size, loc, m, bevel=0.012, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.name = name; o.scale = size; bpy.ops.object.transform_apply(scale=True)
    if bevel: md = o.modifiers.new('bev', 'BEVEL'); md.width = bevel; md.segments = 3; md.limit_method = 'ANGLE'
    return add(o, m, bool(bevel))
def cyl(name, r, h, loc, m, rot=(0, 0, 0), r2=None, seg=32, bevel=0.0):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, rotation=rot, vertices=seg)
    else: bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=h, location=loc, rotation=rot, vertices=seg)
    o = bpy.context.object; o.name = name
    if bevel: md = o.modifiers.new('bev', 'BEVEL'); md.width = bevel; md.segments = 2; md.limit_method = 'ANGLE'
    add(o, m, True); 
    try: o.data.use_auto_smooth = True
    except Exception: pass
    md = o.modifiers.new('ws', 'WEIGHTED_NORMAL') if not bevel else None
    return o
def sph(name, r, loc, m, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=32, ring_count=16); o = bpy.context.object; o.name = name; o.scale = scale; return add(o, m, True)
def plane(name, w, h, loc, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.name = name; o.scale = (w, h, 1); bpy.ops.object.transform_apply(scale=True); return add(o, m)
R = math.radians
# ---------- room: x -3..3 (width), y -3..2.6 (depth, back wall at y=2.6), z 0..3.3 ----------
X0, X1, Y0, Y1, H = -3.0, 3.0, -3.4, 2.6, 3.3
fl = plane('floor', 6, 6, (0, -0.4, 0), M['floor'])
box('ceiling', (6.2, 6.2, 0.1), (0, -0.4, H + 0.05), M['plaster'], 0)
def wall(name, size, loc): return box(name, size, loc, M['wall'], 0)
WX0, WX1, WZ0, WZ1 = 0.95, 2.35, 0.85, 2.95
wall('wall_left', (0.1, 6.2, H), (X0 - 0.05, -0.4, H / 2)); wall('wall_front', (6.2, 0.1, H), (0, Y0 - 0.05, H / 2)); wall('wall_right', (0.1, 6.2, H), (X1 + 0.05, -0.4, H / 2))
wall('wall_b_a', (WX0 - X0, 0.1, H), ((WX0 + X0) / 2, Y1 + 0.05, H / 2)); wall('wall_b_b', (X1 - WX1, 0.1, H), ((WX1 + X1) / 2, Y1 + 0.05, H / 2)); wall('wall_b_c', (WX1 - WX0, 0.1, WZ0), ((WX0 + WX1) / 2, Y1 + 0.05, WZ0 / 2)); wall('wall_b_d', (WX1 - WX0, 0.1, H - WZ1), ((WX0 + WX1) / 2, Y1 + 0.05, (H + WZ1) / 2))
def wains(x0, y0, x1, y1):
    L = math.hypot(x1 - x0, y1 - y0); ang = math.atan2(y1 - y0, x1 - x0); n = max(1, round(L / 0.8))
    box('wainscot', (L, 0.03, 1.0), ((x0 + x1) / 2, (y0 + y1) / 2, 0.5), M['panel'], 0, (0, 0, ang))
    for i in range(n):
        t = (i + 0.5) / n; box('wpanel', (L / n - 0.16, 0.05, 0.62), (x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 0.5), M['panel'], 0.02, (0, 0, ang))
    box('rail', (L, 0.07, 0.07), ((x0 + x1) / 2, (y0 + y1) / 2, 1.03), M['walnut'], 0.015, (0, 0, ang)); box('skirt', (L, 0.06, 0.14), ((x0 + x1) / 2, (y0 + y1) / 2, 0.07), M['walnut'], 0.01, (0, 0, ang))
    box('crown', (L, 0.12, 0.12), ((x0 + x1) / 2, (y0 + y1) / 2, H - 0.06), M['plaster'], 0.03, (0, 0, ang))
wains(X0, Y1 - 0.02, WX0 - 0.1, Y1 - 0.02); wains(WX1 + 0.1, Y1 - 0.02, X1, Y1 - 0.02); wains(X0 + 0.02, Y0, X0 + 0.02, Y1); wains(X1 - 0.02, Y0, X1 - 0.02, Y1)
for (x, z, sx, sz) in [(WX0 - 0.04, (WZ0 + WZ1) / 2, 0.09, WZ1 - WZ0 + 0.18), (WX1 + 0.04, (WZ0 + WZ1) / 2, 0.09, WZ1 - WZ0 + 0.18), ((WX0 + WX1) / 2, WZ1 + 0.04, WX1 - WX0 + 0.18, 0.09), ((WX0 + WX1) / 2, (WZ0 + WZ1) / 2, 0.05, WZ1 - WZ0), ((WX0 + WX1) / 2, WZ0 + 0.7, WX1 - WX0, 0.045), ((WX0 + WX1) / 2, WZ0 + 1.4, WX1 - WX0, 0.045)]:
    box('win_frame', (sx, 0.1, sz), (x, Y1 + 0.03, z), M['white'], 0.01)
box('sill', (WX1 - WX0 + 0.3, 0.3, 0.05), ((WX0 + WX1) / 2, Y1 - 0.08, WZ0 - 0.02), M['white'], 0.012)
plane('sky', 7, 5, (1.6, Y1 + 2.5, 2.4), M['night'], (R(90), 0, 0))
for k in range(7): box('far_house', (0.9, 0.3, 1.2 + (k % 3) * 0.5), (-1 + k * 0.95, Y1 + 2.3, 0.9), M['black'], 0); plane('far_win', 0.12, 0.18, (-1 + k * 0.95 + 0.1, Y1 + 2.14, 1.3 + (k % 3) * 0.2), M['bulb'], (R(90), 0, 0))
def curtain(x, w=0.5):
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=40, y_subdivisions=6, size=1, location=(x, Y1 - 0.16, 1.58), rotation=(R(90), 0, 0)); o = bpy.context.object; o.scale = (w, 3.1, 1); bpy.ops.object.transform_apply(scale=True)
    for v in o.data.vertices: v.co.z += math.sin(v.co.x * 46) * 0.045
    md = o.modifiers.new('sol', 'SOLIDIFY'); md.thickness = 0.01; add(o, M['velvet'], True); return o
curtain(WX0 - 0.22); curtain(WX1 + 0.22); cyl('curtain_rod', 0.02, 2.5, ((WX0 + WX1) / 2, Y1 - 0.16, 3.12), M['brass'], (0, R(90), 0))
box('pelmet', (WX1 - WX0 + 1.2, 0.16, 0.26), ((WX0 + WX1) / 2, Y1 - 0.14, 3.1), M['velvet'], 0.03)
for x in (WX0 - 0.6, WX1 + 0.6): sph('rod_end', 0.045, (x, Y1 - 0.16, 3.12), M['brass'])
# rug
plane('rug', 2.4, 3.6, (0.3, -0.5, 0.006), M['rug'], (0, 0, R(90)))
# ---------- desk (centre-left), facing the camera ----------
DX, DY = -0.55, 0.9
box('desk_top', (1.9, 0.9, 0.05), (DX, DY, 0.78), M['walnut'], 0.012); box('desk_inlay', (1.5, 0.6, 0.006), (DX, DY - 0.02, 0.807), M['leather'], 0.002)
for sx in (-1, 1):
    box('desk_ped', (0.45, 0.8, 0.72), (DX + sx * 0.68, DY, 0.39), M['walnut'], 0.012)
    for k in range(3): box('drawer', (0.39, 0.02, 0.19), (DX + sx * 0.68, DY - 0.41, 0.16 + k * 0.225), M['oak'], 0.008); sph('knob', 0.018, (DX + sx * 0.68, DY - 0.43, 0.16 + k * 0.225), M['brass'])
box('desk_modesty', (0.95, 0.03, 0.5), (DX, DY + 0.38, 0.5), M['walnut'], 0.008)
# banker's lamp
LX, LY = DX - 0.62, DY + 0.05
cyl('lamp_base', 0.11, 0.025, (LX, LY, 0.82), M['brass'], bevel=0.006); cyl('lamp_stem', 0.012, 0.3, (LX, LY, 0.97), M['brass']); sh = cyl('lamp_shade', 0.07, 0.26, (LX + 0.02, LY, 1.14), M['shade'], (R(90), 0, R(90))); sh.scale = (1, 0.75, 1)
sph('lamp_bulb', 0.025, (LX + 0.02, LY, 1.09), M['bulb'])
bpy.ops.object.light_add(type='POINT', location=(LX + 0.05, LY - 0.05, 1.05)); L = bpy.context.object; L.data.energy = 140; L.data.color = (1.0, 0.72, 0.42); L.data.shadow_soft_size = 0.05
# typewriter
TX, TY = DX + 0.52, DY + 0.05
box('tw_body', (0.36, 0.34, 0.09), (TX, TY, 0.855), M['black'], 0.02); box('tw_back', (0.34, 0.14, 0.11), (TX, TY + 0.12, 0.93), M['black'], 0.02); cyl('tw_platen', 0.028, 0.44, (TX, TY + 0.12, 1.0), M['iron'], (0, R(90), 0)); 
for s in (-1, 1): cyl('tw_knob', 0.035, 0.02, (TX + s * 0.23, TY + 0.12, 1.0), M['black'], (0, R(90), 0))
for r in range(4):
    for k in range(10): cyl('tw_key', 0.011, 0.012, (TX - 0.145 + k * 0.032 + (r % 2) * 0.016, TY - 0.15 + r * 0.035, 0.905 + r * 0.012), M['ivory'], seg=12)
box('tw_sheet', (0.21, 0.004, 0.2), (TX, TY + 0.135, 1.11), M['paper'], 0, (R(-12), 0, 0))
# the forged letter, stamp, ink, pen, paper stack, banknotes
plane('letter', 0.3, 0.4, (DX - 0.08, DY - 0.16, 0.812), M['letter'], (0, 0, R(8)))
for k in range(5): plane('sheet', 0.28, 0.38, (DX - 0.36 + k * 0.004, DY - 0.2, 0.811 + k * 0.0012), M['paper'], (0, 0, R(-14 + k * 5)))
cyl('stamp_pad', 0.045, 0.02, (DX + 0.2, DY - 0.28, 0.82), M['iron']); cyl('stamp', 0.022, 0.05, (DX + 0.2, DY - 0.28, 0.855), M['oak']); sph('stamp_knob', 0.022, (DX + 0.2, DY - 0.28, 0.895), M['oak'])
cyl('ink', 0.03, 0.05, (DX + 0.02, DY + 0.2, 0.835), M['ink']); cyl('ink_cap', 0.018, 0.02, (DX + 0.02, DY + 0.2, 0.87), M['brass']); cyl('pen', 0.005, 0.17, (DX + 0.1, DY - 0.1, 0.816), M['black'], (R(90), 0, R(40)))
for k in range(4): box('notes', (0.16, 0.075, 0.03 + (k % 2) * 0.012), (DX - 0.3 + (k % 2) * 0.17, DY + 0.22 + (k // 2) * 0.09, 0.825), M['note'], 0.003, (0, 0, R(k * 7 - 8)))
# chair behind the desk, armchair front right
def chair(x, y, rz):
    for dx in (-0.2, 0.2):
        for dy in (-0.2, 0.2): box('chair_leg', (0.04, 0.04, 0.45), (x + dx, y + dy, 0.225), M['oak'], 0.006)
    box('chair_seat', (0.5, 0.5, 0.08), (x, y, 0.49), M['velvet'], 0.03); box('chair_back', (0.5, 0.06, 0.6), (x, y + 0.24, 0.85), M['oak'], 0.02); box('chair_pad', (0.4, 0.03, 0.42), (x, y + 0.2, 0.86), M['velvet'], 0.02)
chair(DX + 1.55, DY + 1.2, 0)
# ---------- back wall: bookshelf, framed engraving, calendar, clock ----------
BX = -1.95
box('shelf_back', (1.5, 0.04, 2.3), (BX, Y1 - 0.06, 1.15), M['walnut'], 0); 
for s in (-1, 1): box('shelf_side', (0.05, 0.34, 2.3), (BX + s * 0.75, Y1 - 0.2, 1.15), M['walnut'], 0.008)
for k in range(6):
    z = 0.06 + k * 0.44; box('shelf', (1.5, 0.34, 0.04), (BX, Y1 - 0.2, z), M['walnut'], 0.006)
    if k < 5:
        x = BX - 0.7
        while x < BX + 0.66:
            w = random.uniform(0.03, 0.07); hgt = random.uniform(0.24, 0.36)
            if random.random() < 0.12: x += 0.1; continue
            box('book', (w, random.uniform(0.2, 0.26), hgt), (x + w / 2, Y1 - 0.2, z + 0.02 + hgt / 2), random.choice(BOOK), 0.004, (0, R(random.choice([0, 0, 0, 6, -5])), 0)); x += w + 0.004
box('shelf_cornice', (1.62, 0.4, 0.08), (BX, Y1 - 0.2, 2.32), M['walnut'], 0.02)
EX = 0.1
box('frame', (0.92, 0.05, 1.26), (EX, Y1 - 0.05, 2.0), M['brass'], 0.015); plane('engraving', 0.8, 1.14, (EX, Y1 - 0.08, 2.0), M['engr'], (R(90), 0, 0))
plane('calendar', 0.3, 0.39, (EX - 0.72, Y1 - 0.045, 1.7), M['cal'], (R(90), 0, 0))
cyl('clock', 0.2, 0.06, (-0.62, Y1 - 0.05, 2.45), M['walnut'], (R(90), 0, 0), bevel=0.01); cyl('clock_face', 0.165, 0.062, (-0.62, Y1 - 0.052, 2.45), M['ivory'], (R(90), 0, 0))
for a, l in ((60, 0.13), (-30, 0.09)): box('clock_hand', (0.012, 0.004, l), (-0.62 + math.sin(R(a)) * l / 2, Y1 - 0.09, 2.45 + math.cos(R(a)) * l / 2), M['black'], 0, (0, R(a), 0))
# ---------- right side: globe, side table, suitcase; left: coat stand, radiator, basket ----------
GX_, GY_ = 1.15, 1.75
cyl('globe_post', 0.02, 0.7, (GX_, GY_, 0.35), M['oak']); cyl('globe_foot', 0.18, 0.03, (GX_, GY_, 0.015), M['oak'], bevel=0.008); sph('globe', 0.24, (GX_, GY_, 0.98), M['blue']); 
bpy.ops.mesh.primitive_torus_add(major_radius=0.27, minor_radius=0.01, location=(GX_, GY_, 0.98), rotation=(R(90), 0, R(20))); add(bpy.context.object, M['brass'], True)
box('trunk', (0.75, 0.45, 0.4), (2.5, 0.9, 0.2), M['leather'], 0.02, (0, 0, R(-12))); box('trunk_band', (0.77, 0.06, 0.41), (2.5, 0.9, 0.2), M['brass'], 0.005, (0, 0, R(-12))); box('case', (0.55, 0.36, 0.16), (2.5, 0.9, 0.48), M['oak'], 0.02, (0, 0, R(10)))
CX_, CY_ = -2.55, -0.6
cyl('coat_post', 0.025, 1.8, (CX_, CY_, 0.9), M['oak']); cyl('coat_foot', 0.2, 0.03, (CX_, CY_, 0.015), M['oak'], bevel=0.008)
for a in range(4): cyl('coat_hook', 0.012, 0.22, (CX_ + math.cos(a * 1.57) * 0.09, CY_ + math.sin(a * 1.57) * 0.09, 1.72), M['brass'], (0, R(60), a * 1.57))
co = cyl('coat', 0.2, 1.0, (CX_ + 0.14, CY_ - 0.05, 1.2), M['cloth'], r2=0.09); 
cyl('basket', 0.14, 0.3, (DX - 1.2, DY - 0.2, 0.15), M['pine'], r2=0.17)
for k in range(5): 
    bpy.ops.mesh.primitive_ico_sphere_add(radius=0.05, subdivisions=1, location=(DX - 1.2 + random.uniform(-0.3, 0.25), DY - 0.5 + random.uniform(-0.25, 0.1), 0.045)); add(bpy.context.object, M['paper'])
for k in range(9): box('radiator', (0.12, 0.06, 0.6), (WX0 + 0.15 + k * 0.14, Y1 - 0.14, 0.4), M['iron'], 0.02)
# ceiling pendant (dim), picture light

# ---------- the character: a flat card lit by the scene ----------
def card(key, x, y, height_m, px=1072.34, face=None):
    mpp = height_m / px; w, h = 800 * mpp, 1500 * mpp; m = image('card_' + key, f'{HERE}/cards/{key}.png', 1.0, 0.35, True)
    o = plane('card_' + key, w, h, (x, y, h / 2 - (1500 - 1440) * mpp), m, (R(90), 0, 0)); return o
ch = card('conman_write_sneaky', DX - 0.02, DY + 0.62, 1.8)
# ---------- light: cool evening through the window (shaft), warm lamp, soft fill ----------
bpy.ops.object.light_add(type='SUN', location=(5, 0, 5)); sun = bpy.context.object; sun.data.energy = 30; sun.data.color = (0.55, 0.68, 1.0); sun.data.angle = R(2.0); sun.rotation_euler = Euler((R(-58), 0, R(28)), 'XYZ')
bpy.ops.object.light_add(type='AREA', location=((WX0 + WX1) / 2, Y1 + 0.6, 1.9), rotation=(R(-90), 0, 0)); ar = bpy.context.object; ar.data.shape = 'RECTANGLE'; ar.data.size = 1.6; ar.data.size_y = 2.1; ar.data.energy = 260; ar.data.color = (0.5, 0.65, 1.0)
bpy.ops.object.light_add(type='AREA', location=(-0.5, -3.0, 2.4), rotation=(R(62), 0, 0)); fa = bpy.context.object; fa.data.size = 3; fa.data.energy = 40; fa.data.color = (1.0, 0.8, 0.6)
bpy.ops.object.light_add(type='POINT', location=(-1.9, 1.9, 2.75)); pl = bpy.context.object; pl.data.energy = 18; pl.data.color = (1.0, 0.75, 0.5); pl.data.shadow_soft_size = 0.2
# haze so the window light reads as a shaft
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -0.4, H / 2)); vol = bpy.context.object; vol.scale = (5.9, 5.9, H - 0.05); vol.name = 'haze'
vm = bpy.data.materials.new('haze'); 
try: vm.use_nodes = True
except Exception: pass
nt = vm.node_tree; [nt.nodes.remove(n) for n in list(nt.nodes)]; out = nt.nodes.new('ShaderNodeOutputMaterial'); vs = nt.nodes.new('ShaderNodeVolumeScatter'); vs.inputs['Density'].default_value = 0.018; vs.inputs['Anisotropy'].default_value = 0.4; nt.links.new(vs.outputs[0], out.inputs['Volume']); vol.data.materials.append(vm)
w = bpy.data.worlds.new('w'); sc.world = w
try: w.use_nodes = True
except Exception: pass
bg = w.node_tree.nodes.get('Background'); bg.inputs[0].default_value = (0.02, 0.03, 0.07, 1); bg.inputs[1].default_value = 1.0
# ---------- camera ----------
bpy.ops.object.camera_add(location=(0.25, -0.95, 1.4)); cam = bpy.context.object; sc.camera = cam; cam.data.lens = 27; cam.data.sensor_fit = 'VERTICAL'; cam.data.sensor_height = 36
tgt = Vector((DX + 0.22, DY + 0.5, 1.42)); d = tgt - cam.location; cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
cam.data.dof.use_dof = True; cam.data.dof.focus_distance = (Vector((DX, DY + 0.62, 1.4)) - cam.location).length; cam.data.dof.aperture_fstop = 4.0
ch.rotation_euler[2] = math.atan2(cam.location.x - ch.location.x, -(cam.location.y - ch.location.y)) * 0.6
# ---------- render ----------
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.cycles.volume_bounces = 0; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.03
try: sc.cycles.volume_step_rate = 4.0
except Exception: pass
sc.render.resolution_x = 1080; sc.render.resolution_y = 1920; sc.render.resolution_percentage = PCT; sc.render.film_transparent = False
sc.view_settings.view_transform = 'AgX'
try: sc.view_settings.look = 'AgX - Medium High Contrast'
except Exception as e: print('look', e)
sc.view_settings.exposure = 0.7
sc.render.filepath = OUT; import time; t = time.time(); bpy.ops.render.render(write_still=True); print('RENDER sec', round(time.time() - t, 1))
if '--save' in sys.argv: bpy.ops.wm.save_as_mainfile(filepath=HERE + '/out/salon.blend')
