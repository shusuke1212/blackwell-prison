from pathlib import Path
import numpy as np,wave
rate=22050;t=np.arange(round(rate*3.2))/rate;rng=np.random.default_rng(517);n=rng.normal(0,1,len(t));n=np.convolve(n,np.ones(7)/7,mode='same')-np.convolve(n,np.ones(65)/65,mode='same');env=np.zeros(len(t))
for start,length,amp in [(.12,1.05,.85),(1.58,1.25,1)]:
 u=(t-start)/length;active=(u>0)&(u<1);env[active]=amp*np.sin(np.pi*u[active])**1.7
s=n*env*(.8+.2*np.sin(2*np.pi*19*t));s*=.11/max(abs(s));p=Path(__file__).resolve().parents[1]/'dist/assets/audio/breathing.wav'
with wave.open(str(p),'wb')as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(rate);f.writeframes(np.rint(s*32767).astype('<i2').tobytes())
