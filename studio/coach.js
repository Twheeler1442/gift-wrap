// Each group follows one instruction in methods.json. A gesture is a crease,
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
const $=s=>document.querySelector(s);
export function installCoach(methods,finish){
 const dlg=document.createElement('dialog');dlg.id='coach';
 dlg.innerHTML=`<header><select aria-label="Choose walkthrough"></select><button aria-label="Close walkthrough" id="exitCoach">×</button></header>
 <div class="lessonGrid"><section><canvas width="800" height="480" aria-label="Practice diagram. Drag from the gold dot to the ring, or use the action button."></canvas>
 <div class="coachActions"><button id="demo">▶ Show me</button><button id="doMove"></button></div>
 <p id="coachHelp" role="status"></p></section>
 <section><div id="count"></div><button id="jumpCorner">Practice corners</button><progress max="1"></progress><h2 id="moveName"></h2><p id="stepText"></p><p id="hand"></p>
 <details><summary>Setup and finished example</summary><p id="setupText"></p><img width="100%" alt="Technique overview"></details></section></div>
 <footer><button id="backMove">← Back</button><button id="again">Start over</button><button id="advance">Next →</button></footer>`;
 document.body.append(dlg);
 const select=dlg.querySelector('select'),canvas=dlg.querySelector('canvas'),ctx=canvas.getContext('2d');
 methods.forEach((m,i)=>select.add(new Option(m.name,i)));
 let id,n,list,phase,done,raf,drag,progress=0;
 function start(i,step=0){
 cancelAnimationFrame(raf);id=i;select.value=i;list=[];
 routes[i].split('|').forEach((row,j)=>row.split(' ').forEach(key=>{
 let [name,x,y,X,Y,type]=moves[key],l=Math.hypot(X-x,Y-y),mx=(x+X)/2,my=(y+Y)/2,dx=(X-x)/l,dy=(Y-y)/l;
 let a={key,j,name,x,y,X,Y,type,l,mx,my,dx,dy};
 if(!type){
 let ts=[];if(dx)ts.push((31-my)/dx,(209-my)/dx);if(dy)ts.push((mx-72)/dy,(mx-328)/dy);
 let ends=ts.map(t=>[mx-dy*t,my+dx*t]).filter(([u,v])=>u>=71.99&&u<=328.01&&v>=30.99&&v<=209.01);
 let [p,q]=ends;
 list.push({...a,score:true,name:'Crease '+(key.length===2&&key!=='up'?name.slice(5):Math.abs(dx)>.99?'the vertical fold':'the horizontal fold'),from:p,to:q});
 }
 list.push({...a,from:[x,y],to:[X,Y]});
 }));
 let corner=list.findIndex(a=>a.score&&['tl','tr','bl','br'].includes(a.key));
 $('#jumpCorner').hidden=corner<0;$('#jumpCorner').onclick=()=>{n=corner;done=false;display()};
 dlg.querySelector('details').open=false;
 n=Math.max(0,list.findIndex(a=>a.j===step));done=false;
 $('#setupText').textContent=methods[id].setup+' '+methods[id].cut;
 dlg.querySelector('img').src='figures/'+methods[id].diagram+'.png';
 if(!dlg.open)dlg.showModal();display()
 }
 function display(){
 cancelAnimationFrame(raf);drag=null;phase=list[n];progress=0;
 const a=phase,m=methods[id];
 $('#count').textContent='Step '+(a.j+1)+' of 6   ·   Move '+(n+1)+' of '+list.length;
 dlg.querySelector('progress').value=(n+(done?1:0))/list.length;
 $('#moveName').textContent=done?'Finish check':a.name;
 $('#stepText').textContent=done?m.check:m.steps[a.j];
 $('#hand').textContent=done?'Compare your folds with the example below.':a.score?'Hold the paper still. Press from one end of the dashed line to the other. Leave the flap open for the next move.':!a.type?'Keep a finger on the crease. Lift the gold section toward the ring, then smooth it flat from the crease outward.':a.type==='trace'?'Follow the dotted path. Stop at the ring.':'Follow the arrow on the practice diagram. Check the three-stage example below for placement.';
 $('#coachHelp').textContent=done?(list.every(a=>a.tried)?'All moves complete.':'Practice complete. Start over to try every move.'): 'Drag the gold dot to the ring, or tap the green button.';
 $('#doMove').textContent=a.score?'Make crease':a.type?a.name:a.key.length===2&&a.key!=='up'?'Tuck corner':'Fold flap';
 $('#doMove').disabled=$('#demo').disabled=done;
 $('#advance').textContent=done?'Finish ✓':n===list.length-1?'Check finish':'Next →';
 $('#advance').disabled=!done;$('#backMove').disabled=!n&&!done;
 paint(done?1:0);if(done)dlg.querySelector('details').open=true;dlg.scrollTop=0
 }
 function paint(p){
 let a=phase,{x,y,X,Y,dx,dy,mx,my,from,to,type}=a;
 const c=ctx;c.setTransform(2,0,0,2,0,0);c.fillStyle='#edf2e9';c.fillRect(0,0,400,240);
 function poly(points,color){c.beginPath();points.forEach(([u,v],i)=>i?c.lineTo(u,v):c.moveTo(u,v));c.closePath();c.fillStyle=color;c.fill()}
 function line(u,v,color,w=2,dash=[]){c.strokeStyle=color;c.lineWidth=w;c.setLineDash(dash);c.beginPath();c.moveTo(...u);c.lineTo(...v);c.stroke();c.setLineDash([])}
 function dot(v,r,color){c.fillStyle=color;c.beginPath();c.arc(...v,r,0,Math.PI*2);c.fill()}
 let sheet=[[72,31],[328,31],[328,209],[72,209]],grad=c.createLinearGradient(70,30,330,205);grad.addColorStop(0,'#478573');grad.addColorStop(1,'#16483f');
 c.shadowColor='#13382e44';c.shadowBlur=14;c.shadowOffsetY=8;
 if(type==='round')dot([200,120],89,grad);else poly(sheet,grad);
 c.shadowColor='transparent';
 if(!type){
 const side=([u,v])=>(u-mx)*dx+(v-my)*dy;
 function half(sign){let out=[];sheet.forEach((u,i)=>{let v=sheet[(i+1)%4],r=side(u)*sign,s=side(v)*sign;if(r>=0)out.push(u);if(r*s<0)out.push(u.map((z,k)=>z+(v[k]-z)*r/(r-s)))});return out}
 let k=a.score?0:p;
 c.clearRect(71,30,258,180);c.fillStyle='#edf2e9';c.fillRect(71,30,258,180);
 poly(half(1),grad);let flap=half(-1).map(v=>v.map((z,i)=>z+side(v)*([dx,dy][i])*(Math.cos(k*Math.PI)-1)));
 c.shadowColor='#17322c55';c.shadowBlur=10;poly(flap,k>.5?'#fff0cc':'#c59145');c.shadowColor='transparent';
 let crease=a.score?a:list[n-1];line(crease.from,crease.to,'#fff9dc',2,[5,4]);
 }else if(type==='round'){for(let j=0;j<12;j++){let t=j*Math.PI/6;line([200,120],[200+89*Math.sin(t),120-89*Math.cos(t)],'#fff6',1)}
 poly([[x,y],[x+(Y-y)*.32,y-(X-x)*.32],[x+(X-x)*p,y+(Y-y)*p]],'#efc67d')}
 else if(type==='fan'){for(let j=-7;j<=7;j++){let t=j*(.015+.19*p);line([200,189],[200+125*Math.sin(t),189-125*Math.cos(t)],j%2?'#efc67d':'#e5a651',9)}}
 else if(type==='roll'){c.fillStyle='#efc67d';c.fillRect(100,y+(Y-y)*p-18,200,36);dot([102,y+(Y-y)*p],18,'#d9a056')}
 else if(type==='gather'){for(let j=-4;j<=4;j++)line([x,y+j*12],[x+(X-x)*p,y+j*12*(1-p)],'#efc67d',3)}
 else if(type==='card'||type==='place'){c.fillStyle='#ffebc1';c.fillRect(x+(X-x)*p-37,y+(Y-y)*p-26,74,52);if(type==='card')line([133,117],[267,117],'#123d34',6)}
 else if(type==='strip'){line([x,31],[x,209],'#f7d191',3);line([x,y],[x+(X-x)*p,y+(Y-y)*p],'#ecc384',95)}
 let cur=from.map((v,i)=>v+(to[i]-v)*p);
 line(from,to,'#fff8d9',1.8,[4,5]);
 if(type==='band'||type==='tape'||type==='trace'||a.score)line(from,cur,'#ffd281',type==='band'?23:type==='tape'?10:4);
 let theta=Math.atan2(to[1]-from[1],to[0]-from[0]);let arrow=side=>[to[0]-15*Math.cos(theta+side*.48),to[1]-15*Math.sin(theta+side*.48)];
 line(arrow(1),to,'white');line(arrow(-1),to,'white');
 dot(to,11,'#fff');dot(to,8,'#184e40');dot(cur,10,'#fff');dot(cur,7,p>=.98?'#58b48d':'#eea935');
 }
 function animate(commit){
 cancelAnimationFrame(raf);let begin=performance.now();drag=null;
 function run(now){let p=Math.min(1,(now-begin)/(commit?540:1550));paint(p);if(p<1){raf=requestAnimationFrame(run);return}
 if(commit)accept();else{$('#coachHelp').textContent='Your turn. Drag the dot or tap the green button.';raf=requestAnimationFrame(()=>paint(0))}}
 raf=requestAnimationFrame(run)
 }
 function accept(){phase.tried=true;cancelAnimationFrame(raf);progress=1;paint(1);$('#advance').disabled=false;$('#doMove').disabled=true;$('#coachHelp').textContent=phase.score?'Crease set. Tap Next to fold along it.':'Move complete. Tap Next to continue.';dlg.querySelector('progress').value=(n+1)/list.length}
 function pos(e){let r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*400/r.width,(e.clientY-r.top)*240/r.height]}
 canvas.onpointerdown=e=>{if(done||progress===1)return;cancelAnimationFrame(raf);let [x,y]=pos(e),[u,v]=phase.from;if(Math.hypot(x-u,y-v)>54){paint(0);$('#coachHelp').textContent='Start near the gold dot. The line will guide you.';return}drag=e.pointerId;canvas.setPointerCapture(drag);paint(0)};
 function fraction(e){let [x,y]=pos(e),[u,v]=phase.from,[s,t]=phase.to;return Math.max(0,Math.min(1,((x-u)*(s-u)+(y-v)*(t-v))/((s-u)**2+(t-v)**2)))}
 canvas.onpointermove=e=>{if(drag===e.pointerId)paint(fraction(e))};
 canvas.onpointerup=e=>{if(drag!==e.pointerId)return;drag=null;if(fraction(e)>.55)accept();else{paint(0);$('#coachHelp').textContent='Go a little farther toward the ring. The last part snaps into place.'}};
 canvas.onpointercancel=()=>{drag=null;paint(progress)};
 $('#advance').onclick=()=>{if(done){if(list.every(a=>a.tried))finish(id);dlg.close();return}if(n===list.length-1)done=true;else n++;display()};
 $('#backMove').onclick=()=>{if(done)done=false;else n--;display()};
 $('#again').onclick=()=>{dlg.querySelector('details').open=false;start(id)};
 $('#doMove').onclick=()=>animate(true);$('#demo').onclick=()=>{if(progress===1)display();animate(false)};
 $('#exitCoach').onclick=()=>dlg.close();dlg.onclose=()=>cancelAnimationFrame(raf);
 select.onchange=()=>{dlg.querySelector('details').open=false;start(+select.value)};
 return start
}
