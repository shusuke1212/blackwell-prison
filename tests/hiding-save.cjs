const {test}=require('node:test'),assert=require('node:assert/strict');
const w=require('../dist/world.js'),Hiding=require('../dist/hiding.js'),Save=require('../dist/save.js'),Content=require('../dist/content.js'),{Fleet}=require('../dist/fleet.js');
function fresh(){w.resetPower();Object.values(w.floors).forEach(f=>f.reset())}

test('a tall cabinet and a bed are hiding spots only while facing them',()=>{let f=w.getFloor('1F');let spot=Hiding.findSpot(f,{x:58.3,z:155,yaw:-Math.PI/2});assert.equal(spot.kind,'locker');assert.equal(Hiding.findSpot(f,{x:58.3,z:155,yaw:Math.PI/2}),null);assert.equal(Hiding.findSpot(f,{x:58.3,z:155,yaw:-Math.PI/2,feet:1}),null);
let bed=f.props.find(p=>p.type==='hospitalbed'),s2=Hiding.findSpot(f,{x:bed.x,z:bed.z+bed.d/2+.6,yaw:Math.PI});assert.equal(s2.kind,'bed');
assert.equal(Hiding.spotKind({type:'cabinet',h:1.1}),null,'a low cabinet is not a locker')});

test('pursuers ignore a hidden player unless they watched the player hide',()=>{fresh();w.restorePower();let fleet=new Fleet(w),actor=fleet.actors.find(a=>a.floor==='1F'),e=actor.ai;fleet.actors=[actor];
let p={x:e.x,z:e.z+3,floor:'1F',yaw:0};e.yaw=0;
fleet.update(.05,{...p,hidden:true});assert.equal(e.visible,false);assert.equal(e.mode,'patrol');
fleet.update(.05,p);assert.equal(e.visible,true);
e.mode='chase';fleet.noticeHide(p);assert.equal(actor.sawHide,true);fleet.update(.05,{...p,hidden:true});assert.equal(e.visible,true,'a pursuer that saw the player hide still sees them');
fleet.clearHide();assert.equal(actor.sawHide,false)});

test('checkpoint data restores journal, power, gates and exit state onto a fresh run',()=>{fresh();let j=new Content.Journal(()=>.99);j.inspect('prison-map');j.inspect('lost-key-note');j.inspect('monitor-key');j.use('monitor-key');w.restorePower();let b1=w.getFloor('B1'),cell=b1.gates.find(g=>g.securityRole==='cell');b1.requestGate(cell,true);
let stats={time:321.5,captures:2,hides:4},data=JSON.parse(JSON.stringify(Save.capture(w,j,{x:80,z:103,floor:'B1',yaw:1.5},stats)));
fresh();let j2=new Content.Journal(()=>0);assert.notDeepEqual(j2.keyLocation,j.keyLocation);
let pos=Save.apply(data,w,j2);assert.deepEqual(pos,{x:80,z:103,floor:'B1',yaw:1.5});assert(w.isPowered());assert.deepEqual(j2.keyLocation,j.keyLocation);assert.equal(j2.entry('security-key').x,j.keyLocation.x);assert(j2.has('prison-map'));assert(j2.documents.has('lost-key-note'));assert(j2.used.has('monitor-key'));
assert.equal(w.getFloor('B1').gates.filter(g=>g.open).length,b1.gates.filter(g=>g.open).length);assert.deepEqual(data.stats,stats)});

test('invalid or mismatched save data is rejected without touching the run',()=>{fresh();let j=new Content.Journal();for(let bad of [null,{},{version:99},{version:Save.VERSION,player:{x:NaN,z:1,yaw:0,floor:'1F'},gates:{}},{version:Save.VERSION,player:{x:1,z:1,yaw:0,floor:'B9'}}])assert.equal(Save.apply(bad,w,j),null);assert(!w.isPowered())});

test('reading every document selects the archive ending',()=>{let j=new Content.Journal();assert.equal(Content.endingFor(j).id,'escape');for(let e of Content.entries.filter(e=>e.type==='document'))j.inspect(e.id);assert.equal(Content.endingFor(j).id,'archive');assert.equal(Content.documentTotal(),3)});

test('an older save with the key on the floor is re-mapped to the current furniture spot',()=>{fresh();let j=new Content.Journal(()=>.5),data=JSON.parse(JSON.stringify(Save.capture(w,j,{x:80,z:162,floor:'1F',yaw:0},{})));data.journal.keyLocation={location:'west-yard',x:39,z:33,y:.08};fresh();let j2=new Content.Journal(()=>0);Save.apply(data,w,j2,Content);let spot=Content.keyLocations.find(l=>l.location==='west-yard');assert.equal(j2.entry('security-key').x,spot.x);assert.equal(j2.entry('security-key').z,spot.z)});
