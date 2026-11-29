# Builds timeline.json (cuts, shot names, story events, word-timed captions) from audio/transcript.json.
import json, re
T = json.load(open('audio/transcript.json'))
M = []
for s in T:
    for w in s['words']:
        w = dict(w)
        if M and re.match(r'^(\.|,)', w['w']) or (M and M[-1]['w'] == 'P' and w['w'].startswith('.')): M[-1]['w'] += w['w']; M[-1]['e'] = w['e']
        else: M.append(w)
HOT = set()
caps, cur = [], []
for i, w in enumerate(M):
    cur.append(w); nxt = M[i + 1]['s'] if i + 1 < len(M) else w['e'] + 0.6
    if re.search(r'[.,?!]$', w['w']) or len(cur) >= 3 or nxt - w['e'] > 0.4: caps.append(cur); cur = []
if cur: caps.append(cur)
C = []
for k, c in enumerate(caps):
    t0 = c[0]['s']; t1 = min(caps[k + 1][0]['s'] if k + 1 < len(caps) else c[-1]['e'] + 0.8, c[-1]['e'] + 0.9)
    C.append({'t0': round(t0, 2), 't1': round(t1, 2), 'words': [{'w': x['w'], 's': x['s'], 'hot': re.sub(r'[.,?!]', '', x['w'].upper()) in HOT} for x in c]})
cuts = [0, 2.1, 3.15, 6.2, 8.75, 11.85, 14.25, 17.4, 19.2, 23.95, 27.2, 30.1, 34.25, 39.35, 44.8]
shots = ['forge', 'kingR', 'kingB', 'war', 'weapons', 'march', 'front', 'nobody', 'week', 'night', 'question', 'answer', 'paradox', 'iron', 'end']
ev = {'hits': [0.25, 0.7, 1.15], 'show': 1.45, 'handR': 2.4, 'handB': 3.6, 'glare': 5.0, 'raiseR': 9.1, 'raiseB': 10.6, 'answer': 32.8, 'impact': 37.9, 'plain': 41.1}
json.dump({'dur': 46.6, 'cuts': cuts, 'shots': shots, 'ev': ev, 'captions': C}, open('timeline.json', 'w'), indent=1)
print(len(shots), 'shots', len(cuts), 'cuts', len(C), 'captions'); [print(c['t0'], c['t1'], ' '.join(w['w'] + ('*' if w['hot'] else '') for w in c['words'])) for c in C[:6]]
