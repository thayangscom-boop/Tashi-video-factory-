// THE TEST FILM: 8 s, 1080x1920, 30 fps. One plan file (RicksClips idea: one source of truth),
// written in Tashi v7 vocabulary (every shot names its move and starts on a spoken word).
// True story (verified): Western Australia, Nov-Dec 1932, the "Emu War". Two Lewis guns, 10,000 rounds; the army withdrew.

export const FPS = 30, END_S = 8.0, W = 1080, H = 1920;

export const LINES = [
  { id: 'p1', text: 'In 1932, Australia sent its army after emus.' },
  { id: 'p2', text: 'Two machine guns.' },
  { id: 'p3', text: 'Ten thousand bullets.' },
  { id: 'p4', text: 'The emus won.' },
];

// Captions, v7 markup: "line one | bold words *accent*". Each group appears on its first spoken word.
export const CAPTIONS = [
  { line: 'p1', markup: 'In 1932, Australia | sent its army after *emus*' },
  { line: 'p2', markup: 'Two machine guns | Ten thousand *bullets*', also: 'p3' },
  { line: 'p4', markup: 'The emus | *won*' },
];

// Card states (baked by bake_cards.mjs). Major = RicksClips rig + original costume; emu = original card.
export const STATES = {
  major_proud:   { who: 'major', pose: 'hands_hips', face: 'proud' },
  major_point:   { who: 'major', pose: 'point_out',  face: 'k:smirk', dir: 1 },
  major_back:    { who: 'major', view: 'back', pose: 'stand' },
  major_push:    { who: 'major', pose: 'push',       face: 'strain' },
  major_cheer:   { who: 'major', pose: 'cheer',      face: 'proud' },
  major_shock:   { who: 'major', pose: 'flinch',     face: 'jawdrop' },
  major_wail:    { who: 'major', pose: 'shrug',      face: 'wail' },
  emu_run0: { who: 'emu', run: 0, face: 'smug' }, emu_run1: { who: 'emu', run: 1, face: 'smug' },
  emu_run2: { who: 'emu', run: 2, face: 'smug' }, emu_run3: { who: 'emu', run: 3, face: 'smug' },
  emu_stand: { who: 'emu', run: 1, face: 'calm' }, emu_blink: { who: 'emu', run: 1, face: 'blink' },
};

// act.at: a cue [word, nth, line] (seconds from the word) or a number = seconds into the shot.
// cue(word, nth=0, lineId) -> seconds (resolved against voice/words.json at load time)
// Camera keys: t in 0..1 of the shot, pos/aim in metres (three.js, Y up), lens in mm (full-frame vertical: 24 mm sensor width).
export const SHOTS = [
  { id: 's1', move: 'aerial crane down', from: ['In', 0, 'p1'], light: 'golden',
    label: { bold: 'Western Australia', italic: '1932' },
    cam: [{ t: 0, pos: [-9, 11, 16], aim: [0, 0.6, -2], lens: 24 }, { t: 1, pos: [-2.2, 1.7, 6.2], aim: [0, 1.15, 0], lens: 32 }],
    focus: 'major', acts: [{ at: 0, who: 'major', state: 'major_proud', pos: [0, 0, 0] }, { at: ['army', 0, 'p1'], who: 'major', state: 'major_point', pos: [0, 0, 0] }] },
  { id: 's2', move: 'over-the-shoulder rack focus', from: ['emus', 0, 'p1'], light: 'golden',
    cam: [{ t: 0, pos: [0.3, 1.62, 2.9], aim: [1.6, 1.0, -12], lens: 34 }, { t: 1, pos: [0.25, 1.56, 2.6], aim: [1.9, 1.0, -12], lens: 36 }],
    rack: [{ t: 0, focus: 2.9 }, { t: 0.3, focus: 2.9 }, { t: 0.8, focus: 11.5 }],
    acts: [{ at: 0, who: 'major', state: 'major_back', pos: [0, 0, 0] }] },
  { id: 's3', move: 'low-angle orbit', from: ['Two', 0, 'p2'], light: 'golden',
    cam: [{ t: 0, pos: [4.3, 0.34, -0.9], aim: [2.25, 1.0, 1.3], lens: 22 }, { t: 1, pos: [0.9, 0.4, -1.35], aim: [2.2, 1.05, 1.3], lens: 22 }],
    focus: 'gun', acts: [{ at: 0, who: 'major', state: 'major_push', pos: [2.25, 0, 1.75] }, { at: ['guns', 0, 'p2'], who: 'major', state: 'major_cheer', pos: [2.25, 0, 1.75] }] },
  { id: 's4', move: 'macro product tracking', from: ['Ten', 0, 'p3'], light: 'day',
    cam: [{ t: 0, pos: [-3.38, 0.98, 1.98], aim: [-3.14, 0.5, 1.42], lens: 50 }, { t: 1, pos: [-2.66, 0.94, 1.95], aim: [-2.86, 0.5, 1.42], lens: 50 }],
    focus: 'crates', dof: 'macro', acts: [] },
  { id: 's5', move: 'dolly zoom', from: ['The', 0, 'p4'], light: 'golden', kick: ['won', 0, 'p4'],
    cam: [{ t: 0, pos: [0.15, 1.32, 2.5], aim: [0, 1.36, 0], lens: 24 }, { t: 1, pos: [0.15, 1.32, 6.3], aim: [0, 1.36, 0], lens: 60 }],
    focus: 'major', acts: [{ at: 0, who: 'major', state: 'major_proud', pos: [0, 0, 0] }, { at: ['won', 0, 'p4'], who: 'major', state: 'major_shock', pos: [0, 0, 0] }, { at: 1.26, who: 'major', state: 'major_wail', pos: [0, 0, 0] }] },
];

// Emus: herd positions + motion. path(t_film) -> [x, z]; they strut in the paddock, then charge past at the end.
export const EMUS = [...Array(9)].map((_, i) => ({ id: 'emu' + i, x0: 0.6 + (i % 3) * 2.3 + (i * 0.37 % 1), z0: -8.2 - Math.floor(i / 3) * 2.2 - (i * 0.61 % 1.2), seed: i * 1.7, h: 1.75 + (i % 3) * 0.08 }));

// Story sentences for the story gate (RicksClips "sentence subject on screen"): what must be visible while the line is spoken.
export const SENTENCES = [
  { line: 'p1', shows: ['major'] }, { line: 'p2', shows: ['gun'] }, { line: 'p3', shows: ['crates'] }, { line: 'p4', shows: ['emus', 'major'] },
];
