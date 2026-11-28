/* Contextual mantle and descent. Plans preserve height; they never teleport through a wall. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.PrisonTraversal=factory()})(typeof window!=='undefined'?window:globalThis,function(){
'use strict';
const MAX_HEIGHT=1.2,REACH=1.05;
const climbable=p=>['counter','table','desk','workbench','bench','bed','hospitalbed'].includes(p.type);
function contains(r,x,z,pad=0){let c=Math.cos(r.angle||0),s=Math.sin(r.angle||0),dx=x-r.x,dz=z-r.z;return Math.abs(dx*c+dz*s)<=r.w/2+pad&&Math.abs(-dx*s+dz*c)<=r.d/2+pad}
function rayInterval(r,p,dx,dz){let c=Math.cos(r.angle||0),s=Math.sin(r.angle||0),x=(p.x-r.x)*c+(p.z-r.z)*s,z=-(p.x-r.x)*s+(p.z-r.z)*c,vx=dx*c+dz*s,vz=-dx*s+dz*c,min=0,max=3;for(let [at,v,half]of [[x,vx,r.w/2],[z,vz,r.d/2]]){if(Math.abs(v)<1e-8){if(Math.abs(at)>half)return null;continue}let a=(-half-at)/v,b=(half-at)/v;if(a>b)[a,b]=[b,a];min=Math.max(min,a);max=Math.min(max,b);if(max<min)return null}return[min,max]}
function clear(w,a,b,height){let d=Math.hypot(b.x-a.x,b.z-a.z),steps=Math.max(1,Math.ceil(d/.06));for(let i=0;i<=steps;i++){let t=i/steps;if(w.blocked(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,false,height))return false}return true}
function findAction(w,p){let h=p.feet||0,dx=Math.sin(p.yaw),dz=Math.cos(p.yaw);
if(h>.05)return null;
let candidates=[];for(let prop of w.props){if(!climbable(prop)||Math.hypot(p.x-prop.x,p.z-prop.z)>Math.hypot(prop.w,prop.d)/2+REACH+.1)continue;let top=w.surfaceHeight(prop);if(top<=.25||top>MAX_HEIGHT||top+1.65>3.5)continue;let range=rayInterval(prop,p,dx,dz);if(!range||range[0]>REACH||range[1]-range[0]<.4)continue;let d=range[0]+.36,target={x:p.x+dx*d,z:p.z+dz*d,feet:top};if(!contains(prop,target.x,target.z,-.08))continue;if(w.blocked(target.x,target.z,false,top)||!clear(w,p,target,top))continue;candidates.push({kind:'up',label:'登る',prop,from:{x:p.x,z:p.z,feet:0},to:target,duration:.72,distance:range[0]})}return candidates.sort((a,b)=>a.distance-b.distance)[0]||null;
}
function sample(plan,t){t=Math.max(0,Math.min(1,t));const ease=x=>x*x*(3-2*x);let horizontal=plan.kind==='up'?ease(Math.max(0,(t-.55)/.45)):ease(Math.min(1,t/.55)),vertical=plan.kind==='up'?ease(Math.min(1,t/.55)):ease(Math.max(0,(t-.55)/.45));return{x:plan.from.x+(plan.to.x-plan.from.x)*horizontal,z:plan.from.z+(plan.to.z-plan.from.z)*horizontal,feet:plan.from.feet+(plan.to.feet-plan.from.feet)*vertical}}
function supportHeight(w,p){let height=0;for(let prop of w.props){if(prop.type.startsWith('stairs'))continue;let top=w.surfaceHeight(prop);if(top<=(p.feet||0)+.025&&contains(prop,p.x,p.z,.22))height=Math.max(height,top)}return height}
return{supportHeight,findAction,sample,contains,climbable,MAX_HEIGHT,REACH};
});
