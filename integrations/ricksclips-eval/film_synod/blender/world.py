"""The Cadaver Synod sets, in the locked premium look. Four places, far apart:
BASILICA (0,0) candle-lit nave, throne on a dais, gold apse  |  CRYPT (60,0) the tomb  |  RIVER (0,90) the Tiber at night  |  CELL (-60,0)."""
import bpy, math, random, os, sys
from mathutils import Vector
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../blender_test'))
from blib import *
import bmesh as _bm
FS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ZONES = {'BASILICA': (0, 0), 'CRYPT': (60, 0), 'RIVER': (0, 90), 'CELL': (-60, 0)}
A = {}   # anchors: name -> Vector
LIGHTS = {}   # place -> list of lamp objects (switched off when the place is not on screen)
def light(place, kind, loc, energy, col, size=0.1, rot=None):
    bpy.ops.object.light_add(type=kind, location=loc); l = bpy.context.object; l.data.energy = energy; l.data.color = col
    if kind == 'AREA': l.data.size = size
    else: l.data.shadow_soft_size = size
    if rot is not None:
        if isinstance(rot, Vector): l.rotation_euler = (rot - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
        else: l.rotation_euler = rot
    l['energy0'] = energy * GAIN.get(place, 1.0) * (CAND if kind == 'POINT' and energy < 15 else 1.0); l.data.energy = l['energy0']; LIGHTS.setdefault(place, []).append(l); return l
GAIN = {'BASILICA': 2.2, 'CRYPT': 2.0, 'RIVER': 1.6, 'CELL': 2.2}; CAND = 2.5
WARM = (1.0, 0.42, 0.18); MOON = (0.45, 0.58, 1.0)
def tex(n): return os.path.join(FS, 'tex', n)
def imgmat(name, path, rough=0.7, emit_path=None, emit=0.0, alpha=False, tint=None):
    m, nt, b = mat(name); t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path); col = t.outputs['Color']
    if tint:
        mx = nt.nodes.new('ShaderNodeMixRGB'); mx.blend_type = 'MULTIPLY'; mx.inputs['Fac'].default_value = 1; mx.inputs['Color2'].default_value = tint; nt.links.new(col, mx.inputs['Color1']); col = mx.outputs[0]
    nt.links.new(col, b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough
    if alpha: nt.links.new(t.outputs['Alpha'], b.inputs['Alpha'])
    if emit_path:
        e = nt.nodes.new('ShaderNodeTexImage'); e.image = bpy.data.images.load(emit_path); nt.links.new(e.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emit
    return m
def build():
    random.seed(897)
    M = dict(mosaicfloor=pbr('mfloor', 'old_mosaic_floor', 1.6, bright=0.8), marblefloor=pbr('marfloor', 'marble_mosaic_tiles', 1.2, bright=0.85), marble=pbr('marble', 'marble_01', 1.2, '#f2ead8', 0.6),
        stone=pbr('stone', 'white_sandstone_bricks', 1.6, '#e8d2b0'), wall=pbr('wallp', 'medieval_wall_01', 2.4, '#d8bc98'), walnut=pbr('walnut', 'black_walnut_veneer_01', 0.8, '#4e2c16', 0.45),
        velvet=pbr('velvet', 'velour_velvet', 0.4, '#a01c2a', 1.0, 0.8), gold=plain('gold', '#c9a040', 0.28, 1.0), brass=plain('brass', '#c9a040', 0.3, 1.0), iron=plain('iron', '#1a1a1e', 0.45, 0.8, 0.05, 80),
        ivory=plain('ivory', '#efe6d0', 0.35), wax=plain('wax', '#f2e8d0', 0.4), flame=glow('flame', '#ffb060', 25), cpanel=panelmat(),
        oldstone=pbr('oldstone', 'old_stone_wall', 2.0, '#c8b8a0'), crypt=pbr('crypt', 'stone_wall', 2.0, '#bca88c'), cfloor=pbr('cfloor', 'monastery_stone_floor', 1.6), brick=pbr('brick', 'castle_brick_07', 1.8, '#b89a80'),
        cobble=pbr('cobble', 'cobblestone_floor_09', 2.0, bright=0.9), quay=pbr('quay', 'old_stone_wall', 2.5, '#a89880'), dirt=plain('dirt', '#4a3a28', 0.95, 0, 0.4, 20), straw=plain('straw', '#b8a060', 0.9, 0, 0.5, 60),
        mosaic=imgmat('mosaic', tex('mosaic.png'), 0.35), fresco=imgmat('fresco', tex('fresco.png'), 0.8), banner=imgmat('banner', tex('banner.png'), 0.9), scroll=imgmat('scroll', tex('scroll.png'), 0.8),
        moonwin=glow('moonwin', '#7a90d0', 2.2), parch=plain('parch', '#e8d8b0', 0.85), ink=plain('inkpot', '#101018', 0.1))
    m_, nt_, b_ = mat('gildmosaic'); b_.inputs['Metallic'].default_value = 0.6
    def candle(place, x, y, z, h=0.32, r=0.035, e=6.0):
        cyl('candle', r, h, (x, y, z + h / 2), M['wax']); f = sph('flame', 0.018, (x, y, z + h + 0.03), M['flame'], (1, 1, 1.8)); light(place, 'POINT', (x, y, z + h + 0.06), e, WARM, 0.03)
    def stand(place, x, y, hgt=1.6, e=7.0):   # tall bronze candle stand
        cyl('stand_foot', 0.2, 0.06, (x, y, 0.03), M['brass'], bevel=0.01); cyl('stand_rod', 0.025, hgt, (x, y, hgt / 2), M['brass']); cyl('stand_dish', 0.1, 0.03, (x, y, hgt), M['brass'], r2=0.14); candle(place, x, y, hgt + 0.015, 0.36, 0.045, e)
    # ================= BASILICA =================
    P = 'BASILICA'; NW, Y0, Y1, HT = 6.0, -22.0, 14.0, 13.0
    box('nave_floor', (20, Y1 - Y0 + 6, 0.2), (0, (Y0 + Y1) / 2, -0.1), M['mosaicfloor'], 0)
    box('nave_path', (3.0, 18, 0.02), (0, 0, 0.01), M['marblefloor'], 0)
    for s in (-1, 1):
        box('aisle_wall', (0.4, Y1 - Y0, 8), (s * 10.2, (Y0 + Y1) / 2, 4), M['wall'], 0)
        for k in range(12):
            y = Y0 + 2 + k * 3.0
            if y > Y1 - 2: break
            x = s * 4.6; cyl('col_shaft', 0.36, 5.6, (x, y, 0.5 + 2.8), M['marble'], seg=24); box('col_plinth', (0.95, 0.95, 0.5), (x, y, 0.25), M['marble'], 0.03)
            bpy.ops.mesh.primitive_torus_add(major_radius=0.4, minor_radius=0.07, location=(x, y, 0.56)); add(bpy.context.object, M['marble'], True)
            cyl('capital', 0.4, 0.55, (x, y, 6.35), M['gold'], r2=0.55, seg=16); box('abacus', (1.2, 1.2, 0.14), (x, y, 6.7), M['marble'], 0.02)
            for a in range(8): t = a * math.pi / 4; sph('acanthus', 0.12, (x + math.cos(t) * 0.42, y + math.sin(t) * 0.42, 6.3), M['gold'], (1, 1, 1.6))
            if y + 3.0 < Y1 - 2:   # arch to the next column + spandrel wall above
                bpy.ops.mesh.primitive_torus_add(major_radius=1.5, minor_radius=0.28, major_segments=48, minor_segments=8, location=(x, y + 1.5, 6.77), rotation=(0, R(90), 0)); ar = bpy.context.object; ar.scale = (1, 1, 1)
                bpy.ops.object.transform_apply(scale=True); add(ar, M['stone'], True)
                # cut the lower half away (arches only)
                import bmesh as _bm; bm = _bm.new(); bm.from_mesh(ar.data); _bm.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -0.02], context='VERTS'); bm.to_mesh(ar.data); bm.free()
        box('clerestory_wall', (0.6, Y1 - Y0 - 2, HT - 6.9), (s * 4.6, (Y0 + Y1) / 2 - 1, 6.9 + (HT - 6.9) / 2), M['stone'], 0)
        box('fresco_band', (0.62, Y1 - Y0 - 2.2, 1.3), (s * 4.6, (Y0 + Y1) / 2 - 1, 8.9), M['fresco'], 0)
        box('cornice', (0.9, Y1 - Y0 - 2, 0.25), (s * 4.6, (Y0 + Y1) / 2 - 1, 8.15), M['marble'], 0.03); box('cornice', (0.9, Y1 - Y0 - 2, 0.2), (s * 4.6, (Y0 + Y1) / 2 - 1, 9.65), M['marble'], 0.03)
        for k in range(9):   # clerestory windows: moonlight
            y = Y0 + 3.5 + k * 3.6
            if y > Y1 - 3: break
            plane('cl_window', 1.1, 2.0, (s * 4.28, y, 11.0), M['moonwin'], (R(90), 0, R(90) * s)); bpy.ops.mesh.primitive_cylinder_add(radius=0.55, depth=0.02, location=(s * 4.28, y, 12.0), rotation=(0, R(90), 0)); add(bpy.context.object, M['moonwin'])
            light(P, 'AREA', (s * 4.0, y, 11.2), 450, MOON, 1.0, Vector((-s * 1.0, y + 1.5, 0)))
        for k in range(10):   # banners hanging under the arches
            y = Y0 + 3.5 + k * 3.0
            if y > Y1 - 3: break
            plane('banner', 0.9, 2.7, (s * 4.6, y, 5.0), M['banner'], (R(90), 0, R(90))); cyl('banner_rod', 0.02, 1.1, (s * 4.6, y, 6.38), M['brass'], (R(90), 0, 0))
    # coffered wooden ceiling with gold panels
    box('ceiling', (12, Y1 - Y0, 0.2), (0, (Y0 + Y1) / 2, HT + 0.1), M['walnut'], 0)
    for x in (-4.5, -1.5, 1.5, 4.5): box('beam', (0.3, Y1 - Y0, 0.35), (x, (Y0 + Y1) / 2, HT - 0.17), M['walnut'], 0.03)
    for k in range(13): box('beam', (9.6, 0.3, 0.35), (0, Y0 + 1 + k * 3.0, HT - 0.17), M['walnut'], 0.03)
    for x in (-3.0, 0.0, 3.0):
        for k in range(12): plane('cpanel', 2.6, 2.6, (x, Y0 + 2.5 + k * 3.0, HT - 0.01), M['cpanel'], (R(180), 0, 0))
    box('aisle_ceiling', (20, Y1 - Y0, 0.2), (0, (Y0 + Y1) / 2, 8.0), M['walnut'], 0)
    # apse: half-cylinder wall + semi-dome in gold mosaic, triumphal arch
    AY = Y1 - 1.0
    bpy.ops.mesh.primitive_cylinder_add(radius=5.2, depth=8.0, vertices=48, location=(0, AY, 4.0)); ap = bpy.context.object
    import bmesh as _bm; bm = _bm.new(); bm.from_mesh(ap.data); _bm.ops.delete(bm, geom=[f for f in bm.faces if f.calc_center_median().y < -0.01 or abs(f.normal.z) > 0.9], context='FACES'); bm.to_mesh(ap.data); bm.free()
    for p_ in ap.data.polygons: p_.use_smooth = True
    add(ap, M['stone']); md = ap.modifiers.new('sol', 'SOLIDIFY'); md.thickness = 0.3
    bpy.ops.mesh.primitive_uv_sphere_add(radius=5.2, segments=48, ring_count=24, location=(0, AY, 8.0)); dm = bpy.context.object
    bm = _bm.new(); bm.from_mesh(dm.data); _bm.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -0.01 or v.co.y < -0.01], context='VERTS'); bm.to_mesh(dm.data); bm.free()
    for p_ in dm.data.polygons: p_.use_smooth = True
    add(dm, M['mosaic'])
    bpy.ops.object.select_all(action='DESELECT'); dm.select_set(True); bpy.context.view_layer.objects.active = dm
    try:
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.sphere_project(); bpy.ops.object.mode_set(mode='OBJECT')
    except Exception as e: print('uv', e)
    plane('apse_mosaic_band', 10.4, 3.2, (0, AY + 0.2, 6.2), M['mosaic'], (R(90), 0, 0)); ap.scale = (1, 1, 1)
    box('triumphal_arch_l', (1.2, 0.8, HT), (-5.4, AY - 0.4, HT / 2), M['stone'], 0.02); box('triumphal_arch_r', (1.2, 0.8, HT), (5.4, AY - 0.4, HT / 2), M['stone'], 0.02); box('triumphal_top', (12, 0.8, HT - 9.8), (0, AY - 0.4, 9.8 + (HT - 9.8) / 2), M['stone'], 0)
    bpy.ops.mesh.primitive_torus_add(major_radius=5.0, minor_radius=0.4, major_segments=64, location=(0, AY - 0.4, 8.0), rotation=(R(90), 0, 0)); tr = bpy.context.object
    bm = _bm.new(); bm.from_mesh(tr.data); _bm.ops.delete(bm, geom=[v for v in bm.verts if v.co.y < -0.02], context='VERTS'); bm.to_mesh(tr.data); bm.free(); add(tr, M['gold'], True)
    plane('arch_fresco', 10, 1.2, (0, AY - 0.82, 10.6), M['fresco'], (R(90), 0, 0))
    # dais (3 steps), throne with baldachin, deacon's hiding spot behind
    TY = 9.0
    for i, (w, d_) in enumerate(((7.0, 4.6), (5.6, 3.6), (4.2, 2.6))): box('dais', (w, d_, 0.3), (0, TY + 0.2 + i * 0.25, 0.15 + i * 0.3), M['marble'], 0.02)
    DZ = 0.9; A['dais'] = Vector((0, TY, DZ))
    box('throne_seat', (1.2, 0.8, 0.5), (0, TY + 0.3, DZ + 0.25), M['walnut'], 0.02); box('throne_cushion', (1.05, 0.7, 0.12), (0, TY + 0.25, DZ + 0.56), M['velvet'], 0.04)
    box('throne_back', (1.3, 0.18, 1.9), (0, TY + 0.72, DZ + 0.95), M['walnut'], 0.03); box('throne_back_velvet', (1.0, 0.05, 1.5), (0, TY + 0.62, DZ + 1.0), M['velvet'], 0.02)
    for s in (-1, 1):
        box('throne_arm', (0.16, 0.8, 0.3), (s * 0.66, TY + 0.3, DZ + 0.75), M['walnut'], 0.03); sph('throne_knob', 0.08, (s * 0.66, TY - 0.1, DZ + 0.95), M['gold'])
        sph('throne_finial', 0.1, (s * 0.6, TY + 0.72, DZ + 1.98), M['gold'])
    cyl('throne_crest', 0.28, 0.06, (0, TY + 0.66, DZ + 1.95), M['gold'], (R(90), 0, 0), bevel=0.01)
    for sx in (-1, 1):
        for sy in (-1, 1): cyl('bald_col', 0.12, 3.6, (sx * 1.55, TY + 0.3 + sy * 1.1, DZ + 1.8), M['marble'], seg=16); cyl('bald_cap', 0.14, 0.2, (sx * 1.55, TY + 0.3 + sy * 1.1, DZ + 3.65), M['gold'], r2=0.2)
    box('bald_roof', (3.6, 2.8, 0.3), (0, TY + 0.3, DZ + 3.9), M['marble'], 0.03); cyl('bald_dome', 1.3, 0.9, (0, TY + 0.3, DZ + 4.5), M['gold'], r2=0.2, seg=8)
    plane('bald_fresco', 3.4, 2.6, (0, TY + 0.3, DZ + 3.74), M['mosaic'], (R(180), 0, 0))
    A['throne'] = Vector((0, TY, DZ)); A['corpse'] = Vector((0, TY - 0.05, DZ + 1.15)); A['behind'] = Vector((0.75, TY + 0.95, DZ))
    for (x, y) in ((-1.4, TY - 1.6), (1.4, TY - 1.6), (-2.6, TY - 0.4), (2.6, TY - 0.4)): stand(P, x, y, 1.7, 9.0)
    for k in range(9): candle(P, -1.8 + k * 0.45, TY + 1.6, DZ + 0.62, 0.25 + 0.1 * (k % 3), 0.03, 3.0)
    box('altar_shelf', (4.4, 0.5, 0.6), (0, TY + 1.6, DZ + 0.3), M['marble'], 0.02)
    # the pope's lectern, benches of bishops, candle stands down the nave, hanging lanterns
    LX, LY = -1.9, 4.4; A['lectern'] = Vector((LX, LY, 0))
    box('lectern_post', (0.18, 0.18, 1.05), (LX, LY, 0.52), M['walnut'], 0.02); box('lectern_foot', (0.6, 0.6, 0.08), (LX, LY, 0.04), M['walnut'], 0.02); box('lectern_top', (0.7, 0.5, 0.05), (LX, LY, 1.1), M['walnut'], 0.01, (R(-20), 0, 0))
    plane('lectern_book', 0.55, 0.38, (LX, LY - 0.02, 1.14), M['parch'], (R(-20), 0, 0)); candle(P, LX + 0.3, LY + 0.2, 1.08, 0.2, 0.03, 4.0)
    for s in (-1, 1):
        for k in range(4): imp('painted_wooden_bench', (s * 3.0, 0.5 + k * 1.9, 0), R(90) * -s, 1.3)
    for k in range(6):
        for s in (-1, 1): stand(P, s * 3.7, -14 + k * 4.0, 1.5, 6.0)
    for k in range(4): imp('lantern_chandelier_01', (0, -14 + k * 6.0, HT - 1.2), 0, 1.4); light(P, 'POINT', (0, -14 + k * 6.0, HT - 2.2), 60, WARM, 0.3); cyl('chain', 0.015, 1.2, (0, -14 + k * 6.0, HT - 0.6), M['iron'])
    for (x, y) in ((-8.0, 4.0), (8.0, -2.0)): imp('gothic_statue', (x, y, 0), R(90) if x < 0 else R(-90), 1.2)
    for (x, y) in ((-3.4, 7.6), (3.4, 7.6)): box('pedestal', (0.5, 0.5, 1.1), (x, y, 0.55), M['marble'], 0.02); imp('marble_bust_01', (x, y, 1.1), 0, 1.2)
    imp('treasure_chest', (2.2, TY - 0.3, DZ), R(-20), 0.8)
    # scriptorium corner for the last shot: desk, candle, the decree
    SX_, SY_ = -7.4, -6.0; A['desk'] = Vector((SX_, SY_, 0))
    box('sdesk', (1.4, 0.8, 0.06), (SX_, SY_, 0.85), M['walnut'], 0.01, (0, 0, R(10))); [box('sdesk_leg', (0.08, 0.08, 0.84), (SX_ + dx, SY_ + dy, 0.42), M['walnut'], 0.01) for dx in (-0.6, 0.6) for dy in (-0.32, 0.32)]
    plane('decree', 0.45, 0.6, (SX_ + 0.05, SY_ - 0.05, 0.885), M['scroll'], (0, 0, R(8))); A['decree'] = Vector((SX_ + 0.05, SY_ - 0.05, 0.9))
    cyl('inkpot', 0.035, 0.06, (SX_ + 0.45, SY_ + 0.15, 0.91), M['ink']); cyl('quill', 0.004, 0.3, (SX_ + 0.4, SY_ + 0.1, 1.0), M['ivory'], (R(30), R(20), 0))
    candle(P, SX_ - 0.45, SY_ + 0.2, 0.88, 0.25, 0.035, 9.0); imp('book_encyclopedia_set_01', (SX_ - 0.2, SY_ + 0.32, 0.88), R(10), 0.8)
    for k in range(3): imp('wooden_candlestick', (SX_ + 0.55, SY_ + 0.25 - k * 0.08, 0.88), 0, 1.0) if k == 0 else None
    light(P, 'AREA', (0, -8, 6), 300, WARM, 6, Vector((0, 6, 0)))   # soft warm fill from the nave
    light(P, 'SPOT', (0, TY - 4.5, 7.5), 2500, (1.0, 0.55, 0.28), 0.4, Vector((0, TY, 1.6))); bpy.context.object.data.spot_size = R(40); bpy.context.object.data.spot_blend = 0.6   # pool of light on the throne
    light(P, 'AREA', (-1.0, 2.0, 4.5), 200, WARM, 2.5, Vector((-1.5, 5.0, 1.0)))   # the trial floor and the lectern
    light(P, 'AREA', (0, 6, 9), 220, (1.0, 0.62, 0.35), 5, Vector((0, 13, 7)))   # glow on the apse mosaic
    light(P, 'AREA', (-6.0, -7.8, 2.4), 60, WARM, 1.2, Vector((-7.4, -6.0, 0.9)))   # scriptorium
    # incense haze in the nave
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, (Y0 + Y1) / 2, HT / 2)); hz = bpy.context.object; hz.scale = (19.8, Y1 - Y0, HT - 0.1); hz.name = 'haze_basilica'
    vm = bpy.data.materials.new('haze'); nt = vm.node_tree; [nt.nodes.remove(n) for n in list(nt.nodes)]; o = nt.nodes.new('ShaderNodeOutputMaterial'); vs = nt.nodes.new('ShaderNodeVolumeScatter'); vs.inputs['Density'].default_value = 0.012; vs.inputs['Anisotropy'].default_value = 0.5; nt.links.new(vs.outputs[0], o.inputs['Volume']); hz.data.materials.append(vm)
    # ================= CRYPT =================
    P = 'CRYPT'; cx, cy = ZONES[P]
    box('crypt_floor', (8, 10, 0.2), (cx, cy, -0.1), M['cfloor'], 0)
    for s in (-1, 1): box('crypt_wall', (0.4, 10, 2.4), (cx + s * 3.0, cy, 1.2), M['crypt'], 0)
    box('crypt_back', (6.4, 0.4, 4.5), (cx, cy + 4.0, 2.25), M['crypt'], 0)
    bpy.ops.mesh.primitive_cylinder_add(radius=3.0, depth=10, vertices=48, location=(cx, cy, 2.4), rotation=(R(90), 0, 0)); vt = bpy.context.object
    bm = _bm.new(); bm.from_mesh(vt.data); _bm.ops.delete(bm, geom=[v for v in bm.verts if v.co.y < -0.01], context='VERTS'); bm.to_mesh(vt.data); bm.free()   # local y is world z after rotation
    for p_ in vt.data.polygons: p_.use_smooth = True
    add(vt, M['crypt']); vt.modifiers.new('sol', 'SOLIDIFY').thickness = 0.3
    for k in range(4): bpy.ops.mesh.primitive_torus_add(major_radius=2.9, minor_radius=0.12, location=(cx, cy - 3.5 + k * 2.4, 2.4), rotation=(R(90), 0, 0)); rb = bpy.context.object; bm = _bm.new(); bm.from_mesh(rb.data); _bm.ops.delete(bm, geom=[v for v in bm.verts if v.co.y < -0.01], context='VERTS'); bm.to_mesh(rb.data); bm.free(); add(rb, M['oldstone'], True)
    box('sarcophagus', (2.2, 1.0, 0.9), (cx, cy + 1.6, 0.45), M['marble'], 0.03); box('sarc_base', (2.4, 1.2, 0.15), (cx, cy + 1.6, 0.07), M['marble'], 0.02)
    lid = box('sarc_lid', (2.3, 1.1, 0.16), (cx + 0.5, cy + 1.45, 0.98), M['marble'], 0.03); lid.rotation_euler = (0, 0, R(-18)); A['lid'] = lid
    for k in range(5): box('sarc_relief', (0.3, 0.04, 0.5), (cx - 0.8 + k * 0.4, cy + 1.08, 0.45), M['marble'], 0.02)
    for (x, y) in ((cx - 2.2, cy + 3.2), (cx + 2.2, cy + 3.2)): box('niche', (0.9, 0.5, 1.0), (x, y, 1.4), M['oldstone'], 0.02); candle(P, x, y - 0.05, 0.9, 0.3, 0.04, 10.0)
    imp('wooden_lantern_01', (cx - 1.4, cy + 0.6, 0), 0, 1.3); light(P, 'POINT', (cx - 1.4, cy + 0.6, 0.45), 30, WARM, 0.05)
    imp('wooden_bucket_01', (cx + 1.7, cy + 0.3, 0), 0, 1.0)
    for k in range(4): bpy.ops.mesh.primitive_ico_sphere_add(radius=0.35, subdivisions=2, location=(cx + 1.5 + random.uniform(-0.4, 0.4), cy + 2.8 + random.uniform(-0.3, 0.3), 0.05)); o = bpy.context.object; o.scale = (1, 1, 0.4); add(o, M['dirt'], True)
    light(P, 'AREA', (cx, cy - 2.5, 2.2), 60, MOON, 1.5, Vector((cx, cy + 2, 0.5))); light(P, 'AREA', (cx - 1.2, cy - 1.0, 2.0), 90, WARM, 1.0, Vector((cx, cy + 1.6, 0.8)))
    A['crypt'] = Vector((cx, cy + 1.6, 0.9))
    # ================= RIVER =================
    P = 'RIVER'; rx, ry = ZONES[P]
    box('quay', (80, 10, 0.4), (rx, ry - 5, -0.2), M['cobble'], 0)
    box('quay_wall', (80, 0.6, 2.4), (rx, ry + 0.3, -1.2), M['quay'], 0.02); box('quay_edge', (80, 0.7, 0.18), (rx, ry + 0.25, 0.05), M['oldstone'], 0.02)
    wm, wnt, wb = mat('river'); wb.inputs['Base Color'].default_value = (0.008, 0.012, 0.02, 1); wb.inputs['Roughness'].default_value = 0.06
    nz = wnt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3.0; nz.inputs['Detail'].default_value = 6; wv = wnt.nodes.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value = 1.2; wv.inputs['Distortion'].default_value = 6
    mx = wnt.nodes.new('ShaderNodeMath'); mx.operation = 'ADD'; wnt.links.new(nz.outputs['Fac'], mx.inputs[0]); wnt.links.new(wv.outputs['Fac'], mx.inputs[1]); bp = wnt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.12; wnt.links.new(mx.outputs[0], bp.inputs['Height']); wnt.links.new(bp.outputs['Normal'], wb.inputs['Normal'])
    plane('river', 160, 80, (rx, ry + 40, -1.3), wm); A['water'] = Vector((rx, ry + 2.5, -1.3))
    hm = imgmat('houses', tex('houses.png'), 0.9, tex('houses_emit.png'), 6.0, True, (0.6, 0.6, 0.74, 1))
    plane('far_bank', 160, 40, (rx, ry + 62, 9.0), hm, (R(90), 0, 0)); box('far_wall', (160, 1, 2), (rx, ry + 60, -0.3), M['quay'], 0)
    for k in range(5):   # stone bridge downstream
        x = rx + 14 + k * 0; y = ry + 12 + k * 9
        box('bridge_pier', (2.2, 1.6, 6), (rx + 20, ry + 8 + k * 11, -1.0), M['quay'], 0.02)
    box('bridge_deck', (3.2, 52, 1.0), (rx + 20, ry + 30, 2.4), M['quay'], 0.02)
    for k in range(5):
        bpy.ops.mesh.primitive_torus_add(major_radius=4.2, minor_radius=0.5, major_segments=40, location=(rx + 20, ry + 13.5 + k * 11, 1.0), rotation=(0, R(90), 0)); bt = bpy.context.object
        bm = _bm.new(); bm.from_mesh(bt.data); _bm.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < 0], context='VERTS'); bm.to_mesh(bt.data); bm.free(); add(bt, M['quay'], True)
    for x in (-12, -4, 4, 12):   # torches on poles
        cyl('torch_pole', 0.05, 2.4, (rx + x, ry - 1.0, 1.2), M['walnut']); cyl('torch_head', 0.1, 0.25, (rx + x, ry - 1.0, 2.5), M['iron'], r2=0.14); sph('torch_fire', 0.12, (rx + x, ry - 1.0, 2.72), M['flame'], (1, 1, 1.8)); light(P, 'POINT', (rx + x, ry - 1.0, 2.8), 70, WARM, 0.1)
    for (x, y) in ((-6.5, -3.0), (-5.6, -3.4), (7.0, -2.6)): imp('wine_barrel_01', (rx + x, ry + y, 0), random.uniform(0, 3), 1.0)
    imp('wooden_bucket_01', (rx + 5.6, ry - 1.6, 0), 0, 1.0); imp('wooden_lantern_01', (rx - 2.2, ry - 0.8, 0), 0, 1.2); light(P, 'POINT', (rx - 2.2, ry - 0.8, 0.4), 20, WARM, 0.05)
    box('steps', (2.4, 2.6, 0.2), (rx - 8, ry + 1.1, -0.6), M['oldstone'], 0.02, (R(-28), 0, 0))
    light(P, 'SUN', (rx, ry, 30), 1.2, MOON, R(1.5), (R(40), 0, R(160))); light(P, 'AREA', (rx, ry - 8, 5), 250, WARM, 8, Vector((rx, ry, 0)))
    A['quay'] = Vector((rx, ry - 2, 0)); A['bank'] = Vector((rx, ry + 62, 6))
    # ================= CELL =================
    P = 'CELL'; ex, ey = ZONES[P]
    box('cell_floor', (5, 5, 0.2), (ex, ey, -0.1), M['cfloor'], 0)
    for s in (-1, 1): box('cell_wall', (0.4, 5, 3.4), (ex + s * 2.4, ey, 1.7), M['brick'], 0)
    box('cell_back_l', (1.9, 0.4, 3.4), (ex - 1.35, ey + 2.4, 1.7), M['brick'], 0); box('cell_back_r', (1.9, 0.4, 3.4), (ex + 1.35, ey + 2.4, 1.7), M['brick'], 0); box('cell_back_lo', (0.8, 0.4, 2.0), (ex, ey + 2.4, 1.0), M['brick'], 0); box('cell_back_hi', (0.8, 0.4, 0.8), (ex, ey + 2.4, 3.0), M['brick'], 0)
    for k in range(4): cyl('cell_bar', 0.02, 0.6, (ex - 0.3 + k * 0.2, ey + 2.4, 2.3), M['iron'])
    box('cell_ceiling', (5, 5, 0.2), (ex, ey, 3.5), M['brick'], 0)
    imp('large_iron_gate', (ex, ey - 2.2, 0), 0, 1.05)
    box('straw', (1.6, 1.0, 0.08), (ex + 1.2, ey + 1.4, 0.04), M['straw'], 0.03); imp('wooden_stool_01', (ex - 1.4, ey + 1.2, 0), 0.4, 1.0); imp('wooden_bucket_01', (ex - 1.8, ey + 1.9, 0), 0, 0.9)
    candle(P, ex - 1.4, ey + 1.2, 0.44, 0.15, 0.03, 6.0)
    light(P, 'AREA', (ex, ey + 3.4, 2.4), 260, MOON, 0.5, Vector((ex, ey - 0.5, 0))); light(P, 'AREA', (ex - 1.0, ey - 1.6, 2.2), 70, WARM, 1.0, Vector((ex, ey + 1, 0.8)))
    A['cell'] = Vector((ex, ey + 0.4, 0))
    return M
