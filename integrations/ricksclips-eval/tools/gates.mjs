// Quality gates for the test, measured from per-frame probes (projection only, like RicksClips film_plan.py).
// Targets: RicksClips measured numbers where they fit a fast Short, Tashi v7 rules where they are stricter
// (caption zone from y 1290 of 1920, shots 0.5-3 s, every shot starts on a word, every shot moves).
const pct = (a, n) => (n ? (100 * a) / n : 0);
const median = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : 0; };

export function runGates(P, info, words) {
  const G = [], fps = 30, n = P.length;
  const gate = (group, name, val, ok, warn, target, src) => G.push({ group, name, value: val, status: ok ? 'PASS' : warn ? 'WARN' : 'FAIL', target, src });
  const CAP_TOP = 1290 / 1920;                                                         // v7: faces above the caption zone
  const major = P.map(p => p.heads.find(h => h.who === 'major')).map(h => (h && h.x > 0 && h.x < 1 && h.bot > 0 && h.top < 1 ? h : null));
  const faces = P.map((p, i) => major[i] || p.heads.find(h => h.who.startsWith('emu') && h.x > 0 && h.x < 1 && h.y > 0 && h.y < 1 && h.w > 0.03));
  // ---- framing
  const first = faces.findIndex(Boolean); gate('framing', 'first face, s', first < 0 ? null : +(first / fps).toFixed(2), first >= 0 && first <= 1.5 * fps, first >= 0 && first <= 3 * fps, '<= 1.5 (RicksClips)', 'RC');
  const fc = faces.filter(Boolean).length; gate('framing', 'frames with a face, %', +pct(fc, n).toFixed(0), pct(fc, n) >= 45, pct(fc, n) >= 23, '>= 45 (RicksClips 45-68)', 'RC');
  const mh = major.filter(Boolean); const inCap = mh.filter(h => h.y > CAP_TOP).length;
  gate('framing', "Major's head centre inside the caption zone, % of his frames", +pct(inCap, mh.length).toFixed(1), pct(inCap, mh.length) <= 3, pct(inCap, mh.length) <= 8, '<= 3 (v7: faces above y 1290)', 'v7+RC');
  const cut = mh.filter(h => h.top < 0 || h.x - h.w / 2 < 0 || h.x + h.w / 2 > 1).length; gate('framing', 'Major frames with the head cut by the edge, %', +pct(cut, mh.length).toFixed(0), pct(cut, mh.length) <= 13, pct(cut, mh.length) <= 31, '<= 13 (RicksClips)', 'RC');
  const hw = mh.map(h => h.w); gate('framing', 'head width / frame width, median', +median(hw).toFixed(2), median(hw) >= 0.12 && median(hw) <= 0.45, median(hw) <= 0.55, 'about 0.25 (RicksClips 0.16-0.52)', 'RC');
  // ---- camera
  const sp = P.map(p => p.speed).filter(v => v != null);
  gate('camera', 'image speed median, px/f (720x1280)', +median(sp).toFixed(2), median(sp) >= 2 && median(sp) <= 8.1, median(sp) >= 1.55 && median(sp) <= 12, '2-8 (RicksClips 4.1; a fast Short sits high)', 'RC');
  gate('camera', 'image speed p90, px/f', +q(sp, 0.9).toFixed(1), q(sp, 0.9) <= 27.4, q(sp, 0.9) <= 33.8, '<= 27 (RicksClips 23)', 'RC');
  gate('camera', 'image speed peak, px/f', +Math.max(...sp).toFixed(1), Math.max(...sp) <= 60, Math.max(...sp) <= 90, '<= 60 outside whips (RicksClips)', 'RC');
  const still = sp.filter(v => v < 0.3).length; gate('camera', 'dead still frames, %', +pct(still, sp.length).toFixed(1), pct(still, sp.length) <= 21, pct(still, sp.length) <= 29, '<= 21 (RicksClips); v7: every shot moves', 'RC+v7');
  const shortS = info.shots.filter(s => s.dur < 0.5); gate('camera', 'shots under 0.5 s', shortS.map(s => s.id).join(',') || 0, !shortS.length, shortS.length <= 1, '0 (v7 shots.py)', 'v7');
  const longS = info.shots.filter(s => s.dur > 3.0); gate('camera', 'shots over 3 s', longS.map(s => s.id).join(',') || 0, !longS.length, longS.length <= 1, '0 (v7: 1-3 s)', 'v7');
  const offWord = info.shots.filter(s => !words.words.some(w => Math.abs(w.s - s.t0) < 0.02)); gate('camera', 'shots not starting on a spoken word', offWord.map(s => s.id).join(',') || 0, !offWord.length, false, '0 (v7)', 'v7');
  const moves = new Set(info.shots.map(s => s.move)); gate('camera', 'distinct named moves', moves.size, moves.size === info.shots.length, moves.size >= info.shots.length - 1, 'one per shot, no repeats in 8 s (v7: use all 15 across a film)', 'v7');
  // ---- story: the sentence subject is on screen while it is spoken (RicksClips >= 90 %)
  const sent = [['p1', 'major'], ['p2', 'gun'], ['p3', 'crates'], ['p4', 'emus'], ['p4', 'major']];
  for (const [line, subj] of sent) { const ws = words.words.filter(w => w.line === line), t0 = ws[0].s, t1 = ws[ws.length - 1].e; const fr = P.filter(p => p.t >= t0 && p.t <= t1); const on = fr.filter(p => p.subjects[subj]).length;
    gate('story', `"${ws.map(w => w.w).join(' ')}": ${subj} on screen, %`, +pct(on, fr.length).toFixed(0), pct(on, fr.length) >= 90, pct(on, fr.length) >= 75, '>= 90 (RicksClips)', 'RC'); }
  // ---- acting: pose/face changes per 10 s (RicksClips >= 4)
  let ch = 0; for (let i = 1; i < n; i++) if (P[i].majorState !== P[i - 1].majorState && P[i].subjects.major) ch++;
  const onSec = P.filter(p => p.subjects.major).length / fps, per10 = +(ch / Math.max(onSec, 1e-6) * 10).toFixed(1);
  gate('acting', 'Major pose or face changes per 10 s on screen', per10, per10 >= 4, per10 >= 3, '>= 4 (RicksClips 4.5)', 'RC');
  const md2 = ['| group | gate | value | target | status | from |', '|---|---|---|---|---|---|', ...G.map(g => `| ${g.group} | ${g.name} | ${g.value} | ${g.target} | **${g.status}** | ${g.src} |`)].join('\n');
  const tally = ['PASS', 'WARN', 'FAIL'].map(s => `${G.filter(g => g.status === s).length} ${s}`).join(', ');
  return { gates: G, md: `# Gate report: 8 s test\n\n${tally} of ${G.length}\n\nShots: ${info.shots.map(s => `${s.id} ${s.move} ${s.t0}-${s.t1} s`).join(' · ')}\n\n${md2}\n\nRC = RicksClips measured target, v7 = Tashi locked style rule. Projection only (no occlusion test).\n` };
}
