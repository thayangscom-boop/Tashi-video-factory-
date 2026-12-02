"""Shared Blender helpers for the locked premium look (materials, primitives, glTF import). Import after read_factory_settings()."""
import bpy, math, os
from mathutils import Vector, Euler
HERE = os.path.dirname(os.path.abspath(__file__))
sc = bpy.context.scene
R = math.radians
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
    sc = bpy.context.scene
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{HERE}/assets/mod/{a}/{a}.gltf'); new = [o for o in bpy.data.objects if o not in before]
    e = bpy.data.objects.new('grp_' + a, None); sc.collection.objects.link(e)
    for o in new:
        if o.parent is None: o.parent = e
    e.location = loc; e.rotation_euler = (rx, 0, rz); e.scale = (sc_,) * 3; return e
