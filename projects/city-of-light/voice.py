"""Voiceover: Kokoro TTS per line, then word timings from Parakeet ASR. usage: voice.py <models dir>"""
import sys, json, re, difflib, numpy as np, soundfile as sf, sherpa_onnx as so
from scipy.signal import resample_poly
M=sys.argv[1]; K=M+"/kokoro-multi-lang-v1_0/"
tts=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(
  model=K+"model.onnx",voices=K+"voices.bin",tokens=K+"tokens.txt",data_dir=K+"espeak-ng-data",dict_dir=K+"dict",
  lexicon=K+"lexicon-us-en.txt"),num_threads=4)))
A=M+"/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8/"
rec=so.OfflineRecognizer.from_transducer(encoder=A+"encoder.int8.onnx",decoder=A+"decoder.int8.onnx",joiner=A+"joiner.int8.onnx",tokens=A+"tokens.txt",model_type="nemo_transducer",num_threads=4)
VO={"n":(3,.93),"b":(26,1.0)}   # af_heart, bm_george
GAP={"hook":.35,"me":.35,"baron":.35,"follow":.3,"climb":.35,"jar":.3,"truth":.35,"roar":.35,"throw":.75,"burst":.5,"gone":.45,"quiet":.7,"share":.4,"alone":.35,"give":.45,"end":2.2}
norm=lambda w:re.sub(r"[^a-z0-9]","",w.lower())
sr=24000; out=[np.zeros(int(.12*sr))]; t=.12; lines=[]
for id,who,text in json.load(open("script.json")):
    sid,sp=VO[who]; a=tts.generate(text,sid=sid,speed=sp); x=np.array(a.samples,float); assert a.sample_rate==sr
    nz=np.where(abs(x)>.012)[0]; x=x[max(0,nz[0]-600):nz[-1]+1800]
    x*= (.085 if who=="n" else .11)/np.sqrt(np.mean(x[abs(x)>.01]**2))
    s=rec.create_stream(); s.accept_waveform(16000,np.pad(resample_poly(x,2,3),(4800,4800)).astype(np.float32)); rec.decode_stream(s)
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
    print(f"{t:6.2f} {id:7s} {d:4.1f}s  {s.result.text}")
    lines.append(dict(id=id,who=who,s=round(t,3),e=round(t+d,3),words=[[w,round(t+q,3)] for w,q in zip(ws,T)]))
    g=GAP.get(id,.22); out+=[x,np.zeros(int(g*sr))]; t+=d+g
v=np.concatenate(out); sf.write("build/voice.wav",v,sr)
# loudness envelope at 24 fps for lip sync
n=sr//24; env=[round(float(np.sqrt(np.mean(v[i:i+n]**2))),3) for i in range(0,len(v),n)]
open("timing.js","w").write("window.TIMING="+json.dumps(dict(dur=round(t,2),lines=lines,env=env))+";\n"); print("total",round(t,2))
