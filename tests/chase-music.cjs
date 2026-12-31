const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{FatigueAudio}=require('../dist/chase-music.js');
function setup(){let count=0,loads=0,ctx={state:'running',currentTime:0,destination:{},createOscillator(){throw Error('No synthesis')},createGain(){return{gain:{value:0},connect(){},disconnect(){}}},createBufferSource(){count++;return{playbackRate:{value:1},connect(){},disconnect(){},start(){},stop(){}}},async decodeAudioData(x){return x}},a=new FatigueAudio(()=>ctx,async()=>{loads++;return new ArrayBuffer(8)});a.buffers={heartbeat:{},breathing:{}};return{a,ctx,get count(){return count},get loads(){return loads}}}
test('fatigue uses two persistent loops, falls silent at rest, and has no pursuit input',()=>{let x=setup();x.a.update(0,true);assert.equal(x.count,0);x.a.update(1,true);assert.equal(x.count,2);let loud=x.a.voices.get('breathing').g.gain.value;for(let i=0;i<1000;i++)x.a.update(.2,true);assert.equal(x.count,2);assert(x.a.voices.get('breathing').g.gain.value<loud);x.a.update(.2,false);assert.equal(x.a.voices.size,0);x.a.update(1,true);x.a.reset();assert.equal(x.a.level,0);assert.equal(x.a.voices.size,0)});
test('body sounds decode only once and suspend without producing oscillators',async()=>{let x=setup();x.a.buffers={};await Promise.all([x.a.prepare(),x.a.prepare()]);assert.equal(x.loads,3);x.ctx.state='suspended';x.a.update(1,true);assert.equal(x.count,0);x.ctx.state='running';x.a.update(1,true);assert.equal(x.count,2);x.a.reset();await x.a.prepare();assert.equal(x.loads,3)});
test('small mono body loops are present and failed loads never block play',async()=>{for(let k of ['heartbeat','breathing','steps']){let b=fs.readFileSync('dist/assets/audio/'+k+'.wav');assert.equal(b.readUInt16LE(22),1);assert.equal(b.readUInt32LE(24),22050);assert(b.length<200000)}let x=setup();x.a.buffers={};x.a.loader=async()=>{throw Error('offline')};assert.equal(await x.a.prepare(),false);assert.doesNotThrow(()=>x.a.update(1,true));assert.equal(x.count,0)});

test('steps never repeat consecutively and respect suspension',()=>{
 const x=setup();x.a.step();assert.equal(x.count,0);
 x.a.buffers.steps={duration:1.38};
 for(let i=0;i<30;i++){const last=x.a.lastStep;x.a.step(i%2);assert.notEqual(x.a.lastStep,last)}
 x.ctx.state='suspended';x.a.step();assert.equal(x.count,30)
});
