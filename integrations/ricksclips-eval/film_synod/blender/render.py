"""Per-frame Blender renderer for the Synod Short (locked premium look).
python render.py --sheet               mid frame of every shot, small + fast -> review/sheet_cells/
python render.py --frames 0-1779       final frames -> out/frames/f_XXXX.jpg (skips frames already on disk)
options: --pct 100 --spp 20 --shots s05,s09"""
import bpy, sys, os, json, math, time, importlib.util
from mathutils import Vector, Matrix
bpy.ops.wm.read_factory_settings(use_empty=True)
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..'); sys.path.insert(0, HERE)
spec = importlib.util.spec_from_file_location('plan', os.path.join(ROOT, 'plan.py')); PL = importlib.util.module_from_spec(spec); spec.loader.exec_module(PL)
import world
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
def opt(k, d=None): return args[args.index(k) + 1] if k in args else d
SHEET = '--sheet' in args; PCT = int(opt('--pct', 25 if SHEET else 100)); SPP = int(opt('--spp', 10 if SHEET else 20)); ONLY = opt('--shots')
sc = bpy.context.scene; M = world.build()
# ---------- timing ----------
WJ = json.load(open(os.path.join(ROOT, 'voice/words.json'))); WORDS = WJ['words']
def cue(c):
    w, n, line = c; k = -1
    for x in WORDS:
        if x['line'] == line and x['w'].lower() == w.lower().strip("'"):
            k += 1
            if k == n: return x['s']
        elif x['line'] == line and x['w'].lower().replace("'", '') == w.lower().replace("'", ''):
            k += 1
            if k == n: return x['s']
    raise SystemExit(f'cue not found {c}')
SH = PL.SHOTS; END = WORDS[-1]['e'] + PL.TAIL
for i, s in enumerate(SH): s['t0'] = 0.0 if i == 0 else cue(s['from']) - 0.06
for i, s in enumerate(SH): s['t1'] = SH[i + 1]['t0'] if i + 1 < len(SH) else END
for s in SH:
    for a in s['acts']: a['t'] = cue(a['at']) if a.get('at') else s['t0']
NF = int(round(END * PL.FPS))
json.dump({'fps': PL.FPS, 'frames': NF, 'end': END, 'shots': [{k: s[k] for k in ('id', 'move', 'place', 't0', 't1')} for s in SH]}, open(os.path.join(ROOT, 'review/shots.json'), 'w'), indent=1)
# ---------- world shader per place ----------
w = bpy.data.worlds.new('w'); sc.world = w; nt = w.node_tree; bg = nt.nodes.get('Background'); env = nt.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(os.path.join(world.HERE, 'assets/hdr/rogland_clear_night.hdr'))
mx = nt.nodes.new('ShaderNodeMixRGB'); mx.blend_type = 'MULTIPLY'; mx.inputs['Fac'].default_value = 1; mx.inputs['Color2'].default_value = (0.5, 0.6, 1.0, 1); nt.links.new(env.outputs['Color'], mx.inputs['Color1']); nt.links.new(mx.outputs[0], bg.inputs[0])
def set_world(place): bg.inputs[1].default_value = 0.6 if place == 'RIVER' else 0.02
# ---------- cards ----------
IDX = json.load(open(os.path.join(ROOT, 'scene/cards/index.json'))); CARD = IDX['CARD']
IMG = {}
def img(key, nrm=False):
    k = key + ('_nrm' if nrm else '')
    if k not in IMG:
        IMG[k] = bpy.data.images.load(os.path.join(ROOT, 'cards_png', k + '.png'))
        if nrm: IMG[k].colorspace_settings.name = 'Non-Color'
    return IMG[k]
CARDS = {}
def make_card(who):
    hM = PL.CAST[who]; px = IDX['metrics'][who]['px']; mpp = hM / px; wd, ht = CARD['W'] * mpp, CARD['H'] * mpp; y0 = -(CARD['H'] - CARD['GY']) * mpp
    me = bpy.data.meshes.new('card_' + who); me.from_pydata([(-wd / 2, y0, 0), (wd / 2, y0, 0), (wd / 2, y0 + ht, 0), (-wd / 2, y0 + ht, 0)], [], [(0, 1, 2, 3)]); me.uv_layers.new(name='uv')
    for i, uv in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]): me.uv_layers[0].data[i].uv = uv
    ob = bpy.data.objects.new('card_' + who, me); sc.collection.objects.link(ob)
    m, nt_, b = world.mat('cardm_' + who); tc = nt_.nodes.new('ShaderNodeTexImage'); tn = nt_.nodes.new('ShaderNodeTexImage'); nm = nt_.nodes.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = 1.0
    gm = nt_.nodes.new('ShaderNodeGamma'); gm.inputs['Gamma'].default_value = 1.5; nt_.links.new(tc.outputs['Color'], gm.inputs['Color']); col = gm.outputs[0]
    if who in PL.TINT:
        t_ = nt_.nodes.new('ShaderNodeMixRGB'); t_.blend_type = 'MULTIPLY'; t_.inputs['Fac'].default_value = 1; t_.inputs['Color2'].default_value = PL.TINT[who] + (1,); nt_.links.new(col, t_.inputs['Color1']); col = t_.outputs[0]
    nt_.links.new(col, b.inputs['Base Color']); nt_.links.new(col, b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 0.03
    nt_.links.new(tc.outputs['Alpha'], b.inputs['Alpha']); nt_.links.new(tn.outputs['Color'], nm.inputs['Color']); nt_.links.new(nm.outputs[0], b.inputs['Normal']); b.inputs['Roughness'].default_value = 0.55; b.inputs['Specular IOR Level'].default_value = 0.25
    me.materials.append(m); CARDS[who] = dict(ob=ob, tc=tc, tn=tn, mpp=mpp, px=px, key=None); return CARDS[who]
for who in PL.CAST: make_card(who)
# ---------- camera ----------
bpy.ops.object.camera_add(); CAM = bpy.context.object; sc.camera = CAM; CAM.data.sensor_fit = 'VERTICAL'; CAM.data.sensor_height = 36; CAM.data.dof.use_dof = True
def sm(u): u = min(1, max(0, u)); return u * u * u * (u * (u * 6 - 15) + 10)
def lerp(a, b, u): return [a[i] + (b[i] - a[i]) * u for i in range(len(a))] if isinstance(a, (list, tuple)) else a + (b - a) * u
def nz(t, k): return math.sin(t * 1.7 + k * 3.1) * 0.6 + math.sin(t * 3.3 + k * 1.7) * 0.4
SPEAK = {x['line'] for x in WORDS} and [x for x in WORDS]
def speaking(t):
    for x in WORDS:
        if x['s'] <= t <= x['e']: return x
    return None
VIS = ['AI', 'E', 'O', 'MBP', 'FV', 'E', 'AI', 'O']
def frame_state(f):
    t = f / PL.FPS; shot = next(s for s in SH if s['t0'] <= t < s['t1'] or s is SH[-1]); u = (t - shot['t0']) / max(0.1, shot['t1'] - shot['t0']); e = sm(u)
    k0, k1 = shot['cam']; pos = lerp(k0['pos'], k1['pos'], e); aim = lerp(k0['aim'], k1['aim'], e); lens = lerp(k0['lens'], k1['lens'], e)
    if shot.get('hand'):
        h = shot['hand']; pos = [pos[0] + nz(t, 1) * 0.03 * h, pos[1] + nz(t, 2) * 0.02 * h, pos[2] + nz(t, 3) * 0.025 * h]; aim = [aim[0] + nz(t, 4) * 0.05 * h, aim[1], aim[2] + nz(t, 5) * 0.04 * h]
    return t, shot, u, pos, aim, lens
def place_cards(t, shot, campos):
    on = {}
    for a in shot['acts']:
        if a['t'] <= t + 1e-6: on[a['who']] = a
    for who, c in CARDS.items():
        a = on.get(who); c['ob'].hide_render = a is None
        if a is None: continue
        key = a['state']
        if a.get('cycle'): key = a['cycle'][int((t - a['t']) * a.get('rate', 7)) % len(a['cycle'])]
        st = PL.STATES[key]
        if st.get('talk'):
            x = speaking(t); line_ok = (PL.SPEAKERS.get(x['line']) == who) if x else False
            if who == 'deacon' and x and x['line'] == 'l08': line_ok = True
            key = key + '@' + (VIS[int(t * 12) % len(VIS)] if (x and line_ok) else 'rest')
        elif st.get('blink'):
            ph = (hash(who) % 97) / 97 * 3.7
            if ((t + ph) % 3.7) < 0.13: key = key + '@blink'
        if c['key'] != key: c['tc'].image = img(key); c['tn'].image = img(key, True); c['key'] = key
        p = Vector(a['pos'])
        if a.get('to'):
            uu = sm((t - a['t']) / max(0.1, shot['t1'] - a['t'])); p = p.lerp(Vector(a['to']), uu)
            if a.get('arc'): p.z += a['arc'] * 4 * uu * (1 - uu)
        d = Vector(campos) - p; yaw = math.atan2(d.x, -d.y)
        roll = math.radians(a.get('rot', 0)); cy = (c['px'] * c['mpp'] / 2) if a.get('rot') else 0
        c['ob'].matrix_world = Matrix.Translation(p) @ Matrix.Rotation(yaw, 4, 'Z') @ Matrix.Rotation(roll, 4, 'Y') @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Translation((0, -cy, 0))
def focus_point(shot):
    f = shot['focus']
    for a in shot['acts']:
        if a['who'] == f: p = Vector(a.get('to') or a['pos']); return p + Vector((0, 0, 1.4 if not a.get('rot') else 0.2))
    return world.A.get(f, Vector(shot['cam'][1]['aim']))
LID = world.A['lid']; LID0 = (Vector((world.ZONES['CRYPT'][0], world.ZONES['CRYPT'][1] + 1.6, 0.98)), 0.0); LID1 = (Vector(LID.location), LID.rotation_euler.z)
def setup_frame(f):
    t, shot, u, pos, aim, lens = frame_state(f)
    CAM.location = pos; CAM.rotation_euler = (Vector(aim) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); CAM.data.lens = lens
    fp = focus_point(shot); dist = (fp - Vector(pos)).length
    if shot.get('rack'):
        r = shot['rack']; dist = r[0][1]
        for i in range(1, len(r)):
            if u >= r[i - 1][0]: dist = lerp(r[i - 1][1], r[i][1], sm((u - r[i - 1][0]) / max(1e-3, r[i][0] - r[i - 1][0])))
    CAM.data.dof.focus_distance = dist; CAM.data.dof.aperture_fstop = 2.2 if shot.get('macro') else 4.0
    place_cards(t, shot, pos)
    for pl, ls in world.LIGHTS.items():
        for l in ls: l.data.energy = l['energy0'] if pl == shot['place'] else 0.0
    set_world(shot['place'])
    if 'lid' in shot: v = lerp(shot['lid'][0], shot['lid'][1], sm(u)); LID.location = LID0[0].lerp(LID1[0], v); LID.rotation_euler.z = lerp(LID0[1], LID1[1], v)
    return shot
# ---------- render settings ----------
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.04
sc.cycles.max_bounces = 3; sc.cycles.diffuse_bounces = 2; sc.cycles.glossy_bounces = 2; sc.cycles.transmission_bounces = 2; sc.cycles.volume_bounces = 0; sc.cycles.caustics_reflective = False; sc.cycles.caustics_refractive = False; sc.cycles.blur_glossy = 1.0
sc.render.use_persistent_data = True; sc.render.resolution_x = PL.W; sc.render.resolution_y = PL.H; sc.render.resolution_percentage = PCT
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = 0.9
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 95
if SHEET:
    out = os.path.join(ROOT, 'review/sheet_cells'); os.makedirs(out, exist_ok=True)
    for s in SH:
        if ONLY and s['id'] not in ONLY.split(','): continue
        f = int(round((s['t0'] + (s['t1'] - s['t0']) * float(opt('--at', 0.55))) * PL.FPS)); setup_frame(f); sc.render.filepath = os.path.join(out, f"{s['id']}.jpg"); t0 = time.time(); bpy.ops.render.render(write_still=True); print('SHEET', s['id'], f, round(time.time() - t0, 1), flush=True)
else:
    a0, a1 = (int(x) for x in opt('--frames', f'0-{NF - 1}').split('-')); out = os.path.join(ROOT, 'out/frames'); os.makedirs(out, exist_ok=True); n = 0; T0 = time.time()
    for f in range(a0, min(a1, NF - 1) + 1):
        fn = os.path.join(out, f'f_{f:04d}.jpg')
        if os.path.exists(fn) and os.path.getsize(fn) > 1000: continue
        setup_frame(f); sc.render.filepath = fn; bpy.ops.render.render(write_still=True); n += 1
        print(f'FRAME {f}/{NF - 1}  {(time.time() - T0) / n:.1f} s/frame', flush=True)
    print('RENDER DONE', flush=True)
