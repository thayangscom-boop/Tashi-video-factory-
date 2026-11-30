// MIKE THE HEADLESS CHICKEN (1945-1947): full Short, 1080x1920, 30 fps. One plan file, Tashi v7 vocabulary.
// Facts used (verified in several sources): Fruita, Colorado, 10 Sept 1945; farmer Lloyd Olsen; the axe left most of the brain stem;
// fed with a dropper; examined at the University of Utah; sideshow tour, 25 cents to see him; lived about 18 months; choked in a
// Phoenix motel in March 1947, the syringe had been left at the previous show; Guinness lists him; Fruita holds a yearly festival.
export const FPS = 30, W = 1080, H = 1920, TAIL_S = 1.4;
export const HERD = { kind: 'hen', h: 0.42, px: 500 };

export const CAPTIONS = {
  l01: 'In 1945, | a chicken lost his *head*',
  l02: 'And he lived for | eighteen more *months*',
  l03: 'Fruita, Colorado | Farmer Lloyd *Olsen* / was | butchering *chickens*',
  l04: 'One young rooster | took the *axe* / got up, | and walked *away*',
  l05: 'Hey! | Where do you think *you\'re going?*',
  l06: 'The blade had missed | most of his *brain stem*',
  l07: 'The part that runs | breathing and *digestion* / was still | *working*',
  l08: 'The next morning, | the rooster was still *alive*',
  l08b: 'You\'re still | *alive?*',
  l09: 'Olsen named him | *Mike* / and fed him | with a *dropper*',
  l10: 'Scientists at the | University of *Utah* / came to | *examine him*',
  l11: 'Remarkable | He doesn\'t seem to *need it*',
  l12: 'Then a sideshow promoter | came *calling*',
  l13: 'Folks will pay | good money to *see this!*',
  l14: 'Mike went on tour | across *America*',
  l15: 'Twenty-five cents | a *look*',
  l15b: 'Step right up, folks! | Only a *quarter!*',
  l16: 'Crowds lined up | for the headless *wonder*',
  l16b: 'Mom! | Where\'s his *head?*',
  l17: 'Then, in March 1947, | in a motel in *Phoenix*',
  l18: 'Mike started | *choking*',
  l19: 'The syringe they used | to clear his *throat* / had been left | at the last *show*',
  l20: 'Mike didn\'t | make *it*',
  l21: 'Guinness World Records | still lists *him* / as the longest surviving | headless *chicken*',
  l21b: 'Eighteen months, | with no head *at all*',
  l22: 'And his hometown | never *forgot him*',
  l23: 'Every year, Fruita | throws a *festival* / for a chicken | with no *head*',
};

export const CAST = { farmer: 1.72, scientist: 1.82, promoter: 1.7, lady: 1.62, gent: 1.74, kid: 1.15, teen: 1.6, mom: 1.64, mike: 0.46 };
export const SPEAKERS = { l05: 'farmer', l08b: 'farmer', l11: 'scientist', l13: 'promoter', l15b: 'promoter', l16b: 'kid' };

export const STATES = {};
const st = (key, who, o) => (STATES[key] = { who, ...o }, key);
const MK = { walk: [0, 1, 2, 3].map(r => st('mike_walk' + r, 'mike', { pose: 'walk', run: r })), choke: [0, 1, 2, 3].map(r => st('mike_choke' + r, 'mike', { pose: 'choke', run: r })),
  proud: st('mike_proud', 'mike', { pose: 'proud' }), preen: st('mike_preen', 'mike', { pose: 'preen' }), show: st('mike_show', 'mike', { pose: 'show' }), rest: st('mike_rest', 'mike', { pose: 'rest' }) };
for (let r = 0; r < 4; r++) { st('hen_run' + r, 'hen', { pose: 'walk', run: r }); st('hen_peck' + r, 'hen', { pose: 'walk', run: r, peck: true }); }
const FA = { std: st('farmer_std', 'farmer', { pose: 'hands_hips', face: 'k:standard', blink: true }), shout: st('farmer_shout', 'farmer', { pose: 'point_out', face: 'k:surprised', talk: true }),
  shock: st('farmer_shock', 'farmer', { pose: 'flinch', face: 'jawdrop' }), back: st('farmer_back', 'farmer', { view: 'back', pose: 'stand' }), amazed: st('farmer_amazed', 'farmer', { pose: 'shrug', face: 'starstruck' }),
  kneel: st('farmer_kneel', 'farmer', { pose: 'kneel', face: 'k:happy', blink: true }), proud: st('farmer_proud', 'farmer', { pose: 'hands_hips', face: 'proud' }),
  ask: st('farmer_ask', 'farmer', { pose: 'shrug', face: 'k:surprised', talk: true }),
  panic: st('farmer_panic', 'farmer', { pose: 'flinch', face: 'terrified' }), sad: st('farmer_sad', 'farmer', { pose: 'kneel', face: 'k:sad', blink: true }) };
const SC = { look: st('sci_look', 'scientist', { pose: 'hold_up', face: 'k:smirk', blink: true }), back: st('sci_back', 'scientist', { view: 'back', pose: 'stand' }), talk: st('sci_talk', 'scientist', { pose: 'finger_up', face: 'k:surprised', talk: true }) };
const PR = { shout: st('pro_shout', 'promoter', { pose: 'point_up', face: 'k:happy', talk: true }), walk: [0, 1].map(r => st('pro_walk' + r, 'promoter', { pose: 'walk' + r, face: 'k:happy' })), talk: st('pro_talk', 'promoter', { pose: 'point_out', face: 'k:happy', talk: true }), cheer: st('pro_cheer', 'promoter', { pose: 'cheer', face: 'money' }) };
const CR = { lady: st('lady_wow', 'lady', { pose: 'hand_mouth', face: 'k:surprised' }), gent: st('gent_point', 'gent', { pose: 'point_out', face: 'k:smirk', blink: true }), kid: st('kid_cheer', 'kid', { pose: 'cheer', face: 'k:happy' }),
  teen: st('teen_cheer', 'teen', { pose: 'cheer', face: 'k:happy' }), mom: st('mom_cheer', 'mom', { pose: 'cheer', face: 'k:happy' }), kid2: st('kid_point', 'kid', { pose: 'point_up', face: 'k:happy' }), kidTalk: st('kid_talk', 'kid', { pose: 'point_out', face: 'k:surprised', talk: true }) };

export const SENTENCES = {
  l01: ['mike'], l02: ['mike'], l03: { any: ['farmer', 'block'] }, l04: { any: ['block', 'mike'] }, l05: ['farmer'], l06: ['board'], l07: { any: ['board', 'boardText'] }, l08: ['mike'],
  l09: { any: ['mike', 'dropper'] }, l10: { any: ['scientist', 'mike'] }, l11: ['scientist'], l12: ['promoter'], l13: ['promoter'], l14: ['truck'], l15: ['price'],
  l16: { any: ['lady', 'gent', 'kid', 'mike'] }, l17: { any: ['crate', 'lamp'] }, l18: ['mike'], l19: ['syringe'], l20: { any: ['crate', 'farmer'] }, l21: ['cert'],
  l08b: ['farmer'], l15b: ['promoter'], l16b: ['kid'], l21b: { any: ['festBanner', 'cert', 'teen', 'mom'] },
  l22: { any: ['festBanner', 'teen', 'mom'] }, l23: { any: ['teen', 'mom', 'kid', 'festBanner'] },
};
export const EVENTS = { chop: [['axe', 0, 'l04'], 0.05] };

const P = (x, y, z) => [x, y, z];
const LZ = -150, FX = 150, MZ = 150, EX = -150, EZ = 150;
const yard = { mode: 'graze', n: 9, c: P(5, 0, -5), r: 2.8, peck: 0.6 };
const walk = (who, keys, from, to, at, rate = 8) => ({ who, state: keys[0], cycle: keys, rate, pos: from, to, ...(at != null ? { at } : {}) });
export const SHOTS = [
  // ---- l01-l02: the hook (the farm yard)
  { id: 's01', move: 'low-angle tracking', from: ['In', 0, 'l01'], light: 'golden', place: 'FARM', label: { bold: 'Colorado', italic: '1945' },
    cam: [{ t: 0, pos: P(-1.4, 0.24, 1.75), aim: P(-1.3, 0.3, 0.8), lens: 28 }, { t: 1, pos: P(1.35, 0.24, 1.15), aim: P(1.45, 0.32, 0.2), lens: 28 }], focus: 'mike',
    acts: [walk('mike', MK.walk, P(-1.6, 0, 0.85), P(1.5, 0, 0.2))], emus: yard },
  { id: 's02', move: 'dolly in', from: ['head', 0, 'l01'], light: 'golden', place: 'FARM',
    cam: [{ t: 0, pos: P(2.5, 0.52, 1.7), aim: P(1.62, 0.36, 0.2), lens: 40 }, { t: 1, pos: P(2.0, 0.48, 1.0), aim: P(1.62, 0.38, 0.2), lens: 42 }], focus: 'mike',
    acts: [{ who: 'mike', state: MK.proud, pos: P(1.5, 0, 0.2) }], emus: yard },
  { id: 's03', move: 'crane up', from: ['eighteen', 0, 'l02'], light: 'golden', place: 'FARM',
    cam: [{ t: 0, pos: P(2.0, 0.45, 1.3), aim: P(1.9, 0.32, -0.1), lens: 30 }, { t: 1, pos: P(4.6, 4.6, 5.0), aim: P(3.0, 0.3, -1.1), lens: 30 }], focus: 'mike',
    acts: [walk('mike', MK.walk, P(1.5, 0, 0.2), P(3.2, 0, -1.2))], emus: { ...yard, n: 12 } },
  // ---- l03-l05: the farm, the axe
  { id: 's04', move: 'crane down', from: ['Fruita', 0, 'l03'], light: 'golden', place: 'FARM', label: { bold: 'Fruita,', italic: 'Colorado' },
    cam: [{ t: 0, pos: P(2, 9, 18), aim: P(-2, 8, -60), lens: 28 }, { t: 1, pos: P(0.6, 1.5, 7.0), aim: P(0.35, 0.55, 2.3), lens: 28 }], focus: 'farmer',
    acts: [{ who: 'farmer', state: FA.std, pos: P(0.1, 0, 2.6) }], emus: yard },
  { id: 's05', move: 'side tracking', from: ['Farmer', 0, 'l03'], light: 'golden', place: 'FARM', label: { bold: 'Lloyd', italic: 'Olsen' },
    cam: [{ t: 0, pos: P(-2.4, 1.45, 6.4), aim: P(-0.5, 1.25, 2.4), lens: 34 }, { t: 1, pos: P(1.9, 1.45, 6.4), aim: P(0.6, 1.25, 2.4), lens: 34 }], focus: 'farmer',
    acts: [{ who: 'farmer', state: FA.std, pos: P(0.1, 0, 2.6) }, { who: 'farmer', state: FA.proud, pos: P(0.1, 0, 2.6), at: ['butchering', 0, 'l03'] }], emus: yard },
  { id: 's06', move: 'macro product tracking', from: ['axe', 0, 'l04'], light: 'golden', place: 'FARM', dof: 'macro', kicks: [['axe', 0, 'l04', 0.05]],
    cam: [{ t: 0, pos: P(2.1, 1.15, 2.7), aim: P(1.2, 0.62, 1.6), lens: 40 }, { t: 1, pos: P(1.85, 1.05, 2.45), aim: P(1.25, 0.62, 1.6), lens: 42 }], focus: 'block', acts: [], emus: { mode: 'none' } },
  { id: 's07', move: 'low-angle tracking', from: ['walked', 0, 'l04'], light: 'golden', place: 'FARM',
    cam: [{ t: 0, pos: P(1.1, 0.3, 2.9), aim: P(1.8, 0.35, 1.8), lens: 28 }, { t: 1, pos: P(3.0, 0.3, 1.2), aim: P(3.5, 0.35, -0.1), lens: 28 }], focus: 'mike',
    acts: [walk('mike', MK.walk, P(1.75, 0, 1.85), P(3.5, 0, -0.1)), { who: 'farmer', state: FA.shock, pos: P(0.1, 0, 2.6) }], emus: yard },
  { id: 's08', move: 'dolly zoom', from: ['Hey', 0, 'l05'], light: 'golden', place: 'FARM',
    cam: [{ t: 0, pos: P(0.15, 1.42, 4.7), aim: P(0.1, 1.42, 2.6), lens: 26 }, { t: 1, pos: P(0.15, 1.42, 8.2), aim: P(0.1, 1.42, 2.6), lens: 26 }], focus: 'farmer',
    acts: [{ who: 'farmer', state: FA.shout, pos: P(0.1, 0, 2.6) }], emus: yard },
  { id: 's09', move: 'over-the-shoulder tracking', from: ['going', 0, 'l05'], light: 'golden', place: 'FARM',
    cam: [{ t: 0, pos: P(-0.55, 1.62, 4.7), aim: P(3.0, 0.5, -1.4), lens: 30 }, { t: 1, pos: P(-0.35, 1.56, 4.3), aim: P(3.8, 0.5, -2.2), lens: 32 }],
    rack: [{ t: 0, focus: 2.2 }, { t: 0.3, focus: 2.2 }, { t: 0.8, focus: 6.0 }],
    acts: [{ who: 'farmer', state: FA.back, pos: P(0.1, 0, 2.6) }, walk('mike', MK.walk, P(3.2, 0, -0.6), P(4.4, 0, -2.4))], emus: yard },
  // ---- l06-l07: why (the lab chalkboard)
  { id: 's10', move: 'dolly in', from: ['blade', 0, 'l06'], whip: true, light: 'lab', place: 'LAB',
    cam: [{ t: 0, pos: P(-0.4, 1.9, LZ + 1.4), aim: P(-0.4, 1.9, LZ - 3.38), lens: 30 }, { t: 1, pos: P(-0.4, 1.9, LZ - 0.7), aim: P(-0.4, 1.9, LZ - 3.38), lens: 30 }], focus: 'board', acts: [], emus: { mode: 'none' } },
  { id: 's11', move: 'macro product tracking', from: ['breathing', 0, 'l07'], light: 'lab', place: 'LAB', dof: 'macro',
    cam: [{ t: 0, pos: P(-0.1, 1.85, LZ - 2.15), aim: P(-0.1, 1.82, LZ - 3.38), lens: 30 }, { t: 1, pos: P(0.75, 1.85, LZ - 2.15), aim: P(0.75, 1.82, LZ - 3.38), lens: 30 }], focus: 'board', acts: [], emus: { mode: 'none' } },
  // ---- l08-l09: the next morning
  { id: 's12', move: 'crane down', from: ['next', 0, 'l08'], whip: true, light: 'day', place: 'FARM',
    cam: [{ t: 0, pos: P(7.2, 5.5, 2.0), aim: P(4.6, 0.8, -4.5), lens: 28 }, { t: 1, pos: P(6.0, 1.0, -0.4), aim: P(4.9, 0.5, -2.6), lens: 28 }], focus: 'mike',
    acts: [walk('mike', MK.walk, P(5.1, 0, -3.0), P(5.0, 0, -1.6))], emus: yard },
  { id: 's13', move: 'dolly in', from: ['alive', 0, 'l08'], light: 'day', place: 'FARM',
    cam: [{ t: 0, pos: P(6.2, 0.95, 2.2), aim: P(4.2, 0.8, -1.0), lens: 30 }, { t: 1, pos: P(5.5, 0.95, 1.2), aim: P(4.2, 0.85, -1.0), lens: 30 }], focus: 'farmer',
    acts: [{ who: 'farmer', state: FA.amazed, pos: P(3.5, 0, -0.7) }, { who: 'farmer', state: FA.ask, pos: P(3.5, 0, -0.7), at: ["You're", 0, 'l08b'] }, { who: 'mike', state: MK.preen, pos: P(4.8, 0, -1.3) }], emus: yard },
  { id: 's14', move: 'side tracking', from: ['named', 0, 'l09'], light: 'day', place: 'FARM', label: { bold: 'Miracle', italic: 'Mike' },
    cam: [{ t: 0, pos: P(2.4, 0.95, 2.4), aim: P(3.9, 0.6, -0.7), lens: 32 }, { t: 1, pos: P(5.2, 0.95, 2.4), aim: P(4.2, 0.6, -0.7), lens: 32 }], focus: 'mike',
    acts: [{ who: 'farmer', state: FA.kneel, pos: P(3.5, 0, -0.7) }, { who: 'mike', state: MK.proud, pos: P(4.3, 0, -0.9) }], emus: yard },
  { id: 's15', move: 'rack focus', from: ['dropper', 0, 'l09'], light: 'day', place: 'FARM',
    cam: [{ t: 0, pos: P(-4.75, 0.66, 1.45), aim: P(-3.5, 0.45, 0.55), lens: 40 }, { t: 1, pos: P(-4.7, 0.66, 1.4), aim: P(-3.45, 0.45, 0.55), lens: 42 }],
    rack: [{ t: 0, focus: 1.0 }, { t: 0.3, focus: 1.0 }, { t: 0.8, focus: 1.9 }],
    acts: [{ who: 'mike', state: MK.preen, pos: P(-3.4, 0, 0.45) }, { who: 'farmer', state: FA.kneel, pos: P(-2.7, 0, -0.1) }], emus: { mode: 'none' } },
  // ---- l10-l11: the University of Utah
  { id: 's16', move: 'dolly in', from: ['Scientists', 0, 'l10'], whip: true, light: 'lab', place: 'LAB', label: { bold: 'University', italic: 'of Utah' },
    cam: [{ t: 0, pos: P(0.2, 1.6, LZ + 2.6), aim: P(0.3, 1.2, LZ - 0.9), lens: 30 }, { t: 1, pos: P(0.2, 1.45, LZ + 1.3), aim: P(0.3, 1.2, LZ - 0.9), lens: 30 }], focus: 'scientist',
    acts: [{ who: 'scientist', state: SC.look, pos: P(0.9, 0, LZ - 1.6) }, { who: 'mike', state: MK.proud, pos: P(-0.1, 0.99, LZ - 0.5) }], emus: { mode: 'none' } },
  { id: 's17', move: 'over-the-shoulder tracking', from: ['examine', 0, 'l10'], light: 'lab', place: 'LAB',
    cam: [{ t: 0, pos: P(-0.75, 1.28, LZ + 0.55), aim: P(0.9, 1.45, LZ - 1.6), lens: 32 }, { t: 1, pos: P(-0.6, 1.25, LZ + 0.4), aim: P(0.9, 1.5, LZ - 1.6), lens: 34 }], focus: 'scientist',
    rack: [{ t: 0, focus: 1.1 }, { t: 0.35, focus: 1.1 }, { t: 0.8, focus: 2.9 }],
    acts: [{ who: 'scientist', state: SC.look, pos: P(0.9, 0, LZ - 1.6) }, { who: 'mike', state: MK.preen, pos: P(-0.1, 0.99, LZ - 0.5) }], emus: { mode: 'none' } },
  { id: 's18', move: 'handheld', from: ['Remarkable', 0, 'l11'], light: 'lab', place: 'LAB', hand: 0.5,
    cam: [{ t: 0, pos: P(2.4, 1.66, LZ - 0.85), aim: P(0.9, 1.55, LZ - 1.6), lens: 34 }, { t: 1, pos: P(2.3, 1.67, LZ - 0.95), aim: P(0.9, 1.56, LZ - 1.6), lens: 35 }], focus: 'scientist',
    acts: [{ who: 'scientist', state: SC.talk, pos: P(0.9, 0, LZ - 1.6) }, { who: 'mike', state: MK.proud, pos: P(-0.1, 0.99, LZ - 0.5) }], emus: { mode: 'none' } },
  // ---- l12-l13: the promoter
  { id: 's19', move: 'front tracking', from: ['Then', 0, 'l12'], whip: true, light: 'golden', place: 'FARM',
    cam: [{ t: 0, pos: P(-3.8, 1.5, 6.2), aim: P(-7.4, 1.3, 5.9), lens: 30 }, { t: 1, pos: P(-0.6, 1.5, 5.4), aim: P(-3.6, 1.3, 5.0), lens: 30 }], focus: 'promoter',
    acts: [walk('promoter', PR.walk, P(-7.6, 0, 5.9), P(-3.4, 0, 4.9), null, 4)], emus: { mode: 'none' } },
  { id: 's20', move: 'low-angle tracking', from: ['Folks', 0, 'l13'], light: 'golden', place: 'FARM',
    cam: [{ t: 0, pos: P(-1.8, 0.42, 7.2), aim: P(-2.8, 1.6, 4.7), lens: 24 }, { t: 1, pos: P(-2.5, 0.45, 6.8), aim: P(-2.8, 1.65, 4.7), lens: 24 }], focus: 'promoter',
    acts: [{ who: 'promoter', state: PR.talk, pos: P(-3.3, 0, 4.85) }, { who: 'farmer', state: FA.std, pos: P(-1.8, 0, 4.2) }], emus: { mode: 'none' } },
  // ---- l14: the tour
  { id: 's21', move: 'rear tracking', from: ['Mike', 0, 'l14'], whip: true, light: 'day', place: 'ROAD', rel: 'truck', hand: 0.4,
    cam: [{ t: 0, pos: P(-10.5, 1.9, 0.9), aim: P(0, 1.1, 0), lens: 28 }, { t: 1, pos: P(-8.8, 1.8, 0.7), aim: P(0, 1.1, 0), lens: 28 }], focus: 'truck', acts: [], emus: { mode: 'none' } },
  { id: 's22', move: 'aerial drone tracking', from: ['across', 0, 'l14'], light: 'day', place: 'ROAD', rel: 'truck',
    cam: [{ t: 0, pos: P(-7, 12, 14), aim: P(-1, 0, 0), lens: 26 }, { t: 1, pos: P(3, 11, 12), aim: P(0, 0, 0), lens: 26 }], focus: 'truck', acts: [], emus: { mode: 'none' } },
  // ---- l15-l16: the sideshow
  { id: 's23', move: 'macro product tracking', from: ['Twentyfive', 0, 'l15'], whip: true, light: 'golden', place: 'FAIR', dof: 'macro',
    cam: [{ t: 0, pos: P(FX + 4.9, 1.45, 2.3), aim: P(FX + 4.15, 1.3, 0.6), lens: 32 }, { t: 1, pos: P(FX + 4.2, 1.4, 2.15), aim: P(FX + 4.15, 1.3, 0.6), lens: 32 }], focus: 'price', acts: [], emus: { mode: 'none' } },
  { id: 's23b', move: 'low-angle tracking', from: ['Step', 0, 'l15b'], light: 'golden', place: 'FAIR',
    cam: [{ t: 0, pos: P(FX - 0.2, 0.42, 2.6), aim: P(FX - 1.3, 1.7, -0.1), lens: 24 }, { t: 1, pos: P(FX - 0.9, 0.45, 2.4), aim: P(FX - 1.3, 1.75, -0.1), lens: 24 }], focus: 'promoter',
    acts: [{ who: 'promoter', state: PR.shout, pos: P(FX - 1.3, 0, -0.1) }, { who: 'mike', state: MK.show, pos: P(FX, 0.702, -0.4) }], emus: { mode: 'none' } },
  { id: 's24', move: 'side tracking', from: ['Crowds', 0, 'l16'], light: 'golden', place: 'FAIR',
    cam: [{ t: 0, pos: P(FX - 1.2, 1.4, 6.6), aim: P(FX + 0.8, 1.2, 2.1), lens: 32 }, { t: 1, pos: P(FX + 3.6, 1.4, 6.6), aim: P(FX + 2.6, 1.2, 2.1), lens: 32 }], focus: 'gent',
    acts: [{ who: 'gent', state: CR.gent, pos: P(FX + 0.9, 0, 2.4) }, { who: 'lady', state: CR.lady, pos: P(FX + 2.0, 0, 2.1) }, { who: 'kid', state: CR.kid, pos: P(FX + 2.9, 0, 2.3) }], emus: { mode: 'none' } },
  { id: 's25', move: 'crane up', from: ['headless', 0, 'l16'], light: 'golden', place: 'FAIR',
    cam: [{ t: 0, pos: P(FX + 0.9, 1.0, 2.0), aim: P(FX, 0.95, -0.4), lens: 28 }, { t: 1, pos: P(FX + 0.6, 3.7, 5.6), aim: P(FX, 3.5, -1.6), lens: 28 }], focus: 'mike',
    acts: [{ who: 'mike', state: MK.show, pos: P(FX, 0.702, -0.4) }, { who: 'promoter', state: PR.cheer, pos: P(FX - 1.3, 0, -0.1) }], emus: { mode: 'none' } },
  { id: 's25b', move: 'dolly in', from: ['Mom', 0, 'l16b'], light: 'golden', place: 'FAIR',
    cam: [{ t: 0, pos: P(FX + 2.6, 1.05, 5.4), aim: P(FX + 2.6, 1.0, 2.2), lens: 32 }, { t: 1, pos: P(FX + 2.6, 1.0, 4.2), aim: P(FX + 2.7, 0.95, 2.2), lens: 32 }], focus: 'kid',
    acts: [{ who: 'kid', state: CR.kidTalk, pos: P(FX + 2.9, 0, 2.3) }, { who: 'lady', state: CR.lady, pos: P(FX + 2.0, 0, 2.1) }], emus: { mode: 'none' } },
  // ---- l17-l20: Phoenix, 1947
  { id: 's26', move: 'fly-through', from: ['Then', 0, 'l17'], whip: true, light: 'night', place: 'MOTEL', label: { bold: 'Phoenix', italic: '1947' },
    cam: [{ t: 0, pos: P(9.0, 2.0, MZ + 0.55), aim: P(-1.0, 1.1, MZ - 0.6), lens: 28 }, { t: 1, pos: P(2.4, 1.5, MZ + 0.45), aim: P(1.3, 0.6, MZ - 1.0), lens: 28 }], focus: 'crate',
    acts: [{ who: 'mike', state: MK.rest, pos: P(1.6, 0.17, MZ - 1.0) }, { who: 'farmer', state: FA.std, pos: P(0.5, 0, MZ - 0.1) }], emus: { mode: 'none' } },
  { id: 's27', move: 'handheld', from: ['Mike', 0, 'l18'], light: 'night', place: 'MOTEL', hand: 0.8,
    cam: [{ t: 0, pos: P(2.5, 1.1, MZ + 1.2), aim: P(1.6, 0.45, MZ - 1.0), lens: 30 }, { t: 1, pos: P(2.35, 1.05, MZ + 1.0), aim: P(1.55, 0.45, MZ - 1.0), lens: 31 }], focus: 'mike',
    acts: [{ who: 'mike', state: MK.choke[0], cycle: MK.choke, rate: 10, pos: P(1.6, 0.17, MZ - 1.0) }, { who: 'farmer', state: FA.panic, pos: P(0.5, 0, MZ - 0.1) }], emus: { mode: 'none' } },
  { id: 's28', move: 'macro product tracking', from: ['syringe', 0, 'l19'], whip: true, light: 'night', place: 'FAIR', dof: 'macro',
    cam: [{ t: 0, pos: P(FX + 0.6, 1.0, 0.3), aim: P(FX + 0.1, 0.72, -0.3), lens: 42 }, { t: 1, pos: P(FX + 0.35, 0.95, 0.2), aim: P(FX + 0.1, 0.72, -0.3), lens: 45 }], focus: 'syringe', acts: [], emus: { mode: 'none' } },
  { id: 's29', move: 'dolly out', from: ['left', 0, 'l19'], light: 'night', place: 'FAIR',
    cam: [{ t: 0, pos: P(FX + 0.45, 1.0, 0.35), aim: P(FX + 0.1, 0.74, -0.3), lens: 36 }, { t: 1, pos: P(FX + 1.9, 2.3, 5.2), aim: P(FX, 1.6, -3.0), lens: 34 }], focus: 'syringe', acts: [], emus: { mode: 'none' } },
  { id: 's30', move: 'crane up', from: ['Mike', 0, 'l20'], whip: true, light: 'night', place: 'MOTEL',
    cam: [{ t: 0, pos: P(2.3, 1.0, MZ + 0.9), aim: P(1.3, 0.45, MZ - 0.9), lens: 32 }, { t: 1, pos: P(2.1, 2.5, MZ + 1.7), aim: P(1.2, 0.4, MZ - 0.9), lens: 32 }], focus: 'farmer',
    acts: [{ who: 'farmer', state: FA.sad, pos: P(0.7, 0, MZ - 0.6) }, { who: 'mike', state: MK.rest, pos: P(1.6, 0.17, MZ - 1.0) }], emus: { mode: 'none' } },
  // ---- l21-l23: the record and the festival (Fruita today)
  { id: 's31', move: 'macro product tracking', from: ['Guinness', 0, 'l21'], whip: true, light: 'golden', place: 'FEST', dof: 'macro',
    cam: [{ t: 0, pos: P(EX - 3.5, 1.5, EZ - 5.6), aim: P(EX - 3.1, 1.42, EZ - 7.4), lens: 30 }, { t: 1, pos: P(EX - 2.5, 1.5, EZ - 5.6), aim: P(EX - 2.9, 1.42, EZ - 7.4), lens: 30 }], focus: 'cert', acts: [], emus: { mode: 'none' } },
  { id: 's31c', move: 'dolly out', from: ['headless', 0, 'l21'], light: 'golden', place: 'FEST',
    cam: [{ t: 0, pos: P(EX - 2.9, 1.5, EZ - 6.1), aim: P(EX - 3.0, 1.42, EZ - 7.4), lens: 32 }, { t: 1, pos: P(EX - 1.5, 2.0, EZ - 2.0), aim: P(EX - 3.0, 1.6, EZ - 7.4), lens: 30 }], focus: 'cert', acts: [{ who: 'teen', state: CR.teen, pos: P(EX - 3, 0, EZ + 1.2) }], emus: { mode: 'none' } },
  { id: 's31b', move: 'low-angle tracking', from: ['Eighteen', 0, 'l21b'], light: 'golden', place: 'FEST',
    cam: [{ t: 0, pos: P(EX - 8, 0.4, EZ + 2.6), aim: P(EX + 4, 4.6, EZ), lens: 22 }, { t: 1, pos: P(EX - 5, 0.4, EZ + 2.2), aim: P(EX + 4, 5.0, EZ), lens: 22 }], focus: 'festBanner',
    acts: [{ who: 'teen', state: CR.teen, pos: P(EX - 3, 0, EZ + 1.2) }, { who: 'mom', state: CR.mom, pos: P(EX - 1.8, 0, EZ - 0.8) }], emus: { mode: 'none' } },
  { id: 's32', move: 'crane down', from: ['hometown', 0, 'l22'], light: 'golden', place: 'FEST', label: { bold: 'Fruita', italic: 'today' },
    cam: [{ t: 0, pos: P(EX - 13, 8.5, EZ + 3), aim: P(EX + 4, 5.2, EZ), lens: 28 }, { t: 1, pos: P(EX - 7.2, 1.6, EZ + 1.6), aim: P(EX - 2.6, 0.8, EZ), lens: 30 }], focus: 'teen',
    acts: [{ who: 'teen', state: CR.teen, pos: P(EX - 3, 0, EZ + 1.2) }, { who: 'mom', state: CR.mom, pos: P(EX - 1.8, 0, EZ - 0.8) }, { who: 'kid', state: CR.kid2, pos: P(EX - 4.2, 0, EZ - 1.0) }], emus: { mode: 'none' } },
  { id: 's33', move: 'side tracking', from: ['Every', 0, 'l23'], light: 'golden', place: 'FEST',
    cam: [{ t: 0, pos: P(EX - 7, 1.4, EZ + 4.6), aim: P(EX - 4.4, 1.3, EZ), lens: 32 }, { t: 1, pos: P(EX - 2, 1.4, EZ + 4.6), aim: P(EX - 2.2, 1.3, EZ), lens: 32 }], focus: 'teen',
    acts: [{ who: 'teen', state: CR.teen, pos: P(EX - 3, 0, EZ + 1.2) }, { who: 'mom', state: CR.mom, pos: P(EX - 1.8, 0, EZ - 0.8) }, { who: 'kid', state: CR.kid, pos: P(EX - 4.2, 0, EZ - 1.0) }], emus: { mode: 'none' } },
  { id: 's34', move: '360° orbit', from: ['festival', 0, 'l23'], light: 'golden', place: 'FEST',
    orbit: { c: P(EX - 3, 1.0, EZ), r: 5.2, y: [1.6, 3.2], a: [1.4, 1.4 + Math.PI * 2] }, lens: 26, focus: 'teen',
    acts: [{ who: 'teen', state: CR.teen, pos: P(EX - 3, 0, EZ + 1.2) }, { who: 'mom', state: CR.mom, pos: P(EX - 1.8, 0, EZ - 0.8) }, { who: 'kid', state: CR.kid2, pos: P(EX - 4.2, 0, EZ - 1.0) }], emus: { mode: 'none' } },
];
