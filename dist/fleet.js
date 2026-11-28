(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./content.js'),require('./pursuer.js'));else root.PrisonFleet=factory(root.PrisonContent,root.PrisonPursuer)})(typeof window!=='undefined'?window:globalThis,function(Content,Pursuit){
'use strict';
class Fleet{
constructor(world,callbacks={}){this.world=world;this.callbacks=callbacks;this.navCache={};this.reset()}
makeAI(actor,spawn){let floor=this.world.getFloor(actor.floor),inZone=(x,z)=>actor.floor!=='1F'||z<=120;let ai=new Pursuit.Pursuer({spawn:spawn||actor.spec.spawn,seed:19+Content.patrols.indexOf(actor.spec)*137,patrol:actor.floor===actor.spec.floor?actor.spec.patrol:floor.patrol.filter(p=>p.z<=120),navNodes:this.navCache[actor.floor],navBounds:{x:0,z:0,nx:161,nz:169,step:1},canNavigate:(x,z)=>inZone(x,z)&&!floor.blocked(x,z,true),canMove:(x,z)=>inZone(x,z)&&!floor.blocked(x,z),lineOfSight:(a,b)=>floor.wallsBetween(a,b)===0,soundWalls:floor.wallsBetween,openGate:(x,z)=>{let g=floor.gates.find(g=>!g.open&&!g.securitySealed&&g.securityRole!=='cell'&&(!g.requiredItem||g.unlocked)&&!g.latched&&Math.hypot(g.x-x,g.z-z)<g.width/2+1);return !!g&&floor.requestGate(g,true)},onAlert:()=>this.callbacks.onAlert?.(actor),onCatch:()=>this.callbacks.onCatch?.(actor)});ai.visualVariant=Content.patrols.indexOf(actor.spec);ai.animTime=0;ai.travel=0;ai.moveBlend=0;this.navCache[actor.floor]=ai.nodes;return ai}
reset(){this.actors=Content.patrols.map(spec=>{let actor={id:spec.id,spec,floor:spec.floor,pendingStair:null};actor.ai=this.makeAI(actor);return actor})}
current(floor){return this.actors.filter(a=>a.floor===floor)}
hear(p,kind,radius){for(let a of this.current(p.floor))a.ai.hear({x:p.x,z:p.z,kind,radius})}
noticeStairs(stair,from,to,p){for(let a of this.current(from)){let e=a.ai;if(e.sees(p)||e.hear({x:stair.x,z:stair.z,kind:'stairs',radius:10})){e.mode='search';e.setTarget(stair);e.searchOrigin={x:stair.x,z:stair.z};e.memoryLeft=28;a.pendingStair={id:stair.id,from,to}}}}
/* A hidden player is invisible to pursuers, except one that was watching while they hid. */
noticeHide(p){let spotted=[];for(let a of this.current(p.floor)){a.sawHide=!!(a.ai.visible&&a.ai.mode==='chase');if(a.sawHide)spotted.push(a)}return spotted}
clearHide(){for(let a of this.actors)a.sawHide=false}
update(dt,p){for(let a of this.actors){let e=a.ai;if(a.pendingStair){let travel=a.pendingStair,st=this.world.getFloor(a.floor).stairs.find(s=>s.id===travel.id);if(st&&Math.hypot(e.x-st.x,e.z-st.z)<1.8){let next=this.world.getFloor(travel.to),landing=next.stairs.find(s=>s.id===travel.id),point=next.safePoint(landing.x,landing.z+1,.75);if(point){a.floor=travel.to;a.ai=this.makeAI(a,{...point,yaw:landing.arrival.yaw});e=a.ai;e.mode='search';e.searchOrigin={x:landing.arrival.x,z:landing.arrival.z};e.setTarget(e.searchOrigin);e.memoryLeft=28;a.pendingStair=null}}else if(e.memoryLeft<=0)a.pendingStair=null}let oldX=e.x,oldZ=e.z;e.update(dt,a.floor===p.floor&&!(p.hidden&&!a.sawHide)?p:{x:-1000,z:-1000});let distance=Math.hypot(e.x-oldX,e.z-oldZ);e.travel+=distance;e.animTime+=dt;e.moveBlend+=(Math.min(1,distance/Math.max(.001,dt)) - e.moveBlend)*Math.min(1,dt*7)}}
}
return{Fleet};
});
