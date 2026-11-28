/* Hiding spots: tall cabinets (lockers) and beds. The player stays on walkable floor in front of the spot. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.PrisonHiding=factory()})(typeof window!=='undefined'?window:globalThis,function(){
'use strict';
const REACH=1.1;
const kinds={cabinet:{kind:'locker',label:'戸棚に隠れる',minHeight:1.6},bed:{kind:'bed',label:'ベッドの下に隠れる',minHeight:0},hospitalbed:{kind:'bed',label:'ベッドの下に隠れる',minHeight:0}};
function spotKind(prop){let k=kinds[prop.type];return k&&prop.h>=k.minHeight?k:null}
/* Distance along the facing ray to the prop's footprint, or null when the ray misses it. */
function rayHit(r,p,dx,dz){let c=Math.cos(r.angle||0),s=Math.sin(r.angle||0),x=(p.x-r.x)*c+(p.z-r.z)*s,z=-(p.x-r.x)*s+(p.z-r.z)*c,vx=dx*c+dz*s,vz=-dx*s+dz*c,min=0,max=REACH+.01;for(let [at,v,half]of [[x,vx,r.w/2],[z,vz,r.d/2]]){if(Math.abs(v)<1e-8){if(Math.abs(at)>half)return null;continue}let a=(-half-at)/v,b=(half-at)/v;if(a>b)[a,b]=[b,a];min=Math.max(min,a);max=Math.min(max,b);if(max<min)return null}return min}
function findSpot(w,p){if((p.feet||0)>.05)return null;let dx=Math.sin(p.yaw),dz=Math.cos(p.yaw),best=null;for(let prop of w.props||[]){let k=spotKind(prop);if(!k||Math.hypot(p.x-prop.x,p.z-prop.z)>Math.hypot(prop.w,prop.d)/2+REACH+.1)continue;let d=rayHit(prop,p,dx,dz);if(d===null||d>REACH)continue;if(w.wallsBetween&&w.wallsBetween(p,{x:p.x+dx*d*.9,z:p.z+dz*d*.9})>0)continue;if(!best||d<best.distance)best={prop,kind:k.kind,label:k.label,distance:d}}return best}
return{findSpot,spotKind,REACH};
});
