// DAZZLE (1917): reference-style Short (see docs/REFERENCE_STYLE_STUDY.md). One narrator, Rick formula script, 1-2 word captions,
// continuous moves with dissolves, no labels. Facts: WWI U-boat losses; a painter serving in the naval reserve proposed dazzle; models
// tested on a turntable through a periscope; ~4,000 merchant + ~400 naval ships painted; aim = mislead course/speed; effectiveness debated.
export const FPS = 30, W = 1080, H = 1920, TAIL_S = 0.9;
export const HERD = { kind: 'none', h: 1, px: 900 };
export const CAPTIONS = {};   // reference style: built from the spoken words (engine buildCaptions)

export const CAST = { painter: 1.72, admiral: 1.74, admiral2: 1.68, sailor: 1.74, sailor2: 1.8, captain: 1.74, crew: 1.76 };
export const SPEAKERS = { l04: 'painter', l05: 'admiral' };   // narrator speaks the quote; this character lip-syncs it

export const STATES = {};
const st = (key, who, o) => (STATES[key] = { who, ...o }, key);
const PA = { paint: st('pa_paint', 'painter', { pose: 'point_out', face: 'k:happy', blink: true }), proud: st('pa_proud', 'painter', { pose: 'hands_hips', face: 'proud' }), talk: st('pa_talk', 'painter', { pose: 'point_up', face: 'k:happy', talk: true }),
  back: st('pa_back', 'painter', { view: 'back', pose: 'stand' }), squint: st('pa_squint', 'painter', { pose: 'hold_up', face: 'sus' }), show: st('pa_show', 'painter', { pose: 'point_out', face: 'k:smirk', blink: true }) };
const AD = { stare: st('ad_stare', 'admiral', { pose: 'hands_hips', face: 'jawdrop' }), talk: st('ad_talk', 'admiral', { pose: 'flinch', face: 'k:surprised', talk: true }), sigh: st('ad_sigh', 'admiral', { pose: 'shrug', face: 'k:sad', blink: true }) };
const A2 = { sus: st('a2_sus', 'admiral2', { pose: 'hands_hips', face: 'sus' }), bruh: st('a2_bruh', 'admiral2', { pose: 'shrug', face: 'bruh' }) };
const SA = { look: st('sa_look', 'sailor', { pose: 'hand_mouth', face: 'confused' }), cheer: st('sa_cheer', 'sailor', { pose: 'cheer', face: 'k:happy' }) };
const S2 = { look: st('s2_look', 'sailor2', { pose: 'point_out', face: 'k:smirk', blink: true }) };
const CA = { scope: st('ca_scope', 'captain', { pose: 'hold_up', face: 'k:smirk', blink: true }), grin: st('ca_grin', 'captain', { pose: 'point_out', face: 'evil' }), shock: st('ca_shock', 'captain', { pose: 'flinch', face: 'jawdrop' }), confused: st('ca_confused', 'captain', { pose: 'shrug', face: 'confused' }) };
const CR = { work: st('cr_work', 'crew', { pose: 'push', face: 'strain' }), sus: st('cr_sus', 'crew', { pose: 'hands_hips', face: 'sus' }), shock: st('cr_shock', 'crew', { pose: 'flinch', face: 'terrified' }) };

export const SENTENCES = {
  l01: { any: ['painter', 'hullSide'] }, l02: { any: ['gray', 'tip'] }, l03: { any: ['gray', 'tip'] }, l04: ['painter'], l05: { any: ['admiral', 'admiral2'] }, l06: { any: ['sketch', 'admiral'] },
  l07: { any: ['turntable', 'painter'] }, l08: ['harbour'], l09: { any: ['captain', 'target'] }, l10: { any: ['captain', 'target'] }, l11: ['target'], l12: ['captain'], l13: ['target'],
  l14: ['target'], l15: { any: ['target', 'bow', 'stern'] }, l16: ['convoy'], l17: { any: ['convoy', 'target'] },
};
export const EVENTS = { leave: [['Weeks', 0, 'l08'], -0.2], attack: [['Out', 0, 'l09'], -3.0], fire: [['fires', 0, 'l10'], 0.0], sink: [['You', 0, 'l02'], -1.0] };

const P = (x, y, z) => [x, y, z];
const SX = 150, AZ = -150, TX = -150, UX = 150, UZ = -150, PL = 1.3;
const none = { mode: 'none' };
const painterDock = [{ who: 'painter', state: PA.paint, pos: P(11.2, PL, 5.0) }, { who: 'painter', state: PA.proud, pos: P(11.2, PL, 5.0), at: ['warship', 0, 'l01'] }, { who: 'painter', state: PA.show, pos: P(11.2, PL, 5.0), at: ['enemy', 0, 'l01'] }, { who: 'sailor', state: SA.look, pos: P(-4.6, 1.2, 6.2) }];
const sub = (extra = []) => [{ who: 'captain', state: CA.scope, pos: P(UX + 0.45, 0, UZ + 0.45) }, { who: 'crew', state: CR.work, pos: P(UX - 2.3, 0, UZ - 0.5) }, ...extra];
const scopeCam = (aim0, aim1, lens = 62) => ({ rel: 'truck', scope: true, light: 'day', place: 'SEA', cam: [{ t: 0, pos: P(-3, 0.9, 46), aim: aim0, lens }, { t: 1, pos: P(-1.5, 0.92, 45), aim: aim1, lens: lens + 4 }], focus: 'target', acts: [], emus: none });
export const SHOTS = [
  // l01 hook: the painter zigzags a warship
  { id: 's01', move: 'low-angle tracking', from: ['He', 0, 'l01'], light: 'golden', place: 'DOCK', cam: [{ t: 0, pos: P(10.0, 1.5, 8.6), aim: P(11.3, 2.25, 5.0), lens: 28 }, { t: 1, pos: P(10.6, 1.7, 7.3), aim: P(11.3, 2.3, 5.0), lens: 28 }], focus: 'painter', acts: painterDock, emus: none },
  { id: 's02', move: 'side tracking', from: ['zigzags', 0, 'l01'], light: 'golden', place: 'DOCK', cam: [{ t: 0, pos: P(7.5, 2.0, 8.0), aim: P(9.5, 1.7, 3.8), lens: 30 }, { t: 1, pos: P(10.5, 2.05, 8.0), aim: P(12.5, 1.7, 3.8), lens: 30 }], focus: 'hullSide', acts: painterDock, emus: none },
  { id: 's03', move: 'crane up', from: ['enemy', 0, 'l01'], light: 'golden', place: 'DOCK', cam: [{ t: 0, pos: P(12, 2.6, 11), aim: P(12, 1.6, 3), lens: 28 }, { t: 1, pos: P(0, 20, 44), aim: P(12, 0, 0), lens: 26 }], focus: 'hullSide', acts: painterDock, emus: none },
  // l02-l03 the stakes
  { id: 's04', move: 'aerial drone tracking', from: ['You', 0, 'l02'], light: 'storm', place: 'SEA', orbit: { c: P(SX - 10, 1, -30), r: 28, y: [11, 8], a: [0.5, 1.15] }, lens: 28, focus: 'gray', acts: [], emus: none },
  { id: 's05', move: 'low-angle tracking', from: ['sinking', 0, 'l02'], light: 'storm', place: 'SEA', cam: [{ t: 0, pos: P(SX - 30, 0.55, -13), aim: P(SX - 10, 1.6, -30), lens: 30 }, { t: 1, pos: P(SX - 19, 0.55, -11), aim: P(SX - 10, 1.6, -30), lens: 30 }], focus: 'gray', acts: [], emus: none },
  { id: 's06', move: 'rack focus', from: ['Gray', 0, 'l03'], light: 'storm', place: 'SEA', cam: [{ t: 0, pos: P(SX - 5.3, 0.6, -13.4), aim: P(SX - 9, 1.2, -30), lens: 34 }, { t: 1, pos: P(SX - 5.2, 0.62, -13.6), aim: P(SX - 9.2, 1.25, -30), lens: 36 }],
    rack: [{ t: 0, focus: 2.7 }, { t: 0.35, focus: 2.7 }, { t: 0.8, focus: 17 }], focus: 'tip', acts: [], emus: none },
  // l04-l06 the Admiralty
  { id: 's07', move: 'crane down', from: ['So', 0, 'l04'], light: 'interior', place: 'ADMIRALTY', cam: [{ t: 0, pos: P(0, 4.0, AZ + 5.6), aim: P(0, 0.9, AZ - 2), lens: 24 }, { t: 1, pos: P(0.5, 1.7, AZ + 4.2), aim: P(0.4, 1.3, AZ - 1.4), lens: 24 }], focus: 'admiral',
    acts: [{ who: 'admiral', state: AD.sigh, pos: P(-0.9, 0, AZ - 2.5) }, { who: 'admiral', state: AD.stare, pos: P(-0.9, 0, AZ - 2.5), at: ['Admiralty', 0, 'l04'] }, { who: 'admiral2', state: A2.sus, pos: P(0.9, 0, AZ - 2.6) }, { who: 'painter', state: PA.proud, pos: P(1.9, 0, AZ + 0.3) }, { who: 'painter', state: PA.show, pos: P(1.9, 0, AZ + 0.3), at: ['navy', 0, 'l04'] }], emus: none },
  { id: 's08', move: 'dolly in', from: ['stop', 0, 'l04'], light: 'interior', place: 'ADMIRALTY', cam: [{ t: 0, pos: P(1.3, 1.45, AZ + 2.8), aim: P(1.9, 1.42, AZ + 0.3), lens: 30 }, { t: 1, pos: P(1.55, 1.45, AZ + 1.9), aim: P(1.9, 1.45, AZ + 0.3), lens: 30 }], focus: 'painter',
    acts: [{ who: 'painter', state: PA.talk, pos: P(1.9, 0, AZ + 0.3) }], emus: none },
  { id: 's09', move: 'over-the-shoulder tracking', from: ['admirals', 0, 'l05'], light: 'interior', place: 'ADMIRALTY', cam: [{ t: 0, pos: P(2.4, 1.65, AZ + 1.4), aim: P(-0.1, 1.35, AZ - 2.5), lens: 28 }, { t: 1, pos: P(2.2, 1.62, AZ + 1.2), aim: P(-0.1, 1.38, AZ - 2.5), lens: 30 }], focus: 'admiral',
    acts: [{ who: 'painter', state: PA.back, pos: P(1.9, 0, AZ + 0.3) }, { who: 'admiral', state: AD.stare, pos: P(-0.9, 0, AZ - 2.5) }, { who: 'admiral2', state: A2.sus, pos: P(0.9, 0, AZ - 2.6) }], emus: none },
  { id: 's10', move: 'dolly zoom', from: ['A', 0, 'l05'], light: 'interior', place: 'ADMIRALTY', cam: [{ t: 0, pos: P(-0.9, 1.45, AZ - 0.7), aim: P(-0.9, 1.45, AZ - 2.5), lens: 26 }, { t: 1, pos: P(-0.9, 1.45, AZ + 1.4), aim: P(-0.9, 1.45, AZ - 2.5), lens: 26 }], focus: 'admiral',
    acts: [{ who: 'admiral', state: AD.talk, pos: P(-0.9, 0, AZ - 2.5) }], emus: none },
  { id: 's11', move: 'rack focus', from: ['desperate', 0, 'l06'], light: 'interior', place: 'ADMIRALTY', cam: [{ t: 0, pos: P(2.0, 1.62, AZ + 0.9), aim: P(2.88, 1.52, AZ - 0.34), lens: 32 }, { t: 1, pos: P(2.1, 1.6, AZ + 0.8), aim: P(2.88, 1.52, AZ - 0.34), lens: 34 }],
    rack: [{ t: 0, focus: 1.3 }, { t: 0.45, focus: 1.3 }, { t: 0.85, focus: 3.8 }], focus: 'sketch',
    acts: [{ who: 'admiral', state: AD.sigh, pos: P(-0.9, 0, AZ - 2.5) }, { who: 'admiral2', state: A2.bruh, pos: P(0.9, 0, AZ - 2.6) }], emus: none },
  // l07 the studio
  { id: 's12', move: 'side tracking', from: ['carves', 0, 'l07'], light: 'interior', place: 'STUDIO', cam: [{ t: 0, pos: P(TX - 2.4, 1.6, 2.6), aim: P(TX - 1.6, 1.2, -2.4), lens: 28 }, { t: 1, pos: P(TX + 1.2, 1.6, 2.6), aim: P(TX - 0.2, 1.2, -2.4), lens: 28 }], focus: 'painter',
    acts: [{ who: 'painter', state: PA.proud, pos: P(TX - 1.3, 0, -2.4) }, { who: 'painter', state: PA.show, pos: P(TX - 1.3, 0, -2.4), at: ['painted', 0, 'l07'] }], emus: none },
  { id: 's13', move: '360° orbit', from: ['spins', 0, 'l07'], light: 'interior', place: 'STUDIO', dof: 'macro', orbit: { c: P(TX + 0.2, 0.98, -2.2), r: 0.95, y: [1.2, 1.08], a: [0.6, 2.4] }, lens: 32, focus: 'turntable', acts: [], emus: none },
  { id: 's14', move: 'over-the-shoulder tracking', from: ['front', 0, 'l07'], light: 'interior', place: 'STUDIO', cam: [{ t: 0, pos: P(TX + 1.5, 1.62, 2.2), aim: P(TX + 0.2, 1.0, -2.2), lens: 30 }, { t: 1, pos: P(TX + 1.35, 1.58, 1.9), aim: P(TX + 0.2, 1.0, -2.2), lens: 32 }], focus: 'turntable',
    acts: [{ who: 'painter', state: PA.squint, pos: P(TX + 0.62, 0, 0.85) }], emus: none },
  // l08 the dazzled fleet leaves port
  { id: 's15', move: 'aerial drone tracking', from: ['Weeks', 0, 'l08'], light: 'golden', place: 'DOCK', cam: [{ t: 0, pos: P(-8, 15, 6), aim: P(8, 0, -38), lens: 26 }, { t: 1, pos: P(4, 12.5, 2), aim: P(16, 0, -40), lens: 26 }], focus: 'harbour',
    acts: [], emus: none },
  { id: 's16', move: 'side tracking', from: ['optical', 0, 'l08'], light: 'golden', place: 'DOCK', cam: [{ t: 0, pos: P(6, 1.6, -14), aim: P(10, 1.8, -27), lens: 28 }, { t: 1, pos: P(13, 1.65, -14), aim: P(17, 1.8, -27), lens: 28 }], focus: 'harbour', acts: [], emus: none },
  // l09-l12 the attack
  { id: 's17', move: 'dolly in', from: ['Out', 0, 'l09'], light: 'sub', place: 'SUB', cam: [{ t: 0, pos: P(UX - 1.7, 1.42, UZ + 1.45), aim: P(UX + 0.3, 1.38, UZ), lens: 28 }, { t: 1, pos: P(UX - 1.0, 1.42, UZ + 1.25), aim: P(UX + 0.35, 1.4, UZ), lens: 28 }], focus: 'captain', acts: sub([{ who: 'crew', state: CR.sus, pos: P(UX - 2.3, 0, UZ - 0.5), at: ['raises', 0, 'l09'] }, { who: 'captain', state: CA.grin, pos: P(UX + 0.45, 0, UZ + 0.45), at: ['periscope', 0, 'l09'] }]), emus: none },
  { id: 's18', move: 'front tracking', from: ['there', 0, 'l09'], ...scopeCam(P(0, 2.2, 0), P(0, 2.3, 0)) },
  { id: 's19', move: 'dolly in', from: ['lines', 0, 'l10'], light: 'sub', place: 'SUB', cam: [{ t: 0, pos: P(UX + 1.1, 1.55, UZ + 1.6), aim: P(UX + 0.45, 1.5, UZ + 0.45), lens: 30 }, { t: 1, pos: P(UX + 0.9, 1.55, UZ + 1.35), aim: P(UX + 0.45, 1.52, UZ + 0.45), lens: 30 }], focus: 'captain',
    acts: sub([{ who: 'captain', state: CA.grin, pos: P(UX + 0.45, 0, UZ + 0.45), at: ['ahead', 0, 'l10'] }]), emus: none },
  { id: 's20', move: 'side tracking', from: ['ahead', 0, 'l10'], ...scopeCam(P(0, 2.2, 0), P(11, 2.2, 0)) },
  { id: 's21', move: 'handheld', from: ['fires', 0, 'l10'], light: 'sub', place: 'SUB', hand: 0.6, kicks: [['fires', 0, 'l10']], cam: [{ t: 0, pos: P(UX + 1.9, 1.35, UZ + 1.25), aim: P(UX - 0.4, 1.25, UZ), lens: 26 }, { t: 1, pos: P(UX + 1.8, 1.35, UZ + 1.2), aim: P(UX - 0.4, 1.25, UZ), lens: 26 }], focus: 'captain',
    acts: sub([{ who: 'crew', state: CR.sus, pos: P(UX - 2.3, 0, UZ - 0.5) }]), emus: none },
  { id: 's22', move: 'low-angle tracking', from: ['torpedo', 0, 'l11'], rel: 'truck', light: 'day', place: 'SEA', cam: [{ t: 0, pos: P(-28, 0.55, 12), aim: P(-16, 0.4, 0), lens: 26 }, { t: 1, pos: P(-26, 0.6, 9), aim: P(-15, 0.6, 0), lens: 26 }], focus: 'target', acts: [], emus: none },
  { id: 's23', move: 'dolly zoom', from: ['Wait', 0, 'l12'], light: 'sub', place: 'SUB', cam: [{ t: 0, pos: P(UX + 0.45, 1.5, UZ + 1.45), aim: P(UX + 0.45, 1.5, UZ + 0.45), lens: 30 }, { t: 1, pos: P(UX + 0.45, 1.5, UZ + 1.95), aim: P(UX + 0.45, 1.5, UZ + 0.45), lens: 30 }], focus: 'captain',
    acts: sub([{ who: 'captain', state: CA.shock, pos: P(UX + 0.45, 0, UZ + 0.45) }, { who: 'crew', state: CR.shock, pos: P(UX - 2.3, 0, UZ - 0.5) }]), emus: none },
  // l13-l15 the reveal
  { id: 's24', move: 'crane up', from: ['Well', 0, 'l13'], rel: 'truck', light: 'golden', place: 'SEA', cam: [{ t: 0, pos: P(8, 0.8, 16), aim: P(0, 3, 0), lens: 26 }, { t: 1, pos: P(12, 9, 26), aim: P(0, 2, 0), lens: 26 }], focus: 'target', acts: [], emus: none },
  { id: 's25', move: 'front tracking', from: ['Torpedoes', 0, 'l14'], ...scopeCam(P(2, 2.2, 0), P(4, 2.2, 0), 54), arrows: ['real'] },
  { id: 's26', move: 'dolly in', from: ['guessing', 0, 'l14'], ...scopeCam(P(3, 2.2, 0), P(3, 2.2, 0), 50), arrows: ['real', 'guess'] },
  { id: 's27', move: 'macro product tracking', from: ['stripes', 0, 'l15'], rel: 'truck', light: 'golden', place: 'SEA', cam: [{ t: 0, pos: P(4, 1.8, 17), aim: P(11, 1.7, 0), lens: 34 }, { t: 1, pos: P(7, 1.8, 16.5), aim: P(13, 1.7, 0), lens: 34 }], focus: 'target', acts: [], emus: none },
  { id: 's28', move: 'rear tracking', from: ['stern', 0, 'l15'], rel: 'truck', light: 'golden', place: 'SEA', cam: [{ t: 0, pos: P(-5, 1.8, 17), aim: P(-11, 1.7, 0), lens: 34 }, { t: 1, pos: P(-8, 1.8, 16.5), aim: P(-13, 1.7, 0), lens: 34 }], focus: 'target', acts: [], emus: none },
  { id: 's29', move: 'handheld', from: ['captain', 0, 'l15'], hand: 0.25, ...scopeCam(P(3, 2.2, 0), P(3.5, 2.2, 0), 50), arrows: ['real', 'guess'] },
  // l16-l17 the payoff
  { id: 's30', move: 'fly-through', from: ['Britain', 0, 'l16'], light: 'golden', place: 'SEA', cam: [{ t: 0, pos: P(SX + 30, 14, -40), aim: P(SX + 50, 0, -80), lens: 26 }, { t: 1, pos: P(SX + 50, 10, -52), aim: P(SX + 64, 0, -82), lens: 26 }], focus: 'convoy', acts: [], emus: none },
  { id: 's31', move: 'dolly in', from: ['You', 0, 'l17'], ...scopeCam(P(1, 2.2, 0), P(1, 2.2, 0), 44), light: 'golden', arrows: ['guess'] },
];
