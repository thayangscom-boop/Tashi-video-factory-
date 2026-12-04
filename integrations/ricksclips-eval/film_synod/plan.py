"""The Cadaver Synod: 9:16 Short in the locked Blender premium look. Shot plan (Blender coordinates, z up).
Facts (sources in deliver/PUBLISH.md): January 897, Lateran basilica, Rome; the dead pope exhumed, dressed, propped on a throne;
a deacon answered for him; guilty; the three blessing fingers cut off; body thrown in the Tiber, later recovered; the pope who held the trial
was imprisoned and strangled the same year; later synods annulled it, reburied the body and banned trials of the dead."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
FPS, W, H, TAIL = 30, 720, 1280, 2.2
CAST = {'pope': 1.82, 'dead': 1.66, 'deadplain': 1.66, 'deacon': 1.6, 'bishop1': 1.76, 'bishop2': 1.8, 'bishop3': 1.84, 'digger1': 1.86, 'digger2': 1.74,
        'crowd1': 1.78, 'crowd2': 1.62, 'crowd3': 1.25, 'fisher': 1.76}
SPEAKERS = {'l07': 'pope'}
TINT = {'dead': (0.78, 0.9, 0.74), 'deadplain': (0.8, 0.9, 0.76)}   # the corpse is a sickly grey-green
STATES = {}
def S(who, pose, face, **o):
    key = '_'.join(x for x in [who, pose, face.replace('k:', ''), o.get('view', ''), 't' if o.get('talk') else '', 'L' if o.get('dir') == -1 else ''] if x)
    st = {'who': who, 'pose': pose, 'face': face, **o}
    if not o.get('talk') and not o.get('view'): st['blink'] = True
    STATES[key] = st; return key
def a(who, pose, face, pos, at=None, to=None, arc=0.0, rot=0.0, **o):
    d = {'who': who, 'state': S(who, pose, face, **o), 'pos': list(pos)}
    if at: d['at'] = at
    if to: d['to'] = list(to)
    if arc: d['arc'] = arc
    if rot: d['rot'] = rot
    return d
def walk(who, face, pos, to, rate=7, **o): d = a(who, 'walk0', face, pos, to=to, **o); d['cycle'] = [S(who, 'walk0', face, **o), S(who, 'walk1', face, **o)]; d['rate'] = rate; STATES[d['cycle'][0]].pop('blink', None); STATES[d['cycle'][1]].pop('blink', None); return d
def C(p0, a0, p1, a1, l0=26, l1=None): return [{'t': 0, 'pos': list(p0), 'aim': list(a0), 'lens': l0}, {'t': 1, 'pos': list(p1), 'aim': list(a1), 'lens': l1 or l0}]
def sh(id, move, frm, place, cam, focus, acts=(), **x): return {'id': id, 'move': move, 'from': frm, 'place': place, 'cam': cam, 'focus': focus, 'acts': list(acts), **x}
# ---- positions ----
TH = (0, 8.85, 1.02); POPE = (-1.3, 6.4, 0); DEAC = (0.98, 9.3, 0.9); LIE = (0.0, 8.0, 0.9)
BR = [(3.0, 2.4, 0), (3.0, 4.3, 0), (3.0, 6.2, 0)]; BL = [(-3.0, 2.4, 0), (-3.0, 4.3, 0)]
def corpse(face='ko'): return a('dead', 'sit_chair', face, TH, view='side', dir=-1)
def bishops(f=('disgust', 'sus', 'sick'), pose='sit_chair'): return [a('bishop1', pose, f[0], BR[2], view='side', dir=-1), a('bishop2', pose, f[1], BL[1], view='side'), a('bishop3', pose, f[2], BR[1], view='side', dir=-1)]
CX, CY = 60, 0; RX, RY = 0, 90; EX, EY = -60, 0
diggers_crypt = [a('digger1', 'push', 'strain', (CX - 0.55, CY + 0.85, 0)), a('digger2', 'push', 'strain', (CX + 0.75, CY + 0.9, 0))]
SHOTS = [
  # l01 hook
  sh('s01', 'dolly in', ['He', 0, 'l01'], 'CRYPT', C((CX + 2.6, CY - 2.6, 1.5), (CX + 0.1, CY + 1.2, 0.95), (CX + 1.9, CY - 1.6, 1.4), (CX + 0.1, CY + 1.2, 0.95), 24), 'pope',
     [*diggers_crypt, a('pope', 'hold_up', 'evil', (CX + 1.6, CY + 0.3, 0), dir=-1)], lid=(0.0, 0.5)),
  sh('s02', 'low-angle tracking', ['dressed', 0, 'l01'], 'BASILICA', C((0.9, 6.3, 0.95), (0, 9.0, 2.0), (0.55, 6.9, 1.05), (0, 9.0, 2.05), 26), 'dead', [corpse('ko'), *bishops()]),
  sh('s03', 'over-the-shoulder tracking', ['put', 0, 'l01'], 'BASILICA', C((-0.55, 3.9, 1.95), (0.0, 8.85, 1.6), (-0.45, 4.3, 1.9), (0.0, 8.85, 1.65), 30), 'dead',
     [corpse('ko'), a('pope', 'point_out', 'rage', POPE, view='back')]),
  # l02 context
  sh('s04', 'aerial drone tracking', ['You', 0, 'l02'], 'BASILICA', C((0.3, -17, 7.4), (0, 8, 2.2), (0.1, -12.5, 6.0), (0, 8, 2.4), 20), 'throne',
     [corpse('ko'), *bishops(('sus', 'sus', 'disgust')), a('pope', 'hands_hips', 'evil', POPE), a('bishop2', 'sit_chair', 'sus', BL[0], view='side')]),
  sh('s05', 'dolly in', ['new', 0, 'l02'], 'BASILICA', C((-0.2, 3.4, 1.6), (-1.3, 6.4, 1.5), (-0.5, 4.1, 1.6), (-1.3, 6.4, 1.5), 30), 'pope', [a('pope', 'hands_hips', 'rage', POPE)]),
  # l03
  sh('s06', 'rack focus', ['The', 0, 'l03'], 'BASILICA', C((0.45, 7.05, 1.8), (0, 8.85, 1.95), (0.4, 7.25, 1.8), (0, 8.85, 1.97), 40), 'dead', [corpse('ko')], rack=[(0, 0.6), (0.35, 0.6), (0.8, 1.9)], macro=True),
  sh('s07', 'dolly zoom', ["That's", 0, 'l03'], 'BASILICA', C((-0.85, 4.4, 1.6), (-1.3, 6.4, 1.55), (-0.3, 2.6, 1.6), (-1.3, 6.4, 1.55), 30, 44), 'pope', [a('pope', 'hands_hips', 'evil', POPE)]),
  # l04
  sh('s08', 'side tracking', ['So', 0, 'l04'], 'CRYPT', C((CX - 2.2, CY - 1.7, 1.3), (CX - 0.2, CY + 1.4, 0.8), (CX - 0.9, CY - 2.0, 1.3), (CX + 0.4, CY + 1.4, 0.8), 24), 'digger1',
     [a('digger1', 'heave', 'strain', (CX - 0.55, CY + 0.85, 0)), a('digger2', 'reach_up', 'disgust', (CX + 0.75, CY + 0.9, 0)), a('pope', 'point_out', 'evil', (CX + 1.7, CY + 0.2, 0), dir=-1)], lid=(0.5, 1.0)),
  sh('s09', 'side tracking', ['dragged', 0, 'l04'], 'BASILICA', C((3.4, -5.0, 1.35), (0, -3.0, 1.2), (3.4, -1.0, 1.35), (0, 1.0, 1.2), 26), 'dead',
     [walk('digger1', 'strain', (-0.65, -4.6, 0), (-0.65, 0.8, 0), 6), walk('digger2', 'sick', (0.7, -4.3, 0), (0.7, 1.1, 0), 6), a('deadplain', 'stand', 'ko', (0.0, -4.45, 0.95), rot=90, to=(0.0, 0.95, 0.95))]),
  sh('s10', 'crane down', ['propped', 0, 'l04'], 'BASILICA', C((1.5, 5.6, 3.2), (0, 9.0, 1.6), (1.25, 6.25, 1.9), (0, 9.0, 1.7), 26), 'dead',
     [corpse('ko'), a('digger1', 'push', 'strain', (-0.95, 8.55, 0.9)), a('digger2', 'dust', 'sick', (1.0, 8.5, 0.9))]),
  sh('s11', 'macro product tracking', ["He's", 0, 'l04b'], 'BASILICA', C((0.2, 7.85, 2.12), (0, 8.85, 2.1), (0.12, 8.1, 2.12), (0, 8.85, 2.12), 45), 'dead', [corpse('ko')], macro=True),
  # l05
  sh('s12', 'crane up', ['ground', 0, 'l04b'], 'BASILICA', C((0.3, 6.5, 1.0), (0, 9.0, 1.7), (0.4, 6.2, 2.5), (0, 9.0, 2.3), 26), 'dead', [corpse('ko'), a('deacon', 'hand_mouth', 'eek', DEAC)]),
  sh('s13', 'side tracking', ['Nobody', 0, 'l05'], 'BASILICA', C((1.0, 3.0, 1.2), (3.0, 4.4, 0.95), (1.0, 4.6, 1.2), (3.0, 5.8, 0.95), 28), 'bishop1',
     [a('bishop1', 'hand_mouth', 'sick', BR[2]), a('bishop3', 'flinch', 'disgust', BR[1]), a('bishop2', 'sit_chair', 'sus', (3.0, 0.5, 0), view='side', dir=-1)]),
  # l06
  sh('s14', 'front tracking', ['Then', 0, 'l06'], 'BASILICA', C((0, -3.2, 2.2), (0, 7.0, 1.6), (0, -1.5, 2.0), (0, 7.0, 1.6), 22), 'pope',
     [corpse('ko'), *bishops(('sus', 'sus', 'sus')), a('pope', 'point_out', 'rage', POPE), a('bishop2', 'sit_chair', 'sus', BL[0], view='side')]),
  sh('s15', 'handheld', ['screams', 0, 'l06'], 'BASILICA', C((-0.1, 4.3, 1.5), (-1.3, 6.4, 1.55), (-0.15, 4.4, 1.5), (-1.3, 6.4, 1.55), 28), 'pope', [a('pope', 'point_out', 'rage', POPE)], hand=0.6),
  # l07 the quote (pope lip-syncs)
  sh('s16', 'dolly in', ['You', 0, 'l07'], 'BASILICA', C((-0.5, 3.6, 1.6), (-1.3, 6.4, 1.55), (-0.75, 4.3, 1.6), (-1.3, 6.4, 1.57), 30), 'pope', [a('pope', 'point_out', 'rage', POPE, talk=True)]),
  sh('s17', 'over-the-shoulder tracking', ['You', 1, 'l07'], 'BASILICA', C((-0.65, 4.0, 1.95), (0.0, 8.85, 1.6), (-0.5, 4.45, 1.9), (0.0, 8.85, 1.65), 30), 'dead', [corpse('ko'), a('pope', 'point_out', 'rage', POPE, view='back')]),
  # l08
  sh('s18', 'dolly zoom', ['The', 0, 'l08'], 'BASILICA', C((0, 7.7, 1.95), (0, 8.85, 1.95), (0, 6.5, 1.95), (0, 8.85, 1.95), 40, 26), 'dead', [corpse('ko')]),
  sh('s19', 'dolly in', ['so', 0, 'l08'], 'BASILICA', C((0.55, 7.15, 1.6), (0.98, 9.3, 1.4), (0.72, 7.6, 1.55), (0.98, 9.3, 1.45), 34), 'deacon',
     [corpse('ko'), a('deacon', 'hand_mouth', 'terrified', DEAC), a('deacon', 'hand_mouth', 'eek', DEAC, at=['answers', 0, 'l08'], talk=True)]),
  # l09
  sh('s20', 'side tracking', ["It's", 0, 'l09'], 'BASILICA', C((0.6, 3.6, 1.7), (-0.3, 8.0, 1.45), (0.9, 4.4, 1.7), (-0.3, 8.0, 1.45), 24), 'pope',
     [corpse('ko'), a('pope', 'point_out', 'rage', POPE), a('deacon', 'flinch', 'terrified', DEAC)]),
  sh('s21', 'dolly in', ['At', 0, 'l09'], 'BASILICA', C((-1.6, 2.9, 1.25), (-3.0, 4.3, 1.1), (-2.0, 3.5, 1.2), (-3.0, 4.3, 1.1), 32), 'bishop2', [a('bishop2', 'hand_mouth', 'awkward', BL[1]), a('bishop1', 'sit_chair', 'bruh', BL[0], view='side')]),
  # l10
  sh('s22', 'crane down', ['Guilty', 0, 'l10'], 'BASILICA', C((-0.8, 3.4, 3.0), (-1.3, 6.4, 1.5), (-0.7, 4.0, 1.7), (-1.3, 6.4, 1.5), 26), 'pope', [a('pope', 'point_up', 'evil', POPE)]),
  sh('s23', 'crane up', ['On', 0, 'l10'], 'BASILICA', C((0, 2.6, 1.2), (0, 9.0, 1.6), (0, 1.2, 4.2), (0, 9.0, 2.0), 22), 'throne',
     [corpse('ko'), a('pope', 'point_up', 'evil', POPE), *bishops(('jawdrop', 'eek', 'awkward'))]),
  # l11 stripped, three fingers
  sh('s24', 'front tracking', ['So', 0, 'l11'], 'BASILICA', C((0.8, 6.2, 1.25), (0, 8.4, 1.0), (0.45, 6.8, 1.2), (0, 8.4, 1.0), 26), 'deadplain',
     [a('deadplain', 'stand', 'ko', LIE, rot=90), a('digger2', 'hold_up', 'smug', (1.2, 8.6, 0.9)), a('pope', 'hands_hips', 'evil', (-1.1, 8.2, 0.9))]),
  sh('s25', 'handheld', ['three', 0, 'l11'], 'BASILICA', C((-1.4, 1.5, 1.3), (-3.0, 2.4, 1.1), (-1.5, 1.7, 1.3), (-3.0, 2.4, 1.1), 30), 'bishop3',
     [a('bishop3', 'hand_mouth', 'sick', BL[0]), a('bishop2', 'flinch', 'disgust', BL[1])], hand=0.5),
  # l12 the river
  sh('s26', 'low-angle tracking', ['and', 0, 'l12'], 'RIVER', C((RX - 4.6, RY - 3.6, 0.9), (RX + 0.5, RY + 1.5, 0.2), (RX - 3.6, RY - 3.2, 1.0), (RX + 0.8, RY + 1.5, 0.0), 24), 'deadplain',
     [a('digger1', 'push', 'evil', (RX - 0.7, RY - 1.4, 0)), a('digger2', 'heave', 'strain', (RX + 0.6, RY - 1.3, 0)), a('deadplain', 'stand', 'ko', (RX, RY - 1.0, 1.1), rot=90, to=(RX + 0.2, RY + 3.0, -1.3), arc=1.4)], splash=True),
  # l13
  sh('s27', 'dolly in', ['Everything', 0, 'l13'], 'BASILICA', C((-0.3, 3.7, 1.5), (-1.3, 6.4, 1.5), (-0.6, 4.3, 1.55), (-1.3, 6.4, 1.52), 28), 'pope',
     [a('pope', 'dust', 'smug', POPE), a('pope', 'cool', 'smug', POPE, at=['Cancelled', 0, 'l13'])]),
  # l13q turn question
  sh('s27a', 'orbit', ['So', 0, 'l13q'], 'BASILICA', C((1.6, 6.7, 1.6), (0, 8.85, 1.65), (0.3, 6.3, 1.6), (0, 8.85, 1.65), 26), 'dead',
     [corpse('ko'), a('deacon', 'hand_mouth', 'eek', DEAC), a('bishop1', 'sit_chair', 'sus', BR[2], view='side', dir=-1)]),
  # l13w the Well reveal: it's about power
  sh('s27b', 'aerial drone tracking', ['Well', 0, 'l13w'], 'BASILICA', C((0.3, -14.0, 7.3), (0, 8, 2.0), (0.2, -10.0, 6.2), (0, 8, 2.1), 22), 'throne',
     [corpse('ko'), *bishops(('sus', 'sus', 'disgust')), a('pope', 'point_out', 'rage', POPE), a('bishop2', 'sit_chair', 'sus', BL[0], view='side')]),
  sh('s27c', 'dolly in', ['really', 0, 'l13w'], 'BASILICA', C((-0.4, 3.8, 1.6), (-1.3, 6.4, 1.6), (-0.65, 4.4, 1.6), (-1.3, 6.4, 1.6), 30), 'pope', [a('pope', 'point_up', 'evil', POPE)]),
  sh('s27d', 'over-the-shoulder tracking', ['Declare', 0, 'l13w'], 'BASILICA', C((-0.55, 3.9, 1.95), (0.0, 8.85, 1.6), (-0.45, 4.4, 1.9), (0.0, 8.85, 1.65), 30), 'dead',
     [corpse('ko'), a('pope', 'point_out', 'rage', POPE, view='back')]),
  sh('s27e', 'front tracking', ['every', 0, 'l13w'], 'BASILICA', C((0, -5.2, 1.7), (0, 4.0, 1.4), (0, -4.2, 1.7), (0, 4.0, 1.4), 26), 'bishop3',
     [walk('bishop1', 'jawdrop', (1.3, 3.0, 0), (1.5, -1.6, 0), 8), walk('bishop2', 'sick', (-1.3, 2.4, 0), (-1.4, -2.0, 0), 8), walk('bishop3', 'sus', (0.1, 1.6, 0), (0.1, -2.6, 0), 9), a('pope', 'hands_hips', 'evil', POPE)]),
  # l14 Rome is horrified
  sh('s28', 'front tracking', ['But', 0, 'l14'], 'RIVER', C((RX, RY - 6.2, 1.45), (RX, RY - 2.0, 1.3), (RX, RY - 5.4, 1.45), (RX, RY - 2.0, 1.3), 26), 'crowd2',
     [a('crowd1', 'hand_mouth', 'terrified', (RX - 1.4, RY - 2.4, 0)), a('crowd2', 'flinch', 'wail', (RX + 0.1, RY - 2.8, 0)), a('crowd3', 'hand_mouth', 'eek', (RX + 1.4, RY - 2.2, 0)), a('fisher', 'stand', 'sus', (RX + 2.8, RY - 1.6, 0))]),
  sh('s29', 'dolly zoom', ['Rome', 0, 'l14'], 'RIVER', C((RX + 0.1, RY - 4.4, 1.35), (RX + 0.1, RY - 2.8, 1.25), (RX + 0.1, RY - 5.6, 1.35), (RX + 0.1, RY - 2.8, 1.25), 40, 26), 'crowd2', [a('crowd2', 'flinch', 'jawdrop', (RX + 0.1, RY - 2.8, 0))]),
  # l15 pulled out, miracles
  sh('s30', 'side tracking', ['The', 0, 'l15'], 'RIVER', C((RX + 6.0, RY - 3.8, 1.0), (RX + 3.0, RY - 0.6, 0.5), (RX + 5.2, RY - 3.4, 1.0), (RX + 2.6, RY - 0.6, 0.5), 26), 'fisher',
     [a('fisher', 'heave', 'strain', (RX + 2.4, RY - 1.1, 0)), a('deadplain', 'stand', 'ko', (RX + 3.4, RY + 0.7, -0.9), rot=90, to=(RX + 3.4, RY - 0.6, 0.02))]),
  sh('s31', 'crane down', ['people', 0, 'l15'], 'RIVER', C((RX + 3.2, RY - 5.6, 2.6), (RX + 3.0, RY - 1.2, 0.7), (RX + 3.0, RY - 4.8, 1.5), (RX + 3.0, RY - 1.2, 0.8), 26), 'crowd2',
     [a('deadplain', 'stand', 'ko', (RX + 3.4, RY - 0.6, 0.02), rot=90), a('crowd1', 'kneel', 'amazed', (RX + 2.0, RY - 1.9, 0)), a('crowd2', 'hand_mouth', 'starstruck', (RX + 3.4, RY - 2.3, 0)), a('crowd3', 'kneel', 'amazed', (RX + 4.6, RY - 1.8, 0)), a('fisher', 'hands_hips', 'sus', (RX + 5.6, RY - 1.4, 0))]),
  # l16 the crowd turns, prison
  sh('s32', 'rear tracking', ['Within', 0, 'l16'], 'BASILICA', C((0.2, -7.0, 1.8), (-0.6, 5.0, 1.5), (0.1, -2.6, 1.8), (-0.8, 5.0, 1.5), 24), 'pope',
     [walk('crowd1', 'rage', (-0.9, -4.0, 0), (-1.0, 3.6, 0), 9), walk('crowd2', 'rage', (0.2, -4.6, 0), (0.0, 3.0, 0), 9), walk('crowd3', 'rage', (1.0, -3.6, 0), (0.8, 3.8, 0), 10), a('pope', 'flinch', 'terrified', POPE)]),
  sh('s33', 'dolly out', ['prison', 0, 'l16'], 'CELL', C((EX + 0.6, EY - 1.2, 1.4), (EX - 1.4, EY + 1.2, 0.9), (EX + 1.0, EY - 1.6, 1.45), (EX - 1.4, EY + 1.2, 0.9), 24), 'pope', [a('pope', 'stand', 'k:sad', (EX - 0.9, EY + 1.35, 0))]),
  # l17 proper burial, the ban
  sh('s34', 'crane down', ['The', 0, 'l17'], 'CRYPT', C((CX, CY - 2.6, 2.9), (CX, CY + 1.6, 0.9), (CX, CY - 1.8, 1.7), (CX, CY + 1.6, 1.0), 24), 'bishop1',
     [a('bishop1', 'stand', 'k:sad', (CX - 1.2, CY + 0.6, 0)), a('bishop3', 'stand', 'k:sad', (CX + 1.25, CY + 0.6, 0)), a('deacon', 'hand_mouth', 'k:sad', (CX + 0.1, CY + 0.2, 0))], lid=(0.0, 0.0)),
  sh('s35', 'low-angle tracking', ['ban', 0, 'l17'], 'BASILICA', C((-0.5, 3.9, 0.8), (-1.3, 6.4, 1.75), (-0.6, 4.3, 0.9), (-1.3, 6.4, 1.75), 26), 'bishop1', [a('bishop1', 'finger_up', 'proud', POPE)]),
  sh('s36', 'crane up', ['Forever', 0, 'l17'], 'BASILICA', C((0, 1.0, 1.8), (0, 8, 2.4), (0, -4.0, 6.5), (0, 8, 2.6), 20), 'throne', [a('bishop1', 'point_up', 'proud', POPE), *[a('bishop2', 'cheer', 'k:happy', BL[0]), a('bishop3', 'cheer', 'k:happy', BR[1])]]),
  # l18 the punchline: someone wrote it down
  sh('s37', 'dolly in', ['Which', 0, 'l18'], 'BASILICA', C((-6.3, -8.0, 1.7), (-7.4, -5.8, 1.15), (-6.75, -7.25, 1.5), (-7.4, -5.8, 1.1), 28), 'deacon', [a('deacon', 'write', 'tired', (-7.55, -5.45, 0))]),
  sh('s38', 'macro product tracking', ['had', 0, 'l18'], 'BASILICA', C((-7.15, -6.6, 1.42), (-7.35, -6.0, 0.79), (-7.22, -6.45, 1.3), (-7.35, -6.0, 0.79), 34), 'decree', [], macro=True),
]
if __name__ == '__main__':   # export states + cast for the card baker
    os.makedirs(os.path.join(HERE, 'scene'), exist_ok=True)
    json.dump({'STATES': STATES, 'CAST': CAST}, open(os.path.join(HERE, 'scene', 'plan_states.json'), 'w'), indent=1); print(len(SHOTS), 'shots', len(STATES), 'states')
