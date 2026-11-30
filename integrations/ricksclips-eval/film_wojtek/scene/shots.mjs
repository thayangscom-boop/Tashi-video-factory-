// WOJTEK, THE SOLDIER BEAR (1942-1963): full Short, 1080x1920, 30 fps. One plan file, Tashi v7 vocabulary, realistic world.
// Facts used (several sources): cub found/bought in Iran 1942 by Polish soldiers (2nd Polish Corps); enlisted in the 22nd Artillery
// Supply Company so he could travel with them; private, then corporal; wrestled, loved beer and cigarettes; Monte Cassino 1944, where
// soldiers said he carried ammunition (debated, so attributed); company emblem = bear carrying a shell; Edinburgh Zoo 1947-1963,
// visited by old comrades, reacted to Polish; bronze statue in Edinburgh (2015) of the bear with a soldier.
export const FPS = 30, W = 1080, H = 1920, TAIL_S = 1.4;
export const HERD = { kind: 'bear', h: 1.8, px: 1290 };

export const CAPTIONS = {
  l01: 'During World War Two, | the Polish army promoted *a bear* / to | *corporal*',
  l02: 'And he | *earned it*',
  l03: 'Iran, 1942. | Polish soldiers on their *way to war* / met a boy | with a bear *cub*',
  l04: 'They took the cub | with them, and named him *Wojtek*',
  l05: 'Easy, little one | Here\'s your *milk*',
  l06: 'Wojtek grew up | with the *soldiers*',
  l07: 'He wrestled with them, | and he loved *beer and cigarettes*',
  l08: 'Then the army | had a *problem*',
  l09: 'To take him to Italy, | Wojtek had to be a *real soldier*',
  l10: 'Name, Wojtek. | Rank, *private* / | *Next!*',
  l11: 'So the bear was | officially *enlisted*',
  l12: 'In 1944, his company | reached Monte *Cassino*',
  l13: 'Shells had to be carried | from the trucks to the *big guns*',
  l14: 'Soldiers said Wojtek joined in, | carrying heavy crates of *ammunition*',
  l15: 'Look at | him *go!*',
  l16: 'He was promoted | to *corporal*',
  l17: 'His company even put | a bear carrying *a shell* / on their | *badge*',
  l18: 'After the war, Corporal Wojtek | retired to Edinburgh *Zoo*',
  l19: 'His old comrades | came to *visit*',
  l20: 'Wojtek! | It\'s *me!*',
  l21: 'When he heard Polish, | he would sit up, hoping for *a cigarette*',
  l22: 'Wojtek lived at the zoo | until *1963*',
  l23: 'Today, a bronze statue in Edinburgh | shows him walking beside *a Polish soldier*',
  l24: 'A bear who went to war, | and came home a *corporal*',
};

export const CAST = { bear: 1.8, cub: 0.42, soldier: 1.74, soldier2: 1.8, soldier3: 1.76, officer: 1.74, boy: 1.2, keeper: 1.74, veteran: 1.66, lady: 1.62, kid: 1.15, teen: 1.62, mom: 1.64 };
export const SPEAKERS = { l05: 'soldier', l10: 'officer', l15: 'soldier2', l20: 'veteran' };

export const STATES = {};
const st = (key, who, o) => (STATES[key] = { who, ...o }, key);
const BR = { sit: st('bear_sit', 'bear', { pose: 'sit', face: 'calm' }), happy: st('bear_happy', 'bear', { pose: 'sit', face: 'happy' }), stand: st('bear_stand', 'bear', { pose: 'stand', face: 'happy' }),
  carry: st('bear_carry', 'bear', { pose: 'carry', face: 'calm' }), wrestle: st('bear_wrestle', 'bear', { pose: 'wrestle', face: 'wow' }), drink: st('bear_drink', 'bear', { pose: 'drink', face: 'happy' }),
  wave: st('bear_wave', 'bear', { pose: 'wave', face: 'happy' }), sleep: st('bear_sleep', 'bear', { pose: 'sleep' }), walk: [0, 1, 2, 3].map(r => st('bear_walk' + r, 'bear', { pose: 'walk', run: r })),
  blink: st('bear_blink', 'bear', { pose: 'sit', face: 'blink' }) };
const CU = { sit: st('cub_sit', 'cub', { pose: 'sit', cub: true, face: 'wow' }), drink: st('cub_drink', 'cub', { pose: 'drink', cub: true, face: 'happy' }), happy: st('cub_happy', 'cub', { pose: 'sit', cub: true, face: 'happy' }) };
for (let r = 0; r < 4; r++) st('bear_run' + r, 'bear', { pose: 'walk', run: r });   // herd keys (unused herd = none)
const SO = { proud: st('so_proud', 'soldier', { pose: 'hands_hips', face: 'proud' }), kneel: st('so_kneel', 'soldier', { pose: 'kneel', face: 'k:happy', blink: true }), talk: st('so_talk', 'soldier', { pose: 'kneel', face: 'k:happy', talk: true }),
  point: st('so_point', 'soldier', { pose: 'point_out', face: 'k:smirk', blink: true }), carry: st('so_carry', 'soldier', { pose: 'grip_box', face: 'strain' }), salute: st('so_salute', 'soldier', { pose: 'finger_up', face: 'proud' }), walk: st('so_walk', 'soldier', { pose: 'walk0', face: 'k:standard' }) };
const S2 = { look: st('s2_look', 'soldier2', { pose: 'point_out', face: 'k:happy', talk: true }), laugh: st('s2_laugh', 'soldier2', { pose: 'cheer', face: 'k:happy' }), carry: st('s2_carry', 'soldier2', { pose: 'grip_box', face: 'strain' }) };
const S3 = { cheer: st('s3_cheer', 'soldier3', { pose: 'cheer', face: 'k:happy' }), wrestle: st('s3_wrestle', 'soldier3', { pose: 'push', face: 'strain' }), smirk: st('s3_smirk', 'soldier3', { pose: 'hands_hips', face: 'k:smirk', blink: true }) };
const OF = { worried: st('of_worried', 'officer', { pose: 'hand_mouth', face: 'k:surprised' }), talk: st('of_talk', 'officer', { pose: 'write', face: 'k:standard', talk: true }), proud: st('of_proud', 'officer', { pose: 'hold_up', face: 'proud' }), think: st('of_think', 'officer', { pose: 'hands_hips', face: 'k:sad', blink: true }) };
const BO = { show: st('boy_show', 'boy', { pose: 'point_out', face: 'k:happy', blink: true }) };
const VE = { call: st('ve_call', 'veteran', { pose: 'finger_up', face: 'k:happy', talk: true }), smile: st('ve_smile', 'veteran', { pose: 'stand', face: 'k:happy', blink: true }) };
const KE = { std: st('keeper_std', 'keeper', { pose: 'hands_hips', face: 'k:smirk', blink: true }) };
const VI = { lady: st('lady_wow', 'lady', { pose: 'hand_mouth', face: 'k:surprised' }), kid: st('kid_point', 'kid', { pose: 'point_up', face: 'k:happy' }), teen: st('teen_look', 'teen', { pose: 'point_out', face: 'k:happy', blink: true }), mom: st('mom_smile', 'mom', { pose: 'hands_hips', face: 'k:happy', blink: true }) };
const STAT = { soldier: st('statue_soldier', 'soldier', { pose: 'walk0', face: 'k:standard' }) };

export const STATUES = [
  { who: 'soldier', key: STAT.soldier, h: 2.0, pos: [-150 - 0.75, 0.7, 150 - 0.1] },
  { who: 'bear', key: BR.walk[1], h: 2.0, pos: [-150 + 0.75, 0.7, 150 + 0.05] },
];

export const SENTENCES = {
  l01: ['bear'], l02: ['bear'], l03: { any: ['boy', 'cub', 'soldier'] }, l04: ['cub'], l05: ['cub'], l06: ['bear'], l07: ['bear'], l08: ['officer'], l09: { any: ['bear', 'officer'] },
  l10: ['officer'], l11: { any: ['form', 'bear'] }, l12: { any: ['gun', 'monastery', 'crates'] }, l13: { any: ['crates', 'soldier', 'soldier2', 'gun'] }, l14: ['bear'], l15: { any: ['soldier2', 'bear'] },
  l16: ['bear'], l17: ['badge'], l18: { any: ['bear', 'zooSign'] }, l19: ['veteran'], l20: ['veteran'], l21: ['bear'], l22: ['bear'], l23: ['plinth'], l24: ['plinth'],
};
export const EVENTS = {};

const P = (x, y, z) => [x, y, z];
const OZ = -150, CX = 150, KX = -150, ZZ = 150, GX = -150, GZ = 150, PL = 0.5;
const none = { mode: 'none' };
const walk = (who, keys, from, to, at, rate = 6) => ({ who, state: keys[0], cycle: keys, rate, pos: from, to, ...(at != null ? { at } : {}) });
export const SHOTS = [
  // ---- l01-l02: the hook (Monte Cassino)
  { id: 's01', move: 'low-angle tracking', from: ['During', 0, 'l01'], light: 'smoky', place: 'CASSINO',
    cam: [{ t: 0, pos: P(KX + 3.2, 0.4, 4.6), aim: P(KX + 0.6, 1.6, 0.3), lens: 22 }, { t: 1, pos: P(KX + 1.4, 0.4, 4.9), aim: P(KX + 0.4, 1.7, 0.3), lens: 22 }], focus: 'bear',
    acts: [{ who: 'bear', state: BR.stand, pos: P(KX + 0.4, 0, 0.6) }, { who: 'soldier', state: SO.salute, pos: P(KX - 1.2, 0, 0.9) }, { who: 'soldier3', state: S3.cheer, pos: P(KX + 2.0, 0, 0.4) }], emus: none },
  { id: 's02', move: 'dolly in', from: ['corporal', 0, 'l01'], light: 'smoky', place: 'CASSINO',
    cam: [{ t: 0, pos: P(KX + 0.6, 1.9, 4.4), aim: P(KX + 0.4, 1.85, 0.6), lens: 34 }, { t: 1, pos: P(KX + 0.5, 1.9, 3.1), aim: P(KX + 0.4, 1.9, 0.6), lens: 36 }], focus: 'bear',
    acts: [{ who: 'bear', state: BR.stand, pos: P(KX + 0.4, 0, 0.6) }, { who: 'soldier3', state: S3.cheer, pos: P(KX + 2.0, 0, 0.4) }], emus: none },
  { id: 's03', move: 'aerial drone tracking', from: ['earned', 0, 'l02'], light: 'smoky', place: 'CASSINO',
    cam: [{ t: 0, pos: P(KX + 8, 7, 9), aim: P(KX, 1, -2), lens: 24 }, { t: 1, pos: P(KX - 4, 11, 10), aim: P(KX - 2, 6, -30), lens: 24 }], focus: 'bear',
    acts: [{ who: 'bear', state: BR.wave, pos: P(KX + 0.4, 0, 0.6) }, { who: 'soldier', state: SO.salute, pos: P(KX - 1.2, 0, 0.9) }, { who: 'soldier3', state: S3.cheer, pos: P(KX + 2.0, 0, 0.4) }], emus: none },
  // ---- l03-l05: Iran, 1942
  { id: 's04', move: 'crane down', from: ['Iran', 0, 'l03'], whip: true, light: 'day', place: 'IRAN', label: { bold: 'Iran', italic: '1942' },
    cam: [{ t: 0, pos: P(9, 11, 9), aim: P(-1, 3, -8), lens: 28 }, { t: 1, pos: P(1.6, 1.7, 1.0), aim: P(-1.4, 1.3, -2.3), lens: 30 }], focus: 'soldier',
    acts: [{ who: 'soldier', state: SO.proud, pos: P(-0.4, PL, -2.4) }, { who: 'soldier2', state: S2.laugh, pos: P(0.8, PL, -2.7) }, { who: 'boy', state: BO.show, pos: P(-2.6, PL, -2.2) }, { who: 'cub', state: CU.sit, pos: P(-2.0, PL, -1.9) }], emus: none },
  { id: 's04b', move: 'crane up', from: ['soldiers', 0, 'l03'], light: 'day', place: 'IRAN',
    cam: [{ t: 0, pos: P(0.6, 1.1, 0.6), aim: P(0.2, 1.4, -2.5), lens: 28 }, { t: 1, pos: P(1.2, 3.6, 1.6), aim: P(-0.6, 1.2, -2.5), lens: 28 }], focus: 'soldier',
    acts: [{ who: 'soldier', state: SO.proud, pos: P(-0.4, PL, -2.4) }, { who: 'soldier2', state: S2.laugh, pos: P(0.8, PL, -2.7) }], emus: none },
  { id: 's05', move: 'side tracking', from: ['boy', 0, 'l03'], light: 'day', place: 'IRAN',
    cam: [{ t: 0, pos: P(-4.2, 1.2, 1.0), aim: P(-2.6, 1.0, -2.0), lens: 32 }, { t: 1, pos: P(-1.0, 1.2, 1.0), aim: P(-2.0, 1.0, -2.0), lens: 32 }], focus: 'cub',
    acts: [{ who: 'boy', state: BO.show, pos: P(-2.6, PL, -2.2) }, { who: 'cub', state: CU.sit, pos: P(-2.0, PL, -1.9) }, { who: 'soldier', state: SO.point, pos: P(-0.4, PL, -2.4) }], emus: none },
  { id: 's06', move: 'dolly in', from: ['took', 0, 'l04'], light: 'day', place: 'IRAN',
    cam: [{ t: 0, pos: P(-1.0, 1.0, 1.4), aim: P(-1.6, 0.85, -2.0), lens: 30 }, { t: 1, pos: P(-1.2, 0.95, 0.4), aim: P(-1.7, 0.85, -2.0), lens: 32 }], focus: 'soldier',
    acts: [{ who: 'soldier', state: SO.kneel, pos: P(-1.2, PL, -2.2) }, { who: 'cub', state: CU.happy, pos: P(-2.0, PL, -1.9) }], emus: none },
  { id: 's07', move: 'rack focus', from: ['named', 0, 'l04'], light: 'day', place: 'IRAN', label: { bold: 'Wojtek,', italic: 'the bear' },
    cam: [{ t: 0, pos: P(-2.3, 0.85, -0.6), aim: P(-2.0, 0.75, -1.9), lens: 36 }, { t: 1, pos: P(-2.25, 0.84, -0.7), aim: P(-2.0, 0.75, -1.9), lens: 38 }],
    rack: [{ t: 0, focus: 3.5 }, { t: 0.25, focus: 3.5 }, { t: 0.7, focus: 1.3 }],
    acts: [{ who: 'cub', state: CU.happy, pos: P(-2.0, PL, -1.9) }, { who: 'soldier', state: SO.kneel, pos: P(-1.2, PL, -2.2) }], emus: none },
  { id: 's08', move: 'over-the-shoulder tracking', from: ['Easy', 0, 'l05'], light: 'day', place: 'IRAN',
    cam: [{ t: 0, pos: P(-0.1, 1.15, 0.6), aim: P(-1.8, 0.85, -1.9), lens: 30 }, { t: 1, pos: P(-0.3, 1.12, 0.3), aim: P(-1.8, 0.85, -1.9), lens: 31 }], focus: 'cub',
    acts: [{ who: 'soldier', state: SO.talk, pos: P(-1.4, PL, -1.5) }, { who: 'cub', state: CU.drink, pos: P(-2.2, PL, -2.0) }], emus: none },
  // ---- l06-l07: growing up in the camp
  { id: 's09', move: 'rear tracking', from: ['Wojtek', 0, 'l06'], whip: true, light: 'golden', place: 'CAMP',
    cam: [{ t: 0, pos: P(CX - 3.0, 1.2, 6.5), aim: P(CX + 0.5, 0.8, 1.0), lens: 30 }, { t: 1, pos: P(CX - 0.6, 1.2, 4.6), aim: P(CX + 2.5, 0.8, -1.0), lens: 30 }], focus: 'bear',
    acts: [walk('bear', BR.walk, P(CX - 1.5, 0, 3.0), P(CX + 1.6, 0, 0.6)), { who: 'soldier3', state: S3.smirk, pos: P(CX + 2.6, 0, -1.4) }, { who: 'soldier2', state: S2.laugh, pos: P(CX + 0.6, 0, -2.0) }], emus: none },
  { id: 's10', move: 'handheld', from: ['wrestled', 0, 'l07'], light: 'golden', place: 'CAMP', hand: 0.8,
    cam: [{ t: 0, pos: P(CX + 0.2, 1.4, 5.0), aim: P(CX + 0.6, 1.3, 0.6), lens: 28 }, { t: 1, pos: P(CX + 0.4, 1.4, 4.6), aim: P(CX + 0.6, 1.3, 0.6), lens: 28 }], focus: 'bear',
    acts: [{ who: 'bear', state: BR.wrestle, pos: P(CX + 1.0, 0, 0.6) }, { who: 'soldier3', state: S3.wrestle, pos: P(CX - 0.3, 0, 0.9) }, { who: 'soldier2', state: S2.laugh, pos: P(CX + 2.6, 0, -0.6) }], emus: none },
  { id: 's11', move: 'macro product tracking', from: ['beer', 0, 'l07'], light: 'golden', place: 'CAMP', dof: 'macro',
    cam: [{ t: 0, pos: P(CX + 2.3, 1.15, 2.4), aim: P(CX + 2.8, 0.88, 1.5), lens: 40 }, { t: 1, pos: P(CX + 3.3, 1.12, 2.4), aim: P(CX + 3.2, 0.88, 1.5), lens: 40 }],
    rack: [{ t: 0, focus: 1.0 }, { t: 0.4, focus: 1.0 }, { t: 0.85, focus: 3.0 }], focus: 'table',
    acts: [{ who: 'bear', state: BR.drink, pos: P(CX + 3.4, 0, -0.6) }], emus: none },
  { id: 's12', move: 'dolly zoom', from: ['Then', 0, 'l08'], light: 'golden', place: 'CAMP',
    cam: [{ t: 0, pos: P(CX - 4.0, 1.45, 3.8), aim: P(CX - 4.0, 1.45, 1.8), lens: 26 }, { t: 1, pos: P(CX - 4.0, 1.45, 6.6), aim: P(CX - 4.0, 1.45, 1.8), lens: 26 }], focus: 'officer',
    acts: [{ who: 'officer', state: OF.worried, pos: P(CX - 4.0, 0, 1.8) }], emus: none },
  // ---- l09-l11: enlisted
  { id: 's13', move: 'side tracking', from: ['Italy', 0, 'l09'], whip: true, light: 'interior', place: 'ORDERLY',
    cam: [{ t: 0, pos: P(2.6, 1.6, OZ + 3.0), aim: P(-0.2, 1.4, OZ - 1.0), lens: 28 }, { t: 1, pos: P(0.4, 1.6, OZ + 3.2), aim: P(-0.6, 1.4, OZ - 1.0), lens: 28 }], focus: 'officer',
    acts: [{ who: 'officer', state: OF.think, pos: P(0.3, 0, OZ - 1.6) }, { who: 'bear', state: BR.stand, pos: P(-1.2, 0, OZ + 0.3) }], emus: none },
  { id: 's14', move: 'dolly in', from: ['Name', 0, 'l10'], light: 'interior', place: 'ORDERLY',
    cam: [{ t: 0, pos: P(0.5, 1.5, OZ + 2.2), aim: P(0.3, 1.35, OZ - 1.6), lens: 30 }, { t: 1, pos: P(0.45, 1.45, OZ + 1.0), aim: P(0.3, 1.38, OZ - 1.6), lens: 32 }], focus: 'officer',
    acts: [{ who: 'officer', state: OF.talk, pos: P(0.3, 0, OZ - 1.6) }], emus: none },
  { id: 's14b', move: 'handheld', from: ['Next', 0, 'l10'], light: 'interior', place: 'ORDERLY', hand: 0.5,
    cam: [{ t: 0, pos: P(-0.4, 1.5, OZ + 2.6), aim: P(-1.2, 1.5, OZ + 0.3), lens: 32 }, { t: 1, pos: P(-0.5, 1.48, OZ + 2.4), aim: P(-1.2, 1.55, OZ + 0.3), lens: 33 }], focus: 'bear',
    acts: [{ who: 'bear', state: BR.wave, pos: P(-1.2, 0, OZ + 0.3) }], emus: none },
  { id: 's15', move: 'macro product tracking', from: ['So', 0, 'l11'], light: 'interior', place: 'ORDERLY', dof: 'macro',
    cam: [{ t: 0, pos: P(-0.6, 1.4, OZ + 0.15), aim: P(-0.48, 0.85, OZ - 0.5), lens: 36 }, { t: 1, pos: P(-0.3, 1.38, OZ + 0.1), aim: P(-0.42, 0.85, OZ - 0.5), lens: 38 }], focus: 'form', acts: [], emus: none },
  // ---- l12-l17: Monte Cassino
  { id: 's16', move: 'fly-through', from: ['In', 0, 'l12'], whip: true, light: 'smoky', place: 'CASSINO', label: { bold: 'Monte Cassino', italic: '1944' },
    cam: [{ t: 0, pos: P(KX + 2.0, 1.6, 7.0), aim: P(KX - 2.0, 2.5, -20), lens: 22 }, { t: 1, pos: P(KX + 0.4, 1.9, -4.0), aim: P(KX - 4.0, 8, -60), lens: 22 }], focus: 'gun',
    acts: [{ who: 'soldier2', state: S2.carry, pos: P(KX + 2.2, 0, -2.6) }], emus: none },
  { id: 's17', move: 'side tracking', from: ['Shells', 0, 'l13'], light: 'smoky', place: 'CASSINO',
    cam: [{ t: 0, pos: P(KX - 3.0, 1.4, 4.4), aim: P(KX - 1.5, 1.0, -0.6), lens: 30 }, { t: 1, pos: P(KX + 2.0, 1.4, 4.4), aim: P(KX + 0.6, 1.0, -0.6), lens: 30 }], focus: 'crates',
    acts: [{ who: 'soldier', state: SO.carry, pos: P(KX - 0.2, 0, 0.6) }, { who: 'soldier2', state: S2.carry, pos: P(KX + 1.6, 0, -0.2) }], emus: none },
  { id: 's17b', move: 'low-angle tracking', from: ['trucks', 0, 'l13'], light: 'smoky', place: 'CASSINO',
    cam: [{ t: 0, pos: P(KX - 1.0, 0.35, -2.4), aim: P(KX - 4.0, 1.6, -6.0), lens: 22 }, { t: 1, pos: P(KX - 2.2, 0.35, -2.2), aim: P(KX - 4.2, 1.7, -6.0), lens: 22 }], focus: 'gun',
    acts: [{ who: 'soldier2', state: S2.carry, pos: P(KX - 3.0, 0, -4.6) }], emus: none },
  { id: 's18', move: 'front tracking', from: ['Soldiers', 0, 'l14'], light: 'smoky', place: 'CASSINO',
    cam: [{ t: 0, pos: P(KX + 1.6, 1.3, -1.2), aim: P(KX + 4.0, 1.4, 1.6), lens: 28 }, { t: 1, pos: P(KX - 0.6, 1.3, -2.8), aim: P(KX + 1.2, 1.4, -0.4), lens: 28 }], focus: 'bear',
    acts: [{ who: 'bear', state: BR.carry, pos: P(KX + 4.2, 0, 1.8), to: P(KX + 1.0, 0, -0.5) }], emus: none },
  { id: 's19', move: 'handheld', from: ['Look', 0, 'l15'], light: 'smoky', place: 'CASSINO', hand: 0.7,
    cam: [{ t: 0, pos: P(KX - 2.0, 1.55, 3.0), aim: P(KX - 0.6, 1.4, 0.4), lens: 30 }, { t: 1, pos: P(KX - 2.1, 1.55, 2.8), aim: P(KX - 0.5, 1.4, 0.4), lens: 30 }], focus: 'soldier2',
    acts: [{ who: 'soldier2', state: S2.look, pos: P(KX - 0.8, 0, 0.6) }, { who: 'bear', state: BR.carry, pos: P(KX + 1.0, 0, -0.5) }], emus: none },
  { id: 's20', move: 'dolly in', from: ['promoted', 0, 'l16'], light: 'smoky', place: 'CASSINO',
    cam: [{ t: 0, pos: P(KX + 0.8, 1.6, 4.8), aim: P(KX + 0.2, 1.5, 0.6), lens: 30 }, { t: 1, pos: P(KX + 0.6, 1.6, 3.6), aim: P(KX + 0.2, 1.55, 0.6), lens: 30 }], focus: 'bear',
    acts: [{ who: 'officer', state: OF.proud, pos: P(KX - 0.9, 0, 0.9) }, { who: 'bear', state: BR.happy, pos: P(KX + 0.6, 0, 0.5) }], emus: none },
  { id: 's21', move: 'macro product tracking', from: ['company', 0, 'l17'], light: 'smoky', place: 'CASSINO', dof: 'macro', focus: 'badge', badgeCam: true, acts: [], emus: none },
  // ---- l18-l22: Edinburgh Zoo
  { id: 's22', move: 'crane down', from: ['After', 0, 'l18'], whip: true, light: 'overcast', place: 'ZOO', label: { bold: 'Edinburgh', italic: '1947' },
    cam: [{ t: 0, pos: P(3, 9, ZZ + 14), aim: P(0, 1, ZZ - 2), lens: 28 }, { t: 1, pos: P(1.5, 1.6, ZZ + 6.4), aim: P(0.6, 0.9, ZZ - 0.6), lens: 28 }], focus: 'bear',
    acts: [walk('bear', BR.walk, P(-2.0, 0, ZZ - 1.2), P(1.4, 0, ZZ - 0.4)), { who: 'keeper', state: KE.std, pos: P(-4.5, 0, ZZ + 4.6) }], emus: none },
  { id: 's23', move: 'side tracking', from: ['His', 0, 'l19'], light: 'overcast', place: 'ZOO',
    cam: [{ t: 0, pos: P(-3.0, 1.45, ZZ + 8.6), aim: P(-1.6, 1.3, ZZ + 4.6), lens: 30 }, { t: 1, pos: P(1.2, 1.45, ZZ + 8.6), aim: P(0.6, 1.3, ZZ + 4.6), lens: 30 }], focus: 'veteran',
    acts: [{ who: 'veteran', state: VE.smile, pos: P(-0.6, 0, ZZ + 4.6) }, { who: 'soldier3', state: S3.smirk, pos: P(0.8, 0, ZZ + 4.8) }], emus: none },
  { id: 's24', move: 'dolly in', from: ['Wojtek', 0, 'l20'], light: 'overcast', place: 'ZOO',
    cam: [{ t: 0, pos: P(-0.4, 1.4, ZZ + 2.4), aim: P(-0.6, 1.35, ZZ + 4.6), lens: 30 }, { t: 1, pos: P(-0.45, 1.4, ZZ + 3.1), aim: P(-0.6, 1.38, ZZ + 4.6), lens: 30 }], focus: 'veteran',
    acts: [{ who: 'veteran', state: VE.call, pos: P(-0.6, 0, ZZ + 4.6) }], emus: none },
  { id: 's25', move: 'rack focus', from: ['heard', 0, 'l21'], light: 'overcast', place: 'ZOO',
    cam: [{ t: 0, pos: P(-0.6, 1.5, ZZ + 7.4), aim: P(0.8, 0.9, ZZ - 0.6), lens: 28 }, { t: 1, pos: P(-0.5, 1.48, ZZ + 7.2), aim: P(0.85, 0.95, ZZ - 0.6), lens: 29 }],
    rack: [{ t: 0, focus: 2.7 }, { t: 0.25, focus: 2.7 }, { t: 0.7, focus: 8.0 }],
    acts: [{ who: 'veteran', state: VE.smile, pos: P(-0.9, 0, ZZ + 4.6) }, { who: 'bear', state: BR.wave, pos: P(0.8, 0, ZZ - 0.6) }], emus: none },
  { id: 's26', move: 'dolly out', from: ['lived', 0, 'l22'], light: 'overcast', place: 'ZOO',
    cam: [{ t: 0, pos: P(1.2, 1.2, ZZ + 3.0), aim: P(0.8, 0.8, ZZ - 0.6), lens: 34 }, { t: 1, pos: P(2.4, 2.4, ZZ + 8.4), aim: P(0.6, 0.9, ZZ - 0.6), lens: 32 }], focus: 'bear',
    acts: [{ who: 'bear', state: BR.sleep, pos: P(0.8, 0, ZZ - 0.6) }, { who: 'lady', state: VI.lady, pos: P(-1.4, 0, ZZ + 4.6) }, { who: 'kid', state: VI.kid, pos: P(-0.4, 0, ZZ + 4.5) }], emus: none },
  // ---- l23-l24: Edinburgh today, the statue
  { id: 's27', move: 'crane down', from: ['Today', 0, 'l23'], whip: true, light: 'day', place: 'GARDENS', label: { bold: 'Edinburgh', italic: 'today' },
    cam: [{ t: 0, pos: P(GX + 4, 10, GZ + 16), aim: P(GX + 8, 20, GZ - 110), lens: 26 }, { t: 1, pos: P(GX + 1.0, 1.7, GZ + 5.6), aim: P(GX, 1.6, GZ), lens: 28 }], focus: 'plinth',
    acts: [{ who: 'teen', state: VI.teen, pos: P(GX - 2.4, 0, GZ + 3.0) }, { who: 'mom', state: VI.mom, pos: P(GX + 2.4, 0, GZ + 3.2) }], emus: none },
  { id: 's28', move: '360° orbit', from: ['walking', 0, 'l23'], light: 'day', place: 'GARDENS',
    orbit: { c: P(GX, 1.6, GZ), r: 5.4, y: [1.6, 2.6], a: [1.57, 1.57 + Math.PI * 2] }, lens: 28, focus: 'plinth',
    acts: [{ who: 'teen', state: VI.teen, pos: P(GX - 2.4, 0, GZ + 3.0) }, { who: 'mom', state: VI.mom, pos: P(GX + 2.4, 0, GZ + 3.2) }], emus: none },
];
