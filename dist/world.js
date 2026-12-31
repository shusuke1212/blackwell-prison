(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.PrisonWorld=factory()})(typeof window!=='undefined'?window:globalThis,function(){
'use strict';
const Geometry=typeof module==='object'&&module.exports?require('./geometry.js'):globalThis.PrisonGeometry;
let powered=false,revokeExit=()=>{};
function makeFloor(floorId){const basement=floorId==='B1';
const S=.5,W=320,H=336,WIDTH=W*S,DEPTH=H*S,tiles=new Uint8Array(W*H).fill(1),zones=new Uint16Array(W*H),outdoor=new Uint8Array(W*H),rooms=[],props=[],lamps=[],signs=[],gates=[],operations=[];
// Tile 0: floor, 1: masonry, 2: bars, 3: low furniture. Gate tiles start at 10.
function index(x,z){let i=Math.floor(x/S),j=Math.floor(z/S);return i<0||j<0||i>=W||j>=H?-1:j*W+i}
function rect(cx,cz,w,d,angle,value,id=0,sky=false){if(basement)operations.push({x:cx,z:cz,w,d,angle,value,id,sky});let c=Math.cos(angle),s=Math.sin(angle),r=Math.hypot(w,d)/2;for(let j=Math.max(0,Math.floor((cz-r)/S));j<Math.min(H,Math.ceil((cz+r)/S));j++)for(let i=Math.max(0,Math.floor((cx-r)/S));i<Math.min(W,Math.ceil((cx+r)/S));i++){let dx=(i+.5)*S-cx,dz=(j+.5)*S-cz,lx=dx*c+dz*s,lz=-dx*s+dz*c;if(Math.abs(lx)<=w/2&&Math.abs(lz)<=d/2){let k=j*W+i;tiles[k]=value;if(id){zones[k]=id;outdoor[k]=sky?1:0}}}}
function room(name,x,z,w,d,kind='service',angle=0,sky=false){let r={id:rooms.length+1,name,x,z,w,d,angle,kind,sky};rooms.push(r);rect(x,z,w,d,angle,0,r.id,sky);return r}
function connect(x,z,w,d,r,angle=0){rect(x,z,w,d,angle,0,r.id,r.sky)}
function prop(x,z,w,d,h,type='cabinet',angle=0){props.push({x,z,w,d,h,type,angle});if(h>=.3&&!type.startsWith('stairs'))rect(x,z,w,d,angle,3)}
function light(x,z,sky=false){if(!sky)lamps.push({x,z,y:3.25})}
function sign(r,text=r.name){signs.push({x:r.x,z:r.z,text})}
if(!basement){
const entrance=room('正門・前室',80,159,6,10,'admin');
const spine=room('管理棟通路',80,145,5,29,'admin');
for(let [name,x,z,w,d]of [['職員詰所・休憩室',65,144,22,8],['所長室',94,144,20,8],['入所受付・検査室',65,134,22,8],['保管庫',94,134,20,8]]){let r=room(name,x,z,w,d,'admin');connect(x<80?77:83,z,5,2.5,spine);prop(x-4,z-1.5,3,1.4,.8,'desk');prop(x+4,z+2,1,2,1.9,'cabinet');light(x,z);sign(r)}
const storageDoor=gate(83,134,2.5,Math.PI/2,'保管庫・電気錠扉');storageDoor.id='storage-door';storageDoor.style='door';storageDoor.requiresPower=true;
// Public rooms are separated from the entrance by a wall and a narrow door opening.
const reception=room('受付窓口',73,154,6,8,'admin'),records=room('記録・事務室',62.5,154,13,8,'admin'),waiting=room('面会待合',86,154,4,8,'admin'),visitation=room('面会室',97,154,14,8,'admin');
connect(76.5,154,3,1.5,reception);connect(83.5,154,3,1.5,waiting);connect(89,154,3,1.5,visitation);
// Walking stops at the counter; the player can deliberately climb over it.
connect(69.5,154,1.4,4,records);prop(69.5,154,1.4,4,1.05,'counter');connect(65,149,1.5,3,records);
for(let [x,z,angle,label]of [[76.5,154,Math.PI/2,'受付入口扉'],[83.5,154,Math.PI/2,'面会待合入口扉'],[89,154,Math.PI/2,'面会室確認扉'],[65,149,0,'記録事務室・職員扉']]){let d=gate(x,z,1.5,angle,label);d.style='door';if(x===65){d.id='records-staff';d.latched=false}}
prop(73,156.5,2,.7,.5,'bench');prop(86,156.5,2,.7,.5,'bench');prop(60,153,2,1.2,.8,'desk');prop(57,155,1,3,1.9,'cabinet');prop(98,154,1,7,1.1,'screen');for(let z of [152,156])prop(94,z,2,1,.75,'desk');for(let r of [reception,records,waiting,visitation]){light(r.x,r.z);sign(r)}

room('保安通路',80,105,5,22,'secure');room('区画間検問通路',80,123,5,20,'secure');
}
const hub=room(basement?'地下収容棟ホール':'中央監視所',80,88,18,18,'hub');prop(83.5,89,2,2,1,basement?'console':'exit-console');light(80,88);sign(hub);
function gate(x,z,width,angle,label){let g={x,z,width,angle,label,open:false,progress:0};gates.push(g);rect(x,z,width,.5,angle,10+gates.length-1);return g}
if(!basement){let front=gate(80,152,5,0,'正門側保安格子');front.id='front-exit';let staffGate=gate(80,129,5,0,'職員区画側保安ゲート'),workGate=gate(80,120,5,0,'生活・作業区画側保安ゲート');staffGate.initialOpen=workGate.initialOpen=true;staffGate.requiresPower=workGate.requiresPower=true;staffGate.requiredItem='security-key';staffGate.interlock='transfer';workGate.interlock='transfer'}let monitorGate=gate(80,basement?99:112,5,0,basement?'地下収容区画入口':'中央監視所・階段保安ゲート');if(!basement){monitorGate.requiredItem='monitor-key';for(let [x,z,width,angle,label]of [[70,88,4,Math.PI/2,'中央監視所・西側保安ゲート'],[90,88,4,Math.PI/2,'中央監視所・東側保安ゲート'],[80,78,5,0,'中央監視所・北側保安ゲート']]){let sideGate=gate(x,z,width,angle,label);sideGate.requiredItem='monitor-key'}}else monitorGate.securityRole='entry';
const wingAngles=[0,Math.PI/4,Math.PI/2,Math.PI*3/4,-Math.PI*3/4,-Math.PI/2,-Math.PI/4];
if(basement)for(let b=0;b<7;b++){let a=wingAngles[b],fx=Math.sin(a),fz=-Math.cos(a),rx=Math.cos(a),rz=Math.sin(a),angle=a,mid=29;let r=room(String.fromCharCode(65+b)+'棟・独房廊下',80+fx*mid,88+fz*mid,5,44,'cell',angle);sign(r);let wingGate=gate(80+fx*12,88+fz*12,5,angle,r.name+'格子');wingGate.securityRole='wing';
for(let t of [18,25,32,39,46])for(let side of [-1,1]){let radius=t+3;let x=80+fx*radius+rx*side*5.1,z=88+fz*radius+rz*side*5.1;let cell=room(String.fromCharCode(65+b)+'-'+(t+'').padStart(2,'0')+(side===1?'R':'L'),x,z,4.2,5.6,'cell',angle);cell.isCell=true;let bx=80+fx*radius+rx*side*2.6,bz=88+fz*radius+rz*side*2.6;rect(bx,bz,1.2,5.6,angle,0,r.id);rect(bx,bz,.65,5.6,angle,2,r.id);connect(bx,bz,1,1.7,r,angle);let cellGate=gate(bx,bz,1.7,angle+Math.PI/2,'独房 '+cell.name+' 扉');cellGate.securityRole='cell';cellGate.cellName=cell.name;prop(x+rx*side*.8+fx*.7,z+rz*side*.8+fz*.7,1.1,2,.5,'bed',angle);prop(x-fx*1.8,z-fz*1.8,.6,.6,.6,'sink',angle)}for(let t of [17,29,42])light(80+fx*t,88+fz*t)}
// Perimeter service circulation sits inside the outer wall, away from the public entrance.
if(!basement){room('中央連絡通路',80,52,5,58,'service');room('東西連絡通路',80,88,126,4,'service')}
let ring;if(!basement){ring=room('外周管理通路・北',80,22,126,4,'service');room('外周管理通路・西',18,70,4,100,'service');room('外周管理通路・東',142,70,4,100,'service');room('外周管理通路・南',80,118,126,4,'service')}
function support(name,x,z,w,d,kind,doorx,doorz){let r=room(name,x,z,w,d,kind);connect(doorx,doorz,3,5,ring);sign(r);light(x,z);return r}
if(!basement){
const workshop=support('機械・木工作業場',80,12,28,13,'service',80,20);for(let x of [72,80,88])for(let z of [9,15])prop(x,z,3,1.5,.85,'workbench');
const hospital=support('病棟・診療室',35,12,30,13,'medical',35,20);for(let x of [25,31,38,44])prop(x,10,2,3,.6,'hospitalbed');prop(45,15,2,1,.9,'desk');
const chapel=support('礼拝堂',125,12,27,13,'chapel',125,20);for(let z of [9,12,15])for(let x of [118,131])prop(x,z,6,1,.75,'bench');prop(125,7,3,1,1,'altar');
const kitchen=support('厨房・製パン室',8,51,13,22,'service',16,51);for(let z of [45,52,58])prop(7,z,5,2,.9,'stove');
const dining=support('食堂',8,82,13,28,'service',16,82);for(let x of [5,11])for(let z of [73,80,87,93])prop(x,z,3,1.4,.75,'table');
const library=support('図書・学習室',8,112,13,20,'service',16,112);for(let z of [106,111,117])prop(5,z,1,4,2,'shelf');prop(10,111,3,1.5,.75,'desk');
const laundry=support('洗濯場',152,67,13,26,'service',144,67);for(let z of [59,65,71,77])prop(154,z,3,2,1.4,'washer');
const boiler=support('ボイラー・配電室',152,101,13,26,'service',144,101);for(let z of [94,101,108])prop(154,z,3,3,2.1,'boiler');prop(148,110,1,3,1.9,'switch');
// Two exercise courts, with controlled entrances from perimeter circulation.
const yardWest=room('西運動場',39,33,28,13,'yard',0,true);connect(39,24,3,8,ring);prop(33,27.6,2.2,.7,.5,'bench');const yardEast=room('東運動場',121,33,28,13,'yard',0,true);connect(121,24,3,8,ring);
}
for(let z of [37,64,94,117]){light(18,z);light(142,z)}for(let z of [112,124,137,149,159])light(80,z);
// Only paired stairwells connect the two independent collision grids.
const stairs=[{id:'central',name:'中央階段',x:78.5,z:basement?105.5:107.5,arrival:{x:80,z:basement?103:107.5,yaw:0}}];
const stairFlight={x:stairs[0].x,z:basement?108:105,w:2,d:3};
for(let st of stairs){let r=room(st.name+(basement?'・上り':'・下り'),80,106,6,9,'stairs');if(st.id==='central')connect(80,99,4,9,r);prop(stairFlight.x,stairFlight.z,stairFlight.w,stairFlight.d,.15,basement?'stairsUp':'stairsDown');light(st.x,st.z);sign(r)}
for(let j=158;j<194;j++)for(let i=142;i<178;i++){let k=j*W+i;if(tiles[k]!==1)zones[k]=hub.id}
gates.forEach((g,i)=>rect(g.x,g.z,g.width,.5,g.angle,10+i));
const geometry=basement?Geometry.build(operations):null;
// Mark traversable rooms only; structural voids remain solid, never teleport destinations.
function raw(x,z){if(geometry)return geometry.raw(x,z);let k=index(x,z);return k<0?1:tiles[k]}
function tileAt(x,z,ignoreGates=false){let v=raw(x,z);if(v>=10)return ignoreGates||(!gates[v-10]?.latched&&gates[v-10]?.progress>=.7)?0:v;return v}
function blocked(x,z,ignoreGates=false,feet=0){if(Math.abs(x-stairFlight.x)<stairFlight.w/2+.17&&Math.abs(z-stairFlight.z)<stairFlight.d/2+.16)return true;for(let p of props)if(p.h>=.3&&!p.type.startsWith('stairs')&&surfaceHeight(p)>feet+.025&&propContains(p,x,z,.22))return true;for(let dx of [-.22,0,.22])for(let dz of [-.22,0,.22]){let v=tileAt(x+dx,z+dz,ignoreGates);if(v===3&&feet>.05){let matching=props.filter(p=>!p.type.startsWith('stairs')&&propContains(p,x+dx,z+dz,basement?0:.36));if(matching.length&&matching.every(p=>surfaceHeight(p)<=feet+.025))continue}if(v===1||v===2||v===3||v>=10)return true}return false}
function propContains(p,x,z,pad=0){let c=Math.cos(p.angle||0),s=Math.sin(p.angle||0),dx=x-p.x,dz=z-p.z;return Math.abs(dx*c+dz*s)<=p.w/2+pad&&Math.abs(-dx*s+dz*c)<=p.d/2+pad}
function surfaceHeight(p){return p.h+(['table','desk','workbench','bench'].includes(p.type)?.075:['bed','hospitalbed'].includes(p.type)?.21:0)}
function supportAt(x,z){let height=0;for(let p of props)if(!p.type.startsWith('stairs')&&propContains(p,x,z,-.03))height=Math.max(height,surfaceHeight(p));return height}
function wallsBetween(a,b){let d=Math.hypot(a.x-b.x,a.z-b.z),count=0,inside=false;for(let t=.12;t<d;t+=.12){let hit=raw(a.x+(b.x-a.x)*t/d,a.z+(b.z-a.z)*t/d)===1;if(hit&&!inside)count++;inside=hit}return count}
function zoneAt(x,z){return rooms[(geometry?geometry.zone(x,z):zones[index(x,z)]||0)-1]||null}
function safePoint(x,z,maxRadius=1.4){if(!blocked(x,z))return{x,z};for(let r=.25;r<=maxRadius;r+=.25)for(let a=0;a<Math.PI*2;a+=Math.PI/12){let xx=x+Math.cos(a)*r,zz=z+Math.sin(a)*r;if(!blocked(xx,zz))return{x:xx,z:zz}}return null}
function requestGate(g,open){if(!gates.includes(g)||g.requiresPower&&!powered||open&&(g.latched||g.canOpen&&!g.canOpen()))return false;if(basement&&g.securityRole){g.securitySealed=!open;if(open)revokeExit()}if(open&&g.interlock)for(let other of gates)if(other!==g&&other.interlock===g.interlock)other.open=false;g.open=open;return true}
function reset(random=Math.random){if(basement){const pick=n=>Math.min(n-1,Math.max(0,Math.floor(random()*n))),wings=gates.filter(g=>g.securityRole==='wing'),cells=gates.filter(g=>g.securityRole==='cell');wings.forEach(g=>g.initialOpen=true);cells.forEach(g=>g.initialOpen=false);for(let i=0;i<Math.min(2,cells.length);i++){let j=i+pick(cells.length-i);[cells[i],cells[j]]=[cells[j],cells[i]];cells[i].initialOpen=true}}gates.forEach(g=>{g.open=!!g.initialOpen&&!(g.requiresPower&&powered);g.progress=g.open?1:0;g.latched=false;g.unlocked=false;g.securitySealed=basement&&g.securityRole==='wing'&&!g.open});if(basement)revokeExit()}
reset();
return{id:floorId,label:basement?'B1 地下収容区画':'1F 地上管理・生活区画',elevation:basement?-4.5:0,geometry,stairs,stairFlight,S,W,H,WIDTH,DEPTH,tiles,zones,outdoor,rooms,props,lamps:lamps.filter(l=>raw(l.x,l.z)!==1),signs,gates,raw,tileAt,index,blocked,surfaceHeight,supportAt,wallsBetween,zoneAt,safePoint,requestGate,reset,spawn:basement?{x:80,z:103,yaw:Math.PI}:{x:80,z:162,yaw:Math.PI},spawnEnemy:basement?{x:80,z:66,yaw:Math.PI}:{x:80,z:88,yaw:Math.PI},patrol:basement?[{x:80,z:88},{x:80,z:42},{x:80,z:88},{x:111,z:57},{x:80,z:88},{x:124,z:88},{x:80,z:88},{x:111,z:119},{x:80,z:88},{x:49,z:119},{x:80,z:88},{x:36,z:88},{x:80,z:88},{x:49,z:57},{x:80,z:88}]:[{x:80,z:88},{x:80,z:26},{x:18,z:26},{x:18,z:98},{x:80,z:118},{x:142,z:118},{x:142,z:53},{x:80,z:88}],reference:'https://easternstate.org/uploads/media/Map_for_English_transcript.pdf'};
}
const floors={'1F':makeFloor('1F'),'B1':makeFloor('B1')},front=floors['1F'].gates.find(g=>g.id==='front-exit');let exitAuthorized=false;
function exitStatus(){let gates=floors.B1.gates.filter(g=>g.securityRole),closed=g=>!g.open&&g.progress<=.001,unclosed=gates.filter(g=>!closed(g)),cells=gates.filter(g=>g.securityRole==='cell'),wings=gates.filter(g=>g.securityRole==='wing');return{authorized:exitAuthorized,ready:unclosed.length===0,cellsClosed:cells.filter(closed).length,cellsTotal:cells.length,wingsClosed:wings.filter(closed).length,wingsTotal:wings.length,entryClosed:gates.filter(g=>g.securityRole==='entry').every(closed),unclosed:unclosed.map(g=>({label:g.label,moving:!g.open}))}}
revokeExit=()=>{exitAuthorized=false;front.open=false};front.canOpen=()=>exitAuthorized&&exitStatus().ready;
function resetPower(){powered=false;for(let g of floors['1F'].gates.filter(g=>g.requiresPower)){g.open=!!g.initialOpen;g.progress=g.open?1:0;g.unlocked=false}}
function restorePower(){if(powered)return false;powered=true;for(let g of floors['1F'].gates.filter(g=>g.requiresPower))g.open=false;return true}
function authorizeExit(){if(!exitStatus().ready){exitAuthorized=false;return false}exitAuthorized=true;for(let g of floors.B1.gates)if(g.securityRole)g.securitySealed=true;return true}
function canEscape(p){return p.floor==='1F'&&exitAuthorized&&exitStatus().ready&&front.open&&front.progress>=.99&&Math.abs(p.x-80)<3&&p.z>=161&&p.z<167&&(p.feet||0)<.1}
return{canEscape,floors,floorIds:['1F','B1'],getFloor(id){return floors[id]||null},exitStatus,authorizeExit,isPowered:()=>powered,restorePower,resetPower,spawn:{...floors['1F'].spawn,floor:'1F'},reference:floors['1F'].reference};
});
