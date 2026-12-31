/* Shared low-poly prop parts. Visual detail stays within existing gameplay footprints. */
(function(r,f){if(typeof module==='object'&&module.exports)module.exports=f(require('./scenery.js'));else r.PrisonProps=f(r.PrisonScenery)})(typeof window!=='undefined'?window:globalThis,function(S){
'use strict';
const wood=[.34,.28,.19],edge=[.24,.19,.13],metal=[.23,.29,.26],dark=[.08,.105,.095],cloth=[.41,.42,.34];
function parts(p){let out=[],w=p.w,d=p.d,h=p.h,a=p.angle||0,c=Math.cos(a),s=Math.sin(a);function box(x,y,z,ww,hh,dd,col=wood,mat=3){out.push([p.x+x*c-z*s,y,p.z+x*s+z*c,ww,hh,dd,col,a,mat])}function legs(top){for(let x of[-1,1])for(let z of[-1,1])box(x*(w/2-.10),top/2,z*(d/2-.1),.07,top,.07,metal,4)}function handle(x,y,z){box(x,y,z,.12,.025,.05,metal,4)}
if(p.type.startsWith('stairs')){
 const up=p.type==='stairsUp',dir=up?1:-1,count=12,run=d/count;
 const stone=[.34,.36,.33],brass=[.76,.59,.25],iron=[.21,.25,.23];
 // Negative tread elevations lead into the opening on the ground floor.
 for(let i=0;i<count;i++){
  const z=dir*(-d/2+(i+.5)*run),top=dir*(i+1)*.185;
  const bottom=up?0:-2.5;
  box(0,(top+bottom)/2,z,w,top-bottom,run,stone,4);
  box(0,top+.006,z-dir*(run/2-.02),w-.14,.012,.04,brass);
  for(const side of [-1,1]){
   const edge=side*(w/2-.035);
   if(i%3===0||i===count-1)box(edge,top+.47,z,.055,.94,.055,iron,4);
   box(edge,top+.94,z,.075,.085,run+.008,brass,4);
   if(i)box(edge,top+.94-dir*.0925,z-dir*run/2,.07,.235,.07,brass,4);
  }
 }
 for(const side of [-1,1]){
  const x=side*w/2;
  box(x,up?.14:-1.08,0,.09,up?.28:2.46,d,iron,4);
  if(!up){
   for(let z of [-1.47,0,1.47])box(x,.47,z,.065,.94,.065,iron,4);
   for(let y of [.48,.94])box(x,y,0,.065,.065,d,iron,4);
  }
 }
 if(!up){
  box(0,-1.2,-d/2,w,2.4,.08,[.055,.06,.05],4);
  for(let y of [.48,.94])box(0,y,-d/2,w,.07,.07,iron,4);
 }
 box(0,.01,-dir*(d/2+.08),w,.02,.12,brass);
 return out
}
if(['bed','hospitalbed'].includes(p.type)){legs(h);box(0,h-.04,0,w,.09,d,metal,4);box(0,h+.08,0,w-.10,.16,d-.10,cloth,5);box(0,h+.19,-d*.31,w*.7,.12,d*.22,[.47,.47,.38],5);for(let z of[-1,1]){for(let x of[-1,1])box(x*(w/2-.05),h+.11,z*(d/2-.05),.055,.36,.055,metal,4);box(0,h+.29,z*(d/2-.05),w,.045,.055,metal,4)}box(0,h+.18,d*.15,w-.12,.035,d*.42,[.22,.26,.21],5);return out}
if(['table','desk','workbench','bench','altar'].includes(p.type)){let top=h-.075;legs(top);box(0,top,0,w,.15,d);box(0,top-.13,0,w-.12,.13,d-.12,edge);if(['desk','workbench'].includes(p.type)){let dw=Math.min(w*.28,.75);box(w*.28,h*.47,0,dw,h*.58,d*.85,edge);for(let y of[.28,.48,.68]){box(w*.28,h*y,d*.44,dw-.05,h*.17,.05);handle(w*.28,h*y,d*.475)}}if(p.type==='bench'){for(let z of[-1,1])box(0,h*.3,z*(d/2-.1),w-.2,.06,.07,metal,4)}return out}
if(p.type==='cabinet'||p.type==='counter'){box(0,h/2,0,w,h,d,edge);for(let x of[-1,1]){box(x*w*.24,h*.51,d/2+.012,w*.46,h*.9,.04);handle(x*w*.12,h*.5,d/2+.06)}box(0,h+.025,0,w+.02,.05,d+.02,wood);return out}
if(p.type==='shelf'){box(0,h/2,-d/2+.035,w,h,.07,edge);for(let x of[-1,1])box(x*(w/2-.05),h/2,0,.1,h,d);for(let y of[.06,h*.34,h*.67,h-.04])box(0,y,0,w,.08,d);for(let n=0;n<5;n++)box((n-2)*w*.13,h*.49,d*.05,w*.10,h*.23,d*.7,[.18+n*.015,.20,.15],5);return out}
if(p.type==='boiler'){box(0,h*.5,0,w*.85,h*.9,d*.85,metal,4);for(let y of[.12,h*.75])box(0,y,d*.45,w*.9,.08,.08,dark,4);for(let x of[-1,1]){box(x*w*.44,h*.5,d*.28,.10,h,.10,metal,4);box(x*w*.31,h*.78,d*.48,.25,.25,.06,dark,4);box(x*w*.31,h*.78,d*.52,.15,.15,.035,[.52,.49,.36],4)}return out}
if(p.type==='washer'){box(0,h*.5,0,w,h,d,metal,4);box(0,h*.48,d/2+.02,w*.58,h*.58,.06,dark,4);box(0,h*.48,d/2+.06,w*.45,h*.45,.04,[.19,.22,.2],4);box(0,h*.86,d/2+.04,w*.85,.14,.07,dark,4);for(let x of[-.25,0,.25])box(w*x,h*.86,d/2+.09,.07,.07,.04,[.46,.43,.32],4);return out}
if(p.type==='stove'){box(0,h/2,0,w,h,d,metal,4);for(let x of[-.25,.25])for(let z of[-.25,.25])box(w*x,h+.015,d*z,w*.25,.035,d*.25,dark,4);for(let x of[-.3,0,.3])box(w*x,h*.78,d/2+.025,.09,.09,.06,metal,4);return out}
if(p.type==='sink'){box(0,h*.48,0,w*.25,h*.85,d*.25,metal,4);box(0,h*.94,0,w,.12,d,[.4,.43,.38],4);box(0,h+ .012,0,w*.72,.015,d*.65,dark,4);box(0,h+.12,-d*.33,.04,.22,.04,metal,4);return out}
if(['switch','exit-console','console'].includes(p.type)){box(0,h/2,0,w,h,d,metal,4);box(0,h*.57,d/2+.025,w*.83,h*.66,.04,dark,4);box(-w*.18,h*.7,d/2+.05,w*.35,h*.21,.035,[.32,.55,.37],4);for(let x of[-.25,0,.25])box(w*x,h*.35,d/2+.06,.065,.065,.04,[.42,.45,.3],4);handle(w*.27,h*.56,d/2+.08);return out}
if(p.type==='screen'){for(let x of[-1,1])box(x*(w/2-.04),h/2,0,.07,h,d,metal,4);box(0,h*.65,0,w*.85,h*.7,d*.8,dark,4);return out}
box(0,h/2,0,w,h,d);return out}
function meshParts(parts){let data=[];for(let [x,y,z,w,h,d,col,a,mat=4] of parts){let c=Math.cos(a),s=Math.sin(a),v=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(v=>[v[0]*w/2,v[1]*h/2,v[2]*d/2]);for(let [ids,n]of[[[0,3,2,1],[0,0,-1]],[[4,5,6,7],[0,0,1]],[[0,4,7,3],[-1,0,0]],[[1,2,6,5],[1,0,0]],[[3,7,6,2],[0,1,0]],[[0,1,5,4],[0,-1,0]]])for(let i of[ids[0],ids[1],ids[2],ids[0],ids[2],ids[3]]){let q=v[i],uv=Math.abs(n[1])>.5?[q[0],q[2]]:Math.abs(n[0])>.5?[q[2],q[1]]:[q[0],q[1]];data.push(x+q[0]*c-q[2]*s,y+q[1],z+q[0]*s+q[2]*c,n[0]*c-n[2]*s,n[1],n[0]*s+n[2]*c,...col,mat,...uv)}}return new Float32Array(data)}
function mesh(p){return meshParts(parts(p))}
function drawSoftware(ctx,data,camera,W,H,depth){let fx=Math.sin(camera.yaw),fz=Math.cos(camera.yaw),rx=-fz,rz=fx,triangles=[],config=camera.materials||S.current();for(let i=0;i<data.length;i+=72){let v=[],u=[],dist=0,mx=0,my=0,mz=0;for(let j of[0,1,2,5]){let k=i+j*12,dx=data[k]-camera.x,dz=data[k+2]-camera.z,q=dx*fx+dz*fz;if(q<.12||q>28){v=[];break}dist+=q/4;mx+=dx/4;my+=(data[k+1]-camera.eye)/4;mz+=dz/4;v.push([W/2+(dx*rx+dz*rz)*camera.proj/q,camera.horizon-(data[k+1]-camera.eye)*camera.proj/q]);u.push([data[k+10],data[k+11]])}if(v.length<4)continue;let facing=data[i+3]*(camera.x-data[i])+data[i+4]*(camera.eye-data[i+1])+data[i+5]*(camera.z-data[i+2]);if(facing<-.02)continue;let id=data[i+9],mat=config.materials[S.names[id]]||{scale:1,wear:0},tint=id<S.names.length?S.tint(config,id):[1,1,1],brightness=(.25+(camera.flash?1.2:0)/(1+dist*dist*.06))*(camera.brightness||1),col=Array.from(data.slice(i+6,i+9)),emissive=col[1]>1;triangles.push({v,u,dist,sortDist:Math.hypot(mx,my,mz),id,mat,col:emissive?[170,190,126]:col.map((c,k)=>Math.min(255,Math.round(c*tint[k]*brightness*(S.textureAssets()[id]?.ready?1.82:1)*255))),emissive})}triangles.sort((a,b)=>b.sortDist-a.sortDist);
for(let t of triangles){let min=Math.max(0,Math.floor(Math.min(...t.v.map(v=>v[0])))),max=Math.min(W,Math.ceil(Math.max(...t.v.map(v=>v[0]))));if(min>=max)continue;ctx.save();ctx.beginPath();let run=null;for(let x=min;x<=max;x++){let visible=x<max&&depth[x]>t.dist-.25;if(visible&&run===null)run=x;if(!visible&&run!==null){ctx.rect(run,0,x-run,H);run=null}}ctx.clip();ctx.beginPath();ctx.moveTo(...t.v[0]);ctx.lineTo(...t.v[1]);ctx.lineTo(...t.v[2]);ctx.lineTo(...t.v[3]);ctx.closePath();ctx.clip();let pattern=!t.emissive?S.pattern(ctx,t.id):null;if(pattern){let spec=S.textureAssets()[t.id],size=spec.image.naturalWidth,uv=t.u.map(([u,v])=>[u/t.mat.scale/spec.metersX*size,v/t.mat.scale/spec.metersY*size]),[p0,p1,p2]=t.v,[a,b,c]=uv,den=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(Math.abs(den)>.00001){let ax=((p1[0]-p0[0])*(c[1]-a[1])-(p2[0]-p0[0])*(b[1]-a[1]))/den,bx=((p1[1]-p0[1])*(c[1]-a[1])-(p2[1]-p0[1])*(b[1]-a[1]))/den,ay=((b[0]-a[0])*(p2[0]-p0[0])-(c[0]-a[0])*(p1[0]-p0[0]))/den,by=((b[0]-a[0])*(p2[1]-p0[1])-(c[0]-a[0])*(p1[1]-p0[1]))/den;ctx.save();ctx.transform(ax,bx,ay,by,p0[0]-ax*a[0]-ay*a[1],p0[1]-bx*a[0]-by*a[1]);ctx.fillStyle=pattern;let extent=Math.max(...uv.flat().map(Math.abs))*8+size*2;ctx.fillRect(-extent,-extent,extent*2,extent*2);ctx.restore();ctx.globalCompositeOperation='multiply'}}ctx.fillStyle='rgb('+t.col.join(',')+')';ctx.fillRect(min,0,max-min,H);ctx.restore()}}
// Fixed jamb control remains accessible when the grille retracts.
function gatePanel(g){
 const c=Math.cos(g.angle),s=Math.sin(g.angle),u=g.width/2-.09;
 const out=[],x=g.x+u*c,z=g.z+u*s;
 function add(y,v,w,h,d,color){out.push([x-v*s,y,z+v*c,w,h,d,color,g.angle,4])}
 add(1.22,0,.14,2.44,.16,[.17,.19,.18]);
 const keyed=g.requiredItem&&!g.unlocked;
 for(const side of [-1,1]){
  add(1.33,side*.19,.27,.49,.23,[.42,.43,.37]);
  add(1.33,side*.32,.225,.43,.04,[.09,.11,.10]);
  add(1.47,side*.35,.16,.055,.025,g.open?[.24,1.9,.68]:[2,.64,.07]);
  add(1.29,side*.36,.145,.15,.055,keyed?[.9,.67,.26]:[.6,.63,.57]);
  add(1.29,side*.395,keyed?.025:.095,keyed?.1:.035,.02,[.045,.055,.05]);
 }
 return out
}
return{gatePanel,parts,meshParts,mesh,drawSoftware};
});
