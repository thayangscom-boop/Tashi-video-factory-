"""Quick look at each set: python test_sets.py <outdir> [spp] [pct]"""
import bpy, sys, os, time
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import world
M = world.build()
import os as _o
if _o.environ.get('NOHAZE'): bpy.data.objects['haze_basilica'].hide_render = True; sc = bpy.context.scene
w = bpy.data.worlds.new('w'); sc.world = w; bg = w.node_tree.nodes.get('Background'); bg.inputs[0].default_value = (0.01, 0.012, 0.02, 1)
bpy.ops.object.camera_add(); cam = bpy.context.object; sc.camera = cam; cam.data.sensor_fit = 'VERTICAL'; cam.data.sensor_height = 36
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(sys.argv[2]) if len(sys.argv) > 2 else 16; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 3; sc.cycles.diffuse_bounces = 2; sc.cycles.glossy_bounces = 2; sc.cycles.transmission_bounces = 2; sc.cycles.caustics_reflective = False; sc.cycles.caustics_refractive = False; sc.cycles.blur_glossy = 1.0; sc.cycles.volume_bounces = 0
sc.render.resolution_x = 1080; sc.render.resolution_y = 1920; sc.render.resolution_percentage = int(sys.argv[3]) if len(sys.argv) > 3 else 25
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = 0.9
sc.render.use_persistent_data = True; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.04
VIEWS = {'basilica_wide': ((0, -12, 3.2), (0, 8, 3.0), 20), 'throne': ((1.6, 5.0, 1.7), (0, 9.0, 2.1), 30), 'crypt': ((62.2, -2.6, 1.6), (60, 1.6, 0.8), 24),
         'river': ((-6, 83, 1.8), (6, 100, 1.5), 22), 'cell': ((-60.6, -1.4, 1.5), (-60, 1.5, 1.2), 22), 'desk': ((-6.2, -7.6, 1.6), (-7.4, -6.0, 0.9), 28)}
only = sys.argv[4].split(',') if len(sys.argv) > 4 else list(VIEWS)
for k in only:
    p, a, lens = VIEWS[k]; cam.location = p; cam.rotation_euler = (Vector(a) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = lens
    sc.render.filepath = os.path.join(sys.argv[1], k + '.png'); t = time.time(); bpy.ops.render.render(write_still=True); print('VIEW', k, round(time.time() - t, 1))
