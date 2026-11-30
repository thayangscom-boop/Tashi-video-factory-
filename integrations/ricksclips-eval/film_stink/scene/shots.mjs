// THE GREAT STINK (London, 1858): 16:9 long form in the reference style (docs/REFERENCE_STYLE_STUDY.md).
// One narrator, Rick formula script, 1-2 word captions, continuous moves with dissolves, no labels.
// Facts (see deliver/PUBLISH.md for sources): hot summer of 1858; sewage in the Thames; miasma theory; curtains soaked in chloride of lime;
// "Stygian pool" speech; law in 18 days; ~82 miles of intercepting sewers + ~1,100 miles of street sewers; pumping stations; embankments;
// the "only do this once" line is attributed, not documented; 1866 cholera hit the East End, not yet connected.
export const FPS = 30, W = 1920, H = 1080, TAIL_S = 1.1;
export const HERD = { kind: 'none', h: 1, px: 900 };
export const CAPTIONS = {};
export const CAST = { mp1: 1.74, mp2: 1.66, mp3: 1.76, mp4: 1.8, minister: 1.8, engineer: 1.74, doctor: 1.8, scientist: 1.66, queen: 1.56, lady: 1.62, gent: 1.76, newsboy: 1.25, worker: 1.8, worker2: 1.74, worker3: 1.86, poor: 1.6, mother: 1.62 };
export const SPEAKERS = { l12: 'doctor', l19: 'minister', l29: 'engineer' };
export const EVENTS = { flush: [['flush', 0, 'l06'], 0.0], row: [['A', 0, 'l09'], -3.0], cruise: [['Even', 0, 'l15b'], -1.0], cruiseBack: [["She's", 0, 'l15b'], 0.0], lines: [['Catch', 0, 'l24'], 0.0], feeders: [['fed', 0, 'l25'], 0.0], double: [['doubles', 0, 'l29'], 0.0], outbreak: [['strikes', 0, 'l33'], 0.0] };

export const STATES = {};
// S('mp1', 'flinch', 'disgust') -> registers and returns the card key; opts: talk, blink, view
const S = (who, pose, face, o = {}) => { const key = [who, pose, face.replace('k:', ''), o.view || '', o.talk ? 't' : ''].filter(Boolean).join('_'); STATES[key] = { who, pose, face, ...(o.blink === false ? {} : { blink: !o.talk && !o.view }), ...o }; return key; };
const P = (x, y, z) => [x, y, z];
const none = { mode: 'none' };
const a = (who, pose, face, pos, o = {}) => { const { at, to, attach, cycle, rate, ...so } = o; return { who, state: S(who, pose, face, so), pos, ...(at ? { at } : {}), ...(to ? { to } : {}), ...(attach ? { attach } : {}) }; };
const walk = (who, face, pos, to, rate = 6) => ({ who, state: S(who, 'walk0', face, { blink: false }), cycle: [S(who, 'walk0', face, { blink: false }), S(who, 'walk1', face, { blink: false })], rate, pos, to });
const C = (p0, a0, p1, a1, l0 = 28, l1 = l0) => [{ t: 0, pos: p0, aim: a0, lens: l0 }, { t: 1, pos: p1, aim: a1, lens: l1 }];
const sh = (id, move, from, place, light, cam, focus, acts = [], extra = {}) => ({ id, move, from, place, light, cam, focus, acts, emus: none, ...extra });

const SQ = 1.7, HZ = -240, OX = -240, OZ = -220, TX = 220, TZ = -220, CX = 220, UX = 240, UZ = 220, PX = -240, PZ = 220, EX = -260, EQ = 5.2;
// ---- recurring groups ----
const family = (pit) => [a('gent', 'hands_hips', 'proud', P(CX - 5.9, 0.2, -3.5)), a('mother', 'stand', 'k:happy', P(CX - 9.6, 3.53, -3.9)), a('poor', 'stand', 'k:happy', P(CX - 10.2, 0.2, -3.2))];
const mpsStand = (f1 = 'disgust', f2 = 'sick', f3 = 'disgust', f4 = 'terrified', p = 'hand_mouth') => [a('mp1', p, f1, P(-1.8, 0, HZ - 1)), a('mp2', p, f2, P(1.8, 0, HZ - 2.5)), a('mp3', p, f3, P(-1.8, 0, HZ - 4)), a('mp4', p, f4, P(1.8, 0, HZ + 0.8))];
const streetFolk = () => [a('lady', 'stand', 'k:happy', P(TX - 4.2, 0, TZ - 4.4)), a('gent', 'hands_hips', 'k:smirk', P(TX - 2.4, 0, TZ - 4.9)), walk('newsboy', 'k:happy', P(TX - 9, 0, TZ - 2.6), P(TX - 2, 0, TZ - 2.2)), a('mother', 'stand', 'k:happy', P(TX + 1.6, 0, TZ - 5.0)), a('poor', 'stand', 'k:happy', P(TX + 3.0, 0, TZ - 4.6)),
  walk('worker', 'k:happy', P(TX + 9, 0, TZ - 3.4), P(TX + 4.5, 0, TZ - 3.2)), a('worker2', 'hands_hips', 'k:happy', P(TX + 6.2, 0, TZ - 5.2)), a('mp4', 'stand', 'k:smirk', P(TX - 6.4, 0, TZ - 5.2))];
const tunnelCrew = () => [{ who: 'worker', state: S('worker', 'kneel_hammer', 'strain', { blink: false }), cycle: [S('worker', 'kneel_hammer', 'strain', { blink: false }), S('worker', 'kneel_hammer_hit', 'strain', { blink: false })], rate: 4, pos: P(UX - 1.5, 0, UZ - 0.9) },
  a('worker2', 'push', 'strain', P(UX + 4.4, 0, UZ - 0.55)), a('worker3', 'reach_up', 'strain', P(UX + 1.3, 0, UZ + 0.95))];

export const SHOTS = [
  // ---- l01 hook: the government runs out of its own building ----
  sh('s01', 'crane down', ['In', 0, 'l01'], 'COMMONS', 'commons', C(P(0, 6.2, HZ + 10), P(0, 1.6, HZ - 3), P(0, 2.3, HZ + 7.2), P(0, 1.5, HZ - 3), 24), 'commons', [...mpsStand('disgust', 'sick', 'disgust', 'terrified', 'flinch'), a('minister', 'hand_mouth', 'disgust', P(1.25, 0, HZ - 5.2))]),
  sh('s02', 'front tracking', ['ran', 0, 'l01'], 'COMMONS', 'commons', C(P(0, 1.5, HZ + 10.6), P(0, 1.4, HZ), P(0, 1.5, HZ + 11.4), P(0, 1.4, HZ), 28), 'mp1',
    [walk('mp1', 'disgust', P(-1.2, 0, HZ + 1), P(-0.7, 0, HZ + 8.2), 9), walk('mp3', 'terrified', P(0.3, 0, HZ - 1.5), P(0.9, 0, HZ + 6.4), 9), walk('mp4', 'sick', P(1.5, 0, HZ - 3), P(1.9, 0, HZ + 4.2), 9), walk('mp2', 'disgust', P(-1.6, 0, HZ - 4.5), P(-2.2, 0, HZ + 2.6), 8), walk('minister', 'disgust', P(0.2, 0, HZ - 7), P(-0.2, 0, HZ + 0.5), 8)]),
  sh('s03', 'dolly in', ['holding', 0, 'l01'], 'COMMONS', 'commons', C(P(0.1, 1.5, HZ + 10.4), P(0.9, 1.45, HZ + 7), P(0.5, 1.5, HZ + 9.4), P(0.9, 1.45, HZ + 7), 40), 'mp2', [a('mp2', 'hand_mouth', 'disgust', P(0.9, 0, HZ + 7)), a('mp4', 'flinch', 'sick', P(-0.6, 0, HZ + 5.4))]),
  // ---- l01b it was a smell ----
  sh('s04', 'crane up', ['And', 0, 'l01b'], 'RIVER', 'stink', C(P(-20, 1.2, 30), P(10, 10, -50), P(-28, 15, 46), P(10, 12, -50), 30), 'parliament', [], { nobarge: true }),
  sh('s05', 'low-angle tracking', ['It', 1, 'l01b'], 'RIVER', 'stink', C(P(-9, 0.5, -20), P(-6, 1.0, -39.5), P(-7, 0.6, -28), P(-6, 0.9, -39.5), 32), 'outfall'),
  // ---- l02 the problem ----
  sh('s06', 'aerial drone tracking', ['You', 0, 'l02'], 'RIVER', 'day', C(P(-70, 42, 70), P(20, 0, -30), P(-36, 34, 56), P(24, 0, -34), 28), 'river'),
  sh('s07', 'macro product tracking', ['And', 0, 'l02'], 'RIVER', 'day', C(P(-10.5, 1.1, 33), P(-14, 0.7, 40), P(-12.4, 0.95, 35), P(-14, 0.6, 40), 40), 'outfall2', [a('lady', 'hand_mouth', 'disgust', P(-15.3, SQ, 41.4)), a('gent', 'flinch', 'disgust', P(-12.9, SQ, 41.6))]),
  // ---- l03 two and a half million people ----
  sh('s08', 'side tracking', ['About', 0, 'l03'], 'STREET', 'day', C(P(TX - 7, 1.6, TZ + 2.6), P(TX - 4, 1.4, TZ - 4), P(TX - 1, 1.6, TZ + 2.6), P(TX + 1, 1.4, TZ - 4), 28), 'street', streetFolk()),
  sh('s09', 'dolly in', ['everything', 0, 'l03'], 'CUT', 'cut', C(P(CX - 3, 0.6, 23), P(CX - 3, -0.6, 0), P(CX - 3.4, -0.6, 17.5), P(CX - 3.4, -1.2, 0), 28), 'cesspit', family(), { pitFull: 0.3 }),
  sh('s10', 'fly-through', ['The', 1, 'l03'], 'RIVER', 'day', C(P(-44, 3.2, 12), P(20, 6, -50), P(-26, 2.2, 3), P(24, 7, -50), 26), 'parliament'),
  // ---- l04 cesspits ----
  sh('s11', 'side tracking', ['For', 0, 'l04'], 'CUT', 'cut', C(P(CX + 5, 2.2, 13.5), P(CX + 1, 2.2, -3), P(CX - 5, 2.6, 12.5), P(CX - 7.5, 2.6, -3), 30), 'house', family(), { pitFull: 0.3 }),
  sh('s12', 'crane down', ['Basically', 0, 'l04'], 'CUT', 'cut', C(P(CX - 6.6, 2.4, 9.5), P(CX - 7, 2.0, 0), P(CX - 6.8, -1.5, 6.4), P(CX - 7, -1.6, -1), 32), 'cesspit', family(), { pitFull: 0.3 }),
  // ---- l05 the flush toilet ----
  sh('s13', 'dolly in', ['Then', 0, 'l05'], 'CUT', 'cut', C(P(CX - 5.8, 1.8, 7.4), P(CX - 6.7, 1.3, -3.6), P(CX - 6.3, 1.5, 3.4), P(CX - 6.7, 1.25, -3.6), 32), 'toilet', [a('gent', 'point_out', 'proud', P(CX - 5.7, 0.2, -3.5)), a('poor', 'stand', 'curious', P(CX - 10.2, 0.2, -3.2))], { pitFull: 0.3 }),
  sh('s14', 'macro product tracking', ['The', 0, 'l05'], 'CUT', 'cut', C(P(CX - 6.0, 1.25, -0.5), P(CX - 6.9, 1.0, -3.8), P(CX - 6.7, 1.15, -1.0), P(CX - 6.9, 1.0, -3.8), 35), 'toilet', [a('gent', 'cheer', 'delight', P(CX - 5.75, 0.2, -3.9))], { pitFull: 0.3, dof: 'macro' }),
  // ---- l06 everybody wants one ----
  sh('s15', 'dolly out', ['Everybody', 0, 'l06'], 'STREET', 'day', C(P(TX, 1.5, TZ + 0.4), P(TX, 1.4, TZ - 4.6), P(TX, 1.8, TZ + 3.2), P(TX, 1.3, TZ - 4.6), 28), 'street',
    [a('lady', 'cheer', 'delight', P(TX - 3.4, 0, TZ - 4.6)), a('gent', 'reach_up', 'money', P(TX - 1.5, 0, TZ - 5.0)), a('mother', 'cheer', 'k:happy', P(TX + 1.9, 0, TZ - 4.9)), a('mp4', 'reach_up', 'starstruck', P(TX + 3.6, 0, TZ - 4.5)), a('worker2', 'cheer', 'k:happy', P(TX + 5.4, 0, TZ - 5.2)), a('newsboy', 'cheer', 'delight', P(TX - 5.0, 0, TZ - 4.2))]),
  sh('s16', 'crane down', ['flush', 0, 'l06'], 'CUT', 'cut', C(P(CX - 6.8, 1.2, 8), P(CX - 7, 1.0, -1), P(CX - 6.2, -1.9, 8.6), P(CX - 6.4, -1.9, 0), 30), 'cesspit', [a('gent', 'cheer', 'delight', P(CX - 5.75, 0.2, -3.9))]),
  sh('s17', 'side tracking', ['more', 1, 'l06'], 'CUT', 'cut', C(P(CX - 5, -2.2, 8.2), P(CX - 5, -2.3, 0), P(CX + 3.6, -3.0, 7.6), P(CX + 4.4, -3.3, 0), 32), 'oldsewer', [], { pitFull: 1 }),
  sh('s18', 'dolly in', ['old', 0, 'l06'], 'CUT', 'cut', C(P(CX + 3.6, -3.1, 6.4), P(CX + 5, -3.4, -6), P(CX + 4.7, -3.3, 2.4), P(CX + 5, -3.5, -6), 30), 'oldsewer', [], { pitFull: 1 }),
  // ---- l07 into the river / l08 the river the city drinks ----
  sh('s19', 'dolly in', ['Those', 0, 'l07'], 'RIVER', 'day', C(P(-13, 1.3, -26), P(-6, 0.9, -40), P(-9, 1.0, -32.5), P(-6, 0.8, -40), 32), 'outfall'),
  sh('s20', 'dolly in', ['The', 0, 'l08'], 'STREET', 'day', C(P(TX + 2.6, 1.3, TZ - 0.4), P(TX + 0.4, 1.2, TZ - 3.4), P(TX + 1.7, 1.3, TZ - 1.3), P(TX + 0.5, 1.2, TZ - 3.4), 35), 'pump',
    [a('poor', 'hold_up', 'k:happy', P(TX + 1.05, 0, TZ - 3.3)), a('poor', 'hand_mouth', 'sick', P(TX + 1.05, 0, TZ - 3.3), { at: ['drinks', 0, 'l08'] }), a('mother', 'stand', 'k:happy', P(TX - 1.3, 0, TZ - 4.1)), a('mother', 'flinch', 'terrified', P(TX - 1.3, 0, TZ - 4.1), { at: ['from', 0, 'l08'] })]),
  // ---- l09 the scientist ----
  sh('s21', 'side tracking', ['A', 0, 'l09'], 'RIVER', 'day', C(P(-7, 1.7, 31), P(0, 0.9, 21), P(-3, 1.4, 29), P(0.4, 0.9, 21), 30), 'truck', [a('scientist', 'push', 'curious', P(-0.3, 0.55, 0), { attach: 'truck' })], { rel: 'truck', rowboat: true }),
  sh('s22', 'dolly in', ['take', 0, 'l09'], 'RIVER', 'day', C(P(2.6, 1.6, 23.4), P(-0.2, 1.75, 21), P(2.0, 1.55, 22.6), P(-0.2, 1.75, 21), 40), 'scientist', [a('scientist', 'hand_mouth', 'disgust', P(-0.3, 0.55, 0), { attach: 'truck' })], { rel: 'truck', rowboat: true }),
  sh('s23', 'over-the-shoulder tracking', ['writes', 0, 'l09'], 'RIVER', 'day', C(P(2.2, 1.9, 24.6), P(-0.2, 1.6, 21), P(1.6, 1.8, 24.0), P(-0.2, 1.6, 21), 35), 'scientist', [a('scientist', 'write', 'sus', P(-0.3, 0.55, 0), { attach: 'truck' })], { rel: 'truck', rowboat: true }),
  sh('s24', 'low-angle tracking', ['opaque', 0, 'l09'], 'RIVER', 'day', C(P(-6, 0.5, 27.5), P(3, 3, -40), P(-4.5, 0.6, 26.5), P(4, 3.4, -40), 28), 'truck', [a('scientist', 'write', 'sus', P(-0.3, 0.55, 0), { attach: 'truck' })], { rel: 'truck', rowboat: true }),
  // ---- l10-l12 cholera, miasma, the doctor ----
  sh('s25', 'dolly in', ['Meanwhile', 0, 'l10'], 'STREET', 'gloom', C(P(TX + 3.4, 1.7, TZ + 1.6), P(TX - 0.4, 0.9, TZ - 4.4), P(TX + 1.8, 1.4, TZ - 0.6), P(TX - 0.4, 0.8, TZ - 4.4), 30), 'street',
    [a('poor', 'lie_back', 'sick', P(TX - 0.9, 0, TZ - 4.6)), a('mother', 'kneel', 'wail', P(TX + 0.6, 0, TZ - 4.9)), a('worker2', 'hand_mouth', 'k:sad', P(TX - 2.8, 0, TZ - 5.3)), a('lady', 'hand_mouth', 'terrified', P(TX + 2.6, 0, TZ - 5.4))]),
  sh('s26', 'low-angle tracking', ['Doctors', 0, 'l11'], 'STREET', 'gloom', C(P(TX + 5.4, 1.15, TZ - 0.9), P(TX + 4.0, 1.5, TZ - 4.6), P(TX + 4.5, 1.15, TZ - 1.8), P(TX + 4.0, 1.55, TZ - 4.6), 32), 'gent',
    [a('gent', 'point_up', 'proud', P(TX + 3.7, 0, TZ - 4.5)), a('lady', 'stand', 'curious', P(TX + 5.1, 0, TZ - 4.9)), a('mp2', 'hands_hips', 'proud', P(TX + 2.3, 0, TZ - 5.0))]),
  sh('s27', 'crane up', ['They', 0, 'l11'], 'STREET', 'gloom', C(P(TX + 4, 1.6, TZ - 0.6), P(TX + 4, 1.6, TZ - 5), P(TX + 4, 3.6, TZ + 1.6), P(TX + 4, 2.4, TZ - 5), 28), 'gent',
    [a('gent', 'hand_mouth', 'disgust', P(TX + 3.7, 0, TZ - 4.5)), a('lady', 'hand_mouth', 'sick', P(TX + 5.1, 0, TZ - 4.9)), a('mp2', 'flinch', 'disgust', P(TX + 2.3, 0, TZ - 5.0))]),
  sh('s28', 'dolly in', ['One', 0, 'l12'], 'STREET', 'gloom', C(P(TX + 1.6, 1.5, TZ - 0.5), P(TX - 0.6, 1.4, TZ - 3.4), P(TX + 0.9, 1.5, TZ - 1.2), P(TX - 0.6, 1.4, TZ - 3.4), 35), 'doctor', [a('doctor', 'point_out', 'k:surprised', P(TX - 1.5, 0, TZ - 3.2), { talk: true })]),
  sh('s29', 'over-the-shoulder tracking', ['Nobody', 0, 'l12'], 'STREET', 'gloom', C(P(TX - 2.4, 1.75, TZ - 1.5), P(TX + 3.6, 1.3, TZ - 4.7), P(TX - 2.7, 1.75, TZ - 1.2), P(TX + 3.6, 1.3, TZ - 4.7), 30), 'gent',
    [a('doctor', 'stand', 'k:sad', P(TX - 1.0, 0, TZ - 3.4), { view: 'back' }), a('gent', 'shrug', 'bruh', P(TX + 3.7, 0, TZ - 4.5)), a('lady', 'shrug', 'eyeRoll', P(TX + 5.1, 0, TZ - 4.9)), a('mp2', 'hands_hips', 'judging', P(TX + 2.3, 0, TZ - 5.0))]),
  // ---- l13-l15 the heatwave ----
  sh('s30', 'aerial drone tracking', ['Then', 0, 'l13'], 'RIVER', 'stink', C(P(64, 30, 72), P(0, 4, -40), P(40, 22, 60), P(4, 6, -42), 28), 'parliament'),
  sh('s31', 'dolly in', ['In', 0, 'l13b'], 'RIVER', 'stink', C(P(2.6, 3.1, 47.8), P(0, 3.0, 42.6), P(1.4, 3.05, 46.4), P(0, 3.0, 42.6), 35), 'gent', [a('gent', 'shrug', 'tired', P(-0.9, SQ, 42.6)), a('lady', 'hand_mouth', 'sick', P(1.0, SQ, 42.8))]),
  sh('s32', 'low-angle tracking', ['The', 0, 'l14'], 'RIVER', 'stink', C(P(-30, 0.6, -29), P(-10, 0.4, -37.5), P(-24, 0.5, -31), P(-6, 0.4, -37.5), 28), 'outfall'),
  sh('s33', 'crane up', ['cooking', 0, 'l14'], 'RIVER', 'stink', C(P(10, 0.6, -27), P(30, 3, -40), P(8, 6, -20), P(46, 22, -52), 28), 'clock'),
  sh('s34', 'dolly in', ['The', 0, 'l15'], 'STREET', 'stink', C(P(TX + 4.9, 1.2, TZ - 1.0), P(TX + 2.8, 1.0, TZ - 4.7), P(TX + 3.9, 1.2, TZ - 2.2), P(TX + 2.8, 1.0, TZ - 4.7), 35), 'newsboard',
    [a('newsboy', 'reach_up', 'scream', P(TX + 3.5, 0, TZ - 4.4)), a('gent', 'hand_mouth', 'disgust', P(TX + 0.4, 0, TZ - 5.3))], { news: true }),
  sh('s35', 'macro product tracking', ['The', 2, 'l15'], 'STREET', 'stink', C(P(TX + 2.6, 1.0, TZ - 2.9), P(TX + 2.2, 0.85, TZ - 4.9), P(TX + 2.3, 0.95, TZ - 3.5), P(TX + 2.2, 0.85, TZ - 4.9), 40), 'newsboard', [a('newsboy', 'point_out', 'scream', P(TX + 3.3, 0, TZ - 4.7))], { dof: 'macro', news: true }),
  // ---- l15b the Queen's cruise ----
  sh('s36', 'side tracking', ['Even', 0, 'l15b'], 'RIVER', 'stink', C(P(-3, 2.8, 36), P(-1, 2.5, 24), P(1, 2.5, 34.5), P(-0.6, 2.5, 24), 32), 'queen',
    [a('queen', 'hands_hips', 'proud', P(-1.4, 1.45, 0.2), { attach: 'royal' }), a('queen', 'flinch', 'omg', P(-1.4, 1.45, 0.2), { attach: 'royal', at: ['pleasure', 0, 'l15b'] }), a('lady', 'stand', 'k:happy', P(-2.9, 1.45, -0.3), { attach: 'royal' }), a('lady', 'hand_mouth', 'sick', P(-2.9, 1.45, -0.3), { attach: 'royal', at: ['cruise', 0, 'l15b'] })], { rel: 'royal', royal: true }),
  sh('s37', 'rear tracking', ["She's", 0, 'l15b'], 'RIVER', 'stink', C(P(14, 3.2, 40.5), P(2, 1.8, 24), P(9, 3.0, 40.5), P(-6, 1.8, 24), 30), 'queen',
    [a('queen', 'hand_mouth', 'disgust', P(-1.4, 1.45, 0.2), { attach: 'royal' }), a('lady', 'hand_mouth', 'sick', P(-2.9, 1.45, -0.3), { attach: 'royal' })], { royal: true }),
  // ---- l16 Parliament on the riverbank ----
  sh('s38', 'low-angle tracking', ['And', 0, 'l16'], 'RIVER', 'stink', C(P(28, 0.8, -18), P(48, 24, -54), P(35, 1.3, -26), P(50, 26, -54), 24), 'clock'),
  sh('s39', '360° orbit', ['brand', 0, 'l16'], 'RIVER', 'stink', null, 'parliament', [], { orbit: { c: P(0, 12, -54), r: 78, y: [24, 17], a: [1.15, 1.6] }, lens: 28 }),
  // ---- l17-l20 inside the Commons ----
  sh('s40', 'dolly in', ['Inside', 0, 'l17'], 'COMMONS', 'commons', C(P(1.6, 2.3, HZ + 8.2), P(-0.6, 1.5, HZ - 3), P(0.9, 1.9, HZ + 4.8), P(-0.6, 1.45, HZ - 3), 26), 'commons', [...mpsStand(), a('minister', 'stand', 'sus', P(1.25, 0, HZ - 5.2))]),
  sh('s41', 'crane up', ['They', 0, 'l17'], 'COMMONS', 'commons', C(P(-1.2, 2.0, HZ + 3.0), P(-6.4, 2.3, HZ - 0.9), P(-1.9, 2.5, HZ + 1.9), P(-6.6, 3.0, HZ - 0.9), 28), 'curtain', [a('worker2', 'reach_up', 'strain', P(-5.2, 0.84, HZ - 0.9)), a('mp3', 'hand_mouth', 'disgust', P(-3.4, 0.42, HZ - 3.2))]),
  sh('s42', 'dolly in', ['It', 0, 'l17'], 'COMMONS', 'commons', C(P(-0.5, 1.5, HZ + 1.7), P(-1.8, 1.45, HZ - 1), P(-0.9, 1.5, HZ + 0.8), P(-1.8, 1.45, HZ - 1), 40), 'mp1', [a('mp1', 'hand_mouth', 'sus', P(-1.8, 0, HZ - 1)), a('mp1', 'flinch', 'wail', P(-1.8, 0, HZ - 1), { at: ["doesn't", 0, 'l17'] })]),
  sh('s43', 'over-the-shoulder tracking', ['They', 0, 'l18'], 'COMMONS', 'commons', C(P(1.9, 1.75, HZ - 0.9), P(-1.6, 1.4, HZ - 4), P(1.7, 1.75, HZ - 1.3), P(-1.6, 1.4, HZ - 4), 30), 'mp3',
    [a('mp3', 'point_out', 'k:surprised', P(-1.8, 0, HZ - 4)), a('mp4', 'stand', 'confused', P(1.3, 0, HZ - 2.9), { view: 'back' }), a('mp2', 'shrug', 'confused', P(-0.1, 0, HZ - 5.6))]),
  sh('s44', 'low-angle tracking', ['One', 0, 'l19'], 'COMMONS', 'commons', C(P(0.1, 1.2, HZ - 1.4), P(1.25, 1.5, HZ - 4.4), P(0.45, 1.25, HZ - 2.2), P(1.25, 1.5, HZ - 4.4), 35), 'minister', [a('minister', 'finger_up', 'k:surprised', P(1.25, 0, HZ - 4.4), { talk: true })]),
  sh('s45', 'dolly out', ['reeking', 0, 'l19'], 'COMMONS', 'commons', C(P(0.3, 1.5, HZ - 1.9), P(1.25, 1.5, HZ - 4.4), P(-0.6, 1.9, HZ + 2.6), P(0.6, 1.4, HZ - 4.4), 28), 'minister',
    [a('minister', 'finger_up', 'k:surprised', P(1.25, 0, HZ - 4.4), { talk: true }), a('mp1', 'hand_mouth', 'disgust', P(-1.8, 0, HZ - 1)), a('mp3', 'hand_mouth', 'sick', P(-1.8, 0, HZ - 4)), a('mp2', 'clap', 'proud', P(1.9, 0, HZ - 6.6))]),
  sh('s46', 'dolly zoom', ['So', 0, 'l20'], 'COMMONS', 'commons', C(P(-1.8, 1.5, HZ + 1.3), P(-1.8, 1.5, HZ - 1), P(-1.8, 1.5, HZ + 3.6), P(-1.8, 1.5, HZ - 1), 38), 'mp1', [a('mp1', 'hand_mouth', 'sus', P(-1.8, 0, HZ - 1)), a('mp1', 'hands_hips', 'rage', P(-1.8, 0, HZ - 1), { at: ['reaches', 0, 'l20'] })]),
  // ---- l21-l22 the bill ----
  sh('s47', 'side tracking', ['Well', 0, 'l21'], 'OFFICE', 'office', C(P(OX - 4.8, 1.6, OZ + 1.7), P(OX - 3.4, 1.05, OZ - 0.8), P(OX - 1.6, 1.6, OZ + 1.7), P(OX - 2.2, 1.1, OZ - 0.8), 32), 'desk', [a('engineer', 'shrug', 'tired', P(OX - 2.5, 0, OZ - 1.8))]),
  sh('s48', 'dolly in', ['stuck', 0, 'l21'], 'COMMONS', 'commons', C(P(0, 1.6, HZ + 2.8), P(0, 1.4, HZ - 2), P(0, 1.6, HZ + 1.4), P(0, 1.4, HZ - 2), 30), 'mp2', [a('mp2', 'point_out', 'rage', P(1.5, 0, HZ - 2)), a('mp3', 'finger_up', 'rage', P(-1.5, 0, HZ - 2.2)), a('mp4', 'shrug', 'bruh', P(0.1, 0, HZ - 4.6))]),
  sh('s49', 'crane up', ['Now', 0, 'l22'], 'COMMONS', 'commons', C(P(0, 1.5, HZ + 4), P(0, 1.5, HZ - 3), P(0, 4.6, HZ + 8.4), P(0, 1.3, HZ - 3), 24), 'commons', [...mpsStand('k:happy', 'delight', 'k:happy', 'delight', 'reach_up'), a('minister', 'cheer', 'proud', P(1.25, 0, HZ - 5.2))]),
  sh('s50', 'macro product tracking', ['law', 0, 'l22'], 'COMMONS', 'commons', C(P(0.55, 1.75, HZ - 3.5), P(0, 1.0, HZ - 4.6), P(0.3, 1.55, HZ - 3.9), P(0, 1.0, HZ - 4.6), 40), 'bill', [], { dof: 'macro' }),
  // ---- l23-l25 the engineer and the plan ----
  sh('s51', 'dolly in', ['The', 0, 'l23'], 'OFFICE', 'office', C(P(OX + 1.6, 1.75, OZ + 3.3), P(OX - 0.9, 1.5, OZ - 2.6), P(OX + 0.3, 1.6, OZ + 1.0), P(OX - 0.9, 1.5, OZ - 2.6), 30), 'engineer', [a('engineer', 'hands_hips', 'proud', P(OX - 0.9, 0, OZ - 2.6))]),
  sh('s52', 'low-angle tracking', ['Joseph', 0, 'l23'], 'OFFICE', 'office', C(P(OX - 0.1, 1.3, OZ - 0.8), P(OX - 0.9, 1.5, OZ - 2.6), P(OX - 0.4, 1.35, OZ - 1.3), P(OX - 0.9, 1.52, OZ - 2.6), 40), 'engineer', [a('engineer', 'finger_up', 'k:smirk', P(OX - 0.9, 0, OZ - 2.6))]),
  sh('s53', 'over-the-shoulder tracking', ['His', 0, 'l24'], 'OFFICE', 'office', C(P(OX - 0.1, 1.95, OZ + 0.9), P(OX + 0.2, 2.45, OZ - 3.9), P(OX - 0.4, 1.95, OZ + 0.3), P(OX + 0.2, 2.5, OZ - 3.9), 28), 'map', [a('engineer', 'point_up', 'k:happy', P(OX - 1.4, 0, OZ - 1.7), { view: 'back' })]),
  sh('s54', 'side tracking', ['Catch', 0, 'l24'], 'OFFICE', 'office', C(P(OX - 2.2, 2.5, OZ - 0.9), P(OX - 1.6, 2.5, OZ - 3.93), P(OX + 1.2, 2.5, OZ - 0.9), P(OX + 1.6, 2.5, OZ - 3.93), 35), 'map'),
  sh('s55', 'dolly out', ['carry', 0, 'l24'], 'OFFICE', 'office', C(P(OX + 1.5, 2.5, OZ - 1.3), P(OX + 1.2, 2.5, OZ - 3.93), P(OX + 0.2, 2.3, OZ + 1.9), P(OX, 2.4, OZ - 3.93), 30), 'map', [a('engineer', 'point_out', 'proud', P(OX - 3.7, 0, OZ - 2.9))]),
  sh('s56', 'fly-through', ['That', 0, 'l25'], 'TUNNEL', 'tunnel', C(P(UX - 17, 1.6, UZ - 0.3), P(UX + 10, 1.6, UZ), P(UX - 7.5, 1.7, UZ + 0.2), P(UX + 10, 1.6, UZ), 24), 'tunnel', tunnelCrew()),
  sh('s57', 'macro product tracking', ['fed', 0, 'l25'], 'OFFICE', 'office', C(P(OX - 1.2, 2.9, OZ - 2.3), P(OX - 0.6, 2.5, OZ - 3.93), P(OX + 0.7, 2.6, OZ - 1.7), P(OX + 0.3, 2.5, OZ - 3.93), 35), 'map'),
  sh('s58', 'crane up', ['And', 0, 'l25b'], 'PUMP', 'pump', C(P(PX - 3, 1.6, PZ + 6.4), P(PX, 4.6, PZ), P(PX - 1, 5.4, PZ + 6.6), P(PX, 7.4, PZ), 20), 'engine', [a('engineer', 'hands_hips', 'proud', P(PX - 2.6, 0, PZ + 3.0)), a('worker', 'cheer', 'k:happy', P(PX + 1.6, 0, PZ + 3.4))]),
  sh('s59', 'low-angle tracking', ['giant', 0, 'l25b'], 'PUMP', 'pump', C(P(PX + 2.6, 1.2, PZ + 5.4), P(PX + 7.4, 4, PZ), P(PX + 5.2, 1.4, PZ + 6.2), P(PX + 7.8, 4.2, PZ), 22), 'flywheel', [a('worker2', 'point_up', 'amazed', P(PX + 4.6, 0, PZ + 2.6))]),
  // ---- l26 the Embankments ----
  sh('s60', 'dolly in', ['To', 0, 'l26'], 'EMBANK', 'cut', C(P(EX + 43, 3.2, -29.5), P(EX + 20, 2.6, -33.5), P(EX + 33, 2.8, -31.5), P(EX + 20, 2.5, -33.5), 30), 'section', [a('lady', 'stand', 'k:happy', P(EX + 17.6, EQ, -32.6)), a('gent', 'hands_hips', 'k:happy', P(EX + 16.4, EQ, -35.6))]),
  sh('s61', 'side tracking', ['Londoners', 0, 'l26'], 'EMBANK', 'golden', C(P(EX + 10, EQ + 1.6, -29.6), P(EX + 3, EQ + 1.3, -35), P(EX + 4, EQ + 1.6, -29.6), P(EX - 3, EQ + 1.3, -35), 28), 'embank',
    [walk('lady', 'k:happy', P(EX + 6, EQ, -33.4), P(EX + 0.5, EQ, -33.4), 5), walk('gent', 'k:smirk', P(EX + 7.2, EQ, -34.2), P(EX + 1.7, EQ, -34.2), 5), a('newsboy', 'cheer', 'k:happy', P(EX - 2.6, EQ, -35.4)), a('mother', 'stand', 'k:happy', P(EX - 4.4, EQ, -36.2))]),
  sh('s62', 'crane up', ["They're", 0, 'l26'], 'EMBANK', 'golden', C(P(EX + 34, 8, -18), P(EX - 20, 4, -34), P(EX + 44, 22, -6), P(EX - 24, 3, -34), 26), 'embank', [a('lady', 'stand', 'k:happy', P(EX + 0.5, EQ, -33.4)), a('gent', 'stand', 'k:smirk', P(EX + 1.7, EQ, -34.2))]),
  // ---- l27-l29 double it ----
  sh('s63', 'dolly in', ['And', 0, 'l27'], 'OFFICE', 'office', C(P(OX + 2.0, 1.7, OZ + 0.9), P(OX + 4.2, 1.75, OZ - 3.3), P(OX + 2.7, 1.7, OZ - 0.5), P(OX + 4.2, 1.8, OZ - 3.3), 30), 'engineer', [a('engineer', 'finger_up', 'k:smirk', P(OX + 3.3, 0, OZ - 2.9))]),
  sh('s64', 'macro product tracking', ['He', 0, 'l28'], 'OFFICE', 'office', C(P(OX + 3.8, 1.95, OZ - 1.8), P(OX + 4.7, 1.9, OZ - 3.45), P(OX + 4.05, 1.93, OZ - 2.3), P(OX + 4.7, 1.9, OZ - 3.45), 40), 'drawing', [a('engineer', 'write', 'sus', P(OX + 3.5, 0, OZ - 3.2))]),
  sh('s65', 'crane up', ['most', 0, 'l28'], 'STREET', 'day', C(P(TX - 6, 4.6, TZ + 3), P(TX, 1, TZ - 3.6), P(TX - 2, 8, TZ + 4.2), P(TX, 1, TZ - 3.6), 26), 'street', streetFolk()),
  sh('s66', 'dolly in', ['Then', 0, 'l29'], 'OFFICE', 'office', C(P(OX + 1.2, 1.6, OZ + 0.8), P(OX + 3.0, 1.45, OZ - 2.9), P(OX + 1.7, 1.6, OZ - 0.3), P(OX + 3.1, 1.45, OZ - 2.9), 32), 'engineer', [a('engineer', 'finger_up', 'k:surprised', P(OX + 3.3, 0, OZ - 2.9), { talk: true }), a('worker', 'hands_hips', 'sus', P(OX + 1.9, 0, OZ - 2.7))]),
  sh('s67', 'macro product tracking', ['And', 0, 'l29'], 'OFFICE', 'office', C(P(OX + 4.0, 1.95, OZ - 2.1), P(OX + 4.7, 1.95, OZ - 3.45), P(OX + 3.75, 1.95, OZ - 1.6), P(OX + 4.6, 1.95, OZ - 3.45), 38), 'drawing', [a('worker', 'flinch', 'jawdrop', P(OX + 3.5, 0, OZ - 3.3), { at: ['doubles', 0, 'l29'] }), a('worker', 'hands_hips', 'sus', P(OX + 3.5, 0, OZ - 3.3))]),
  // ---- l31 the work ----
  sh('s68', 'rear tracking', ['The', 0, 'l31'], 'TUNNEL', 'tunnel', C(P(UX + 8, 1.5, UZ - 0.7), P(UX - 2, 1.3, UZ + 0.2), P(UX + 6, 1.5, UZ - 0.4), P(UX - 2, 1.3, UZ + 0.2), 28), 'tunnel', tunnelCrew()),
  sh('s69', 'handheld', ['Thousands', 0, 'l31'], 'TUNNEL', 'tunnel', C(P(UX + 0.1, 1.0, UZ + 0.3), P(UX - 1.5, 0.8, UZ - 0.9), P(UX - 0.3, 1.0, UZ + 0.1), P(UX - 1.5, 0.8, UZ - 0.9), 35), 'worker', tunnelCrew(), { hand: 0.3 }),
  sh('s70', 'front tracking', ['under', 1, 'l31'], 'TUNNEL', 'tunnel', C(P(UX + 9, 1.8, UZ), P(UX + 44, 2, UZ), P(UX + 15, 1.9, UZ), P(UX + 44, 2, UZ), 28), 'tunnel', [walk('worker3', 'strain', P(UX + 20, 0, UZ + 0.5), P(UX + 25, 0, UZ + 0.5), 5), a('worker2', 'push', 'strain', P(UX + 28, 0, UZ - 0.7))]),
  sh('s71', 'macro product tracking', ['They', 0, 'l31b'], 'TUNNEL', 'tunnel', C(P(UX + 4.6, 0.75, UZ - 0.3), P(UX + 2.8, 0.4, UZ + 0.95), P(UX + 4.0, 0.6, UZ - 0.1), P(UX + 2.8, 0.4, UZ + 0.95), 35), 'bricks', [a('worker2', 'kneel_work', 'k:happy', P(UX + 1.6, 0, UZ + 0.6))], { dof: 'macro' }),
  // ---- l32-l34 cholera returns ----
  sh('s72', 'dolly in', ['Then', 0, 'l32'], 'STREET', 'gloom', C(P(TX - 9, 1.7, TZ + 2.2), P(TX - 1, 1.3, TZ - 4), P(TX - 6, 1.6, TZ + 0.8), P(TX - 1, 1.3, TZ - 4), 28), 'street',
    [a('mother', 'flinch', 'terrified', P(TX - 2.4, 0, TZ - 4.6)), a('poor', 'hand_mouth', 'sick', P(TX - 0.6, 0, TZ - 4.9)), a('gent', 'hand_mouth', 'terrified', P(TX + 1.6, 0, TZ - 5.2)), a('lady', 'flinch', 'omg', P(TX - 4.4, 0, TZ - 5.0))]),
  sh('s73', 'side tracking', ['But', 0, 'l33'], 'OFFICE', 'office', C(P(OX - 0.6, 2.5, OZ - 0.3), P(OX + 0.4, 2.6, OZ - 3.93), P(OX + 1.3, 2.7, OZ - 1.5), P(OX + 1.9, 2.95, OZ - 3.93), 35), 'eastend'),
  sh('s74', 'dolly in', ['The', 1, 'l33'], 'OFFICE', 'office', C(P(OX + 1.5, 2.95, OZ - 2.1), P(OX + 2.0, 3.05, OZ - 3.93), P(OX + 1.8, 3.02, OZ - 2.7), P(OX + 2.0, 3.06, OZ - 3.93), 40), 'eastend'),
  sh('s75', 'dolly in', ['Everywhere', 0, 'l34'], 'STREET', 'day', C(P(TX + 3.4, 1.6, TZ + 1.2), P(TX, 1.3, TZ - 3.8), P(TX + 1.2, 1.6, TZ - 0.2), P(TX, 1.3, TZ - 3.8), 30), 'pump',
    [a('lady', 'cheer', 'k:happy', P(TX - 2.6, 0, TZ - 4.4)), a('poor', 'hold_up', 'delight', P(TX + 1.05, 0, TZ - 3.3)), a('mother', 'clap', 'k:happy', P(TX + 2.8, 0, TZ - 4.6)), a('newsboy', 'cheer', 'delight', P(TX - 1.1, 0, TZ - 4.0))]),
  // ---- l35-l37 by accident ----
  sh('s76', 'dolly in', ['The', 0, 'l35'], 'RIVER', 'day', C(P(2.8, 3.3, 48.2), P(0, 3.0, 42.6), P(1.4, 3.1, 46.4), P(0, 3.0, 42.6), 32), 'engineer', [a('engineer', 'hands_hips', 'proud', P(-0.8, SQ, 42.6)), a('worker', 'stand', 'k:happy', P(1.0, SQ, 42.9))]),
  sh('s77', 'macro product tracking', ['By', 0, 'l36'], 'STREET', 'day', C(P(TX + 2.4, 1.2, TZ - 1.1), P(TX + 0.6, 1.15, TZ - 3.4), P(TX + 1.9, 1.2, TZ - 1.8), P(TX + 0.6, 1.15, TZ - 3.4), 40), 'pump', [a('poor', 'hold_up', 'delight', P(TX + 1.05, 0, TZ - 3.3))]),
  sh('s78', 'dolly in', ['proved', 0, 'l36'], 'STREET', 'golden', C(P(TX - 2.9, 1.5, TZ - 0.7), P(TX - 0.9, 1.4, TZ - 3.4), P(TX - 2.2, 1.5, TZ - 1.5), P(TX - 0.9, 1.4, TZ - 3.4), 35), 'doctor', [a('doctor', 'hands_hips', 'k:happy', P(TX - 1.0, 0, TZ - 3.4))]),
  sh('s79', 'dolly out', ['He', 0, 'l37'], 'STREET', 'golden', C(P(TX - 2.2, 1.5, TZ - 1.5), P(TX - 0.6, 1.3, TZ - 3.4), P(TX - 3.0, 1.8, TZ + 0.9), P(TX - 0.4, 1.2, TZ - 3.4), 35), 'pump'),
  sh('s80', 'low-angle tracking', ['just', 0, 'l37'], 'RIVER', 'stink', C(P(-22, 2, 35), P(20, 8, -50), P(-16, 2.4, 30), P(22, 9, -50), 30), 'parliament'),
  // ---- l38-l39 the doubled pipes today ----
  sh('s81', 'low-angle tracking', ['And', 0, 'l38'], 'TUNNEL', 'tunnel', C(P(UX - 7, 1.0, UZ + 0.4), P(UX + 20, 2.2, UZ), P(UX - 3.5, 1.2, UZ + 0.3), P(UX + 20, 2.2, UZ), 22), 'tunnel', [], { service: true }),
  sh('s82', '360° orbit', ['London', 0, 'l38'], 'RIVER', 'golden', null, 'river', [], { orbit: { c: P(0, 6, -20), r: 112, y: [52, 40], a: [1.3, 1.72] }, lens: 28 }),
  sh('s83', 'fly-through', ['His', 0, 'l39'], 'TUNNEL', 'tunnel', C(P(UX - 12, 1.7, UZ), P(UX + 40, 1.8, UZ), P(UX - 4, 1.7, UZ), P(UX + 40, 1.8, UZ), 24), 'tunnel', [], { service: true }),
  sh('s84', 'crane up', ["they're", 0, 'l39'], 'EMBANK', 'cut', C(P(EX + 31, 1.9, -31), P(EX + 20, 2.0, -33.2), P(EX + 31, 7.6, -29.6), P(EX + 12, 6.2, -34), 30), 'section', [a('lady', 'stand', 'k:happy', P(EX + 16.6, EQ, -33.0)), a('gent', 'hands_hips', 'k:happy', P(EX + 15.2, EQ, -35.0)), a('newsboy', 'cheer', 'k:happy', P(EX + 13.4, EQ, -33.8))]),
  // ---- l40-l41 the payoff ----
  sh('s85', 'dolly in', ['So', 0, 'l40'], 'COMMONS', 'commons', C(P(0, 1.8, HZ + 6.4), P(0, 1.5, HZ - 2), P(0, 1.6, HZ + 3.4), P(0, 1.45, HZ - 2), 28), 'commons', [...mpsStand('proud', 'smug', 'k:smirk', 'proud', 'hands_hips'), a('minister', 'hands_hips', 'smug', P(1.25, 0, HZ - 5.2))]),
  sh('s86', 'dolly in', ['They', 0, 'l40'], 'COMMONS', 'commons', C(P(-0.8, 1.5, HZ + 1.4), P(-1.8, 1.5, HZ - 1), P(-1.1, 1.5, HZ + 0.6), P(-1.8, 1.5, HZ - 1), 40), 'mp1', [a('mp1', 'point_up', 'smug', P(-1.8, 0, HZ - 1))]),
  sh('s87', 'fly-through', ['You', 0, 'l41'], 'RIVER', 'stink', C(P(-12, 2, 12), P(8, 9, -50), P(-5, 6, -22), P(8, 10, -50), 26), 'parliament', [], { nobarge: true }),
  sh('s88', 'dolly in', ['reaches', 0, 'l41'], 'COMMONS', 'commons', C(P(-1.1, 1.5, HZ + 2.0), P(-1.8, 1.48, HZ - 1), P(-1.5, 1.5, HZ + 0.5), P(-1.8, 1.48, HZ - 1), 35), 'mp1', [a('mp1', 'hand_mouth', 'sus', P(-1.8, 0, HZ - 1)), a('mp1', 'flinch', 'jawdrop', P(-1.8, 0, HZ - 1), { at: ['first', 0, 'l41'] }), a('mp3', 'hand_mouth', 'disgust', P(-1.8, 0, HZ - 4))]),
];
for (const s of SHOTS) if (s.orbit) delete s.cam;
// story gate: while a line is spoken, the focus of one of its shots is on screen
export const SENTENCES = {}; for (const s of SHOTS) { const l = s.from[2]; (SENTENCES[l] ??= { any: [] }).any.includes(s.focus) || SENTENCES[l].any.push(s.focus); }
