"""Render BLACKWELL's two original 32-step scores offline. Runtime only loops PCM."""
from pathlib import Path
import numpy as np
import wave
RATE=22050
out=Path(__file__).resolve().parents[1]/'dist/assets/audio';out.mkdir(parents=True,exist_ok=True)
for kind,bpm in [('horror',132),('slapstick',164)]:
 step=60/bpm/4;length=step*64;size=round(length*RATE);mix=np.zeros(size,dtype=np.float64)
 def tone(note,start,duration,volume,shape='triangle',bend=0):
  t=np.arange(max(1,int(duration*RATE)))/RATE;f=440*2**((note-69)/12);freq=f*2**(bend*t/max(duration,.001)/12);phase=np.cumsum(freq)/RATE
  if shape=='sine':v=np.sin(2*np.pi*phase)
  elif shape=='triangle':v=2/np.pi*np.arcsin(np.sin(2*np.pi*phase))
  else:
   # Band-limited harmonic synthesis avoids sharp mobile-speaker buzz.
   v=np.zeros(len(t));harmonics=range(1,9,2) if shape=='square' else range(1,8)
   for h in harmonics:v+=np.sin(2*np.pi*phase*h)/h
   v*=.55
  env=np.minimum(1,t/.009)*np.exp(-7*t/max(duration,.001));idx=(int(start*RATE)+np.arange(len(t)))%size
  np.add.at(mix,idx,v*env*volume*.7)
 for k in range(64):
  i=k%32;t=k*step
  if kind=='slapstick':
   melody=[72,None,76,79,None,76,74,None,77,74,None,71,72,None,79,76,74,None,77,81,None,77,76,74,72,None,76,74,71,None,72,None];n=melody[i]
   if n is not None:tone(n,t,step*1.5,.075,'sawtooth',-1 if i%8==6 else 0);tone(n+12,t,step*.8,.02)
   chord=[48,52,55] if i<16 else [43,47,50]
   if i%4==0:tone(chord[0 if i%8==0 else 2]-12,t,step*2.2,.13)
   if i%4==2:
    for n in chord:tone(n+12,t,step*.8,.028,'square')
   if i%2==0:tone(87,t,step*.22,.015,'triangle',-14)
  else:
   bass=[38,38,39,38,44,38,41,39][i//4]
   if i%2==0:tone(bass,t,step*1.7,.105,'sawtooth')
   if i%8==0:tone(26,t,step*2,.12,'sine',-12);tone(62,t,step*5,.027);tone(68,t,step*5,.023)
   if i%4==2:tone(87,t,step*.3,.02,'square',-28)
   if i>=24 and i%2==1:tone(74+i%3,t,step*.7,.03)
 # Keep modest peaks and a seamless loop (tails wrap into the beginning).
 pcm=np.rint(np.clip(mix,-.7,.7)*32767).astype('<i2')
 with wave.open(str(out/(kind+'.wav')),'wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(RATE);f.writeframes(pcm.tobytes())
 print(kind,len(pcm)/RATE,'seconds',len(pcm)*2,'bytes',float(np.max(np.abs(mix))))
