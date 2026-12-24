"""Voiceover: Supertonic stock voices per line, checked and timed with Parakeet ASR. usage: voice.py <models dir>"""
import sys, json, re, difflib, numpy as np, soundfile as sf, sherpa_onnx as so
from scipy.signal import resample_poly
M=sys.argv[1]; D=M+"/dl_sherpa-onnx-supertonic-tts-int8-2026-03-06/sherpa-onnx-supertonic-tts-int8-2026-03-06/"
tts=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=4,supertonic=so.OfflineTtsSupertonicModelConfig(
  duration_predictor=D+"duration_predictor.int8.onnx",text_encoder=D+"text_encoder.int8.onnx",vector_estimator=D+"vector_estimator.int8.onnx",
  vocoder=D+"vocoder.int8.onnx",tts_json=D+"tts.json",unicode_indexer=D+"unicode_indexer.bin",voice_style=D+"voice.bin"))))
A=M+"/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8/"
rec=so.OfflineRecognizer.from_transducer(encoder=A+"encoder.int8.onnx",decoder=A+"decoder.int8.onnx",joiner=A+"joiner.int8.onnx",tokens=A+"tokens.txt",model_type="nemo_transducer",num_threads=4)
VO={"n":(1,1.12),"m":(8,1.0)}   # stock styles: bright female narrator, male officer
GAP={"hook":.4,"ready":.35,"plan":.3,"jam":.6,"truck":.3,"home":.4,"medal":.3,"answer":.5,"twist":.45,"end":1.2}
SUB={"20000":"twentythousand","10000":"tenthousand","1000":"athousand","2":"two","6":"six","son":"sun","neighbour":"neighbor","99":"ninetynine","volts":"volt","bolt":"volt"}
def say(text,who):   # retry until the transcript matches the script
    best=None
    for k in range(6):
        g=so.GenerationConfig(); g.sid,g.speed=VO[who]; g.num_steps=14+k; g.extra={"lang":"en"}; a=tts.generate(text,g); x=np.array(a.samples,float); x=resample_poly(x,80,147)
        nz=np.where(abs(x)>.012)[0]; x=x[max(0,nz[0]-600):nz[-1]+1800]; s=rec.create_stream(); s.accept_waveform(16000,np.pad(resample_poly(x,2,3),(4800,4800)).astype(np.float32)); rec.decode_stream(s)
        c=lambda t:"".join(SUB.get(norm(w),norm(w)) for w in t.split()); r=difflib.SequenceMatcher(None,c(text),c(s.result.text)).ratio()
        if best is None or r>best[0]: best=(r,x,s)
        if r>.995: break
    return best
norm=lambda w:re.sub(r"[^a-z0-9]","",w.lower())
sr=24000; out=[np.zeros(int(.12*sr))]; t=.12; lines=[]
for id,who,text in json.load(open("script.json")):
    score,x,s=say(text,who)
    x*= (.085 if who=="n" else .11)/np.sqrt(np.mean(x[abs(x)>.01]**2))
    asr=[]
    for tok,ts in zip(s.result.tokens,s.result.timestamps):
        if tok.startswith(" ") or not asr: asr.append([tok.strip(),max(0,ts-.3)])
        else: asr[-1][0]+=tok
    ws=text.split(); d=len(x)/sr; T=[None]*len(ws)
    for b in difflib.SequenceMatcher(None,[norm(w) for w in ws],[norm(w[0]) for w in asr],autojunk=False).get_matching_blocks():
        for k in range(b.size): T[b.a+k]=asr[b.b+k][1]
    T[0]=0 if T[0] is None else T[0]
    for i in range(len(T)):
        if T[i] is None:
            j=next((j for j in range(i,len(T)) if T[j] is not None),None); e=T[j] if j else d; n=(j or len(T))-i+1; T[i]=T[i-1]+(e-T[i-1])/n
    print(f"{t:6.2f} {id:7s} {d:4.1f}s {score:.2f} {s.result.text}")
    lines.append(dict(id=id,who=who,s=round(t,3),e=round(t+d,3),words=[[w,round(t+q,3)] for w,q in zip(ws,T)]))
    g=GAP.get(id,.22); out+=[x,np.zeros(int(g*sr))]; t+=d+g
v=np.concatenate(out); sf.write("build/voice.wav",v,sr)
# loudness envelope at 30 fps for lip sync
n=sr//30; env=[round(float(np.sqrt(np.mean(v[i:i+n]**2))),3) for i in range(0,len(v),n)]
open("timing.js","w").write("window.TIMING="+json.dumps(dict(dur=round(t,2),lines=lines,env=env))+";\n"); print("total",round(t,2))
