// Guided practice for every technique except the box wrap, which uses the real
// paper model in app.js. Each group follows one instruction in methods.json. A gesture is a crease,
// a hinged flap, or a placement on the practice diagram.
const routes=[
'up|hem down seal|down tl tr|left right|hemLow up seal|press',
'up|br|right|roll roll|left down|hem seal',
'up down|left right|up|bl left|br right|down seal',
'down|tl tr|crossL|crossR|crossL crossR|bl br up',
'line|pleat back|line|pleat back|seal|up down',
'line|pleat back|reverse return|line|seal|up down',
'hem|band|bl br|bottomSeal|place|card',
'hem|band|weave|band|press|seal',
'hem hemLow|band|press|seal|band|seal',
'edge|hem|hem backH|pinch|fan|seal',
'pleat back|pinch|fan|pleat back fan|place|seal',
'reach|radial|radial2|radial3 radial4|seal|roll radial',
'place|roll seal|gatherL|tieL|gatherR tieR|fan',
'roll seal|radial radial2 radial3|gather|tie|fan|tag',
'left right seal|up|bl br|up down|edge|hem',
'hem hem|cutL cutR|tl tr|cutTie|card|tie',
'edge|left right|up|bl br|down|seal',
'place|line|press|cutR|up down|band',
'up|down|gatherL gatherR|crossL|crossR|fan',
'up down|left right|gatherL gatherR|gather|tie|fan'
];
const moves={
 up:['Lift the lower flap',200,209,200,83],down:['Fold the upper flap down',200,31,200,157],
 left:['Fold the left wing in',72,120,210,120],right:['Fold the right wing in',328,120,190,120],
 tl:['Tuck the top left corner',72,31,150,109],tr:['Tuck the top right corner',328,31,250,109],
 bl:['Tuck the bottom left corner',72,209,150,131],br:['Tuck the bottom right corner',328,209,250,131],
 hem:['Turn the top edge under',200,31,200,65],hemLow:['Turn the bottom edge under',200,209,200,175],
 pleat:['Fold the strip to the right',72,120,130,120],back:['Reverse the pleat',130,120,99,120,'strip'],
 reverse:['Fold the strip to the left',328,120,270,120],return:['Reverse the pleat',270,120,301,120,'strip'],
 backH:['Reverse the fold',200,65,200,48,'strip'],
 line:['Mark the center line',200,31,200,209,'trace'],edge:['Press the side crease',121,31,121,209,'trace'],
 press:['Smooth along the edge',105,62,295,62,'trace'],bottomSeal:['Secure the lower edge',95,198,305,198,'trace'],
 seal:['Secure the join',200,77,200,146,'tape'],place:['Position the panel',92,120,200,120,'place'],
 card:['Slide it beneath the edge',200,38,200,140,'card'],tag:['Hang the tag',283,46,222,100,'card'],
 band:['Lay the diagonal strip',79,195,319,44,'band'],weave:['Weave across the first strip',79,44,319,195,'band'],
 crossL:['Bring the left side across',72,64,245,147,'band'],crossR:['Bring the right side across',328,64,155,147,'band'],
 cutL:['Cut in from the left',72,64,130,64,'trace'],cutR:['Cut in from the right',328,64,270,64,'trace'],cutTie:['Cut the pointed end',160,163,200,209,'trace'],
 pinch:['Pinch the middle',125,120,200,120,'gather'],fan:['Spread the folds',202,63,308,116,'fan'],
 roll:['Roll away from you',200,190,200,51,'roll'],reach:['Check the reach',200,31,200,120,'round'],
 radial:['Press toward the center',200,31,200,120,'round'],radial2:['Overlap the first fold',263,57,200,120,'round'],radial3:['Continue around the rim',289,120,200,120,'round'],radial4:['Flatten the next pleat',263,183,200,120,'round'],
 gatherL:['Gather the left side',73,120,145,120,'gather'],gatherR:['Gather the right side',327,120,255,120,'gather'],gather:['Gather at the neck',83,66,200,66,'gather'],
 tie:['Tie around the neck',152,66,248,66,'tape'],tieL:['Tie the left end',145,76,145,164,'tape'],tieR:['Tie the right end',255,76,255,164,'tape']
};
const SHEET=[[72,31],[328,31],[328,209],[72,209]];
// Techniques that start with the blank side of the paper facing you and a gift on it.
const reverseUp=new Set([1,2,3,4,5,9,14,15,16,17,18]),giftOnTop=new Set([1,2,3,14,16,17,18]);
const isCorner=k=>['tl','tr','bl','br'].includes(k);
const reflect=(v,m,d)=>{const r=(v[0]-m[0])*d[0]+(v[1]-m[1])*d[1];return [v[0]-2*r*d[0],v[1]-2*r*d[1]]};
function clip(poly,m,d,sign){
 const side=v=>((v[0]-m[0])*d[0]+(v[1]-m[1])*d[1])*sign,out=[];
 poly.forEach((u,i)=>{const v=poly[(i+1)%poly.length],r=side(u),s=side(v);if(r>=0)out.push(u);if(r*s<0)out.push(u.map((z,k)=>z+(v[k]-z)*r/(r-s)))});
 return out
}
const verb=a=>a.key.startsWith('cut')?'Cut':a.key.startsWith('tie')?'Tie it':{line:'Mark it',edge:'Press it'}[a.key]||{trace:'Smooth it',band:'Lay it down',tape:'Secure it',card:'Slide it in',place:'Place it',strip:'Reverse it',gather:'Gather it',fan:'Spread it',roll:'Roll it',round:'Fold it in'}[a.type];
const area=p=>Math.abs(p.reduce((n,a,i)=>{const b=p[(i+1)%p.length];return n+a[0]*b[1]-a[1]*b[0]},0))/2;

// host: {canvas, render(card), colors(), onStep(step), finish(id)}
export function installCoach(host){
 const {canvas}=host;
 let id=0,n=0,list=[],done=false,raf=0,timer=0,drag=null,progress=0,view={k:1,x:0,y:0},active=false,playing=false;
 const calm=matchMedia('(prefers-reduced-motion:reduce)');
 // Replays the folds before move `until`, so finished flaps stay on the diagram.
 function scene(until){
  let base=SHEET,flaps=[],extras=[];
  const settled=list.slice(0,until).filter((a,i)=>!a.score&&!list.slice(i+1,until+1).some(b=>!b.score&&b.key===a.key));
  for(const a of settled){
   if(a.type){if(['band','tape','card','place'].includes(a.type))extras.push(a);continue}
   const f=fold(base,a);if(area(f.rest)<2600){base=SHEET;flaps=[];continue}
   base=f.rest;flaps.push(f.flap.map(v=>reflect(v,f.m,f.d)))
  }
  return {base,flaps,extras}
 }
 // A crease sits half the travel in from whichever edge or corner is still free.
 function fold(poly,a){
  const d=[a.dx,a.dy],reach=poly.map(v=>v[0]*d[0]+v[1]*d[1]),low=Math.min(...reach),tips=poly.filter((_,i)=>reach[i]<low+.5);
  const from=[0,1].map(k=>tips.reduce((s,v)=>s+v[k],0)/tips.length),m=[from[0]+d[0]*a.l/2,from[1]+d[1]*a.l/2];
  const flap=clip(poly,m,d,-1),rest=clip(poly,m,d,1),on=flap.filter(v=>Math.abs((v[0]-m[0])*d[0]+(v[1]-m[1])*d[1])<.01);
  return {m,d,flap,rest,from,to:reflect(from,m,d),crease:on.length>1?[on[0],on.at(-1)]:[m,m]}
 }
 function current(){
  const a=list[n],s=scene(n);if(a.type)return {a,s,from:[a.x,a.y],to:[a.X,a.Y]};
  const f=fold(s.base,a);return a.score?{a,s,f,from:f.crease[0],to:f.crease[1]}:{a,s,f,from:f.from,to:f.to}
 }
 let now=null;
 function start(i,step=0){
  stop();id=i;active=true;list=[];
  routes[i].split('|').forEach((row,j)=>row.split(' ').forEach(key=>{
   const [name,x,y,X,Y,type]=moves[key],l=Math.hypot(X-x,Y-y),a={key,j,name,x,y,X,Y,type,l,dx:(X-x)/l,dy:(Y-y)/l};
   if(!type)list.push({...a,score:true,name:isCorner(key)?'Crease '+name.slice(5):'Crease the '+(Math.abs(a.dx)>.99?'side':a.dy>0?'top':'bottom')+' fold'});
   list.push(a)
  }));
  n=Math.max(0,list.findIndex(a=>a.j===step));done=step>=6;show()
 }
 function stop(){cancelAnimationFrame(raf);clearTimeout(timer);timer=0;drag=null;playing=false}
 function leave(){stop();active=false}
 function show(){
  cancelAnimationFrame(raf);clearTimeout(timer);timer=0;drag=null;progress=done?1:0;now=current();card();host.onStep(done?6:now.a.j);paint(progress)
 }
 function card(note){
  const a=now.a,all=list.every(a=>a.tried);
  host.render({
   step:done?6:a.j,steps:6,done,
   count:done?'All 6 steps':'Step '+(a.j+1)+' of 6 · move '+(n+1)+' of '+list.length,
   title:done?(all?'Finished':'End of the walkthrough'):a.name,
   text:done?null:a.j,
   note:note||(done?(all?'':'You skipped some moves. Start over to complete this technique.'):'Drag the gold dot to the ring, or use the button.'),
   action:done?'Practice again':a.score?'Make crease':a.type?verb(a):isCorner(a.key)?'Tuck corner':'Fold flap',
   busy:progress>0&&!done,canBack:n>0||done,playing,canPlay:!done
  })
 }
 function paint(p){
  if(!active||canvas.hidden)return;const rect=canvas.getBoundingClientRect();if(!rect.width)return;
  const ratio=Math.min(devicePixelRatio||1,2),W=Math.round(rect.width*ratio),H=Math.round(rect.height*ratio);
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  const c=canvas.getContext('2d'),top=host.top(),k=Math.min(rect.width/300,(rect.height-top)/206);view={k,x:rect.width/2-200*k,y:top+(rect.height-top)/2-120*k};
  c.setTransform(ratio,0,0,ratio,0,0);c.fillStyle='#e9efe6';c.fillRect(0,0,rect.width,rect.height);c.setTransform(ratio*k,0,0,ratio*k,view.x*ratio,view.y*ratio);
  const {a,s,f,from,to}=now,{type,x,y,X,Y}=a,col=host.colors(),up=reverseUp.has(id),face=up?col.back:col.front,other=up?col.front:col.back,gold='#efb44c';
  function poly(points,fill,shadow=0){if(points.length<3)return;c.beginPath();points.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.closePath();c.save();if(shadow){c.shadowColor='#13382e55';c.shadowBlur=shadow*ratio;c.shadowOffsetY=shadow*.4*ratio}c.fillStyle=fill;c.fill();c.restore();c.strokeStyle='#17352b40';c.lineWidth=.8;c.stroke()}
  function line(u,v,color,w=2,dash=[]){c.strokeStyle=color;c.lineWidth=w;c.setLineDash(dash);c.beginPath();c.moveTo(...u);c.lineTo(...v);c.stroke();c.setLineDash([])}
  function dot(v,r,color){c.fillStyle=color;c.beginPath();c.arc(...v,r,0,Math.PI*2);c.fill()}
  const box=()=>{if(giftOnTop.has(id)){poly([[144,96],[256,96],[256,144],[144,144]],'#cfa873',5);line([144,120],[256,120],'#b98f58',4)}};
  function extra(e,p=1){
   const u=[e.x,e.y],v=[e.x+(e.X-e.x)*p,e.y+(e.Y-e.y)*p];
   if(e.type==='card'||e.type==='place'){const q=[[v[0]-37,v[1]-26],[v[0]+37,v[1]-26],[v[0]+37,v[1]+26],[v[0]-37,v[1]+26]];poly(q,'#fff3d6',4);if(e.type==='card'&&e.key==='card')line([133,117],[267,117],col.accent,6)}
   else line(u,v,e.type==='band'?(e.key==='weave'||e.key==='crossR'?'#f3dfae':col.accent):'#fff3cfdd',e.type==='band'?23:10)
  }
  if(type==='round'){
   dot([200,120],89,col.front);for(let j=0;j<12;j++){const t=j*Math.PI/6;line([200,120],[200+89*Math.sin(t),120-89*Math.cos(t)],'#fff4',1)}
   poly([[x,y],[x+(Y-y)*.32,y-(X-x)*.32],[x+(X-x)*p,y+(Y-y)*p]],gold)
  }else{
   poly(f?f.rest:s.base,face,9);box();s.flaps.forEach(v=>poly(v,other,4));s.extras.forEach(e=>extra(e));
   if(f){
    const t=a.score?0:p,cos=Math.cos(t*Math.PI),flap=f.flap.map(v=>{const r=(v[0]-f.m[0])*f.d[0]+(v[1]-f.m[1])*f.d[1];return [v[0]+r*f.d[0]*(cos-1),v[1]+r*f.d[1]*(cos-1)]});
    poly(flap,t>.5?other:face,t>.02?9:0);if(t<=.5){c.fillStyle='#f5b83f55';c.fill()}
    line(...f.crease,a.score?'#9a743099':'#b9863c',1.6,[5,4])
   }else if(type==='fan'){for(let j=-7;j<=7;j++){const t=j*(.015+.19*p);line([200,189],[200+125*Math.sin(t),189-125*Math.cos(t)],j%2?gold:'#d99a37',9)}}
   else if(type==='roll'){c.fillStyle=gold;c.fillRect(100,y+(Y-y)*p-18,200,36);dot([102,y+(Y-y)*p],18,'#d9a056')}
   else if(type==='gather'){for(let j=-4;j<=4;j++)line([x,y+j*12],[x+(X-x)*p,y+j*12*(1-p)],gold,3)}
   else if(type==='strip'){const v=Math.abs(X-x)>Math.abs(Y-y);line(v?[x+(X-x)*p,31]:[72,y+(Y-y)*p],v?[x+(X-x)*p,209]:[328,y+(Y-y)*p],gold,10)}
   else if(type!=='trace')extra(a,p)
  }
  if(done)return;
  const cur=from.map((v,i)=>v+(to[i]-v)*p),theta=Math.atan2(to[1]-from[1],to[0]-from[0]);
  line(from,to,'#17352b88',1.6,[4,5]);if(type==='trace'||a.score)line(from,cur,gold,4);
  const tip=[to[0]-11*Math.cos(theta),to[1]-11*Math.sin(theta)];for(const side of [.5,-.5])line([tip[0]-9*Math.cos(theta+side),tip[1]-9*Math.sin(theta+side)],tip,'#17352b',2);
  dot(to,9,'#fff');dot(to,6.5,p>=.98?'#58b48d':'#17463a');dot(cur,10,'#fff');dot(cur,7.5,p>=.98?'#58b48d':gold)
 }
 function animate(commit,begin=0){
  cancelAnimationFrame(raf);drag=null;const t0=performance.now(),span=calm.matches?1:(commit?560:1300)*(1-begin);
  progress=.01;card(commit?'':'Watch the move, then try it.');
  (function run(t){const u=Math.max(0,Math.min(1,(t-t0)/span)),p=begin+(1-begin)*u*u*(3-2*u);paint(p);if(u<1){raf=requestAnimationFrame(run);return}commit?accept():(progress=0,timer=setTimeout(()=>{card();paint(0)},450))})(t0)
 }
 function accept(){
  list[n].tried=true;progress=1;paint(1);const auto=playing;
  // Move on by itself: one gesture per move.
  timer=setTimeout(()=>{timer=0;if(n===list.length-1){done=true;playing=false;if(list.every(a=>a.tried))host.finish(id)}else n++;show();if(auto&&!done){playing=true;timer=setTimeout(()=>animate(true),650)}},calm.matches?0:420)
 }
 const pos=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left-view.x)/view.k,(e.clientY-r.top-view.y)/view.k]};
 const fraction=e=>{const [x,y]=pos(e),[u,v]=now.from,[s,t]=now.to;return Math.max(0,Math.min(1,((x-u)*(s-u)+(y-v)*(t-v))/((s-u)**2+(t-v)**2)))};
 canvas.addEventListener('pointerdown',e=>{
  if(done||progress||playing)return;const p=pos(e),near=Math.hypot(p[0]-now.from[0],p[1]-now.from[1])<46;
  const flap=now.f&&!now.a.score&&now.f.flap.reduce((inside,a,i,all)=>{const b=all[(i+all.length-1)%all.length];return (a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0]?!inside:inside},false);
  if(!near&&!flap){card('Start at the gold dot.');return}
  drag={id:e.pointerId,offset:fraction(e),x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)
 });
 canvas.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId)paint(Math.max(0,fraction(e)-drag.offset*(1-fraction(e))))});
 canvas.addEventListener('pointerup',e=>{
  if(drag?.id!==e.pointerId)return;const tap=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7,q=fraction(e),p=Math.max(0,q-drag.offset*(1-q));drag=null;
  if(tap)animate(true);else if(p>.45)animate(true,p);else{paint(0);card('A little farther. It snaps into place near the ring.')}
 });
 canvas.addEventListener('pointercancel',()=>{drag=null;paint(progress)});
 return {start,leave,
  jump(step){start(id,step)},
  redraw(){if(active&&now)paint(drag?0:progress)},
  act(){if(done){start(id);return}if(!progress)animate(true)},
  back(){const was=done;stop();if(was)done=false;else if(n)n--;show()},
  play(){if(playing){stop();show();return}playing=true;animate(true)}
 }
}
