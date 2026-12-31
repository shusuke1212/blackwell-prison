/* Body sounds use only player exertion. Predecoded loops, no note timers. */
(function(r,f){if(typeof module==='object'&&module.exports)module.exports=f();else r.PrisonChaseMusic=f()})(typeof window!=='undefined'?window:globalThis,function(){'use strict';class FatigueAudio{constructor(context,loader=null){this.context=context;this.loader=loader||(url=>fetch(url).then(r=>{if(!r.ok)throw Error('audio-load');return r.arrayBuffer()}));this.buffers={};this.loading=null;this.voices=new Map();this.lastStep=-1;this.level=0}prepare(){if(this.loading)return this.loading;let c=this.context();if(!c)return Promise.resolve(false);this.loading=Promise.all(['heartbeat','breathing','steps'].map(async k=>{this.buffers[k]=await c.decodeAudioData(await this.loader('assets/audio/'+k+'.wav'))})).then(()=>true).catch(()=>{this.loading=null;return false});return this.loading}
step(sprint=false){
 const c=this.context(),buffer=this.buffers.steps;
 if(!buffer||!c||c.state!=='running')return;
 const index=this.lastStep<0?Math.floor(Math.random()*3):(this.lastStep+1+Math.floor(Math.random()*2))%3;
 this.lastStep=index;
 const source=c.createBufferSource(),gain=c.createGain();
 source.buffer=buffer;
 source.playbackRate.value=(sprint?1.02:.94)+Math.random()*.075;
 gain.gain.value=(sprint?.32:.21)*(.9+Math.random()*.15);
 source.connect(gain);gain.connect(c.destination);
 source.onended=()=>{source.disconnect();gain.disconnect()};
 const length=buffer.duration/3;
 source.start(0,index*length,length)
}
update(level,audible){this.level=Math.max(0,Math.min(1,level||0));let c=this.context();if(this.level<=.015||!audible||!c||c.state!=='running'){this.silence();return}for(let k of ['heartbeat','breathing']){if(!this.buffers[k])continue;let v=this.voices.get(k);if(!v){let o=c.createBufferSource(),g=c.createGain();o.buffer=this.buffers[k];o.loop=true;g.gain.value=0;o.connect(g);g.connect(c.destination);v={o,g};this.voices.set(k,v);o.start()}let volume=(k==='heartbeat'?.24:.34)*this.level,rate=k==='heartbeat'?1.05+this.level*.48:.93+this.level*.16;if(v.g.gain.setTargetAtTime)v.g.gain.setTargetAtTime(volume,c.currentTime,.15);else v.g.gain.value=volume;if(v.o.playbackRate){if(v.o.playbackRate.setTargetAtTime)v.o.playbackRate.setTargetAtTime(rate,c.currentTime,.25);else v.o.playbackRate.value=rate}}}silence(){for(let {o,g}of this.voices.values()){g.gain.value=0;try{o.stop()}catch{}o.disconnect();g.disconnect()}this.voices.clear()}reset(){this.silence();this.level=0}}return{FatigueAudio}});