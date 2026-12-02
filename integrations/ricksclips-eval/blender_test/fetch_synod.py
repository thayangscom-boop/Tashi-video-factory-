"""Extra CC0 assets (Poly Haven) for the Cadaver Synod Short, into the shared assets/ folder."""
import json, os, urllib.request
op = urllib.request.build_opener(); op.addheaders = [('User-Agent', 'asset-fetch/1.0')]; urllib.request.install_opener(op)
def get(url, path):
    if os.path.exists(path): return
    os.makedirs(os.path.dirname(path), exist_ok=True); urllib.request.urlretrieve(url, path)
files = lambda a: json.load(urllib.request.urlopen(f'https://api.polyhaven.com/files/{a}'))
for a in ['marble_mosaic_tiles', 'old_mosaic_floor', 'white_sandstone_bricks', 'marble_01', 'castle_brick_07', 'stone_wall', 'cobblestone_floor_09', 'monastery_stone_floor', 'medieval_wall_01', 'velour_velvet', 'old_stone_wall']:
    f = files(a)
    for k, n in (('Diffuse', 'diff'), ('nor_gl', 'nor'), ('Rough', 'rough')): get(f[k]['2k']['jpg']['url'], f'assets/tex2k/{a}/{n}.jpg')
    print('tex', a)
for a in ['gothic_statue', 'marble_bust_01', 'treasure_chest', 'wooden_lantern_01', 'brass_diya_lantern', 'large_iron_gate', 'wooden_bucket_01', 'barrel_03', 'wooden_stool_01', 'painted_wooden_bench', 'wine_barrel_01']:
    try:
        g = files(a)['gltf']['1k']['gltf']; get(g['url'], f'assets/mod/{a}/{a}.gltf')
        for rel, v in g.get('include', {}).items(): get(v['url'], f'assets/mod/{a}/{rel}')
        print('mod', a)
    except Exception as e: print('fail', a, e)
get(files('rogland_clear_night')['hdri']['2k']['hdr']['url'], 'assets/hdr/rogland_clear_night.hdr'); print('hdr ok')
