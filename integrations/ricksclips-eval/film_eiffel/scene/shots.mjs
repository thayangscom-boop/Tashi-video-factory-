// HE SOLD THE EIFFEL TOWER (Paris, 1925): 9:16 Short in the reference style (docs/REFERENCE_STYLE_STUDY.md).
// One narrator, Rick formula script, 1-2 word captions, continuous moves with dissolves, no labels.
// Facts (see deliver/PUBLISH.md for sources): 1925; a con man read a newspaper piece on the tower's upkeep costs; forged government stationery;
// invited scrap metal dealers to a hotel; said the tower would be sold for scrap in secret; a limousine tour; one dealer paid, plus a bribe;
// the con man left for Vienna; the dealer is said to have been too embarrassed to report it; a second attempt ended with a report to the police.
export const FPS = 30, W = 1080, H = 1920, TAIL_S = 1.0;
export const HERD = { kind: 'none', h: 1, px: 900 };
export const CAPTIONS = {};
export const CAST = { conman: 1.8, dealer: 1.72, dealer2: 1.66, dealer3: 1.76, dealer4: 1.8, buyer2: 1.84, police: 1.76, waiter: 1.6 };
export const SPEAKERS = { l05: 'conman' };
export const EVENTS = { drive: [['He', 0, 'l07'], -0.6], depart: [['Vienna', 0, 'l10'], -0.9] };

export const STATES = {};
const S = (who, pose, face, o = {}) => { const key = [who, pose, face.replace('k:', ''), o.view || '', o.talk ? 't' : '', o.dir === -1 ? 'L' : '', o.prop || ''].filter(Boolean).join('_'); STATES[key] = { who, pose, face, ...(o.blink === false ? {} : { blink: !o.talk && !o.view }), ...o }; return key; };
const P = (x, y, z) => [x, y, z];
const none = { mode: 'none' };
const a = (who, pose, face, pos, o = {}) => { const { at, to, attach, cycle, rate, ...so } = o; return { who, state: S(who, pose, face, so), pos, ...(at ? { at } : {}), ...(to ? { to } : {}), ...(attach ? { attach } : {}) }; };
const walk = (who, face, pos, to, rate = 6, o = {}) => ({ who, state: S(who, 'walk0', face, { blink: false, ...o }), cycle: [S(who, 'walk0', face, { blink: false, ...o }), S(who, 'walk1', face, { blink: false, ...o })], rate, pos, to });
const C = (p0, a0, p1, a1, l0 = 28, l1 = l0) => [{ t: 0, pos: p0, aim: a0, lens: l0 }, { t: 1, pos: p1, aim: a1, lens: l1 }];
const sh = (id, move, from, place, light, cam, focus, acts = [], extra = {}) => ({ id, move, from, place, light, cam, focus, acts, emus: none, ...extra });

const PV = 0.16, CFX = -6, CFZ = 6.6, SX = 300, GX = -300, GZ = 200, PL = 1.1, TWZ = -105;
const seat = P(CFX - 0.75, PV, CFZ + 0.15);
// the dealers around the salon table
const D = { dealer: P(SX + 1.95, 0, -2.2), dealer3: P(SX + 1.95, 0, 0.2), dealer2: P(SX - 1.95, 0, -1.4), dealer4: P(SX - 1.95, 0, 0.9) }, HEAD = P(SX, 0, -4.9);
const dealers = (f1, f2, f3, f4, pose = 'stand') => [a('dealer', pose, f1, D.dealer), a('dealer2', 'stand', f2, D.dealer2), a('dealer3', 'hands_hips', f3, D.dealer3), a('dealer4', 'stand', f4, D.dealer4)];
const strollers = () => [walk('waiter', 'k:happy', P(-12, PV, 7.4), P(-8.6, PV, 7.3), 6), walk('police', 'k:happy', P(16, PV, -6.9), P(11, PV, -6.9), 5), walk('dealer4', 'k:happy', P(-20, PV, -6.9), P(-15, PV, -6.9), 5)];

export const SHOTS = [
  // ---- l01 hook ----
  sh('s01', 'low-angle tracking', ['He', 0, 'l01'], 'TOWER', 'golden', C(P(1.6, 0.75, 3.4), P(0.2, 3.9, -6), P(0.5, 0.85, 2.6), P(0.1, 4.2, -6), 24), 'conman', [a('conman', 'point_up', 'smug', P(-0.75, 0, -1.6)), a('dealer', 'stand', 'amazed', P(1.0, 0, -1.9))]),
  sh('s02', 'dolly in', ['scrap', 0, 'l01'], 'TOWER', 'golden', C(P(0.3, 1.5, 1.9), P(0.15, 1.42, -1.7), P(0.2, 1.5, 0.9), P(0.15, 1.44, -1.7), 32), 'dealer', [a('conman', 'hold_out', 'smug', P(-0.75, 0, -1.6)), a('dealer', 'hold_out', 'money', P(1.0, 0, -1.9), { dir: -1 })]),
  sh('s03', 'crane up', ['And', 0, 'l01'], 'TOWER', 'golden', C(P(3, 2, -34), P(0, 34, TWZ), P(5, 26, -46), P(0, 96, TWZ), 24), 'tower'),
  // ---- l02 the newspaper ----
  sh('s04', 'aerial drone tracking', ['You', 0, 'l02'], 'TOWER', 'day', C(P(-40, 15, -22), P(-6, -4, 7), P(-25, 7.5, -11), P(-6, -1.5, 7), 26), 'cafe', [a('conman', 'sit_chair', 'k:happy', seat), ...strollers()]),
  sh('s05', 'side tracking', ['con', 0, 'l02'], 'TOWER', 'day', C(P(-9.4, 1.35, 3.4), P(-6.9, 1.2, 6.8), P(-7.3, 1.35, 3.2), P(-6.6, 1.2, 6.8), 32), 'conman', [a('conman', 'sit_chair', 'curious', seat), a('waiter', 'stand', 'k:happy', P(-4.3, PV, 8.0))]),
  sh('s06', 'macro product tracking', ['newspaper', 0, 'l02'], 'TOWER', 'day', C(P(-6.0, 1.52, 7.25), P(-6.08, 0.93, 6.3), P(-6.06, 1.42, 7.05), P(-6.08, 0.93, 6.3), 40), 'newspaper', [], { dof: 'macro' }),
  sh('s07', 'rack focus', ['costs', 0, 'l02'], 'TOWER', 'day', C(P(-7.9, 1.38, 8.1), P(-4.5, 20, -40), P(-7.7, 1.36, 7.9), P(-4.3, 22, -40), 30), 'tower', [a('conman', 'sit_chair', 'curious', seat, { view: 'back' })], { rack: [{ t: 0, focus: 1.6 }, { t: 0.3, focus: 1.6 }, { t: 0.8, focus: 110 }] }),
  // ---- l03 ----
  sh('s08', 'dolly in', ['Most', 0, 'l03'], 'TOWER', 'day', C(P(-7.4, 1.32, 4.4), P(-6.75, 1.3, 6.75), P(-7.15, 1.32, 5.1), P(-6.75, 1.32, 6.75), 36), 'conman', [a('conman', 'sit_chair', 'curious', seat), a('conman', 'sit_chair', 'sneaky', seat, { at: ['page', 0, 'l03'] })]),
  sh('s09', 'dolly zoom', ['He', 0, 'l03'], 'TOWER', 'day', C(P(-6.75, 1.36, 5.5), P(-6.75, 1.36, 6.75), P(-6.75, 1.36, 4.6), P(-6.75, 1.36, 6.75), 34), 'conman', [a('conman', 'sit_chair', 'money', seat)]),
  // ---- l04 the letterhead, the invitation ----
  sh('s10', 'crane down', ['So', 0, 'l04'], 'SALON', 'salon', C(P(SX + 2.6, 2.7, 3.1), P(SX + 3.5, 1.1, 5.5), P(SX + 2.9, 1.7, 3.7), P(SX + 3.55, 1.2, 5.6), 30), 'conman', [a('conman', 'write', 'sneaky', P(SX + 3.75, 0, 6.05))], { whip: true }),
  sh('s11', 'macro product tracking', ['fake', 0, 'l04'], 'SALON', 'salon', C(P(SX + 3.42, 1.5, 5.82), P(SX + 3.35, 0.96, 5.22), P(SX + 3.37, 1.4, 5.7), P(SX + 3.35, 0.96, 5.22), 40), 'letter', [], { dof: 'macro' }),
  sh('s12', 'crane down', ['invites', 0, 'l04'], 'SALON', 'salon', C(P(SX, 4.4, 5.9), P(SX, 1.9, -4), P(SX, 2.1, 4.9), P(SX, 1.5, -4.6), 24), 'salon', [a('conman', 'hands_hips', 'smug', HEAD), ...dealers('curious', 'sus', 'curious', 'k:happy')]),
  sh('s13', 'side tracking', ['scrap', 0, 'l04'], 'SALON', 'salon', C(P(SX - 0.4, 1.6, 1.6), P(SX + 2.0, 1.5, -0.6), P(SX - 0.4, 1.6, -1.2), P(SX + 2.0, 1.5, -1.9), 30), 'dealer', dealers('curious', 'sus', 'sus', 'k:happy')),
  // ---- l05 the pitch (quote) ----
  sh('s14', 'dolly in', ['He', 0, 'l05'], 'SALON', 'salon', C(P(SX + 0.5, 1.5, -2.2), P(SX - 0.2, 1.4, -5), P(SX + 0.35, 1.5, -3.2), P(SX - 0.1, 1.42, -5), 30), 'conman', [a('conman', 'point_out', 'smug', HEAD, { talk: true, dir: -1 })]),
  sh('s15', 'macro product tracking', ['tearing', 0, 'l05'], 'SALON', 'salon', C(P(SX - 1.0, 1.62, -3.9), P(SX - 2.3, 1.55, -6.2), P(SX - 1.35, 1.6, -4.5), P(SX - 2.3, 1.6, -6.2), 36), 'engraving'),
  sh('s16', 'over-the-shoulder tracking', ['seven', 0, 'l05'], 'SALON', 'salon', C(P(SX + 0.7, 1.85, -6.5), P(SX, 1.35, -1), P(SX + 0.4, 1.8, -6.3), P(SX, 1.38, -1), 24), 'dealer', [a('conman', 'point_up', 'smug', HEAD, { view: 'back' }), ...dealers('jawdrop', 'amazed', 'starstruck', 'omg')]),
  sh('s17', 'dolly zoom', ['highest', 0, 'l05'], 'SALON', 'salon', C(P(SX + 0.7, 1.5, -1.4), P(SX + 1.95, 1.5, -2.2), P(SX + 0.1, 1.5, -0.9), P(SX + 1.95, 1.5, -2.2), 34), 'dealer', [a('dealer', 'stand', 'money', D.dealer)]),
  // ---- l06 keep it secret ----
  sh('s18', 'dolly in', ['And', 0, 'l06'], 'SALON', 'salon', C(P(SX + 0.2, 1.52, -2.9), P(SX, 1.52, -4.9), P(SX + 0.15, 1.52, -3.5), P(SX, 1.54, -4.9), 38), 'conman', [a('conman', 'finger_up', 'sneaky', HEAD)]),
  sh('s19', 'handheld', ['or', 0, 'l06'], 'SALON', 'salon', C(P(SX - 0.1, 1.6, -4.8), P(SX, 1.4, 0), P(SX - 0.1, 1.6, -4.4), P(SX, 1.4, 0), 20), 'dealer2', dealers('eek', 'awkward', 'eek', 'awkward', 'hand_mouth'), { hand: 0.5 }),
  // ---- l07 the limousine tour ----
  sh('s20', 'side tracking', ['He', 0, 'l07'], 'TOWER', 'golden', C(P(5.5, 1.0, 6.4), P(0, 3.4, -1.6), P(4.4, 1.1, 5.6), P(0, 3.8, -1.6), 24), 'limo', [], { rel: 'truck', limo: true, whip: true }),
  sh('s21', 'low-angle tracking', ['tower', 0, 'l07'], 'TOWER', 'golden', C(P(3.6, 0.8, 5.6), P(2.0, 4.6, -6), P(2.6, 0.9, 5.0), P(2.0, 5.0, -6), 24), 'conman', [a('conman', 'point_up', 'smug', P(0.6, 0, 1.3)), a('dealer', 'stand', 'amazed', P(2.2, 0, 1.5)), a('dealer2', 'stand', 'starstruck', P(3.7, 0, 1.1)), a('dealer3', 'hands_hips', 'amazed', P(-0.9, 0, 0.9))], { limo: true, limoX: 3 }),
  sh('s22', 'fly-through', ['inspection', 0, 'l07'], 'TOWER', 'golden', C(P(0, 2.2, -38), P(0, 40, TWZ), P(0, 5, -66), P(0, 84, TWZ), 22), 'tower'),
  // ---- l08 the mark wins ----
  sh('s23', 'front tracking', ['One', 0, 'l08'], 'SALON', 'salon', C(P(SX + 0.5, 1.5, -1.0), P(SX + 1.95, 1.5, -2.2), P(SX + 0.8, 1.5, -1.3), P(SX + 1.95, 1.5, -2.2), 32), 'dealer', [a('dealer', 'stand', 'puppy', D.dealer), a('dealer', 'cheer', 'delight', D.dealer, { at: ['wins', 0, 'l08'] }), a('dealer3', 'hands_hips', 'grumpy', D.dealer3)], { whip: true }),
  // ---- l09 the bribe ----
  sh('s24', 'dolly in', ['Then', 0, 'l09'], 'SALON', 'salon', C(P(SX - 1.1, 1.5, 5.6), P(SX - 1.5, 1.5, 3.4), P(SX - 1.2, 1.5, 4.9), P(SX - 1.5, 1.52, 3.4), 34), 'conman', [a('conman', 'shrug', 'puppy', P(SX - 1.5, 0, 3.4))], { cash: true }),
  sh('s25', 'rear tracking', ['officials', 0, 'l09'], 'SALON', 'salon', C(P(SX - 2.2, 1.7, 5.4), P(SX + 0.6, 1.35, 2.6), P(SX - 1.9, 1.65, 5.6), P(SX + 0.8, 1.35, 2.6), 26), 'dealer', [a('conman', 'shrug', 'puppy', P(SX - 1.5, 0, 3.4), { view: 'back' }), a('dealer', 'hand_mouth', 'curious', P(SX + 1.5, 0, 3.0))], { cash: true }),
  sh('s26', 'macro product tracking', ['So', 0, 'l09'], 'SALON', 'salon', C(P(SX + 0.5, 1.6, 3.5), P(SX, 1.14, 1.9), P(SX + 0.25, 1.5, 3.0), P(SX, 1.14, 1.9), 36), 'cash', [a('dealer', 'hold_out', 'sneaky', P(SX + 1.5, 0, 1.8), { dir: -1 })], { cash: true, dof: 'macro' }),
  sh('s27', 'dolly zoom', ['bribe', 0, 'l09'], 'SALON', 'salon', C(P(SX - 1.3, 1.52, 4.6), P(SX - 1.5, 1.52, 3.4), P(SX - 1.2, 1.52, 5.4), P(SX - 1.5, 1.52, 3.4), 34), 'conman', [a('conman', 'stand', 'money', P(SX - 1.5, 0, 3.4))], { cash: true }),
  // ---- l10 the train to Vienna ----
  sh('s28', 'side tracking', ['He', 0, 'l10'], 'SALON', 'salon', C(P(SX + 0.4, 1.5, 6.7), P(SX + 0.6, 1.4, 3.5), P(SX + 1.5, 1.5, 6.7), P(SX + 1.9, 1.4, 3.6), 28), 'conman', [walk('conman', 'smug', P(SX - 0.4, 0, 3.4), P(SX + 2.6, 0, 3.8), 9), a('dealer', 'cheer', 'delight', P(SX - 2.2, 0, 2.2))]),
  sh('s29', 'crane down', ['and', 0, 'l10'], 'STATION', 'station', C(P(GX + 13, 5.4, GZ + 7.6), P(GX + 2, 3.0, GZ), P(GX + 9, 2.5, GZ + 6.4), P(GX + 1, 2.7, GZ + 1), 24), 'train', [walk('conman', 'smug', P(GX + 4.6, PL, GZ + 4.3), P(GX + 1.2, PL, GZ + 3.2), 8), a('waiter', 'stand', 'k:happy', P(GX + 6.4, PL, GZ + 6.6))], { whip: true }),
  sh('s30', 'low-angle tracking', ['Vienna', 0, 'l10'], 'STATION', 'station', C(P(GX + 3.4, 1.7, GZ + 4.8), P(GX + 0.2, 2.9, GZ + 0.8), P(GX + 4.6, 1.8, GZ + 5.0), P(GX + 2.4, 3.0, GZ + 0.8), 26), 'conman', [a('conman', 'cheer', 'smug', P(-0.15, 1.22, 1.75), { attach: 'train' })]),
  // ---- l11 nothing happens ----
  sh('s31', 'crane up', ['The', 0, 'l11'], 'TOWER', 'dusk', C(P(1.0, 1.0, -7.4), P(0, 1.5, -12), P(1.6, 1.5, -6.2), P(0, 3.4, -12), 26), 'dealer', [a('dealer', 'hold_watch', 'curious', P(0, 0, -12))], { lampsOn: true, whip: true }),
  sh('s32', 'dolly out', ['Nothing', 0, 'l11'], 'TOWER', 'dusk', C(P(0.3, 1.4, -9.2), P(0, 1.7, -12), P(0.8, 1.5, -5.4), P(0, 3.2, -12), 26), 'dealer', [a('dealer', 'shrug', 'confused', P(0, 0, -12))], { lampsOn: true }),
  // ---- l12 too embarrassed ----
  sh('s33', 'side tracking', ['And', 0, 'l12'], 'TOWER', 'dusk', C(P(30.5, 1.5, 2.2), P(33, 2.0, 9), P(32.2, 1.5, 2.8), P(34, 2.0, 9), 28), 'dealer', [walk('dealer', 'shy', P(30.2, PV, 6.6), P(32.3, PV, 7.3), 6), a('police', 'hands_hips', 'k:happy', P(35.6, PV, 7.9))], { lampsOn: true }),
  sh('s34', 'dolly in', ['he', 0, 'l12'], 'TOWER', 'dusk', C(P(31.9, 1.45, 4.6), P(32.3, 1.42, 7.3), P(32.1, 1.45, 5.5), P(32.3, 1.44, 7.3), 36), 'dealer', [a('dealer', 'hand_mouth', 'awkward', P(32.3, PV, 7.3)), a('police', 'hands_hips', 'curious', P(35.6, PV, 7.9))], { lampsOn: true }),
  // ---- l13 he comes back ----
  sh('s35', 'front tracking', ['So', 0, 'l13'], 'TOWER', 'golden', C(P(-1.2, 1.2, 3.6), P(-3.4, 3.0, -2), P(0.6, 1.25, 4.6), P(-1.6, 3.2, -1), 26), 'conman', [walk('conman', 'smug', P(-5.4, 0, -1.6), P(-2.6, 0, 0.3), 7)]),
  sh('s36', 'over-the-shoulder tracking', ['tries', 0, 'l13'], 'SALON', 'salon', C(P(SX + 2.5, 1.9, 1.5), P(SX - 0.4, 1.45, -5), P(SX + 2.3, 1.85, 1.1), P(SX - 0.4, 1.48, -5), 28), 'conman', [a('conman', 'point_out', 'smug', HEAD, { dir: -1 }), a('buyer2', 'hands_hips', 'sus', P(SX + 1.7, 0, -2.2), { view: 'back' }), a('dealer4', 'stand', 'curious', D.dealer2)], { whip: true }),
  // ---- l14 the police ----
  sh('s37', 'side tracking', ['This', 0, 'l14'], 'TOWER', 'day', C(P(29.4, 1.5, 2.4), P(32, 1.9, 9), P(32.4, 1.5, 2.8), P(34.4, 1.9, 9), 28), 'buyer2', [walk('buyer2', 'rage', P(27.6, PV, 6.6), P(33.4, PV, 7.4), 10), a('police', 'hands_hips', 'k:happy', P(35.6, PV, 7.9)), a('police', 'flinch', 'k:surprised', P(35.6, PV, 7.9), { at: ['police', 0, 'l14'] })], { whip: true }),
  sh('s38', 'handheld', ['and', 0, 'l14'], 'TOWER', 'day', C(P(4.2, 1.2, 3.8), P(3.2, 2.2, -1), P(-4.4, 1.2, 4.0), P(-5.4, 2.3, -1), 28), 'conman', [walk('conman', 'terrified', P(4, 0, -1.2), P(-5, 0, -0.8), 13, { dir: -1 }), walk('police', 'rage', P(7.6, 0, -1.6), P(-1.6, 0, -1.2), 13, { dir: -1 })], { hand: 0.7 }),
  // ---- l15 still standing ----
  sh('s39', '360° orbit', ['The', 0, 'l15'], 'TOWER', 'golden', null, 'tower', [], { orbit: { c: P(0, 66, TWZ), r: 150, y: [30, 64], a: [1.15, 1.75] }, lens: 24 }),
  sh('s40', 'dolly out', ['It', 0, 'l15'], 'TOWER', 'dusk', C(P(0, 2.2, -13), P(0, 52, TWZ), P(0, 1.5, 1.5), P(0, 44, TWZ), 24), 'tower', [walk('waiter', 'k:happy', P(-7, 0, -3.6), P(-3.6, 0, -3.4), 5), walk('dealer4', 'k:happy', P(8, 0, -2.6), P(5, 0, -2.8), 5, { dir: -1 })], { lampsOn: true }),
  // ---- l15b caught at last ----
  sh('s40b', 'rear tracking', ['He', 0, 'l15b'], 'STATION', 'station', C(P(GX + 5.4, 1.75, GZ + 6.8), P(GX + 2.6, 2.5, GZ + 3.6), P(GX + 4.8, 1.75, GZ + 6.2), P(GX + 2.6, 2.55, GZ + 3.6), 28), 'conman', [a('conman', 'shrug', 'awkward', P(GX + 2.0, PL, GZ + 3.6)), a('police', 'hands_hips', 'proud', P(GX + 3.5, PL, GZ + 3.9))], { whip: true, trainX: 0 }),
  sh('s40c', 'dolly in', ['in', 0, 'l15b'], 'STATION', 'station', C(P(GX + 2.4, 2.55, GZ + 6.4), P(GX + 2.0, 2.5, GZ + 3.6), P(GX + 2.2, 2.55, GZ + 5.4), P(GX + 2.0, 2.52, GZ + 3.6), 34), 'conman', [a('conman', 'shrug', 'awkward', P(GX + 2.0, PL, GZ + 3.6)), a('conman', 'stand', 'pout', P(GX + 2.0, PL, GZ + 3.6), { at: ['fake', 0, 'l15b'] }), a('police', 'hands_hips', 'proud', P(GX + 3.5, PL, GZ + 3.9))], { trainX: 0 }),
  // ---- l16 the moral ----
  sh('s41', 'dolly in', ['Turns', 0, 'l16'], 'TOWER', 'dusk', C(P(0.7, 1.15, 4.4), P(-0.6, 2.3, 0), P(0.3, 1.25, 3.3), P(-0.6, 2.2, 0), 28), 'conman', [a('conman', 'cool', 'smug', P(-0.8, 0, 0.6))], { lampsOn: true, whip: true }),
  sh('s42', 'crane up', ['fewer', 0, 'l16'], 'TOWER', 'dusk', C(P(0.3, 1.25, 3.3), P(-0.6, 2.2, 0), P(1.0, 1.6, 4.8), P(-0.5, 3.2, -3), 26), 'conman', [a('conman', 'cool', 'smug', P(-0.8, 0, 0.6)), a('conman', 'cool', 'troll', P(-0.8, 0, 0.6), { at: ['ask', 0, 'l16'] })], { lampsOn: true }),
];
for (const s of SHOTS) if (s.orbit) delete s.cam;
// story gate: while a line is spoken, the focus of one of its shots is on screen
export const SENTENCES = {}; for (const s of SHOTS) { const l = s.from[2]; (SENTENCES[l] ??= { any: [] }).any.includes(s.focus) || SENTENCES[l].any.push(s.focus); }
