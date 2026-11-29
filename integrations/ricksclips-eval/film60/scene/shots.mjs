// THE EMU WAR (1932): full Short, 1080x1920, 30 fps. One plan file (RicksClips idea), Tashi v7 vocabulary:
// every shot names its move and starts on a spoken word; whip pans only at scene changes; captions in v7 markup.
// Facts used (verified in several sources): Campion WA, WWI veteran farmers, wheat; emus in their thousands; farmers asked for machine guns;
// Minister of Defence Sir George Pearce agreed; Major Meredith, two gunners, two Lewis guns, 10,000 rounds; gun jammed after about a dozen
// birds at the first ambush; gun mounted on a truck failed on rough ground; Meredith's "invulnerability of tanks" remark; 986 kills reported
// in December; about ten rounds per bird; farmers' later requests (1934, 1943, 1948) refused.
export const FPS = 30, W = 1080, H = 1920, TAIL_S = 1.3;   // END = last word + tail

// ---- captions (v7 markup): "line one | bold *accent*", several captions per line separated by " / "
export const CAPTIONS = {
  l01: 'In 1932, Australia | sent its *army* / to fight | a *bird*',
  l02: 'And the | bird *won*',
  l03: 'After World War One, | veterans were *given farms* / in | Western *Australia*',
  l04: 'They planted | *wheat* / Then the | emus *arrived*',
  l05: 'Thousands of them, | eating *crops* / and smashing | *fences*',
  l05b: 'The farmers | couldn\'t *stop them*',
  l06: 'We fought a war | Send us *machine guns!*',
  l07: 'The Minister of Defence | said *yes*',
  l08: 'Major Meredith | Two *gunners* / Two Lewis guns | Ten thousand *bullets*',
  l08b: 'The plan was | *simple* / Find the birds, | and *shoot*',
  l09: 'They hid near | a huge *flock* / and | *waited*',
  l10: 'Open | *fire!*',
  l11: 'About a dozen | birds *fell* / Then the | gun *jammed*',
  l11b: 'Sir, | it\'s *jammed!*',
  l11c: 'The rest of the flock | ran in every *direction*',
  l12: 'So he bolted | a gun onto a *truck*',
  l12b: 'Faster! | After *them!*',
  l13: 'The road was | too rough to *aim* / and the emus | outran the *truck*',
  l13b: 'An emu can sprint | at nearly *fifty* / kilometres | an *hour*',
  l14: 'Meredith said they could | face *machine guns* / with the | invulnerability of *tanks*',
  l15: 'In December, | he reported *986 kills*',
  l16: 'About ten bullets | for every *bird*',
  l16b: 'Not quite | the victory he *planned*',
  l17: 'The farmers asked | for the army *again* / Three more | *times*',
  l18: 'Every time, | the answer was *no*',
  l19: 'Australia had lost | a war to a *bird*',
  l20: 'And the emus | kept the *wheat*',
};

// ---- cast: RicksClips rig characters (original designs) + original emu cards. Heights in metres.
export const CAST = { major: 1.72, farmer: 1.70, minister: 1.68, gunner1: 1.80, gunner2: 1.64 };
export const SPEAKERS = { l06: 'farmer', l10: 'major', l11b: 'gunner1', l12b: 'major' };   // lip-sync from word timings

// ---- card states. talk: lip-sync variants are baked; blink: a closed-eye variant is baked (kit faces only)
export const STATES = {};
const st = (key, who, o) => (STATES[key] = { who, ...o }, key);
const MJ = {
  proud: st('major_proud', 'major', { pose: 'hands_hips', face: 'proud' }), shock: st('major_shock', 'major', { pose: 'flinch', face: 'jawdrop' }),
  point: st('major_point', 'major', { pose: 'point_out', face: 'k:smirk', blink: true }), back: st('major_back', 'major', { view: 'back', pose: 'stand' }),
  crouchBack: st('major_crouch_back', 'major', { view: 'back', pose: 'crouch' }), sus: st('major_sus', 'major', { pose: 'crouch', face: 'sus' }),
  shout: st('major_shout', 'major', { pose: 'point_out', face: 'k:angry', talk: true }), confused: st('major_confused', 'major', { pose: 'shrug', face: 'confused' }),
  bruh: st('major_bruh', 'major', { pose: 'hands_hips', face: 'bruh' }), write: st('major_write', 'major', { pose: 'write', face: 'k:sad', blink: true }),
  tired: st('major_tired', 'major', { pose: 'stand', face: 'tired' }),
};
const FA = {
  proud: st('farmer_proud', 'farmer', { pose: 'hands_hips', face: 'k:happy', blink: true }), point: st('farmer_point', 'farmer', { pose: 'point_out', face: 'k:happy', blink: true }),
  back: st('farmer_back', 'farmer', { view: 'back', pose: 'stand' }), shout: st('farmer_shout', 'farmer', { pose: 'knock', face: 'k:angry', talk: true }),
  rage: st('farmer_rage', 'farmer', { pose: 'knock', face: 'rage' }), dead: st('farmer_dead', 'farmer', { pose: 'shrug', face: 'deadInside' }),
};
const MI = { read: st('minister_read', 'minister', { pose: 'hold_up', face: 'k:standard', blink: true }), yes: st('minister_yes', 'minister', { pose: 'point_out', face: 'k:smirk' }), bored: st('minister_bored', 'minister', { pose: 'hands_hips', face: 'tired' }) };
const G1 = { back: st('g1_back', 'gunner1', { view: 'back', pose: 'stand' }), talk: st('g1_talk', 'gunner1', { pose: 'flinch', face: 'k:surprised', talk: true }), att: st('g1_att', 'gunner1', { pose: 'stand', face: 'k:smirk', blink: true }), push: st('g1_push', 'gunner1', { pose: 'push', face: 'strain' }), scared: st('g1_scared', 'gunner1', { pose: 'flinch', face: 'terrified' }), bounce: st('g1_bounce', 'gunner1', { pose: 'push', face: 'scream' }) };
const G2 = { att: st('g2_att', 'gunner2', { pose: 'hands_hips', face: 'k:happy', blink: true }), crouch: st('g2_crouch', 'gunner2', { pose: 'crouch', face: 'sus' }), awk: st('g2_awk', 'gunner2', { pose: 'shrug', face: 'awkward' }) };
for (let r = 0; r < 4; r++) { st('emu_run' + r, 'emu', { run: r, face: 'smug' }); st('emu_peck' + r, 'emu', { run: r, peck: true, face: 'smug' }); }
st('emu_blink', 'emu', { run: 1, face: 'blink' }); st('emu_calm', 'emu', { run: 1, face: 'calm' });

// ---- places (see world.js ZONES)
const DX = 150, CZ = 150, OZ = -150;
// story gate: a list = every subject on screen; { any: [...] } = the subject OR the action (RicksClips rule) for montage lines
export const SENTENCES = {
  l01: ['major', 'emus'], l02: ['major'], l03: ['farmer'], l04: { any: ['farmer', 'emus'] }, l05: ['emus'], l06: ['farmer'], l07: { any: ['minister', 'stamp'] },
  l08: { any: ['major', 'gunner1', 'gunner2', 'gun', 'tray'] }, l09: ['major', 'emus'], l10: ['major'], l11: { any: ['emus', 'gunDam', 'gunner1'] }, l12: ['truck'], l13: { any: ['truck', 'emus'] },
  l14: ['emus'], l15: { any: ['major', 'report'] }, l16: ['cases', 'emus'], l17: ['letters'], l18: ['stamp'],
  l05b: ['farmer', 'emus'], l08b: ['major'], l11b: ['gunner1'], l11c: ['emus'], l12b: ['major'], l13b: ['emus'], l16b: ['major'], l19: ['emus'], l20: ['emus'],
};

// ---- story events (world animations), at a cue [word, nth, line] + offset seconds
export const EVENTS = {
  post_fall: [['smashing', 0, 'l05'], 0.25], stamp_yes: [['yes', 0, 'l07'], 0.12],
  fire0: [['fire', 0, 'l10'], 0.12], fire1: [['jammed', 0, 'l11'], 0.0], jam: [['jammed', 0, 'l11'], 0.0], scatter: [['fire', 0, 'l10'], 0.35],
  letters_show: [['The', 0, 'l17'], -0.2], stamp_no1: [['Every', 0, 'l18'], 0.15], stamp_no2: [['answer', 0, 'l18'], 0.05], stamp_no3: [['no', 0, 'l18'], 0.0],
};

// ---- shots. cam: [{t, pos, aim, lens}] (linear t in the shot, eased with smootherstep); rel: 'truck' = keys relative to the moving truck;
// orbit: { c, r, y: [y0, y1], a: [a0, a1] } radians; hand: handheld amplitude; whip: whip pan INTO this shot; kicks: impact cues.
// emus: { mode, ... } herd behaviour for the shot.  acts: [{ who, state, pos, at?, attach? }]
const P = (x, y, z) => [x, y, z];
export const SHOTS = [
  // ---------------- l01-l02: the hook (DAM, flash-forward): the army vs one bird
  { id: 's01', move: 'low-angle tracking', from: ['In', 0, 'l01'], light: 'golden', place: 'DAM', label: { bold: 'Western Australia', italic: '1932' },
    cam: [{ t: 0, pos: P(DX + 2.9, 0.42, 0.6), aim: P(DX - 0.9, 1.05, 4.6), lens: 22 }, { t: 1, pos: P(DX + 2.1, 0.4, 0.2), aim: P(DX - 1.0, 1.1, 4.6), lens: 22 }], focus: 'gunDam',
    acts: [{ who: 'major', state: MJ.proud, pos: P(DX - 1.7, 0, 6.6) }, { who: 'gunner1', state: G1.push, pos: P(DX - 0.6, 0, 6.5) }],
    emus: { mode: 'single', pos: P(DX - 0.5, 0, 2.2), state: 'emu_calm', face: 'cam' } },
  { id: 's02', move: 'dolly in', from: ['bird', 0, 'l01'], light: 'golden', place: 'DAM',
    cam: [{ t: 0, pos: P(DX + 0.9, 1.6, -1.6), aim: P(DX - 0.2, 1.5, 2.2), lens: 45 }, { t: 1, pos: P(DX + 0.5, 1.62, -0.6), aim: P(DX - 0.25, 1.55, 2.2), lens: 50 }], focus: 'emus',
    acts: [{ who: 'major', state: MJ.proud, pos: P(DX - 1.7, 0, 6.6) }, { who: 'gunner1', state: G1.push, pos: P(DX - 0.6, 0, 6.5) }], emus: { mode: 'single', pos: P(DX - 0.5, 0, 2.2), state: 'emu_run1', face: 'cam' } },
  { id: 's03', move: 'dolly zoom', from: ['won', 0, 'l02'], light: 'golden', place: 'DAM', kicks: [['won', 0, 'l02']],
    cam: [{ t: 0, pos: P(DX - 1.6, 1.32, 4.4), aim: P(DX - 1.7, 1.36, 6.6), lens: 24 }, { t: 1, pos: P(DX - 1.55, 1.32, 1.2), aim: P(DX - 1.7, 1.36, 6.6), lens: 58 }], focus: 'major',
    acts: [{ who: 'major', state: MJ.shock, pos: P(DX - 1.7, 0, 6.6) }], emus: { mode: 'none' } },
  // ---------------- l03-l06: the farm
  { id: 's04', move: 'crane down', from: ['After', 0, 'l03'], whip: true, light: 'golden', place: 'FARM',
    cam: [{ t: 0, pos: P(-1, 10, 17), aim: P(-7, 1.5, -1), lens: 26 }, { t: 1, pos: P(-3.6, 1.7, 9.0), aim: P(-5.5, 1.3, 3.6), lens: 30 }], focus: 'farmer',
    acts: [{ who: 'farmer', state: FA.proud, pos: P(-5.5, 0, 3.6) }, { who: 'farmer', state: FA.point, pos: P(-5.5, 0, 3.6), at: ['veterans', 0, 'l03'] }], emus: { mode: 'none' } },
  { id: 's05', move: 'side tracking', from: ['given', 0, 'l03'], light: 'golden', place: 'FARM', label: { bold: 'Campion', italic: 'W.A.' },
    cam: [{ t: 0, pos: P(-9.0, 1.4, 8.4), aim: P(-7.0, 1.3, 3.6), lens: 34 }, { t: 1, pos: P(-3.4, 1.4, 8.4), aim: P(-4.6, 1.3, 3.6), lens: 34 }], focus: 'farmer',
    acts: [{ who: 'farmer', state: FA.point, pos: P(-5.5, 0, 3.6) }, { who: 'farmer', state: FA.proud, pos: P(-5.5, 0, 3.6), at: ['Western', 0, 'l03'] }], emus: { mode: 'none' } },
  { id: 's06', move: 'low-angle tracking', from: ['planted', 0, 'l04'], light: 'golden', place: 'FARM',
    cam: [{ t: 0, pos: P(3.9, 0.36, 4.6), aim: P(1.0, 1.25, -0.4), lens: 22 }, { t: 1, pos: P(2.7, 0.36, 3.4), aim: P(1.1, 1.3, -0.4), lens: 22 }], focus: 'farmer',
    acts: [{ who: 'farmer', state: FA.proud, pos: P(1.2, 0, 0.2) }, { who: 'farmer', state: FA.point, pos: P(1.2, 0, 0.2), at: ['wheat', 0, 'l04'] }], emus: { mode: 'none' } },
  { id: 's07', move: 'rack focus', from: ['emus', 0, 'l04'], light: 'golden', place: 'FARM',
    cam: [{ t: 0, pos: P(1.6, 1.62, 3.0), aim: P(4.2, 1.0, -12), lens: 34 }, { t: 1, pos: P(1.5, 1.56, 2.7), aim: P(4.6, 1.0, -12), lens: 36 }],
    rack: [{ t: 0, focus: 3.0 }, { t: 0.3, focus: 3.0 }, { t: 0.8, focus: 11 }],
    acts: [{ who: 'farmer', state: FA.back, pos: P(1.2, 0, 0.2) }], emus: { mode: 'path', n: 9, from: P(9, 0, -16), to: P(5.6, 0, -8.5), spread: 2.2, speed: 1.8, stagger: 0.12 } },
  { id: 's08', move: 'aerial drone tracking', from: ['Thousands', 0, 'l05'], light: 'golden', place: 'FARM',
    cam: [{ t: 0, pos: P(-2, 8.5, 2), aim: P(4, 0, -9), lens: 24 }, { t: 1, pos: P(9, 7.5, -3), aim: P(6, 0, -11), lens: 24 }], focus: 'emus',
    acts: [], emus: { mode: 'graze', n: 36, c: P(5, 0, -10), r: 9, peck: 0.6 } },
  { id: 's09', move: 'handheld', from: ['smashing', 0, 'l05'], light: 'golden', place: 'FARM', hand: 1.0, kicks: [['smashing', 0, 'l05', 0.55]],
    cam: [{ t: 0, pos: P(5.0, 1.1, -3.4), aim: P(6.8, 0.75, -6.5), lens: 30 }, { t: 1, pos: P(5.3, 1.05, -3.7), aim: P(6.6, 0.7, -6.5), lens: 30 }], focus: 'fallpost',
    acts: [], emus: { mode: 'path', n: 5, from: P(8.5, 0, -11), to: P(4.0, 0, -2.0), spread: 1.4, speed: 4.5, stagger: 0.18, t0: ['smashing', 0, 'l05', -0.25] } },
  { id: 's09b', move: 'dolly out', from: ['farmers', 0, 'l05b'], light: 'golden', place: 'FARM',
    cam: [{ t: 0, pos: P(1.5, 1.5, 2.1), aim: P(1.2, 1.4, 0.2), lens: 34 }, { t: 1, pos: P(2.6, 2.8, 6.2), aim: P(1.8, 0.9, -3.0), lens: 30 }], focus: 'farmer',
    acts: [{ who: 'farmer', state: FA.rage, pos: P(1.2, 0, 0.2) }], emus: { mode: 'graze', n: 20, c: P(2.6, 0, -4.6), r: 5.5, peck: 0.7, clear: 1.6, avoid: P(1.2, 0, 0.2) } },
  { id: 's10', move: 'dolly in', from: ['We', 0, 'l06'], light: 'golden', place: 'FARM',
    cam: [{ t: 0, pos: P(-5.5, 1.45, 7.6), aim: P(-5.5, 1.42, 3.6), lens: 34 }, { t: 1, pos: P(-5.5, 1.45, 5.7), aim: P(-5.5, 1.45, 3.6), lens: 34 }], focus: 'farmer',
    acts: [{ who: 'farmer', state: FA.shout, pos: P(-5.5, 0, 3.6) }], emus: { mode: 'graze', n: 5, c: P(-7, 0, 1.0), r: 2.6, peck: 0.7 } },
  { id: 's11', move: 'low-angle tracking', from: ['Send', 0, 'l06'], light: 'golden', place: 'FARM',
    cam: [{ t: 0, pos: P(-4.0, 0.5, 6.4), aim: P(-5.5, 1.65, 3.6), lens: 22 }, { t: 1, pos: P(-4.5, 0.55, 6.0), aim: P(-5.5, 1.7, 3.6), lens: 22 }], focus: 'farmer',
    acts: [{ who: 'farmer', state: FA.shout, pos: P(-5.5, 0, 3.6) }], emus: { mode: 'graze', n: 5, c: P(-7, 0, 1.0), r: 2.6, peck: 0.7 } },
  // ---------------- l07: the Minister
  { id: 's12', move: 'side tracking', from: ['The', 0, 'l07'], whip: true, light: 'office', place: 'OFFICE', label: { bold: 'Sir George', italic: 'Pearce' },
    cam: [{ t: 0, pos: P(2.4, 1.5, OZ + 3.0), aim: P(0.2, 1.35, OZ - 1.7), lens: 30 }, { t: 1, pos: P(0.7, 1.5, OZ + 3.3), aim: P(0, 1.35, OZ - 1.7), lens: 30 }], focus: 'minister',
    acts: [{ who: 'minister', state: MI.read, pos: P(0, 0, OZ - 1.75) }, { who: 'minister', state: MI.yes, pos: P(0, 0, OZ - 1.75), at: ['Defence', 0, 'l07'] }], emus: { mode: 'none' } },
  { id: 's13', move: 'macro product tracking', from: ['yes', 0, 'l07'], light: 'office', place: 'OFFICE', kicks: [['yes', 0, 'l07', 0.12]], dof: 'macro',
    cam: [{ t: 0, pos: P(-0.2, 1.3, OZ + 0.5), aim: P(-0.66, 0.86, OZ - 0.38), lens: 45 }, { t: 1, pos: P(-0.32, 1.22, OZ + 0.4), aim: P(-0.66, 0.86, OZ - 0.38), lens: 45 }], focus: 'stamp',
    acts: [{ who: 'minister', state: MI.yes, pos: P(0, 0, OZ - 1.75) }], emus: { mode: 'none' } },
  // ---------------- l08: the army (CAMP)
  { id: 's14', move: 'dolly in', from: ['Major', 0, 'l08'], whip: true, light: 'golden', place: 'CAMP', label: { bold: 'Major', italic: 'Meredith' },
    cam: [{ t: 0, pos: P(0.9, 1.5, CZ + 6.0), aim: P(0.6, 1.35, CZ + 1.8), lens: 34 }, { t: 1, pos: P(0.75, 1.45, CZ + 4.5), aim: P(0.6, 1.38, CZ + 1.8), lens: 34 }], focus: 'major',
    acts: [{ who: 'major', state: MJ.proud, pos: P(0.6, 0, CZ + 1.8) }, { who: 'major', state: MJ.point, pos: P(0.6, 0, CZ + 1.8), at: ['Meredith', 0, 'l08'] }], emus: { mode: 'none' } },
  { id: 's15', move: 'side tracking', from: ['Two', 0, 'l08'], light: 'golden', place: 'CAMP',
    cam: [{ t: 0, pos: P(2.3, 1.3, CZ + 5.2), aim: P(3.4, 1.2, CZ + 1.5), lens: 32 }, { t: 1, pos: P(5.4, 1.3, CZ + 5.2), aim: P(4.5, 1.2, CZ + 1.5), lens: 32 }], focus: 'gunner1',
    acts: [{ who: 'gunner1', state: G1.att, pos: P(3.4, 0, CZ + 1.4) }, { who: 'gunner2', state: G2.att, pos: P(4.6, 0, CZ + 1.6) }, { who: 'gunner2', state: G2.awk, pos: P(4.6, 0, CZ + 1.6), at: ['gunners', 0, 'l08'] }], emus: { mode: 'none' } },
  { id: 's16', move: 'low-angle orbit', from: ['Lewis', 0, 'l08'], light: 'golden', place: 'CAMP',
    orbit: { c: P(-3.8, 0.95, CZ + 3.4), r: 2.3, y: [0.34, 0.4], a: [-1.0, -2.3] }, lens: 22, focus: 'gun',
    acts: [{ who: 'gunner1', state: G1.push, pos: P(-3.4, 0, CZ + 4.2) }], emus: { mode: 'none' } },
  { id: 's17', move: 'macro product tracking', from: ['Ten', 0, 'l08'], light: 'day', place: 'CAMP', dof: 'macro',
    cam: [{ t: 0, pos: P(-2.25, 0.98, CZ + 1.78), aim: P(-2.0, 0.5, CZ + 1.18), lens: 50 }, { t: 1, pos: P(-1.45, 0.95, CZ + 1.75), aim: P(-1.62, 0.5, CZ + 1.18), lens: 50 }], focus: 'tray',
    acts: [], emus: { mode: 'none' } },
  { id: 's17b', move: 'over-the-shoulder tracking', from: ['plan', 0, 'l08b'], light: 'golden', place: 'CAMP',
    cam: [{ t: 0, pos: P(5.9, 1.72, CZ - 0.6), aim: P(0.6, 1.3, CZ + 1.9), lens: 34 }, { t: 1, pos: P(5.6, 1.68, CZ - 0.45), aim: P(0.6, 1.33, CZ + 1.9), lens: 36 }], focus: 'major',
    acts: [{ who: 'gunner1', state: G1.back, pos: P(3.4, 0, CZ + 1.4) }, { who: 'major', state: MJ.point, pos: P(0.6, 0, CZ + 1.8) }], emus: { mode: 'none' } },
  // ---------------- l09-l11: the ambush (DAM)
  { id: 's18', move: 'over-the-shoulder tracking', from: ['They', 0, 'l09'], whip: true, light: 'golden', place: 'DAM',
    cam: [{ t: 0, pos: P(DX - 2.6, 1.2, 9.4), aim: P(DX + 0.5, 0.7, -9), lens: 30 }, { t: 1, pos: P(DX - 2.2, 1.15, 8.9), aim: P(DX + 0.8, 0.7, -9), lens: 32 }],
    rack: [{ t: 0, focus: 3.4 }, { t: 0.4, focus: 3.4 }, { t: 0.9, focus: 15 }],
    acts: [{ who: 'major', state: MJ.crouchBack, pos: P(DX - 2.4, 0, 6.4) }, { who: 'gunner2', state: G2.crouch, pos: P(DX + 1.6, 0, 6.9) }],
    emus: { mode: 'graze', n: 28, c: P(DX, 0, -10), r: 9, peck: 0.5, ring: 7.5 } },
  { id: 's19', move: 'handheld', from: ['waited', 0, 'l09'], light: 'golden', place: 'DAM', hand: 0.6,
    cam: [{ t: 0, pos: P(DX - 3.0, 1.05, 4.5), aim: P(DX - 2.4, 0.95, 6.4), lens: 34 }, { t: 1, pos: P(DX - 2.95, 1.08, 4.7), aim: P(DX - 2.4, 0.95, 6.4), lens: 36 }], focus: 'major',
    acts: [{ who: 'major', state: MJ.sus, pos: P(DX - 2.4, 0, 6.4) }, { who: 'major', state: MJ.point, pos: P(DX - 2.4, 0, 6.4), at: 0.55 }], emus: { mode: 'none' } },
  { id: 's20', move: 'dolly in', from: ['Open', 0, 'l10'], light: 'golden', place: 'DAM', kicks: [['fire', 0, 'l10']],
    cam: [{ t: 0, pos: P(DX - 2.6, 1.2, 2.6), aim: P(DX - 2.4, 1.25, 6.4), lens: 28 }, { t: 1, pos: P(DX - 2.45, 1.2, 4.3), aim: P(DX - 2.4, 1.3, 6.4), lens: 28 }], focus: 'major',
    acts: [{ who: 'major', state: MJ.shout, pos: P(DX - 2.4, 0, 6.4) }, { who: 'gunner1', state: G1.push, pos: P(DX - 0.6, 0, 6.5) }], emus: { mode: 'none' } },
  { id: 's21', move: 'front tracking', from: ['About', 0, 'l11'], light: 'golden', place: 'DAM',
    cam: [{ t: 0, pos: P(DX + 2.5, 2.8, 1.5), aim: P(DX, 0.6, -8), lens: 26 }, { t: 1, pos: P(DX + 2.0, 2.4, 4.2), aim: P(DX, 0.8, -5), lens: 26 }], focus: 'emus',
    acts: [], emus: { mode: 'scatter', n: 28, c: P(DX, 0, -10), r: 9, ring: 7.5, speed: 3.2, fallen: 6 } },
  { id: 's22', move: 'macro product tracking', from: ['jammed', 0, 'l11'], light: 'golden', place: 'DAM', hand: 0.35, kicks: [['jammed', 0, 'l11']],
    cam: [{ t: 0, pos: P(DX - 1.75, 1.3, 4.7), aim: P(DX - 0.6, 1.05, 5.85), lens: 34 }, { t: 1, pos: P(DX - 1.6, 1.27, 4.85), aim: P(DX - 0.6, 1.05, 5.85), lens: 36 }], focus: 'gunDam',
    acts: [{ who: 'gunner1', state: G1.scared, pos: P(DX - 0.6, 0, 6.5) }, { who: 'gunner1', state: G1.talk, pos: P(DX - 0.6, 0, 6.5), at: ['Sir', 0, 'l11b'] }], emus: { mode: 'none' } },
  { id: 's22b', move: 'aerial drone tracking', from: ['rest', 0, 'l11c'], light: 'golden', place: 'DAM',
    cam: [{ t: 0, pos: P(DX - 9, 14, 10), aim: P(DX, 0, -10), lens: 24 }, { t: 1, pos: P(DX + 8, 13, 7), aim: P(DX + 1, 0, -11), lens: 24 }], focus: 'emus',
    acts: [], emus: { mode: 'scatter', n: 28, c: P(DX, 0, -10), r: 9, ring: 7.5, speed: 3.2, fallen: 6 } },
  // ---------------- l12-l13: the truck (ROAD)
  { id: 's23', move: 'crane up', from: ['So', 0, 'l12'], whip: true, light: 'day', place: 'ROAD', rel: 'truck',
    cam: [{ t: 0, pos: P(-4.5, 1.2, 5.2), aim: P(-1.8, 1.4, 0), lens: 26 }, { t: 1, pos: P(-1.0, 6.2, 6.4), aim: P(-1.4, 1.0, 0), lens: 26 }], focus: 'truck',
    acts: [{ who: 'major', state: MJ.proud, pos: P(-2.9, 0.94, -0.45), attach: 'truck' }, { who: 'gunner1', state: G1.push, pos: P(-2.1, 0.94, 0.5), attach: 'truck' }], emus: { mode: 'none' } },
  { id: 's23b', move: 'dolly in', from: ['Faster', 0, 'l12b'], light: 'day', place: 'ROAD', rel: 'truck', hand: 0.3,
    cam: [{ t: 0, pos: P(-1.2, 2.3, -3.6), aim: P(-2.9, 2.25, -0.45), lens: 30 }, { t: 1, pos: P(-1.8, 2.25, -2.5), aim: P(-2.9, 2.3, -0.45), lens: 30 }], focus: 'major',
    acts: [{ who: 'major', state: MJ.shout, pos: P(-2.9, 0.94, -0.45), attach: 'truck' }, { who: 'gunner1', state: G1.push, pos: P(-2.1, 0.94, 0.5), attach: 'truck' }], emus: { mode: 'none' } },
  { id: 's24', move: 'rear tracking', from: ['road', 0, 'l13'], light: 'day', place: 'ROAD', rel: 'truck', hand: 1.2,
    cam: [{ t: 0, pos: P(-9.5, 1.7, 0.8), aim: P(0, 1.3, 0), lens: 30 }, { t: 1, pos: P(-7.8, 1.6, 0.6), aim: P(0, 1.3, 0), lens: 30 }], focus: 'truck',
    acts: [{ who: 'major', state: MJ.confused, pos: P(-2.9, 0.94, -0.45), attach: 'truck' }, { who: 'gunner1', state: G1.bounce, pos: P(-2.1, 0.94, 0.5), attach: 'truck' }, { who: 'gunner1', state: G1.scared, pos: P(-2.1, 0.94, 0.5), attach: 'truck', at: ['aim', 0, 'l13'] }], emus: { mode: 'none' } },
  { id: 's25', move: 'side tracking', from: ['emus', 0, 'l13'], light: 'day', place: 'ROAD', rel: 'truck',
    cam: [{ t: 0, pos: P(-2.5, 1.4, 8.4), aim: P(-0.5, 1.2, 0), lens: 26 }, { t: 1, pos: P(1.0, 1.4, 8.4), aim: P(1.5, 1.2, 0), lens: 26 }], focus: 'truck',
    acts: [{ who: 'major', state: MJ.bruh, pos: P(-2.9, 0.94, -0.45), attach: 'truck' }, { who: 'gunner1', state: G1.scared, pos: P(-2.1, 0.94, 0.5), attach: 'truck' }, { who: 'major', state: MJ.shock, pos: P(-2.9, 0.94, -0.45), attach: 'truck', at: ['outran', 0, 'l13'] }],
    emus: { mode: 'overtake', n: 7, z: [2.6, 4.6], from: -9, to: 14, rel: 'truck' } },
  { id: 's25b', move: 'low-angle tracking', from: ['An', 0, 'l13b'], light: 'day', place: 'ROAD', rel: 'truck',
    cam: [{ t: 0, pos: P(3.0, 0.35, 7.6), aim: P(4.0, 1.2, 3.6), lens: 24 }, { t: 1, pos: P(5.6, 0.4, 7.6), aim: P(9.0, 1.25, 3.6), lens: 24 }], focus: 'emus',
    acts: [], emus: { mode: 'overtake', n: 5, z: [3.0, 4.6], from: 4.5, to: 10, rel: 'truck' } },
  // ---------------- l14: "tanks" (FARM field)
  { id: 's26', move: 'fly-through', from: ['Meredith', 0, 'l14'], whip: true, light: 'golden', place: 'FARM',
    cam: [{ t: 0, pos: P(7.0, 1.55, 2.0), aim: P(5.0, 1.1, -6), lens: 22 }, { t: 1, pos: P(5.4, 1.6, -3.2), aim: P(3.8, 1.2, -12), lens: 22 }], focus: 'emus',
    acts: [], emus: { mode: 'graze', n: 22, c: P(5, 0, -8), r: 6, peck: 0.5, lane: [[7.0, 2.0], [5.4, -3.2]] } },
  { id: 's27', move: 'low-angle tracking', from: ['tanks', 0, 'l14'], light: 'golden', place: 'FARM',
    cam: [{ t: 0, pos: P(3.0, 0.3, -2.6), aim: P(3.0, 1.45, -9), lens: 22 }, { t: 1, pos: P(3.0, 0.3, -1.4), aim: P(3.0, 1.55, -8), lens: 22 }], focus: 'emus',
    acts: [], emus: { mode: 'formation', rows: 3, cols: 4, front: P(3.0, 0, -6.2), gap: 1.3, speed: 1.6 } },
  // ---------------- l15-l16: the report (CAMP, dusk)
  { id: 's28', move: 'dolly out', from: ['In', 0, 'l15'], whip: true, light: 'dusk', place: 'CAMP',
    cam: [{ t: 0, pos: P(2.1, 1.05, CZ + 1.3), aim: P(1.6, 0.95, CZ + 0.3), lens: 34 }, { t: 1, pos: P(2.6, 1.55, CZ + 4.2), aim: P(1.4, 1.15, CZ + 0.2), lens: 34 }], focus: 'major',
    acts: [{ who: 'major', state: MJ.write, pos: P(1.4, 0, CZ - 0.35) }, { who: 'major', state: MJ.tired, pos: P(1.4, 0, CZ - 0.35), at: ['he', 0, 'l15'] }], emus: { mode: 'none' } },
  { id: 's29', move: 'macro product tracking', from: ['986', 0, 'l15'], light: 'dusk', place: 'CAMP', dof: 'macro',
    cam: [{ t: 0, pos: P(1.22, 1.2, CZ + 0.95), aim: P(1.38, 0.79, CZ + 0.45), lens: 42 }, { t: 1, pos: P(1.62, 1.16, CZ + 0.95), aim: P(1.5, 0.79, CZ + 0.45), lens: 42 }], focus: 'report',
    acts: [{ who: 'major', state: MJ.write, pos: P(1.4, 0, CZ - 0.35) }], emus: { mode: 'none' } },
  { id: 's30', move: 'rack focus', from: ['About', 0, 'l16'], light: 'dusk', place: 'CAMP',
    cam: [{ t: 0, pos: P(-0.1, 0.42, CZ + 3.7), aim: P(-0.9, 0.7, CZ - 4), lens: 40 }, { t: 1, pos: P(-0.05, 0.45, CZ + 3.6), aim: P(-0.95, 0.75, CZ - 4), lens: 42 }],
    rack: [{ t: 0, focus: 1.15 }, { t: 0.35, focus: 1.15 }, { t: 0.8, focus: 7.8 }],
    acts: [], emus: { mode: 'single', pos: P(-1.6, 0, CZ - 3.9), state: 'emu_calm', face: 'cam' } },
  { id: 's30b', move: 'dolly in', from: ['Not', 0, 'l16b'], light: 'dusk', place: 'CAMP',
    cam: [{ t: 0, pos: P(1.5, 1.5, CZ + 3.4), aim: P(1.4, 1.35, CZ - 0.35), lens: 34 }, { t: 1, pos: P(1.45, 1.45, CZ + 2.1), aim: P(1.4, 1.38, CZ - 0.35), lens: 34 }], focus: 'major',
    acts: [{ who: 'major', state: MJ.tired, pos: P(1.4, 0, CZ - 0.35) }, { who: 'major', state: MJ.bruh, pos: P(1.4, 0, CZ - 0.35), at: ['victory', 0, 'l16b'] }], emus: { mode: 'none' } },
  // ---------------- l17-l20: the letters, the stamps, the ending
  { id: 's31', move: 'dolly in', from: ['The', 0, 'l17'], whip: true, light: 'office', place: 'OFFICE',
    cam: [{ t: 0, pos: P(0.1, 1.65, OZ + 2.6), aim: P(0, 1.0, OZ - 1.2), lens: 32 }, { t: 1, pos: P(0.05, 1.45, OZ + 1.1), aim: P(-0.02, 0.95, OZ - 0.9), lens: 32 }], focus: 'letters',
    acts: [{ who: 'minister', state: MI.read, pos: P(0, 0, OZ - 1.75) }, { who: 'minister', state: MI.bored, pos: P(0, 0, OZ - 1.75), at: ['army', 0, 'l17'] }], emus: { mode: 'none' } },
  { id: 's32', move: 'macro product tracking', from: ['Three', 0, 'l17'], light: 'office', place: 'OFFICE', dof: 'macro',
    cam: [{ t: 0, pos: P(-0.05, 1.34, OZ + 0.38), aim: P(-0.02, 0.86, OZ - 0.38), lens: 36 }, { t: 1, pos: P(0.5, 1.34, OZ + 0.38), aim: P(0.46, 0.86, OZ - 0.38), lens: 36 }], focus: 'letters',
    acts: [], emus: { mode: 'none' } },
  { id: 's33', move: 'macro product tracking', from: ['Every', 0, 'l18'], light: 'office', place: 'OFFICE', dof: 'macro', hand: 0.25,
    kicks: [['Every', 0, 'l18', 0.15], ['answer', 0, 'l18', 0.05], ['no', 0, 'l18']],
    cam: [{ t: 0, pos: P(0.25, 1.95, OZ + 0.45), aim: P(0.22, 0.86, OZ - 0.38), lens: 26 }, { t: 1, pos: P(0.25, 1.88, OZ + 0.38), aim: P(0.22, 0.86, OZ - 0.38), lens: 27 }], focus: 'letters',
    acts: [], emus: { mode: 'none' } },
  { id: 's34', move: '360° orbit', from: ['Australia', 0, 'l19'], whip: true, light: 'golden', place: 'FARM',
    orbit: { c: P(2.0, 1.0, -4.6), r: 6.2, y: [1.4, 5.5], a: [1.35, 1.35 + Math.PI * 2] }, lens: 26, focus: 'farmer',
    acts: [{ who: 'farmer', state: FA.dead, pos: P(2.0, 0, -4.6) }, { who: 'farmer', state: FA.rage, pos: P(2.0, 0, -4.6), at: ['bird', 0, 'l19'] }, { who: 'farmer', state: FA.dead, pos: P(2.0, 0, -4.6), at: ['kept', 0, 'l20'] }],
    emus: { mode: 'graze', n: 30, c: P(2.0, 0, -5.4), r: 7.5, peck: 0.7, clear: 1.6, avoid: P(2.0, 0, -4.6) } },
];
