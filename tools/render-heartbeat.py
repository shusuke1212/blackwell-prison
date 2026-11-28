"""Generate a seamless 126-BPM paired heartbeat offline, with audible phone harmonics."""
from pathlib import Path
import numpy as np
import wave
rate=22050;period=60/126;length=round(period*8*rate);out=np.zeros(length)
for beat in range(8):
 for offset,amp,hz in [(0,1,72),(.17,.66,81)]:
  t=np.arange(int(.22*rate))/rate
  phase=2*np.pi*(hz*t-18*(t+.04*np.exp(-t/.04)))
  envelope=(1-np.exp(-t/.005))*np.exp(-t/.045)
  pulse=amp*envelope*(np.sin(phase)+.45*np.sin(phase*2)+.23*np.sin(phase*3))
  idx=(round((beat*period+offset)*rate)+np.arange(len(t)))%length
  np.add.at(out,idx,pulse)
out*=.16/np.max(np.abs(out));pcm=np.rint(out*32767).astype('<i2')
p=Path(__file__).resolve().parents[1]/'dist/assets/audio/heartbeat.wav'
with wave.open(str(p),'wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(rate);f.writeframes(pcm.tobytes())
print(p.name,len(pcm)/rate,'seconds',len(pcm)*2,'bytes')
