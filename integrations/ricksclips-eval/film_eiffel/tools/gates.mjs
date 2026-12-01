// Quality gates for the full film, measured from per-frame probes (projection only, like RicksClips film_plan.py).
// Targets: RicksClips measured numbers where they fit a fast Short; Tashi v7 rules where stricter.
import { SENTENCES, SPEAKERS } from '../scene/shots.mjs';
const pct = (a, n) => (n ? (100 * a) / n : 0);
const median = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : 0; };
const MOVES15 = ['dolly in', 'dolly out', '360° orbit', 'side tracking', 'front tracking', 'rear tracking', 'low-angle tracking', 'crane up', 'crane down', 'aerial drone tracking', 'fly-through', 'whip pan', 'dolly zoom', 'over-the-shoulder tracking', 'handheld', 'rack focus', 'macro product tracking'];

export function runGates(P, info, words) {
  const G = [], fps = 30, n = P.length;
  const gate = (group, name, val, ok, warn, target, src) => G.push({ group, name, value: val, status: ok ? 'PASS' : warn ? 'WARN' : 'FAIL', target, src });
  const CAP_TOP = 1290 / 1920;
  const heads = P.map(p => p.heads.filter(h => h.x > 0 && h.x < 1 && h.y > 0 && h.y < 1));
  const first = heads.findIndex(h => h.length) ; gate('framing', 'first character face, s', first < 0 ? null : +(first / fps).toFixed(2), first >= 0 && first <= 1.5 * fps, first >= 0 && first <= 3 * fps, '<= 1.5 (RicksClips)', 'RC');
  const fc = heads.filter(h => h.length).length; gate('framing', 'frames with a character face, %', +pct(fc, n).toFixed(0), pct(fc, n) >= 45, pct(fc, n) >= 23, '>= 45 (RicksClips 45-68)', 'RC');
  const all = heads.flat(); const inCap = all.filter(h => h.y > CAP_TOP);
  gate('framing', 'head centres inside the caption zone, % of heads', +pct(inCap.length, all.length).toFixed(1), pct(inCap.length, all.length) <= 3, pct(inCap.length, all.length) <= 8, '<= 3 (v7: faces above y 1290)', 'v7+RC');
  const capShots = [...new Set(P.filter((p, i) => heads[i].some(h => h.y > CAP_TOP)).map(p => p.shot))]; if (capShots.length) gate('framing', 'shots with a face in the caption zone', capShots.join(','), false, capShots.length <= 3, 'none', 'v7');
  const cut = all.filter(h => h.top < 0 || h.x - h.w / 2 < 0 || h.x + h.w / 2 > 1); gate('framing', 'heads cut by the frame edge, %', +pct(cut.length, all.length).toFixed(0), pct(cut.length, all.length) <= 13, pct(cut.length, all.length) <= 31, '<= 13 (RicksClips)', 'RC');
  const hw = all.map(h => h.w); gate('framing', 'head width / frame width, median', +median(hw).toFixed(2), median(hw) >= 0.1 && median(hw) <= 0.45, median(hw) <= 0.55, 'about 0.25 (RicksClips 0.16-0.52)', 'RC');
  const sp = P.map(p => (p.speed != null && !(p.cam.blur > 0.01) ? p.speed : null)).filter(v => v != null);
  gate('camera', 'image speed median, px/f (720x1280)', +median(sp).toFixed(2), median(sp) >= 2 && median(sp) <= 8.1, median(sp) >= 1.55 && median(sp) <= 12, '2-8 (RicksClips 4.1; a fast Short sits high)', 'RC');
  gate('camera', 'image speed p90, px/f', +q(sp, 0.9).toFixed(1), q(sp, 0.9) <= 27.4, q(sp, 0.9) <= 33.8, '<= 27 (RicksClips 23)', 'RC');
  gate('camera', 'image speed peak outside whip pans, px/f', +Math.max(...sp).toFixed(1), Math.max(...sp) <= 60, Math.max(...sp) <= 90, '<= 60 (RicksClips)', 'RC');
  const byShot = {}; P.forEach(p => { if (p.speed != null && !(p.cam.blur > 0.01)) byShot[p.shot] = Math.max(byShot[p.shot] || 0, p.speed); });
  const fast = Object.entries(byShot).filter(([k, v]) => v > 60).map(([k, v]) => `${k} ${v.toFixed(0)}`); if (fast.length) gate('camera', 'shots whose peak speed > 60 px/f', fast.join(', '), false, true, 'none', 'RC');
  const still = sp.filter(v => v < 0.3).length; gate('camera', 'dead still frames, %', +pct(still, sp.length).toFixed(1), pct(still, sp.length) <= 21, pct(still, sp.length) <= 29, '<= 21 (RicksClips); v7: every shot moves', 'RC+v7');
  const shortS = info.shots.filter(s => s.dur < 0.5); gate('camera', 'shots under 0.5 s', shortS.map(s => `${s.id} ${s.dur}`).join(', ') || 0, !shortS.length, shortS.length <= 2, '0 (v7 shots.py)', 'v7');
  const longS = info.shots.filter(s => s.dur > 3.0); gate('camera', 'shots over 3 s', longS.map(s => `${s.id} ${s.dur}`).join(', ') || 0, !longS.length, longS.length <= 3, '0 (v7: 1-3 s; the last shot may hold)', 'v7');
  const offWord = info.shots.filter((s, i) => i > 0 && !words.words.some(w => Math.abs(w.s - s.t0) < 0.02)); gate('camera', 'shots not starting on a spoken word', offWord.map(s => s.id).join(',') || 0, !offWord.length, false, '0 (v7)', 'v7');
  const used = new Set(info.shots.map(s => s.move)); if (info.shots.some(s => s.whip)) used.add('whip pan'); const missing = MOVES15.filter(m => !used.has(m));
  gate('camera', 'v7 moves used (15 incl. crane up/down, dolly in/out)', `${MOVES15.length - missing.length}/${MOVES15.length}` + (missing.length ? ' missing: ' + missing.join(', ') : ''), !missing.length, missing.length <= 2, 'all (v7: use all 15 across a film)', 'v7');
  const badWhip = info.shots.filter((s, i) => s.whip && i > 0 && info.shots[i - 1].place === s.place); gate('camera', 'whip pans inside one place', badWhip.map(s => s.id).join(',') || 0, !badWhip.length, false, '0 (v7: whip pans only at scene changes)', 'v7');
  const cuts = info.shots.length - 1, c10 = +(cuts / (n / fps) * 10).toFixed(1); gate('camera', 'cuts per 10 s', c10, c10 >= 3 && c10 <= 8, true, '3-8 (v7 1-3 s shots; RicksClips long-take 0.4 does not apply)', 'v7');
  // story: each line's subject on screen while it is spoken
  const lines = [...new Set(words.words.map(w => w.line))];
  for (const line of lines) { let subj = SENTENCES[line]; if (subj && subj.any) subj = [subj.any]; if (!subj) { gate('story', `${line}: no subject listed`, '-', false, true, 'list it in SENTENCES', 'RC'); continue; }
    const ws = words.words.filter(w => w.line === line), t0 = ws[0].s, t1 = ws[ws.length - 1].e; const fr = P.filter(p => p.t >= t0 && p.t <= t1);
    for (const sj of subj) { const any = Array.isArray(sj), on = fr.filter(p => any ? sj.some(k => p.subjects[k]) : p.subjects[sj]).length; gate('story', `${line} "${ws.map(w => w.w).join(' ').slice(0, 38)}": ${Array.isArray(sj) ? 'any of ' + sj.join('/') : sj} on screen, %`, +pct(on, fr.length).toFixed(0), pct(on, fr.length) >= 90, pct(on, fr.length) >= 60, '>= 90 (RicksClips)', 'RC'); } }
  // speakers: the one talking is on screen while their line plays (lip-sync is visible)
  for (const [line, who] of Object.entries(SPEAKERS)) { const ws = words.words.filter(w => w.line === line); const fr = P.filter(p => p.t >= ws[0].s && p.t <= ws[ws.length - 1].e); const on = fr.filter(p => p.subjects[who]).length;
    gate('acting', `${line}: speaker ${who} on screen while talking, %`, +pct(on, fr.length).toFixed(0), pct(on, fr.length) >= 80, pct(on, fr.length) >= 50, '>= 80', 'new'); }
  // acting: pose/face/mouth changes per 10 s among visible characters
  let ch = 0, vis = 0; for (let i = 1; i < n; i++) for (const [who, st] of Object.entries(P[i].states)) { if (st == null) continue; vis++; if (P[i - 1].states[who] != null && P[i - 1].states[who].split('@')[0] !== st.split('@')[0]) ch++; }
  const per10 = +(ch / Math.max(vis / fps, 1e-6) * 10).toFixed(1); gate('acting', 'pose or face changes per 10 s of a character on screen (excl. lip-sync, blinks)', per10, per10 >= 4, per10 >= 2.5, '>= 4 (RicksClips 4.5)', 'RC');
  const md = ['| group | gate | value | target | status | from |', '|---|---|---|---|---|---|', ...G.map(g => `| ${g.group} | ${g.name} | ${g.value} | ${g.target} | **${g.status}** | ${g.src} |`)].join('\n');
  const tally = ['PASS', 'WARN', 'FAIL'].map(s => `${G.filter(g => g.status === s).length} ${s}`).join(', ');
  return { gates: G, md: `# Gate report: He Sold the Eiffel Tower (Short)\n\n${tally} of ${G.length} · ${info.shots.length} shots · ${(n / fps).toFixed(2)} s\n\n${md}\n\nRC = RicksClips measured target, v7 = Tashi locked style rule. Projection only (no occlusion test).\n` };
}
