const {test}=require('node:test'),assert=require('node:assert/strict'),Props=require('../dist/props.js'),Doors=require('../dist/doors.js'),World=require('../dist/world.js');
test('all existing furniture uses finite detailed meshes under a small per-object polygon budget',()=>{let prototypes=new Map();for(let floor of Object.values(World.floors))for(let p of floor.props)if(!prototypes.has(p.type))prototypes.set(p.type,p);for(let [type,p]of prototypes){let snapshot=JSON.stringify(p),parts=Props.parts(p),mesh=Props.mesh(p);assert.equal(JSON.stringify(p),snapshot);assert(parts.length>1,type);assert(mesh.every(Number.isFinite),type);assert.equal(mesh.length%36,0);assert(mesh.length/36<=(type.startsWith("stairs")?1200:240),type);for(let i=0;i<mesh.length;i+=12){assert(Math.abs(Math.hypot(...mesh.slice(i+3,i+6))-1)<1e-6);assert([3,4,5].includes(mesh[i+9]))}}});
test('wood, frame metal and mattress cloth remain independently adjustable',()=>{let p={x:0,z:0,w:1.1,d:2,h:.5,type:'bed',angle:0};assert.deepEqual([...new Set(Props.parts(p).map(a=>a[8]))].sort(),[4,5]);p.type='desk';assert.deepEqual([...new Set(Props.parts(p).map(a=>a[8]))].sort(),[3,4])});
test('object-local texture coordinates stay fixed when furniture moves and doors swing',()=>{let p={x:0,z:0,w:3,d:1.4,h:.8,type:'desk',angle:0},a=Props.mesh(p);let b=Props.mesh({...p,x:18,z:30,angle:1.2});for(let i=0;i<a.length;i+=12)assert.deepEqual(a.slice(i+10,i+12),b.slice(i+10,i+12));let door={x:10,z:20,width:1.5,angle:.5,progress:0},closed=Props.meshParts(Doors.parts(door).map(p=>[...p,4])),open=Props.meshParts(Doors.parts({...door,progress:1}).map(p=>[...p,4]));assert.notDeepEqual(closed,open);for(let i=0;i<closed.length;i+=12)assert.deepEqual(closed.slice(i+10,i+12),open.slice(i+10,i+12))});

test('stairs descend into the floor or rise from it, and panels remain fixed',()=>{
 for(const f of Object.values(World.floors)){
  const p=f.props.find(p=>p.type.startsWith('stairs'));
  assert(f.blocked(p.x,p.z));assert(!f.blocked(f.stairs[0].x,f.stairs[0].z));
  const steps=Props.parts(p).filter(b=>b[3]===p.w&&b[5]===.25);
  assert.equal(steps.length,12);
  const sign=f.id==='1F'?-1:1;
  steps.forEach((b,i)=>assert(Math.abs(b[1]+b[4]/2-sign*(i+1)*.185)<1e-6));
  for(const g of f.gates.filter(g=>g.style!=='door')){
   const panel=Props.gatePanel(g);
   assert(Props.meshParts(panel).every(Number.isFinite));
   assert.deepEqual(panel[0],Props.gatePanel({...g,progress:1,open:true})[0])
  }
 }
});
