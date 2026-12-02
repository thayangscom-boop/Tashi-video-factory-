"""Download CC0 assets from Poly Haven (polyhaven.com, CC0 1.0: no attribution required) into assets/.
Textures: diffuse, GL normal, roughness at RES. Models: glTF at RES with their textures. HDRIs: .hdr at 1k."""
import json, os, sys, urllib.request
op = urllib.request.build_opener(); op.addheaders = [('User-Agent', 'asset-fetch/1.0')]; urllib.request.install_opener(op)
RES = '1k'
TEX = ['herringbone_parquet', 'black_walnut_veneer_01', 'dark_paneled_wood', 'velour_velvet', 'brown_leather', 'painted_plaster_wall', 'quatrefoil_jacquard_fabric', 'white_plaster_02', 'marble_01']
MOD = ['wooden_bookshelf_worn', 'book_encyclopedia_set_01', 'decorative_book_set_01', 'mantel_clock_01', 'vintage_oil_lamp', 'brass_candleholders', 'fancy_picture_frame_01', 'ornate_mirror_01',
       'dining_chair_02', 'vintage_suitcase', 'vintage_grandfather_clock_01', 'magnifying_glass_01', 'vintage_pocket_watch', 'potted_plant_02', 'antique_ceramic_vase_01', 'lantern_chandelier_01', 'brass_vase_01', 'Rockingchair_01',
       'tea_set_01', 'hanging_picture_frame_01', 'hanging_picture_frame_02', 'hanging_picture_frame_03', 'fancy_picture_frame_02', 'standing_picture_frame_01', 'vintage_cabinet_01', 'side_table_01',
       'wine_bottles_01', 'wooden_candlestick', 'ceramic_vase_02', 'carved_wooden_plate', 'vintage_wooden_drawer_01', 'office_notepads', 'vintage_lighter', 'brass_vase_03', 'potted_plant_04', 'gothic_coffee_table']
HDR = ['evening_road_01_puresky', 'cobblestone_street_night']
def get(url, path):
    if os.path.exists(path): return
    os.makedirs(os.path.dirname(path), exist_ok=True); urllib.request.urlretrieve(url, path)
def files(a): return json.load(urllib.request.urlopen(f'https://api.polyhaven.com/files/{a}'))
for a in TEX:
    f = files(a)
    for k, n in (('Diffuse', 'diff'), ('nor_gl', 'nor'), ('Rough', 'rough')):
        try: get(f[k][RES]['jpg']['url'], f'assets/tex/{a}/{n}.jpg')
        except KeyError: print('missing', a, k)
    print('tex', a)
for a in MOD:
    try:
        g = files(a)['gltf'][RES]['gltf']; get(g['url'], f'assets/mod/{a}/{a}.gltf')
        for rel, v in g.get('include', {}).items(): get(v['url'], f'assets/mod/{a}/{rel}')
        print('mod', a)
    except Exception as e: print('fail', a, e)
TEX2 = ['herringbone_parquet', 'black_walnut_veneer_01', 'dark_paneled_wood', 'quatrefoil_jacquard_fabric', 'white_plaster_02', 'velour_velvet']
for a in TEX2:
    f = files(a)
    for k, n in (('Diffuse', 'diff'), ('nor_gl', 'nor'), ('Rough', 'rough')): get(f[k]['2k']['jpg']['url'], f'assets/tex2k/{a}/{n}.jpg')
    print('tex2k', a)
for a in HDR:
    try: r = '2k' if 'night' in a else '1k'; get(files(a)['hdri'][r]['hdr']['url'], f'assets/hdr/{a}.hdr'); print('hdr', a)
    except Exception as e: print('fail', a, e)
