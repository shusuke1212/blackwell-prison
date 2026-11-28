(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.PrisonContent=factory()})(typeof window!=='undefined'?window:globalThis,function(){
'use strict';
/* The security key rests on furniture (desk, bench, stove), never on the bare floor: floor items fall below the view at pickup range. */
const keyLocations=[{location:'hospital',x:44.6,z:15.1,y:.91},{location:'west-yard',x:33.4,z:27.7,y:.58},{location:'kitchen',x:8.6,z:58,y:.91}];
const mapLocations=[{location:'chapel',x:125,z:16.8,y:.08},{location:'east-yard',x:121,z:33,y:.08},{location:'workshop',x:80,z:17.6,y:.08}];
const entries=[
{id:'prison-map',type:'map',floor:'1F',x:125,z:16.8,y:.08,title:'刑務所の配置図',text:'折り畳まれた刑務所の配置図。'},
{id:'inspection-order',type:'document',floor:'1F',x:61,z:142.5,y:.91,title:'設備点検票',text:'本日の作業：ボイラー・配電室の分電盤修理。\n停電中、区画間の保安格子は開放しておくこと。通電すると格子は自動閉鎖する。\n\n点検後は正門から退出すること。'},
{id:'lost-key-note',type:'document',floor:'1F',x:90.7,z:142.5,y:.91,title:'前回点検者の置き手紙',text:'保安区画の鍵を落としました。\n診療室の机で記録を書き、西運動場のベンチで一服して、厨房のコンロの上に荷物を広げた日のことです。この3か所のどこかに置き忘れたのだと思います。\n\n中央監視所の管理鍵は保管庫へ戻しました。あそこの電気錠は停電中には開きません。\n前回設備点検担当'},
{id:'security-rule',type:'document',floor:'1F',x:89.3,z:142.5,y:.91,title:'正門保安設備の運用規程',text:'正門の解錠承認は中央監視所で行う。\nB1の独房・各棟格子・地下入口の閉鎖確認が必要。地下入口は階段側から閉鎖すること。再開放すると承認は失効する。\n\n1Fの通路格子は閉鎖確認の対象外。帰還時は区画間の2枚を一枚ずつ開閉して通過すること。'},
{id:'security-key',type:'key',floor:'1F',x:44.6,z:15.1,y:.91,title:'保安区画の鍵',text:'保安区画用の古い鍵。'},
{id:'monitor-key',type:'key',floor:'1F',x:90,z:132.5,y:.91,title:'中央監視所の管理鍵',text:'中央監視所の名札が付いた鍵。'}
];

const patrols=[
{id:'work-west',floor:'1F',spawn:{x:18,z:53,yaw:0},patrol:[{x:18,z:53},{x:18,z:88},{x:18,z:118},{x:60,z:118},{x:18,z:118},{x:18,z:22},{x:39,z:22},{x:18,z:22}]},
{id:'work-east',floor:'1F',spawn:{x:80,z:118,yaw:Math.PI/2},patrol:[{x:142,z:118},{x:142,z:67},{x:142,z:22},{x:121,z:22},{x:142,z:22},{x:142,z:118},{x:80,z:118}]},
{id:'work-centre',floor:'1F',spawn:{x:80,z:51,yaw:0},patrol:[{x:80,z:51},{x:80,z:26},{x:80,z:88},{x:110,z:88},{x:80,z:88},{x:50,z:88},{x:80,z:88},{x:80,z:118}]},
{id:'cell-north',floor:'B1',spawn:{x:80,z:66,yaw:Math.PI},patrol:[{x:80,z:66},{x:80,z:42},{x:80,z:88},{x:111,z:57},{x:80,z:88},{x:124,z:88},{x:80,z:88}]},
{id:'cell-south',floor:'B1',spawn:{x:106,z:88,yaw:-Math.PI/2},patrol:[{x:106,z:88},{x:80,z:88},{x:111,z:119},{x:80,z:88},{x:49,z:119},{x:80,z:88},{x:36,z:88},{x:80,z:88},{x:49,z:57},{x:80,z:88}]}
];
class Journal{
constructor(random=Math.random){this.random=random;this.reset()}
reset(){this.entries=entries.map(e=>({...e}));this.keyLocation={...keyLocations[Math.min(keyLocations.length-1,Math.max(0,Math.floor(this.random()*keyLocations.length)))]};Object.assign(this.entry('security-key'),this.keyLocation);this.mapLocation={...mapLocations[Math.min(2,Math.max(0,Math.floor(this.random()*3)))]};Object.assign(this.entry('prison-map'),this.mapLocation);this.items=new Set();this.documents=new Set();this.flags=new Set();this.used=new Set()}
entry(id){return this.entries.find(e=>e.id===id)||null}
inspect(id){let entry=this.entry(id);if(!entry)return null;let set=entry.type==='document'?this.documents:this.items,fresh=!set.has(id);set.add(id);this.flags.add((entry.type==='document'?'read:':'obtained:')+id);return{entry,fresh}}
has(id){return this.items.has(id)}
use(id){if(!this.has(id))return false;this.used.add(id);this.flags.add('used:'+id);return true}
visible(floor){return this.entries.filter(e=>e.floor===floor&&!(e.type!=='document'&&this.has(e.id)))}
nearby(w,p){return this.visible(p.floor).filter(e=>{let dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz);return d<=2.15&&d>.05&&(dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw))/d>.4&&w.wallsBetween(p,e)===0}).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0]||null}
}
/* Escape endings. All documents read selects the archive ending; otherwise the plain escape. */
const endings={archive:{id:'archive',number:1,title:'記録を持ち出す',text:'点検票、置き手紙、運用規程。\n鞄の中の紙の束が、来た時よりも重い。'},escape:{id:'escape',number:2,title:'脱出',text:'背後で、重い鉄格子の音がした。',hint:'まだ読んでいない資料が残っている。'}};
function endingFor(journal){let docs=entries.filter(e=>e.type==='document');return docs.every(d=>journal.documents.has(d.id))?endings.archive:endings.escape}
function documentTotal(){return entries.filter(e=>e.type==='document').length}
return{entries,keyLocations,mapLocations,patrols,Journal,endings,endingFor,documentTotal};
});
