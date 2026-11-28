/* Shared material settings: no meshes, collision maps or enemy appearance are changed. */
(function(r,f){if(typeof module==='object'&&module.exports)module.exports=f();else r.PrisonScenery=f()})(typeof window!=='undefined'?window:globalThis,function(){
'use strict';
const key='blackwell-scenery-v1',names=['wall','floor','ceiling','wood','metal','fabric'],labels=['壁・石積み','床・タイル','天井・漆喰','木製家具','金属・設備','寝具・布'];
const defaults={version:1,materials:{wall:{color:'#595e52',wear:.45,scale:1},floor:{color:'#4a4d40',wear:.4,scale:1},ceiling:{color:'#2b332b',wear:.35,scale:1},wood:{color:'#4a402e',wear:.4,scale:1},metal:{color:'#293b31',wear:.4,scale:1},fabric:{color:'#61664f',wear:.35,scale:1}}};
function clone(x){return JSON.parse(JSON.stringify(x))}
function normalize(input){if(!input||input.version!==1||!input.materials||typeof input.materials!=='object')throw Error('設定ファイルの形式が違います');let out=clone(defaults);for(let n of names){let v=input.materials[n];if(!v||!/^#[0-9a-f]{6}$/i.test(v.color)||!Number.isFinite(v.wear)||!Number.isFinite(v.scale))throw Error('色・汚れ・模様の設定を確認してください');out.materials[n]={color:v.color.toLowerCase(),wear:Math.max(0,Math.min(1,v.wear)),scale:Math.max(.4,Math.min(3,v.scale))}}return out}
let active=clone(defaults);
function load(storage){try{let s=storage.getItem(key);if(s)active=normalize(JSON.parse(s))}catch(_){}return clone(active)}
function apply(value,storage){let next=normalize(value);if(storage)storage.setItem(key,JSON.stringify(next));active=next;return clone(active)}
function rgb(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)}
function tint(config,id){let n=names[id],c=rgb(config.materials[n].color),d=rgb(defaults.materials[n].color);return c.map((v,i)=>v/d[i])}
function materialFor(type){return ['bed','hospitalbed'].includes(type)?5:['washer','boiler','stove','switch','exit-console','console','sink','screen','stairsUp','stairsDown'].includes(type)?4:3}

// One decoded copy per page, shared by floors and developer previews.
const surfaceSpecs=[['wall','assets/textures/prison-wall.jpg',3.2,2.4],['floor','assets/textures/prison-floor.jpg',2.4,2.4],['ceiling','assets/textures/prison-ceiling.jpg',4,4],['wood','assets/textures/prison-wood.jpg',1.2,1.8],['metal','assets/textures/prison-metal.jpg',1.4,1.4],['fabric','assets/textures/prison-fabric.jpg',1,1]];
let assets=null,textureRevision=0;
function textureAssets(){if(assets)return assets;if(typeof Image==='undefined')return[];assets=surfaceSpecs.map(([name,url,metersX,metersY])=>{let a={name,url,metersX,metersY,ready:false,pixels:null,image:new Image()};a.image.onload=()=>{let decoded=typeof a.image.decode==='function'?a.image.decode():Promise.resolve();Promise.resolve(decoded).catch(()=>{}).then(()=>{a.ready=true;textureRevision++;try{let c=document.createElement('canvas');c.width=a.image.naturalWidth;c.height=a.image.naturalHeight;let ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(a.image,0,0);a.pixels=ctx.getImageData(0,0,c.width,c.height);textureRevision++}catch(_){}})};a.image.onerror=()=>{a.failed=true;textureRevision++};a.image.src=url;return a});return assets}
function sampleTexture(id,u,v){let a=textureAssets()[id];if(!a?.pixels)return null;let {data,width,height}=a.pixels;const mirror=q=>{let t=((q%2)+2)%2;return t<=1?t:2-t};let x=Math.min(width-1,Math.floor(mirror(u/a.metersX)*width)),y=Math.min(height-1,Math.floor(mirror(v/a.metersY)*height)),k=(y*width+x)*4;return[data[k],data[k+1],data[k+2]]}

// Canvas fallback uses the same mirrored tile and keeps one reusable pattern per context.
function pattern(ctx,id){let a=textureAssets()[id];if(!a?.ready)return null;if(!a.mirrorCanvas){let c=document.createElement('canvas'),w=a.image.naturalWidth,h=a.image.naturalHeight;c.width=w*2;c.height=h*2;let t=c.getContext('2d');for(let x=0;x<2;x++)for(let y=0;y<2;y++){t.save();t.translate(x?w*2:0,y?h*2:0);t.scale(x?-1:1,y?-1:1);t.drawImage(a.image,0,0);t.restore()}a.mirrorCanvas=c;a.patterns=new WeakMap()}if(!a.patterns.has(ctx))a.patterns.set(ctx,ctx.createPattern(a.mirrorCanvas,'repeat'));return a.patterns.get(ctx)}
return{pattern,textureAssets,sampleTexture,textureRevision:()=>textureRevision,surfaceSpecs,names,labels,defaults:()=>clone(defaults),normalize,load,apply,current:()=>active,copy:clone,tint,rgb,materialFor};
});
