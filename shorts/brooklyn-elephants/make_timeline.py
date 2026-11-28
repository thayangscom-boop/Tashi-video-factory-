# Builds timeline.json (cuts, shot names, story events, word-timed captions) from audio/transcript.json.
import json, re
T = json.load(open('audio/transcript.json'))
M = []
for s in T:
    for w in s['words']:
        w = dict(w)
        if M and re.match(r'^(\.|,)', w['w']) or (M and M[-1]['w'] == 'P' and w['w'].startswith('.')): M[-1]['w'] += w['w']; M[-1]['e'] = w['e']
        else: M.append(w)
HOT = {'1884', '21', 'ELEPHANTS', 'SAFETY', 'LONGEST', 'WORLD', 'TRUST', 'RUMOR', 'COLLAPSING', 'SCREAMED', 'PANICKED', 'DOZEN', 'NEVER', 'INCH', 'FEAR', 'BARNUM', 'OFFER', 'NO', 'YES', 'MAY', '17TH', 'THOUSANDS', 'CAMELS', 'HELD', 'EVERY', 'STEP', 'CROSSING', 'PROOF', 'STANDING', 'P.T.'}
caps, cur = [], []
for i, w in enumerate(M):
    cur.append(w); nxt = M[i + 1]['s'] if i + 1 < len(M) else w['e'] + 0.6
    if re.search(r'[.,?!]$', w['w']) or len(cur) >= 3 or nxt - w['e'] > 0.4: caps.append(cur); cur = []
if cur: caps.append(cur)
C = []
for k, c in enumerate(caps):
    t0 = c[0]['s']; t1 = min(caps[k + 1][0]['s'] if k + 1 < len(caps) else c[-1]['e'] + 0.8, c[-1]['e'] + 0.9)
    C.append({'t0': round(t0, 2), 't1': round(t1, 2), 'words': [{'w': x['w'].upper(), 's': x['s'], 'hot': re.sub(r'[.,?!]', '', x['w'].upper()) in HOT} for x in c]})
cuts = [0, 2.0, 6.0, 7.5, 9.4, 13.6, 16.3, 20.9, 22.8, 24.7, 28.5, 31.7, 35.2, 37.9, 40.0, 42.1, 44.1, 46.3, 48.2, 52.0, 54.4, 57.0, 59.8, 61.1, 64.0]
shots = ['hookFoot', 'elephantLine', 'parade', 'test', 'opening', 'distrust', 'rumor', 'shout', 'scream', 'panic', 'still', 'fear', 'barnum', 'offer', 'no', 'yes', 'evening', 'banks', 'procession', 'camels', 'held', 'crossing', 'stunt', 'proof', 'standing']
ev = {'shout': 21.54, 'scream': 23.28, 'run': 25.0, 'noStamp': 41.26, 'yesStamp': 43.02, 'step': [54.9, 56.3]}
json.dump({'dur': 66.2, 'cuts': cuts, 'shots': shots, 'ev': ev, 'captions': C}, open('timeline.json', 'w'), indent=1)
print(len(shots), 'shots', len(cuts), 'cuts', len(C), 'captions'); [print(c['t0'], c['t1'], ' '.join(w['w'] + ('*' if w['hot'] else '') for w in c['words'])) for c in C[:6]]
