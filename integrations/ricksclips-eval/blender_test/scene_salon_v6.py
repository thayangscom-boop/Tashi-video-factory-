"""Blender (Cycles) test scene v6: dusk facade, ornate ceiling panels, shaded character (coffered ceiling, night street outside, dense props, 2k textures) (photo-scanned CC0 textures and models from Poly Haven, see assets/): the con man forging the letter at the hotel desk, lit like the reference Shorts:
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
        if os.path.exists(path[:-4] + '_nrm.png'):
            tn = nt.nodes.new('ShaderNodeTexImage'); tn.image = bpy.data.images.load(path[:-4] + '_nrm.png'); tn.image.colorspace_settings.name = 'Non-Color'; nm_ = nt.nodes.new('ShaderNodeNormalMap'); nm_.inputs['Strength'].default_value = 1.0
            nt.links.new(tn.outputs['Color'], nm_.inputs['Color']); nt.links.new(nm_.outputs[0], b.inputs['Normal']); b.inputs['Roughness'].default_value = 0.55; b.inputs['Specular IOR Level'].default_value = 0.25
        gm = nt.nodes.new('ShaderNodeGamma'); gm.inputs['Gamma'].default_value = 1.5; nt.links.new(t.outputs['Color'], gm.inputs['Color']); nt.links.new(gm.outputs[0], b.inputs['Base Color']); nt.links.new(gm.outputs[0], b.inputs['Emission Color'])
    return m
def glow(name, col, strength):
    m, nt, b = mat(name); b.inputs['Base Color'].default_value = rgb(col); b.inputs['Emission Color'].default_value = rgb(col); b.inputs['Emission Strength'].default_value = strength; return m
def pbr(name, tex, tile=1.0, tint=None, rough_mul=1.0, nstr=1.0, bright=1.0):
    """Poly Haven texture set, box-projected in object space (metres), so any box or plane gets real-world scale."""
    m, nt, b = mat(name); d = f'{HERE}/assets/tex2k/{tex}/' if os.path.isdir(f'{HERE}/assets/tex2k/{tex}') else f'{HERE}/assets/tex/{tex}/'
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / tile,) * 3; nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    def img(fn, col):
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(d + fn); t.projection = 'BOX'; t.projection_blend = 0.25
        if not col: t.image.colorspace_settings.name = 'Non-Color'
        nt.links.new(mp.outputs[0], t.inputs['Vector']); return t
    df = img('diff.jpg', True); col = df.outputs['Color']
    if tint:
        bw = nt.nodes.new('ShaderNodeRGBToBW'); nt.links.new(col, bw.inputs[0]); mx = nt.nodes.new('ShaderNodeMixRGB'); mx.blend_type = 'MULTIPLY'; mx.inputs['Fac'].default_value = 1.0
        mx.inputs['Color2'].default_value = rgb(tint); nt.links.new(bw.outputs[0], mx.inputs['Color1']); col = mx.outputs[0]
    if bright != 1.0:
        br = nt.nodes.new('ShaderNodeBrightContrast'); br.inputs['Bright'].default_value = 0; br.inputs['Contrast'].default_value = 0; nt.links.new(col, br.inputs['Color'])
        mm = nt.nodes.new('ShaderNodeMixRGB'); mm.blend_type = 'MULTIPLY'; mm.inputs['Fac'].default_value = 1; mm.inputs['Color2'].default_value = (bright, bright, bright, 1); nt.links.new(col, mm.inputs['Color1']); col = mm.outputs[0]
    nt.links.new(col, b.inputs['Base Color'])
    rg = img('rough.jpg', False); mr = nt.nodes.new('ShaderNodeMath'); mr.operation = 'MULTIPLY'; mr.inputs[1].default_value = rough_mul; nt.links.new(rg.outputs['Color'], mr.inputs[0]); nt.links.new(mr.outputs[0], b.inputs['Roughness'])
    nm = img('nor.jpg', False); nn = nt.nodes.new('ShaderNodeNormalMap'); nn.inputs['Strength'].default_value = nstr; nt.links.new(nm.outputs['Color'], nn.inputs['Color']); nt.links.new(nn.outputs[0], b.inputs['Normal'])
    return m
def panelmat():
    m, nt, b = mat('cpanel'); t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(HERE + '/tex/ceiling_panel.png'); nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    hh = nt.nodes.new('ShaderNodeTexImage'); hh.image = bpy.data.images.load(HERE + '/tex/ceiling_panel_h.png'); hh.image.colorspace_settings.name = 'Non-Color'; bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.6; bp.inputs['Distance'].default_value = 0.02
    nt.links.new(hh.outputs['Color'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal']); b.inputs['Roughness'].default_value = 0.55; b.inputs['Metallic'].default_value = 0.15; return m
def paintmat():
    m, nt, b = mat('paint'); t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(HERE + '/tex/painting.png'); nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    hh = nt.nodes.new('ShaderNodeTexImage'); hh.image = bpy.data.images.load(HERE + '/tex/painting_h.png'); hh.image.colorspace_settings.name = 'Non-Color'; bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.35; bp.inputs['Distance'].default_value = 0.004
    nt.links.new(hh.outputs['Color'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal']); b.inputs['Roughness'].default_value = 0.55; b.inputs['Coat Weight'].default_value = 0.12; b.inputs['Coat Roughness'].default_value = 0.2; return m
M = dict(paint=paintmat(), cpanel=panelmat(), floor=pbr('floor', 'herringbone_parquet', 1.4, bright=0.75), oak=pbr('oak', 'black_walnut_veneer_01', 0.8, '#8a5430', 0.7), walnut=pbr('walnut', 'black_walnut_veneer_01', 0.8, '#4e2c16', 0.45), pine=wood('pine', '#7a5630', '#a87a48', 0.55),
    wall=pbr('wall', 'quatrefoil_jacquard_fabric', 0.5, '#7fd6c2', 1.0, 1.4), panel=pbr('panel', 'dark_paneled_wood', 0.9, bright=0.8), plaster=pbr('plaster', 'white_plaster_02', 3.0, '#fff4dc', 1.0, 0.5), brass=plain('brass', '#c9a040', 0.25, 1.0),
    iron=plain('iron', '#1a1a1e', 0.4, 0.8, 0.05, 80), paper=plain('paper', '#e9e0c8', 0.85), leather=pbr('leather', 'brown_leather', 0.5), velvet=pbr('velvet', 'velour_velvet', 0.4, '#a01c2a', 1.0, 0.8), white=plain('white', '#ece8dc', 0.5),
    green=plain('greenglass', '#1f6a40', 0.15), ivory=plain('ivory', '#e8e2d0', 0.3), black=plain('black', '#101014', 0.3), ink=plain('ink', '#141a3a', 0.1), blue=plain('globe', '#3a6a8a', 0.35, 0, 0.3, 8), cloth=plain('cloth', '#6a7a5a', 0.9, 0, 0.3, 120),
    rug=image('rug', HERE + '/tex/rug.png', 0.95), letter=image('letter', HERE + '/tex/letter.png', 0.8), engr=image('engr', HERE + '/tex/engraving.png', 0.7), note=image('note', HERE + '/tex/note.png', 0.7), cal=image('cal', HERE + '/tex/calendar.png', 0.8),
    shade=glow('shade', '#2f9a5a', 1.2), redglass=glow('redglass', '#ff6a24', 0.9), redlamp=glow('redlamp', '#ff6420', 0.8), bulb=glow('bulb', '#ffa050', 30), night=glow('night', '#27407a', 0.9), ember=glow('ember', '#ff7a2a', 6))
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
def imp(a, loc, rz=0.0, sc_=1.0, rx=0.0):
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{HERE}/assets/mod/{a}/{a}.gltf'); new = [o for o in bpy.data.objects if o not in before]
    e = bpy.data.objects.new('grp_' + a, None); sc.collection.objects.link(e)
    for o in new:
        if o.parent is None: o.parent = e
    e.location = loc; e.rotation_euler = (rx, 0, rz); e.scale = (sc_,) * 3; return e
R = math.radians
# ---------- room: x -3..3 (width), y -3..2.6 (depth, back wall at y=2.6), z 0..3.3 ----------
X0, X1, Y0, Y1, H = -3.0, 3.0, -3.4, 2.6, 3.3
fl = plane('floor', 6, 6, (0, -0.4, 0), M['floor'])
box('ceiling', (6.2, 6.2, 0.1), (0, -0.4, H + 0.05), M['plaster'], 0)
for x in (-2.0, -1.0, 0.0, 1.0, 2.0): box('coffer_beam', (0.16, 6.0, 0.16), (x, -0.4, H - 0.08), M['walnut'], 0.02)
for y in (-2.4, -1.4, -0.4, 0.6, 1.6): box('coffer_beam', (6.0, 0.16, 0.16), (0, y, H - 0.08), M['walnut'], 0.02)
for x in (-2.5, -1.5, -0.5, 0.5, 1.5, 2.5):
    for y in (-2.9, -1.9, -0.9, 0.1, 1.1, 2.1): plane('coffer_panel', 0.84, 0.84, (x, y, H - 0.004), M['cpanel'], (R(180), 0, 0))
for k, (sz, z) in enumerate(((0.12, H - 0.06), (0.08, H - 0.15), (0.05, H - 0.21))):
    for (cx_, cy_, L_, ang) in ((0, Y1 - 0.02, 6.0, 0), (X0 + 0.02, -0.4, 6.0, R(90)), (X1 - 0.02, -0.4, 6.0, R(90))): box('crown_step', (L_, sz + 0.04, sz), (cx_, cy_, z), M['white'], 0.01, (0, 0, ang))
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
def curtain(x, w=0.5):
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=40, y_subdivisions=6, size=1, location=(x, Y1 - 0.16, 1.58), rotation=(R(90), 0, 0)); o = bpy.context.object; o.scale = (w, 3.1, 1); bpy.ops.object.transform_apply(scale=True)
    for v in o.data.vertices: v.co.z += math.sin(v.co.x * 46) * 0.045
    md = o.modifiers.new('sol', 'SOLIDIFY'); md.thickness = 0.01; add(o, M['velvet'], True); return o
curtain(WX0 - 0.22); curtain(WX1 + 0.22); cyl('curtain_rod', 0.02, 2.5, ((WX0 + WX1) / 2, Y1 - 0.16, 3.12), M['brass'], (0, R(90), 0))
box('pelmet', (WX1 - WX0 + 1.2, 0.16, 0.26), ((WX0 + WX1) / 2, Y1 - 0.14, 3.1), M['velvet'], 0.03)
for x in (WX0 - 0.6, WX1 + 0.6): sph('rod_end', 0.045, (x, Y1 - 0.16, 3.12), M['brass'])
# rug
rg_ = plane('rug', 2.4, 3.6, (0.3, -0.5, 0.014), M['rug'], (0, 0, R(90))); md_ = rg_.modifiers.new('sol', 'SOLIDIFY'); md_.thickness = 0.012
for k in range(70): 
    for xe in (0.3 - 1.8, 0.3 + 1.8): cyl('fringe', 0.004, 0.06, (xe + (0.03 if xe > 0.3 else -0.03), -1.66 + k * 0.0333, 0.006), M['ivory'], (0, R(90), 0), seg=5)
# ---------- desk (centre-left), facing the camera ----------
DX, DY = -0.55, 0.9
box('desk_top', (1.9, 0.9, 0.05), (DX, DY, 0.78), M['walnut'], 0.012); box('desk_inlay', (1.5, 0.6, 0.006), (DX, DY - 0.02, 0.807), M['leather'], 0.002)
for cx_ in (-0.72, 0.72):
    for cy_ in (-0.28, 0.24): box('blotter_corner', (0.07, 0.07, 0.008), (DX + cx_, DY - 0.02 + cy_, 0.81), M['brass'], 0.002, (0, 0, R(45)))
box('desk_edge_moulding', (1.94, 0.04, 0.03), (DX, DY - 0.46, 0.75), M['walnut'], 0.01)
for sx in (-1, 1):
    box('desk_ped', (0.45, 0.8, 0.72), (DX + sx * 0.68, DY, 0.39), M['walnut'], 0.012)
    for k in range(3):
        z_ = 0.16 + k * 0.225; box('drawer', (0.39, 0.02, 0.19), (DX + sx * 0.68, DY - 0.41, z_), M['oak'], 0.008)
        for (w_, h_, dz_) in ((0.33, 0.012, 0.065), (0.33, 0.012, -0.065)): box('drawer_moulding', (w_, 0.012, h_), (DX + sx * 0.68, DY - 0.425, z_ + dz_), M['walnut'], 0.003)
        for dx_ in (-0.165, 0.165): box('drawer_moulding', (0.012, 0.012, 0.142), (DX + sx * 0.68 + dx_, DY - 0.425, z_), M['walnut'], 0.003)
        cyl('pull_bar', 0.007, 0.11, (DX + sx * 0.68, DY - 0.445, z_), M['brass'], (0, R(90), 0)); [cyl('pull_post', 0.006, 0.025, (DX + sx * 0.68 + d__, DY - 0.435, z_), M['brass'], (R(90), 0, 0)) for d__ in (-0.05, 0.05)]
box('desk_modesty', (0.95, 0.03, 0.5), (DX, DY + 0.38, 0.5), M['walnut'], 0.008)
# banker's lamp
LX, LY = DX - 0.62, DY + 0.05
cyl('lamp_base', 0.11, 0.025, (LX, LY, 0.82), M['brass'], bevel=0.006); cyl('lamp_stem', 0.012, 0.3, (LX, LY, 0.97), M['brass']); sh = cyl('lamp_shade', 0.07, 0.26, (LX + 0.02, LY, 1.14), M['shade'], (R(90), 0, R(90))); sh.scale = (1, 0.75, 1)
sph('lamp_bulb', 0.025, (LX + 0.02, LY, 1.09), M['bulb'])
bpy.ops.object.light_add(type='POINT', location=(LX + 0.05, LY - 0.05, 1.05)); L = bpy.context.object; L.data.energy = 70; L.data.color = (1.0, 0.45, 0.2); L.data.shadow_soft_size = 0.05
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
# ---------- back wall: bookshelf, framed engraving, calendar, clock ----------
BX = -1.95
EX = 0.1
fr = imp('fancy_picture_frame_01', (EX, Y1 - 0.03, 2.0), R(180), 1.95); fr.rotation_euler = (0, R(90), 0); plane('painting', 0.66, 0.88, (EX, Y1 - 0.075, 2.0), M['paint'], (R(90), 0, 0))
plane('calendar', 0.3, 0.39, (EX - 0.72, Y1 - 0.045, 1.7), M['cal'], (R(90), 0, 0))
# ---------- right side: globe, side table, suitcase; left: coat stand, radiator, basket ----------
for k in range(9): box('radiator', (0.12, 0.06, 0.6), (WX0 + 0.15 + k * 0.14, Y1 - 0.14, 0.4), M['iron'], 0.02)
# ceiling pendant (dim), picture light

# ---------- photo-scanned models (Poly Haven, CC0) ----------
imp('wooden_bookshelf_worn', (BX, Y1 - 0.32, 0), 0)
for k, z in enumerate((0.42, 0.86, 1.3, 1.72)):
    for j in range(2): imp('book_encyclopedia_set_01', (BX - 0.62 + j * 0.62, Y1 - 0.32, z), 0)
imp('brass_vase_01', (BX + 0.48, Y1 - 0.3, 2.07), 0, 0.5); imp('antique_ceramic_vase_01', (BX - 0.45, Y1 - 0.3, 2.07), 0, 0.7)
imp('vintage_grandfather_clock_01', (2.62, Y1 - 0.26, 0), 0)
imp('potted_plant_02', (0.6, Y1 - 0.45, 0), R(30), 1.15)
imp('mantel_clock_01', (DX + 0.18, DY + 0.33, 0.805), R(12), 1.0)
imp('magnifying_glass_01', (DX + 0.12, DY - 0.33, 0.808), R(70), 1.0, R(-90))
imp('vintage_pocket_watch', (DX + 0.32, DY - 0.18, 0.81), R(20), 1.2, R(-90))
imp('lantern_chandelier_01', (0.0, -0.2, H), 0, 1.0)
imp('vintage_suitcase', (2.35, -0.4, 0), R(100), 0.6)
imp('dining_chair_02', (DX + 1.4, DY + 0.95, 0), R(200))
imp('ornate_mirror_01', (X0 + 0.04, 0.0, 1.9), R(90))
# the building across the street (original artwork, lit windows glow)
fm, fnt, fb = mat('facade'); ft = fnt.nodes.new('ShaderNodeTexImage'); ft.image = bpy.data.images.load(HERE + '/tex/facade.png'); fe = fnt.nodes.new('ShaderNodeTexImage'); fe.image = bpy.data.images.load(HERE + '/tex/facade_emit.png')
dm_ = fnt.nodes.new('ShaderNodeMixRGB'); dm_.blend_type = 'MULTIPLY'; dm_.inputs['Fac'].default_value = 1.0; dm_.inputs['Color2'].default_value = (0.2, 0.26, 0.42, 1); fnt.links.new(ft.outputs['Color'], dm_.inputs['Color1']); fnt.links.new(dm_.outputs[0], fb.inputs['Base Color']); fnt.links.new(ft.outputs['Alpha'], fb.inputs['Alpha']); fnt.links.new(fe.outputs['Color'], fb.inputs['Emission Color']); fb.inputs['Emission Strength'].default_value = 7.0; fb.inputs['Roughness'].default_value = 0.9
plane('facade', 16, 12, (8.0, Y1 + 8.5, 3.2), fm, (R(90), 0, R(-35)))
bpy.ops.object.light_add(type='AREA', location=(6.5, Y1 + 6.5, 3.0), rotation=(R(90), 0, R(-35))); fl_ = bpy.context.object; fl_.data.size = 8; fl_.data.energy = 60; fl_.data.color = (0.45, 0.55, 1.0)
# more props: desk clutter, window sill, a coffee table with tea, rocking chair, more pictures
for k in range(3): box('desk_book', (0.2, 0.28, 0.045), (DX + 0.55 + 0.004 * k, DY + 0.32, 0.832 + k * 0.046), BOOK[k + 2], 0.006, (0, 0, R(8 - k * 6)))
imp('wooden_candlestick', (DX + 0.82, DY - 0.05, 0.805), 0, 1.0); imp('vintage_lighter', (DX + 0.36, DY - 0.36, 0.81), R(30), 1.0, R(-90))
imp('standing_picture_frame_01', (DX - 0.38, DY + 0.3, 0.805), R(-70), 1.0); imp('potted_plant_04', (DX + 0.88, DY + 0.3, 0.805), 0, 1.0)
for k, x_ in enumerate((1.1, 1.35, 2.15)): imp(['brass_vase_03', 'ceramic_vase_02', 'wooden_candlestick'][k], (x_, Y1 - 0.12, WZ0 + 0.005), 0, [1.0, 0.6, 1.0][k])
imp('gothic_coffee_table', (1.15, 0.55, 0), R(10), 0.5); imp('tea_set_01', (1.15, 0.55, 0.28), R(-20), 0.5)
imp('Rockingchair_01', (2.05, 1.35, -0.1), R(110), 1.0)
imp('carved_wooden_plate', (2.62, Y1 - 0.2, 2.24), 0, 0.9)
bpy.ops.object.light_add(type='AREA', location=(0.3, 0.8, 2.2), rotation=(0, 0, 0)); up_ = bpy.context.object; up_.data.size = 2.5; up_.data.energy = 35; up_.data.color = (1.0, 0.55, 0.3)
bpy.ops.object.light_add(type='AREA', location=(DX + 1.3, DY + 0.9, 1.7)); rim_ = bpy.context.object; rim_.data.size = 0.6; rim_.data.energy = 30; rim_.data.color = (0.45, 0.6, 1.0)
dr_ = Vector((DX, DY + 0.62, 1.45)) - rim_.location; rim_.rotation_euler = dr_.to_track_quat('-Z', 'Y').to_euler()
# brass wall sconces with warm bulbs: pools of light on the wall
for x in (-0.6, 0.78):
    box('sconce_plate', (0.1, 0.03, 0.18), (x, Y1 - 0.02, 2.05), M['brass'], 0.01); cyl('sconce_arm', 0.012, 0.16, (x, Y1 - 0.1, 2.0), M['brass'], (R(90), 0, 0)); cyl('sconce_shade', 0.07, 0.12, (x, Y1 - 0.18, 2.06), M['redglass'], r2=0.04)
    sph('sconce_bulb', 0.025, (x, Y1 - 0.18, 2.03), M['bulb']); bpy.ops.object.light_add(type='POINT', location=(x, Y1 - 0.2, 2.0)); l = bpy.context.object; l.data.energy = 110; l.data.color = (1.0, 0.4, 0.18); l.data.shadow_soft_size = 0.04
# ---------- the character: a flat card lit by the scene ----------
def card(key, x, y, height_m, px=1072.34, face=None):
    mpp = height_m / px; w, h = 800 * mpp, 1500 * mpp; m = image('card_' + key, f'{HERE}/cards/{key}.png', 1.0, 0.03, True)
    o = plane('card_' + key, w, h, (x, y, h / 2 - (1500 - 1440) * mpp), m, (R(90), 0, 0)); return o
ch = card('conman_write_sneaky', DX - 0.02, DY + 0.62, 1.8)
# ---------- light: cool evening through the window (shaft), warm lamp, soft fill ----------
bpy.ops.object.light_add(type='SUN', location=(5, 0, 5)); sun = bpy.context.object; sun.data.energy = 6; sun.data.color = (0.55, 0.68, 1.0); sun.data.angle = R(2.0); sun.rotation_euler = Euler((R(-58), 0, R(28)), 'XYZ')
bpy.ops.object.light_add(type='AREA', location=((WX0 + WX1) / 2, Y1 + 0.6, 1.9), rotation=(R(-90), 0, 0)); ar = bpy.context.object; ar.data.shape = 'RECTANGLE'; ar.data.size = 1.6; ar.data.size_y = 2.1; ar.data.energy = 140; ar.data.color = (0.5, 0.65, 1.0)
bpy.ops.object.light_add(type='AREA', location=(-0.5, -3.0, 2.4), rotation=(R(62), 0, 0)); fa = bpy.context.object; fa.data.size = 3; fa.data.energy = 8; fa.data.color = (1.0, 0.8, 0.6)
bpy.ops.object.light_add(type='POINT', location=(-0.2, 0.2, 2.6)); pl = bpy.context.object; pl.data.energy = 8; pl.data.color = (1.0, 0.5, 0.25); pl.data.shadow_soft_size = 0.2
# haze so the window light reads as a shaft
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -0.4, H / 2)); vol = bpy.context.object; vol.scale = (5.9, 5.9, H - 0.05); vol.name = 'haze'
vm = bpy.data.materials.new('haze'); 
try: vm.use_nodes = True
except Exception: pass
nt = vm.node_tree; [nt.nodes.remove(n) for n in list(nt.nodes)]; out = nt.nodes.new('ShaderNodeOutputMaterial'); vs = nt.nodes.new('ShaderNodeVolumeScatter'); vs.inputs['Density'].default_value = 0.006; vs.inputs['Anisotropy'].default_value = 0.4; nt.links.new(vs.outputs[0], out.inputs['Volume']); vol.data.materials.append(vm)
w = bpy.data.worlds.new('w'); sc.world = w
try: w.use_nodes = True
except Exception: pass
bg = w.node_tree.nodes.get('Background'); env = w.node_tree.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(HERE + '/assets/hdr/evening_road_01_puresky.hdr'); mpw = w.node_tree.nodes.new('ShaderNodeMapping'); tcw = w.node_tree.nodes.new('ShaderNodeTexCoord'); w.node_tree.links.new(tcw.outputs['Generated'], mpw.inputs['Vector']); w.node_tree.links.new(mpw.outputs[0], env.inputs['Vector']); mpw.inputs['Rotation'].default_value[2] = 0; bg.inputs[1].default_value = 0.35
mixc = w.node_tree.nodes.new('ShaderNodeMixRGB'); mixc.blend_type = 'MULTIPLY'; mixc.inputs['Fac'].default_value = 1.0; mixc.inputs['Color2'].default_value = (0.35, 0.5, 1.0, 1); w.node_tree.links.new(env.outputs['Color'], mixc.inputs['Color1']); w.node_tree.links.new(mixc.outputs[0], bg.inputs[0])
# warm red accent lights
bpy.ops.object.light_add(type='AREA', location=(-1.6, -0.3, 1.7)); k = bpy.context.object; k.data.size = 0.9; k.data.energy = 32; k.data.color = (1.0, 0.42, 0.2)
d_ = Vector((DX, DY + 0.6, 1.4)) - k.location; k.rotation_euler = d_.to_track_quat('-Z', 'Y').to_euler()
bpy.ops.object.light_add(type='POINT', location=(DX + 0.1, DY + 1.25, 1.55)); g_ = bpy.context.object; g_.data.energy = 40; g_.data.color = (1.0, 0.4, 0.18); g_.data.shadow_soft_size = 0.3
# a red-shaded table lamp beside the grandfather clock
box('side_table', (0.45, 0.45, 0.04), (2.0, Y1 - 0.4, 0.68), M['walnut'], 0.01); cyl('side_leg', 0.03, 0.66, (2.0, Y1 - 0.4, 0.33), M['walnut'])
cyl('rlamp_base', 0.07, 0.03, (2.0, Y1 - 0.4, 0.715), M['brass']); cyl('rlamp_stem', 0.012, 0.32, (2.0, Y1 - 0.4, 0.88), M['brass']); cyl('rlamp_shade', 0.17, 0.2, (2.0, Y1 - 0.4, 1.1), M['redlamp'], r2=0.09)
bpy.ops.object.light_add(type='POINT', location=(2.0, Y1 - 0.4, 1.05)); rl = bpy.context.object; rl.data.energy = 120; rl.data.color = (1.0, 0.38, 0.16); rl.data.shadow_soft_size = 0.1
# ---------- camera ----------
bpy.ops.object.camera_add(location=(-1.75, -0.95, 1.5)); cam = bpy.context.object; sc.camera = cam; cam.data.lens = 24; cam.data.sensor_fit = 'VERTICAL'; cam.data.sensor_height = 36
tgt = Vector((0.55, 2.0, 1.45)); d = tgt - cam.location; cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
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
sc.view_settings.exposure = 1.05
sc.render.filepath = OUT; import time; t = time.time(); bpy.ops.render.render(write_still=True); print('RENDER sec', round(time.time() - t, 1))
if '--save' in sys.argv: bpy.ops.wm.save_as_mainfile(filepath=HERE + '/out/salon.blend')
