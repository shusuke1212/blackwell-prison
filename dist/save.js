/* Checkpoint save. Captures player, journal, power, every gate, the exit authorization and run statistics.
   Pursuers are not stored: loading returns them to their patrol start. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.PrisonSave=factory()})(typeof window!=='undefined'?window:globalThis,function(){
'use strict';
const VERSION=1,KEY='blackwell-save-v1',BEST_KEY='blackwell-best-v1';
function capture(world,journal,p,stats){return{version:VERSION,savedAt:Date.now(),player:{x:p.x,z:p.z,floor:p.floor,yaw:p.yaw},
journal:{keyLocation:{...journal.keyLocation},mapLocation:{...journal.mapLocation},items:[...journal.items],documents:[...journal.documents],flags:[...journal.flags],used:[...journal.used]},
powered:world.isPowered(),authorized:world.exitStatus().authorized,
gates:Object.fromEntries(world.floorIds.map(id=>[id,world.getFloor(id).gates.map(g=>({open:!!g.open,latched:!!g.latched,unlocked:!!g.unlocked,securitySealed:!!g.securitySealed,initialOpen:!!g.initialOpen}))])),
stats:{time:stats.time||0,captures:stats.captures||0,hides:stats.hides||0}}}
function valid(data,world){if(!data||data.version!==VERSION||!data.player||!world.getFloor(data.player.floor))return false;if(![data.player.x,data.player.z,data.player.yaw].every(Number.isFinite))return false;return world.floorIds.every(id=>Array.isArray(data.gates?.[id])&&data.gates[id].length===world.getFloor(id).gates.length)}
/* Call after the world, floors and journal have been reset to a fresh run. Returns the restored player position. */
/* catalog (PrisonContent) re-maps a saved spot by its location name, so moved spots apply to older saves. */
function apply(data,world,journal,catalog=null){if(!valid(data,world))return null;
let j=data.journal||{};for(let [field,id,list] of [['keyLocation','security-key',catalog?.keyLocations],['mapLocation','prison-map',catalog?.mapLocations]])if(j[field]&&Number.isFinite(j[field].x)&&Number.isFinite(j[field].z)){let current=list?.find(l=>l.location===j[field].location);journal[field]={...(current||j[field])};Object.assign(journal.entry(id),journal[field])}
for(let field of ['items','documents','flags','used'])journal[field]=new Set((j[field]||[]).filter(x=>typeof x==='string'));
if(data.powered)world.restorePower();
for(let id of world.floorIds)world.getFloor(id).gates.forEach((g,i)=>{let s=data.gates[id][i];g.open=s.open;g.progress=s.open?1:0;g.latched=s.latched;g.unlocked=s.unlocked;g.securitySealed=s.securitySealed;g.initialOpen=s.initialOpen});
if(data.authorized)world.authorizeExit();
return{x:data.player.x,z:data.player.z,floor:data.player.floor,yaw:data.player.yaw}}
function store(){try{return typeof localStorage!=='undefined'?localStorage:null}catch{return null}}
function write(data,key=KEY){try{store()?.setItem(key,JSON.stringify(data));return true}catch{return false}}
function read(key=KEY){try{let raw=store()?.getItem(key);return raw?JSON.parse(raw):null}catch{return null}}
function clear(key=KEY){try{store()?.removeItem(key)}catch{}}
return{VERSION,KEY,BEST_KEY,capture,apply,valid,write,read,clear};
});
