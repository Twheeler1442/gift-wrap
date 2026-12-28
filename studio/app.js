import {installCoach} from './coach.js';
import * as G from './geometry.js';
import {lessons,boxLessonScene,drawIllustratedLesson,sleeveAction} from './lessons.js';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], esc=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const methods=await fetch('methods.json').then(r=>r.json());
const palette=[
['Black & champagne','#20231f','#d5b77c','Offset pleats'],['Forest & burgundy','#245748','#7d243d','Precision wrap'],['Ivory & chocolate','#e7e0cc','#56392a','Diagonal pocket'],['Midnight & silver','#24364f','#bdc7cb','Mirrored pleats'],['Oxblood & black','#762b3c','#242924','Kimono'],['Charcoal & copper','#424a49','#c88b65','Woven lattice'],['Kraft & black','#c8ac79','#232927','Gift bag'],['Cream & evergreen','#ede8d7','#345646','Envelope'],['White & silver','#e9ece8','#9caab2','Rosette'],['Navy & champagne','#203b47','#d5ae72','Fan wrap']];
const swatches=['#316454','#243d34','#20231f','#e7e0cc','#24364f','#762b3c','#424a49','#c8ac79','#d5b77c','#e9ece8'];
const typeNames={box:'Box',cube:'Cube',book:'Book',cylinder:'Cylinder',bottle:'Bottle',sphere:'Sphere',bag:'Bag'};
const presetDims={box:{L:10,W:6,H:3},cube:{L:6,W:6,H:6},book:{L:10,W:7,H:1.2},cylinder:{D:4,H:8},bottle:{D:3.5,H:11,N:1.25},sphere:{D:6},bag:{L:9,W:4,H:12}};
const shapeMethod={box:0,cube:0,book:3,cylinder:11,bottle:13,sphere:19,bag:14};
const category=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19].map(i=>i<4||i===16||i===18?'Box':i<11?'Decorative':i<14||i===19?'Round':'Irregular');
const saved=(()=>{try{return JSON.parse(localStorage.getItem('wrap-studio-progress')||'{}')}catch{return {}}})();
let state={shape:'box',dims:{...presetDims.box},unit:'in',tech:0,step:0,mode:'guided',page:'studio',view:'paper',paperColor:'#316454',ribbonColor:'#d5ae72',pattern:'solid',ribbonStyle:'cross',ribbonWidth:.75,auto:true,A:29,B:18,overlap:1,roll:30,contact:true,angle:90,reverse:false,side:1,tool:'grab',grabFinish:'flat',snapEdges:true,smartSnap:true,giftOffset:[0,0],giftSpin:0,zoom:1,pan:[0,0],yaw:0,tilt:0,boxYaw:-.7,boxTilt:.85,showFinished:false};
let hingeMarked=false,drill=null,tourStep=-1,hoverGrip=null,edgeSide='near',cornerDepth=.35,spacePan=false,touchPoints=new Map();
let panels=G.makeSheet(state.A,state.B),past=[],future=[],folds=0,creases=0,hinge=null,animation=null,gesture=null,guideHint=null,guideActive=false,foldFrame=null,libraryFilter='All',librarySearch='',toastTimer=null;
const foldCanvas=$('#foldCanvas'),boxCanvas=$('#boxCanvas'),miniCanvas=$('#miniCanvas'),styleCanvas=$('#styleCanvas');
function msg(s){$('#toast').textContent=s;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2800)}
function fmt(v){return Number((v*(state.unit==='cm'?2.54:1)).toFixed(2)).toString()}
function num(v){return Number(v)/(state.unit==='cm'?2.54:1)}
function d(){let v=state.dims;if(state.shape==='sphere')return {L:v.D,W:v.D,H:v.D};if(state.shape==='cylinder'||state.shape==='bottle')return{L:v.D,W:v.D,H:v.H};return v}
function isRect(){return ['box','cube','book','bag'].includes(state.shape)}
function selected(){return methods[state.tech]}
function cut(){
 let {L,W,H}=d(),o=state.overlap,shape=state.shape,k=state.tech;
 if(shape==='sphere'){let D=L;return {A:Math.PI*D/2+D+2*o+4,B:Math.PI*D/2+D+2*o+4,label:'Gathered sphere estimate; dry-fit top coverage.'}}
 if(shape==='bottle')return {A:H+L/2+5+o,B:Math.PI*L+o,label:'Body circumference plus neck and base allowance; dry-fit.'}
 if(shape==='cylinder'){if(k===12)return {A:H+8,B:Math.PI*L+o,label:'Candy wrap: 4 in excess at each end.'};return {A:H+L+o,B:Math.PI*L+o,label:'Cylinder: height + diameter, circumference + overlap.'}}
 if(shape==='bag'||k===14||k===15)return {A:H+W+4+(k===15?3:0),B:2*(L+W)+o+1,label:'Bag tube and diamond base estimate; check clearance.'}
 if(k===1)return {A:2*L+3*H+Math.max(0,o-1),B:2*W+2*H+Math.max(0,o-1),label:'Japanese diagonal starting estimate; dry-fit before cutting.'}
 if(k===2){let a=((L+W)/2+H+o)*Math.SQRT2;return {A:a,B:a,label:'Square sheet turned 45°. Covers every corner plus your overlap.'}}
 if(k===3)return {A:L+2*H+L*.7+o,B:2*(W+H)+o,label:'Kimono: extra upper panel and diagonal wings; dry-fit.'}
 if(k===4||k===5)return {A:L+H+o,B:2*(W+H)+o+(k===4?5:6),label:'Traditional wrap plus allowance for ½-in pleats.'}
 if(k===9)return {A:L+H/2+7+o,B:2*(W+H)+o,label:'Fan-top allowance; stand the tall face upright.'}
 if(k===16)return {A:2*(L+H)+o,B:W+2*H+2,label:'Flat envelope estimate; test side and top overlap.'}
 if(k===18){let side=(3*Math.max(L,W)+2*H)/Math.SQRT2+o;return {A:side,B:side,label:'Square fabric starting size; test knot tails.'}}
 return {A:L+H+o,B:2*(W+H)+o,label:'Traditional seam + end allowances; dry-fit.'}
}
function target(){
 let {L,W,H}=d(),yaw=0,cx=0,cy=0;
 if(state.tech===1&&isRect()){yaw=-Math.PI/4;let rx=(L+W)/Math.SQRT2/2; cx=G.clamp(-state.A/2+rx+state.A*.14,-state.A/3,state.A/3);cy=state.B/2-rx+.10}
 return {L,W,H,cx:cx+state.giftOffset[0],cy:cy+state.giftOffset[1],yaw:yaw+state.giftSpin};
}
function targetInside(p){if(!state.contact)return false;let {L,W,H,cx,cy,yaw}=target(),x=p[0]-cx,y=p[1]-cy,z=p[2],xx=x*Math.cos(yaw)+y*Math.sin(yaw),yy=-x*Math.sin(yaw)+y*Math.cos(yaw);let e=.035;if(state.shape==='sphere'){let r=L/2;return Math.hypot(xx,yy,z-r)<r-e}if(z<e||z>H-e)return false;if(state.shape==='cylinder')return Math.hypot(xx,yy)<L/2-e;if(state.shape==='bottle'){let r=profileBottle(z,H,L,state.dims.N);return Math.hypot(xx,yy)<r-e}return Math.abs(xx)<L/2-e&&Math.abs(yy)<W/2-e}
function profileBottle(z,H,D,N){let t=z/H;return t<.62?D/2:t<.82?D/2+(N/2-D/2)*(t-.62)/.2:N/2}
function snapshot(){return {ends:structuredClone(ends),edgeSide,panels:structuredClone(panels),folds,creases,giftOffset:[...state.giftOffset],giftSpin:state.giftSpin}}
function saveHistory(before=snapshot()){past.push(before);if(past.length>40)past.shift();future=[]}
function historyLoad(s){cancelAnimationFrame(endFrame);endTween=null;ends=s.ends||null;edgeSide=s.edgeSide||"near";if(ends){simple=true;state.yaw=target().yaw+(ends.side?1:-1)*1.29;state.tilt=1.19}panels=s.panels;folds=s.folds;creases=s.creases;state.giftOffset=s.giftOffset||[0,0];state.giftSpin=s.giftSpin||0;gesture=null;hinge=null;hingeMarked=false;animation=null;guideActive=false;if(drill)drill.done=false;renderStatus();pointerHint();drawAll()}
function undo(){if(animation||endTween||!past.length)return;future.push(snapshot());historyLoad(past.pop());if(!guided())msg('Undone')}
function redo(){if(animation||endTween||!future.length)return;past.push(snapshot());historyLoad(future.pop());msg('Redone')}
function resetSheet(notify=false){cancelAnimationFrame(endFrame);ends=endTween=null;gesture=null;touchPoints.clear();hoverGrip=null;drill=null;$('#clearTarget').hidden=true;$('#drillButton').textContent='Practice target';$('#dragReadout').hidden=true;animation=null;panels=G.makeSheet(state.A,state.B);past=[];future=[];folds=0;creases=0;hinge=null;hingeMarked=false;guideActive=false;state.pan=[0,0];state.zoom=1;edgeSide='near';state.yaw=state.tech===0?-.34:0;state.tilt=state.tech===0?.78:0;renderStatus();drawAll();if(notify)msg('Fresh sheet ready')}
function refreshDimensions(reset=true){if(state.auto&&reset){let c=cut(),grid=state.unit==='cm'?.5/2.54:.25,up=v=>Math.max(1,Math.ceil(v/grid-1e-6)*grid);state.A=up(c.A);state.B=up(c.B)}$('#paperA').value=fmt(state.A);$('#paperB').value=fmt(state.B);$('#paperA').disabled=state.auto;$('#paperB').disabled=state.auto;$('#rollWidth').value=fmt(state.roll);$('#overlap').value=fmt(state.overlap);
 let c=cut(),fit=Math.min(state.A,state.B)<=state.roll;$('#cutInfo').innerHTML='<strong>'+fmt(state.A)+' × '+fmt(state.B)+' '+state.unit+'</strong>'+esc(state.auto?c.label:'Custom sheet size. Confirm actual coverage.');$('#rollInfo').textContent=fit?'Fits across '+fmt(state.roll)+' '+state.unit+' roll (rotate cut layout if needed).':'Too wide for this roll. Join '+Math.ceil((Math.min(state.A,state.B)-state.overlap)/Math.max(.5,state.roll-state.overlap))+' or more panels.';
 let v=d();$('#dimensionsLabel').textContent=typeNames[state.shape]+' '+fmt(v.L)+' × '+fmt(v.W)+' × '+fmt(v.H)+' '+state.unit;$('#jumpSetup').textContent=typeNames[state.shape]+' '+(isRect()?[v.L,v.W,v.H]:Object.values(state.dims)).map(fmt).join(' × ')+' '+state.unit+' · cut '+fmt(state.A)+' × '+fmt(state.B);const plan={0:'classic',2:'diamond',3:'kimono',4:'pleat',17:'join'}[state.tech];$('#printPlan').hidden=!isRect()||!plan;$('#printPlan').href='../quick/?'+new URLSearchParams({l:fmt(v.L),w:fmt(v.W),h:fmt(v.H),roll:fmt(state.roll),extra:fmt(state.overlap),unit:state.unit,method:plan||'classic'});$('#sheetLabel').textContent='Paper '+fmt(state.A)+' × '+fmt(state.B)+' '+state.unit;
 let ribbon=2*v.L+2*v.W+4*v.H+24;$('#ribbonEstimate').innerHTML='<strong>Approx. '+fmt(ribbon)+' '+state.unit+' of ribbon</strong>Cross-wrap with a 24 in bow allowance; actual length depends on shape.';
 if(reset)resetSheet();else drawAll();
}
function renderDims(){let fields=Object.keys(state.dims);$('#dimensions').innerHTML=fields.map(k=>'<div class="dim-row"><label for="dim-'+k+'">'+({L:'Length',W:'Width',H:'Height',D:'Diameter',N:'Neck diameter'}[k])+'</label><input id="dim-'+k+'" data-dim="'+k+'" type="number" min=".1" max="250" step=".25" value="'+fmt(state.dims[k])+'"></div>').join('');$$('[data-dim]').forEach(e=>e.addEventListener('change',()=>{let k=e.dataset.dim,v=num(e.value);if(!Number.isFinite(v)||v<=0){e.value=fmt(state.dims[k]);return}state.dims[k]=G.clamp(v,.1,100);if(state.shape==='cube'&&['L','W','H'].includes(k))state.dims.L=state.dims.W=state.dims.H=state.dims[k];if(state.shape==='bottle')state.dims.N=Math.min(state.dims.N,state.dims.D);renderDims();refreshDimensions();msg('Gift and paper resized')}))}
function setShape(shape,pickMethod=true){state.auto=true;$('#autoPaper').checked=true;state.giftOffset=[0,0];state.giftSpin=0;state.shape=shape;state.dims={...presetDims[shape]};if(pickMethod&&state.mode==='guided'){state.tech=shapeMethod[shape];state.step=0;state.showFinished=false;$('#techniqueSelect').value=state.tech}$$('[data-shape]').forEach(b=>b.classList.toggle('active',b.dataset.shape===shape));renderDims();refreshDimensions();syncGuided();renderGuide();msg(typeNames[shape]+' selected')}
function setTech(i,autoShape=true){state.auto=true;$('#autoPaper').checked=true;state.giftOffset=[0,0];state.giftSpin=0;state.tech=i;state.step=0;state.showFinished=false;$('#techniqueSelect').value=i;if(autoShape){let shape= i===11||i===12?'cylinder':i===13?'bottle':i===19?'sphere':i===14||i===15?'bag':null;if(shape&&state.shape!==shape){state.shape=shape;state.dims={...presetDims[shape]};$$('[data-shape]').forEach(b=>b.classList.toggle('active',b.dataset.shape===shape));renderDims()}else if(!shape&&(!isRect()||state.shape==='bag')){state.shape='box';state.dims={...presetDims.box};$$('[data-shape]').forEach(b=>b.classList.toggle('active',b.dataset.shape==='box'));renderDims()}}
 state.contact= ![4,5,6,7,8,10,14,15,16,18].includes(i);$('#contactMode').checked=state.contact;state.angle=state.contact?90:180;$('#foldAngle').value=state.angle;$('#angleReadout').textContent=state.angle+'°';refreshDimensions();syncGuided();renderGuide();
}
function setMode(m){
 const from=state.mode;state.mode=m;$$('[data-mode]').forEach(b=>{b.classList.toggle('active',b.dataset.mode===m);b.setAttribute('aria-pressed',b.dataset.mode===m)});$('#guideLine').textContent='Center crease';guideActive=false;stopPlaying();
 if(m==='guided'){setTool('grab');state.contact=true;$('#contactMode').checked=true;if(from==='free'&&(folds||creases||state.giftOffset.some(Boolean)||state.giftSpin)){state.giftOffset=[0,0];state.giftSpin=0;resetSheet();msg('Fresh sheet for guided practice')}}
 else if(ends)exitEnds();
 syncGuided();renderGuide();renderStatus();drawAll()
}
function setView(v){state.view=v;syncGuided();refreshEasy();guideLive();$$('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===v));$('#foldControls').hidden=v!=='paper';$('#grabOptions').hidden=v!=='paper'||state.tool!=='grab';$('#edgeWorkbench').hidden=v!=='paper'||!isRect();$('#cornerOptions').hidden=v!=='paper'||state.tool!=='corner';$('#viewActions').hidden=false;$('#giftCenter').hidden=v!=='paper';$('#dragReadout').hidden=true;$('#geometryOptions').hidden=v!=='paper';$('#creaseOptions').hidden=v!=='paper';$('#boxOptions').hidden=v!=='box';$('#togglePreview').hidden=v!=='paper';$('#canvasLabel').innerHTML='<span class="dot"></span> '+(v==='paper'?'GRAB & FOLD':'3D GIFT');$('#layerCount').hidden=v!=='paper';$('#workspaceTitle').textContent=v==='paper'?'Paper workspace':'Gift visualization';$('#workspaceSub').textContent=v==='paper'?'Grab, fold, draw creases, and move the gift.':'Drag to orbit the gift; adjust dimensions in Gift setup.';syncGuided();if(v==='paper')pointerHint();else $('#canvasHint').textContent='Drag to turn the gift.';drawAll()}
function renderGuide(){let m=selected(),n=m.steps.length,idx=state.step,completed=idx>=n;let progress=completed?n:idx;
 $('#guideContent').innerHTML='<div class="guide-meta"><span class="difficulty '+(m.level.includes('Advanced')||m.level.includes('advanced')?'advanced':'')+'">'+esc(m.level)+'</span><span class="best">Technique '+(state.tech+1)+' / 20</span></div><div class="guide-title">'+esc(m.name)+'</div><div class="guide-small"><strong>Best for:</strong> '+esc(m.best)+'</div>'+(state.mode==='guided'?'':'<div class="progress-head"><span>'+ (completed?'Completed':'Step '+(idx+1)+' of '+n)+'</span><span>'+Math.round(progress/n*100)+'%</span></div><div class="progress-segs" style="grid-template-columns:repeat('+n+',1fr)">'+m.steps.map((_,i)=>'<button data-jump="'+i+'" title="Step '+(i+1)+'" class="'+(i<idx?'done':i===idx?'current':'')+'"></button>').join('')+'</div><div class="step-card"><div class="step-kicker">'+(completed?'LAST STEP DONE':'READ ALONG')+'</div><p>'+esc(completed?m.check:m.steps[idx])+'</p></div>')+'<img class="fold-figure" src="figures/'+m.diagram+'.png" alt="'+esc(m.labels.join(', '))+'"><div class="guide-figure-note">Three-stage diagram • consult steps for the full sequence</div>';
 $('#guideReference').innerHTML='<details class="guide-details"><summary>Setup, cut size & finish</summary><div class="guide-small"><strong>Starting position:</strong> '+esc(m.setup)+'</div><div class="guide-small"><strong>Cut size:</strong> '+esc(m.cut)+'</div><div class="guide-small"><strong>Finish:</strong> '+esc(m.style)+'</div></details>';
 $('#stepList').innerHTML='<ol>'+m.steps.map((s,i)=>'<li class="'+(i===idx?'current':'')+'">'+esc(s)+'</li>').join('')+'</ol><p class="guide-small"><strong>Check:</strong> '+esc(m.check)+'</p>'+(m.url?'<a target="_blank" rel="noopener" href="'+esc(m.url)+'">'+esc(m.source)+'</a>':'')+(m.url2?'<br><a target="_blank" rel="noopener" href="'+esc(m.url2)+'">'+esc(m.source2)+'</a>':'');
 $('.guide-panel .guide-nav').hidden=state.mode==='guided';if(innerWidth>970)$('#allSteps').open=state.mode==='guided';$('#prevStep').disabled=idx<=0;$('#nextStep').textContent=completed?'Start over':idx===n-1?'Finish':'Next step';$$('[data-jump]').forEach(b=>b.onclick=()=>gotoStep(Number(b.dataset.jump)));drawAll()
}
function gotoStep(i){state.step=G.clamp(i,0,selected().steps.length);if(state.step===selected().steps.length)state.showFinished=true;else state.showFinished=false;guideActive=false;hinge=null;renderGuide();renderStatus();if(state.page==='library')renderLibrary()}
function nextStep(){if(state.step>=selected().steps.length){state.step=0;state.showFinished=false;resetSheet();renderGuide()}else gotoStep(state.step+1)}
function activatePage(page){state.page=page;$$('.navtab').forEach(b=>b.classList.toggle('active',b.dataset.page===page));['studio','library','style'].forEach(s=>$('#'+s+'-page').hidden=s!==page);if(page==='library')renderLibrary();if(page==='style'){renderPalettes();refreshDimensions(false)}requestAnimationFrame(drawAll)}
function practice(i){setTech(i);setMode('guided');activatePage('studio');window.scrollTo({top:0,behavior:'smooth'})}
function renderQuick(){let items=[3,4,7,11];$('#quickCards').innerHTML=items.map(i=>'<button class="quick-card" data-practice="'+i+'"><img src="figures/'+methods[i].diagram+'.png" alt="'+esc(methods[i].name)+' diagram"><h3>'+esc(methods[i].name)+'</h3><small>'+esc(methods[i].level)+' • '+esc(methods[i].best)+'</small></button>').join('');$$('#quickCards [data-practice]').forEach(b=>b.onclick=()=>practice(Number(b.dataset.practice)))}
function renderLibrary(){let filtered=methods.map((m,i)=>({m,i})).filter(({m,i})=>(libraryFilter==='All'||libraryFilter==='Completed'&&saved[i]||category[i]===libraryFilter)&&[m.name,m.best,m.level].join(' ').toLowerCase().includes(librarySearch.toLowerCase()));$('#libraryCards').innerHTML=filtered.length?filtered.map(({m,i})=>'<article class="tech-card"><img src="figures/'+m.diagram+'.png" alt="'+esc(m.labels.join(', '))+'"><div class="card-body"><span class="difficulty '+(m.level.toLowerCase().includes('advanced')?'advanced':'')+'">'+esc(m.level)+'</span>'+(saved[i]?'<span class="difficulty"> ✓ Completed</span>':'')+'<h3>'+esc(m.name)+'</h3><p>'+esc(m.best)+'</p><div class="card-actions"><button class="button outline" data-details="'+i+'">View guide</button><button class="button primary" data-practice="'+i+'">Practice</button></div></div></article>').join(''):'<div class="empty">No techniques match this filter.</div>';$$('#libraryCards [data-practice]').forEach(b=>b.onclick=()=>practice(+b.dataset.practice));$$('[data-details]').forEach(b=>b.onclick=()=>openDetails(+b.dataset.details))}
function openDetails(i){let m=methods[i];$('#detailTitle').textContent=m.name;$('#detailBody').innerHTML='<p><strong>Best for:</strong> '+esc(m.best)+'</p><p><strong>Cut size:</strong> '+esc(m.cut)+'</p><img src="figures/'+m.diagram+'.png" alt="'+esc(m.labels.join(', '))+'"><p><strong>Starting position:</strong> '+esc(m.setup)+'</p><ol>'+m.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol><p><strong>Check:</strong> '+esc(m.check)+'</p><p><strong>Suggested finish:</strong> '+esc(m.style)+'</p>'+(m.url?'<p><a href="'+esc(m.url)+'" target="_blank" rel="noopener">'+esc(m.source)+'</a></p>':'')+'<button class="button primary" id="modalPractice">Practice this technique</button>';$('#detailDialog').showModal();$('#modalPractice').onclick=()=>{$('#detailDialog').close();practice(i)}}
function renderSwatches(){$('#paperSwatches').innerHTML=swatches.map(c=>'<button aria-label="Choose '+c+'" title="'+c+'" style="background:'+c+'" class="swatch '+(state.paperColor===c?'active':'')+'" data-color="'+c+'"></button>').join('');$$('[data-color]').forEach(b=>b.onclick=()=>{state.paperColor=b.dataset.color;$('#customPaper').value=state.paperColor;renderSwatches();drawAll()})}
function renderPalettes(){$('#palettes').innerHTML=palette.map(([name,p,r,fold],i)=>'<button class="palette '+(state.paperColor===p&&state.ribbonColor===r?'active':'')+'" data-palette="'+i+'"><div class="palette-colors"><span style="background:'+p+'"></span><span style="background:'+r+'"></span></div><strong>'+name+'</strong><small>'+fold+'</small></button>').join('');$$('[data-palette]').forEach(b=>b.onclick=()=>{let x=palette[+b.dataset.palette];state.paperColor=x[1];state.ribbonColor=x[2];$('#customPaper').value=x[1];$('#customRibbon').value=x[2];renderPalettes();renderSwatches();drawAll();msg(x[0]+' applied')})}
// Canvas rendering: both views use the same orthographic 3D camera math.
const fitCanvas=(c)=>{const rect=c.getBoundingClientRect();if(!rect.width||!rect.height)return null;const ratio=Math.min(devicePixelRatio||1,2),w=Math.round(rect.width*ratio),h=Math.round(rect.height*ratio);if(c.width!==w||c.height!==h){c.width=w;c.height=h}const ctx=c.getContext('2d');ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,rect.width,rect.height);return {ctx,w:rect.width,h:rect.height}};
const hexRGB=c=>{let x=c.replace('#','');return [parseInt(x.slice(0,2),16),parseInt(x.slice(2,4),16),parseInt(x.slice(4,6),16)]};
function shade(c,f){return '#'+hexRGB(c).map(v=>Math.round(G.clamp(v*f,0,255)).toString(16).padStart(2,'0')).join('')}
function rgba(c,a){return 'rgba('+hexRGB(c).join(',')+','+a+')'}
const tiles=new Map();
function tile(base){
 const key=state.pattern+base;if(tiles.has(key))return tiles.get(key);if(tiles.size>80)tiles.clear();
 const c=document.createElement('canvas');c.width=c.height=64;const p=c.getContext('2d'),light=hexRGB(base).reduce((a,b)=>a+b,0)>520,ink=light?'rgba(40,58,48,':'rgba(255,255,255,';p.scale(2,2);p.fillStyle=base;p.fillRect(0,0,32,32);p.strokeStyle=ink+'.26)';p.fillStyle=ink+'.34)';
 if(state.pattern==='stripe'){p.lineWidth=2.4;for(let i=-32;i<=64;i+=8){p.beginPath();p.moveTo(i,0);p.lineTo(i+32,32);p.stroke()}}
 if(state.pattern==='dot')for(let [x,y] of [[8,8],[24,24]]){p.beginPath();p.arc(x,y,2.6,0,Math.PI*2);p.fill()}
 if(state.pattern==='grid'){p.lineWidth=1.2;p.beginPath();for(let i of [0,16,32]){p.moveTo(i,0);p.lineTo(i,32);p.moveTo(0,i);p.lineTo(32,i)}p.moveTo(0,0);p.lineTo(32,32);p.moveTo(32,0);p.lineTo(0,32);p.stroke()}
 if(state.pattern==='kraft')for(let i=0;i<44;i++){p.strokeStyle=i%2?'rgba(255,255,255,.17)':'rgba(50,30,12,.15)';p.lineWidth=.7;p.beginPath();p.moveTo((i*17)%29+1,(i*13)%30+1);p.lineTo((i*17)%29+3+(i%3),(i*13)%30+2);p.stroke()}
 tiles.set(key,c);return c
}
// Printed side for one flat face. The pattern is mapped through the face's own
// sheet coordinates, so it turns and tilts with the paper.
function printed(ctx,pts,project,color,uv=null){
 if(state.pattern==='solid')return color;
 const o=pts[0];let q=null;
 if(!uv){const n=G.normal(pts),u=G.unit(G.sub(pts[1],o)),v=G.cross(n,u);uv=pts.map(p=>{const e=G.sub(p,o);return [G.dot(e,u),G.dot(e,v)]})}
 for(let i=1;i<pts.length-1&&!q;i++){const a=[uv[i][0]-uv[0][0],uv[i][1]-uv[0][1]],b=[uv[i+1][0]-uv[0][0],uv[i+1][1]-uv[0][1]],det=a[0]*b[1]-a[1]*b[0];if(Math.abs(det)>1e-4)q={i,a,b,det}}
 if(!q)return color;
 const O=project(o),P=project(pts[q.i]),Q=project(pts[q.i+1]),k=1/40,col=j=>[(P[j]-O[j]),(Q[j]-O[j])];
 const ux=(j)=>(col(j)[0]*q.b[1]-col(j)[1]*q.a[1])/q.det,vx=(j)=>(col(j)[1]*q.a[0]-col(j)[0]*q.b[0])/q.det;
 const pattern=ctx.createPattern(tile(color),'repeat');if(!pattern)return color;
 pattern.setTransform(new DOMMatrix([ux(0)*k,ux(1)*k,vx(0)*k,vx(1)*k,O[0]-ux(0)*uv[0][0]-vx(0)*uv[0][1],O[1]-ux(1)*uv[0][0]-vx(1)*uv[0][1]]));
 return pattern
}
const INSIDE='#f1ecdd';
function path(ctx,pts,close=true){ctx.beginPath();if(!pts.length)return;ctx.moveTo(pts[0][0],pts[0][1]);pts.slice(1).forEach(v=>ctx.lineTo(v[0],v[1]));if(close)ctx.closePath()}
function text(ctx,s,x,y,{color='#697c70',size=11,align='center',bold=false}={}){ctx.fillStyle=color;ctx.font=(bold?'600 ':'')+size+'px system-ui,sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y)}
function drawArrow(ctx,a,b,color='#c99146'){let dx=b[0]-a[0],dy=b[1]-a[1],ang=Math.atan2(dy,dx);ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=1.6;path(ctx,[a,b],false);ctx.stroke();let pts=[b,[b[0]-8*Math.cos(ang-.5),b[1]-8*Math.sin(ang-.5)],[b[0]-8*Math.cos(ang+.5),b[1]-8*Math.sin(ang+.5)]];path(ctx,pts);ctx.fill()}
function worldFit(w,h){
 // Guided view turns freely, so fit the sheet's diagonal: nothing clips at any angle.
 if(guided()){const r=Math.hypot(state.A,state.B),H=d().H;return Math.max(1.5,Math.min((w-28)/r,(h-(w<620?70:60))/(r*Math.cos(state.tilt)+H*Math.sin(state.tilt)))*state.zoom)}
 const base=Math.min((w-68)/Math.max(1,state.A),(h-105)/Math.max(1,state.B));return Math.max(1.5,base*state.zoom)}
let frame=null;
function frameFor(canvas,w,h){let scale=worldFit(w,h),cam=G.camera(state.yaw,state.tilt),cx=w/2+state.pan[0],cy=h/2+state.pan[1]+(guided()&&!ends?12:0);return {cam,scale,cx,cy,w,h,project:v=>G.project(v,cam,scale,cx,cy),unproject:(x,y,p,n)=>G.unproject(x,y,cam,scale,cx,cy,p,n)}}
function drawGrid(ctx,w,h,F){let bg=ctx.createRadialGradient(w*.45,h*.38,0,w*.5,h*.5,Math.max(w,h)*.72);bg.addColorStop(0,'#fffef7');bg.addColorStop(1,'#dee7df');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);ctx.strokeStyle='rgba(98,125,102,.10)';ctx.lineWidth=1;let interval=F.scale*(state.unit==='cm'?2/2.54:1);while(interval<13)interval*=2;let gx=F.cx%interval,gy=F.cy%interval;ctx.beginPath();for(let x=gx;x<w;x+=interval){ctx.moveTo(x,0);ctx.lineTo(x,h)}for(let y=gy;y<h;y+=interval){ctx.moveTo(0,y);ctx.lineTo(w,y)}ctx.stroke();ctx.strokeStyle='rgba(97,123,101,.35)';ctx.setLineDash([3,4]);path(ctx,[[F.cx,0],[F.cx,h]],false);ctx.stroke();path(ctx,[[0,F.cy],[w,F.cy]],false);ctx.stroke();ctx.setLineDash([])}
function localBox(v,t){let [x,y,z]=v;return[t.cx+x*Math.cos(t.yaw)-y*Math.sin(t.yaw),t.cy+x*Math.sin(t.yaw)+y*Math.cos(t.yaw),z]}
function surfaceFaces(t,shape,color,options={}){
 let {L,W,H}=t,faces=[],center=[t.cx,t.cy,0],wrapped=options.wrapped??1,ribbon=options.ribbon??false,detail=options.detail??false;
 function face(v,col,role='gift'){faces.push({points:v.map(p=>localBox(p,t)),color:col,role})}
 if(['box','cube','book','bag'].includes(shape)){
  let x=L/2,y=W/2,z=H;
  const sides=[
   [[-x,-y,0],[x,-y,0],[x,-y,z],[-x,-y,z]],
   [[x,-y,0],[x,y,0],[x,y,z],[x,-y,z]],
   [[x,y,0],[-x,y,0],[-x,y,z],[x,y,z]],
   [[-x,y,0],[-x,-y,0],[-x,-y,z],[-x,y,z]],
   [[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]]
  ];
  sides.forEach((v,i)=>face(v,wrapped>=1||i<Math.floor(wrapped*5)?color:'#c9bba2',i===4?'top':'gift'));
  if(ribbon&&wrapped>=.9&&state.ribbonStyle!=='none'){
   let b=Math.min(state.ribbonWidth/2,Math.min(x,y)*.8),off=state.ribbonStyle==='offset'?x*.48:0;
   if(state.ribbonStyle==='cord')b=Math.min(b,.065);
   face([[off-b,-y,z+.025],[off+b,-y,z+.025],[off+b,y,z+.025],[off-b,y,z+.025]],state.ribbonColor,'ribbon');
   face([[off-b,y+.025,0],[off+b,y+.025,0],[off+b,y+.025,z],[off-b,y+.025,z]],state.ribbonColor,'ribbon');
   face([[off-b,-y-.025,0],[off+b,-y-.025,0],[off+b,-y-.025,z],[off-b,-y-.025,z]],state.ribbonColor,'ribbon');
   if(state.ribbonStyle==='cross'||state.ribbonStyle==='cord'){
    face([[-x,-b,z+.035],[x,-b,z+.035],[x,b,z+.035],[-x,b,z+.035]],state.ribbonColor,'ribbon');
    face([[x+.025,-b,0],[x+.025,b,0],[x+.025,b,z],[x+.025,-b,z]],state.ribbonColor,'ribbon');
    face([[-x-.025,-b,0],[-x-.025,b,0],[-x-.025,b,z],[-x-.025,-b,z]],state.ribbonColor,'ribbon')
   }
   if(detail&&state.ribbonStyle!=='cord'){
     let bx=off,by=state.ribbonStyle==='offset'?y*.36:0,r0=Math.min(L,W)*.3,loopW=Math.max(b*1.5,r0*.42);
     for(let sign of [-1,1]){let loop=[];for(let j=0;j<=12;j++){let a=2*Math.PI*j/12;loop.push([bx+sign*r0*(1-Math.cos(a))*.65,by+Math.sin(a)*loopW,z+.05+.35*r0*Math.sin(a)**2])}face(loop,state.ribbonColor,'bow')}
     face([[bx-b/2,by-b/2,z+.11],[bx+b/2,by-b/2,z+.11],[bx+b/2,by+b/2,z+.11],[bx-b/2,by+b/2,z+.11]],state.ribbonColor,'bow')
   }
  }
 }else{
  let profile=[],nZ=state.shape==='sphere'?18:state.shape==='bottle'?14:2;
  for(let j=0;j<=nZ;j++){let z=H*j/nZ,r=state.shape==='sphere'?Math.sqrt(Math.max(0,(L/2)**2-(z-L/2)**2)):state.shape==='bottle'?profileBottle(z,H,L,state.dims.N):L/2;profile.push([r,z])}
  let N=40;
  for(let j=0;j<profile.length-1;j++)for(let i=0;i<N;i++){let a=i*2*Math.PI/N,b=(i+1)*2*Math.PI/N,[r1,z1]=profile[j],[r2,z2]=profile[j+1];let k=wrapped>=1||i<N*wrapped?color:'#c9bba2';face([[r1*Math.cos(a),r1*Math.sin(a),z1],[r1*Math.cos(b),r1*Math.sin(b),z1],[r2*Math.cos(b),r2*Math.sin(b),z2],[r2*Math.cos(a),r2*Math.sin(a),z2]],k,'curve')}
  if(state.shape!=='sphere'){let [r,z]=profile.at(-1);face(Array.from({length:N},(_,i)=>[r*Math.cos(2*Math.PI*i/N),r*Math.sin(2*Math.PI*i/N),z]),wrapped>=.95?color:'#c9bba2','roundtop')}
  if(ribbon&&wrapped>=.9&&state.ribbonStyle!=='none'){
   let z0=state.shape==='bottle'?H*.86:H*.53,b=Math.min(state.ribbonWidth/2,H*.08),radius=z=>state.shape==='sphere'?Math.sqrt(Math.max(0,(L/2)**2-(z-L/2)**2)):state.shape==='bottle'?profileBottle(z,H,L,state.dims.N):L/2;
   for(let i=0;i<N;i++){let a=i*2*Math.PI/N,c=(i+1)*2*Math.PI/N;let z1=z0-b,z2=z0+b,r1=radius(z1)+.015,r2=radius(z2)+.015;face([[r1*Math.cos(a),r1*Math.sin(a),z1],[r1*Math.cos(c),r1*Math.sin(c),z1],[r2*Math.cos(c),r2*Math.sin(c),z2],[r2*Math.cos(a),r2*Math.sin(a),z2]],state.ribbonColor,'ribbon')}
  }
 }
 return faces;
}
const lighting=G.unit([-.5,-.4,1]);
function drawSurface(ctx,face,project,cam,opts={}){
 let ps=face.points.map(project),n=G.normal(face.points);
 let brightness=.67+.33*Math.abs(G.dot(n,lighting));let col=shade(face.color,brightness);path(ctx,ps);
 ctx.fillStyle=opts.opacity?rgba(col,opts.opacity):face.color===state.paperColor&&['top','gift'].includes(face.role)?printed(ctx,face.points,project,col):col;ctx.fill();if(face.role==='top'||face.role==='gift')satin(ctx,ps);if(face.role!=='curve'&&face.role!=='ribbon'){ctx.strokeStyle=opts.edge||'rgba(35,57,44,.24)';ctx.lineWidth=face.role==='bow'?.6:.8;ctx.stroke()}
}
function drawBoxFootprint(ctx,F){let t=target();let outline;if(isRect())outline=[[-t.L/2,-t.W/2,.012],[t.L/2,-t.W/2,.012],[t.L/2,t.W/2,.012],[-t.L/2,t.W/2,.012]].map(v=>localBox(v,t));else outline=Array.from({length:48},(_,i)=>localBox([t.L/2*Math.cos(i*Math.PI/24),t.L/2*Math.sin(i*Math.PI/24),.012],t));let ps=outline.map(F.project);path(ctx,ps);ctx.fillStyle='rgba(255,255,255,.09)';ctx.fill();ctx.strokeStyle='#e8c784';ctx.lineWidth=1.9;ctx.setLineDash([6,4]);ctx.stroke();ctx.setLineDash([]);const p=F.project([t.cx,t.cy,0]);const darker=false;text(ctx,typeNames[state.shape]+' footprint',p[0],p[1],{color:darker?'#fff4db':'#36594a',size:11,bold:true});text(ctx,fmt(t.L)+' × '+fmt(t.W)+' '+state.unit,p[0],p[1]+16,{color:darker?'#fff4db':'#36594a',size:10})}
function panelDraw(ctx,p,F,highlight=false){
 let ps=p.points.map(F.project),n=G.normal(p.points),front=G.dot(n,F.cam.eye)<0,bright=.84+.16*Math.abs(G.dot(n,lighting)),tone=shade(front?state.paperColor:INSIDE,bright);path(ctx,ps);ctx.fillStyle=front?printed(ctx,p.points,F.project,tone,p.uv):tone;ctx.save();ctx.shadowColor='rgba(22,42,34,.26)';ctx.shadowBlur=13;ctx.shadowOffsetY=6;ctx.fill();ctx.restore();satin(ctx,ps);ctx.strokeStyle=front?'#173d30':'#b0af9f';ctx.lineWidth=1.25;ctx.stroke();
 if(highlight){ctx.save();path(ctx,ps);ctx.fillStyle='rgba(229,183,95,.27)';ctx.fill();ctx.restore()}
 for(let m of p.marks){let v=m.map(F.project);ctx.strokeStyle=front?'rgba(242,231,194,.65)':'rgba(77,96,82,.55)';ctx.lineWidth=1.5;ctx.setLineDash([5,4]);path(ctx,v,false);ctx.stroke();ctx.setLineDash([])}
}
function drawMeasure(ctx,F){if(state.tilt>.25||Math.abs(Math.sin(state.yaw))>.03||state.zoom>1.9)return;let a=F.project([-state.A/2,-state.B/2,0]),b=F.project([state.A/2,-state.B/2,0]),c=F.project([-state.A/2,state.B/2,0]);let y=Math.max(a[1]-16,40),x=a[0]-15;ctx.strokeStyle='#7e9283';ctx.lineWidth=.8;path(ctx,[[a[0],y-3],[a[0],y+4]],false);ctx.stroke();path(ctx,[[b[0],y-3],[b[0],y+4]],false);ctx.stroke();path(ctx,[[a[0],y],[b[0],y]],false);ctx.stroke();ctx.fillStyle='#f1f2e9';ctx.fillRect((a[0]+b[0])/2-40,y-7,80,15);text(ctx,fmt(state.A)+' '+state.unit,(a[0]+b[0])/2,y,{size:11});path(ctx,[[x-3,a[1]],[x+4,a[1]]],false);ctx.stroke();path(ctx,[[x-3,c[1]],[x+4,c[1]]],false);ctx.stroke();path(ctx,[[x,a[1]],[x,c[1]]],false);ctx.stroke();ctx.save();ctx.translate(x,(a[1]+c[1])/2);ctx.rotate(-Math.PI/2);ctx.fillStyle='#f1f2e9';ctx.fillRect(-38,-8,76,16);text(ctx,fmt(state.B)+' '+state.unit,0,0,{size:11});ctx.restore()}
function drawFold(){
 let f=fitCanvas(foldCanvas);if(!f)return;let {ctx,w,h}=f,F=frameFor(foldCanvas,w,h);frame=F;drawGrid(ctx,w,h,F);if(ends){drawEnds(ctx,F);return}
 let live=gesture?.type==='grab'?gesture.preview:null;let activePanels=animation?[...animation.fixed,...G.rotatePanels(animation.moving,animation.h,animation.current)]:live?[...live.fixed,...G.rotatePanels(live.moving,live.h,live.theta)]:panels;
 // Outline the original paper so the moving panels can be compared to the blank.
 if(folds||animation||live){let old=G.makeSheet(state.A,state.B)[0].points.map(F.project);path(ctx,old);ctx.strokeStyle='rgba(93,118,100,.43)';ctx.lineWidth=1;ctx.setLineDash([5,5]);ctx.stroke();ctx.setLineDash([])}
 let sorted=activePanels.map((p,i)=>({p,i,depth:G.dot(G.center(p.points),F.cam.eye)})).sort((a,b)=>Math.abs(a.depth-b.depth)<1e-6?a.i-b.i:a.depth-b.depth);
 // Contact object is faint in top-down view; in an orbital view it appears as a translucent solid.
 let boxFaces=(state.contact||state.tool==='gift')?surfaceFaces(target(),state.shape,'#d5c4a0',{wrapped:0}):[];
 if(isRect())boxFaces=boxFaces.filter(p=>G.dot(G.normal(p.points),F.cam.eye)>0);
 let drawables=[...sorted.map(a=>({...a,type:'paper'})),...boxFaces.map((p,i)=>({p,i,depth:G.dot(G.center(p.points),F.cam.eye),type:'box'}))].sort((a,b)=>Math.abs(a.depth-b.depth)<1e-6?a.type===b.type?a.i-b.i:a.type==='box'?1:-1:a.depth-b.depth);
 if(isRect()&&state.contact){
 const t=target();
 const layer=it=>it.type==='box'?1:it.p.points.every(v=>Math.abs(v[2]-t.H)<.0001)?3:it.p.points.every(v=>Math.abs(v[2])<.0001)?0:it.depth>G.dot([t.cx,t.cy,t.H/2],F.cam.eye)?2:0;
 drawables.sort((a,b)=>layer(a)-layer(b));
 }
 for(let it of drawables){if(it.type==='box'){drawSurface(ctx,it.p,F.project,F.cam,{opacity:.98,edge:'rgba(98,99,66,.55)'})}else panelDraw(ctx,it.p,F)}
 if((state.contact||state.tool==='gift')&&state.tilt<=.16&&!folds&&!guided()){let t=target(),q=F.project([t.cx,t.cy,t.H]);text(ctx,typeNames[state.shape]+' · drag to move',q[0],q[1],{size:11,color:'#594f3d',bold:true})}else if(!state.contact&&state.tilt<=.16){ctx.save();ctx.globalAlpha=.42;drawBoxFootprint(ctx,F);ctx.restore()}
 if(hinge&&!animation&&!live&&!guided()){
  let spl=G.splitForFold(panels,hinge,state.side);
  if(!spl.error){for(let p of spl.moving){let ps=p.points.map(F.project);ctx.fillStyle='rgba(238,188,100,.26)';path(ctx,ps);ctx.fill();ctx.strokeStyle='#d6ab60';ctx.lineWidth=1.1;ctx.stroke()}}
  let line=[G.add(hinge.a,G.mul(hinge.u,-Math.max(state.A,state.B)*1.5)),G.add(hinge.a,G.mul(hinge.u,Math.max(state.A,state.B)*1.5))].map(F.project);ctx.setLineDash([8,5]);ctx.strokeStyle='#d9a14e';ctx.lineWidth=2.2;path(ctx,line,false);ctx.stroke();ctx.setLineDash([]);
  let a=F.project(hinge.a),b=F.project(hinge.b);for(let p of [a,b]){ctx.fillStyle='#fff';ctx.strokeStyle='#b9863c';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p[0],p[1],5,0,Math.PI*2);ctx.fill();ctx.stroke()}
  let mid=G.lerp(hinge.a,hinge.b,.5),tip=G.add(mid,G.mul(hinge.side,state.side*Math.min(state.A,state.B)*.13));drawArrow(ctx,F.project(tip),F.project(G.lerp(tip,mid,1.7)),'#c98b2e');
  // Ghost of the requested final position: real Rodrigues rotation, no committed mutation.
  if(!spl.error&&state.tilt>.18&&state.angle>0&&state.angle<180){let theta=state.side*(state.reverse?-1:1)*state.angle*Math.PI/180;for(let p of G.rotatePanels(spl.moving,hinge,theta)){path(ctx,p.points.map(F.project));ctx.fillStyle='rgba(219,170,80,.13)';ctx.fill();ctx.strokeStyle='#a77b3e';ctx.setLineDash([3,4]);ctx.stroke();ctx.setLineDash([])}}
 }
 if(gesture&&gesture.type==='draw'&&gesture.current){let plan=gesture.snap,line=[gesture.start,gesture.current];if(plan){let panel=panels.find(p=>p.id===plan.h.panelId),seg=panel?G.hingeSegment(panel.points,plan.h):null;line=(seg||[plan.h.a,plan.h.b]).map(F.project)}ctx.strokeStyle=plan&&plan.label!=='Free crease'?'#6ac6a1':'#d9a14e';ctx.lineWidth=2.7;ctx.setLineDash([6,4]);path(ctx,line,false);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#a67739';ctx.beginPath();ctx.arc(line[0][0],line[0][1],4,0,Math.PI*2);ctx.fill()}
 if(live&&!guided())drawLiveGrip(ctx,F,gesture,live);
 else if(['grab','corner'].includes(state.tool)&&!animation&&!guided())drawGrips(ctx,F);
 if(state.tool==='gift')drawGiftHandle(ctx,F);
 if(isRect()&&state.contact&&!animation&&!live&&!guided())drawEdgeHighlight(ctx,F);
 showQuick(ctx,F);if(drill)drawDrill(ctx,F);
 drawMeasure(ctx,F);
}
function drawPreview(c,mini=false,finished=false){
 let f=fitCanvas(c);if(!f)return;let {ctx,w,h}=f,t0=target(),t={...t0,cx:0,cy:0},cam=G.camera(mini?-.6:state.boxYaw,mini?.9:state.boxTilt),sc=Math.min(w/(Math.max(t.L,t.W)*1.65+t.H*.25),h/(t.H+Math.max(t.L,t.W)*.7+1))* (mini?.88:.8);if(!mini&&c===boxCanvas)sc*=state.zoom;
 let cx=w/2,cy=h*.58+t.H*sc*.04,proj=p=>G.project(p,cam,sc,cx,cy);ctx.fillStyle=mini?'#fffdf8':'#f2f2eb';ctx.fillRect(0,0,w,h);
 // Ground grid and contact shadow.
 if(!mini){ctx.save();ctx.strokeStyle='rgba(90,115,88,.15)';ctx.lineWidth=.75;let size=Math.max(t.L,t.W)*1.1;let tick=Math.max(1,Math.round(size/11));for(let x=-size;x<=size;x+=tick){path(ctx,[proj([x,-size,0]),proj([x,size,0])],false);ctx.stroke();path(ctx,[proj([-size,x,0]),proj([size,x,0])],false);ctx.stroke()}ctx.restore()}
 let shadow=proj([0,0,0]);ctx.save();ctx.fillStyle='rgba(37,55,44,.11)';ctx.beginPath();ctx.ellipse(shadow[0],shadow[1]+2,Math.max(11,t.L*sc*.55),Math.max(4,t.W*sc*.17),-.08,0,Math.PI*2);ctx.fill();ctx.restore();
 let progress=finished||state.showFinished||state.mode==='guided'?1:Math.max(.16,(state.step+1)/selected().steps.length);
 if(!mini&&c===boxCanvas&&progress<1){let a=Math.max(t.L*1.25,Math.min(state.A,t.L*2.7)),b=Math.max(t.W*1.25,Math.min(state.B,t.W*2.6)),sheet=[[-a/2,-b/2,-.025],[a/2,-b/2,-.025],[a/2,b/2,-.025],[-a/2,b/2,-.025]].map(proj);path(ctx,sheet);ctx.fillStyle=rgba(state.paperColor,.62);ctx.fill();ctx.strokeStyle='rgba(40,75,54,.5)';ctx.stroke()}
 let faces=surfaceFaces(t,state.shape,state.paperColor,{wrapped:mini||c===styleCanvas?1:progress,ribbon:mini||finished||progress>=.92,detail:!mini});
 // Back-facing faces of solid models are culled, then remaining polygons depth-sorted.
 let sorted=faces.map((p,i)=>({p,i,d:G.dot(G.center(p.points),cam.eye)})).sort((a,b)=>a.d-b.d||a.i-b.i);
 for(let item of sorted)drawSurface(ctx,item.p,proj,cam);
 // Decorative marks corresponding to the selected fold style.
 if((mini||c===styleCanvas||progress>=.9)&&isRect()&&[3,4,5,7,8].includes(state.tech)){
  let z=t.H+.055,x=t.L/2,y=t.W/2;ctx.strokeStyle=rgba('#e8d5a3',.78);ctx.lineWidth=mini?1:2;
  if([4,5].includes(state.tech))for(let i=0;i<5;i++){let xx=state.tech===4?-x*.5+i*x*.16:-x*.7+i*x*.35;path(ctx,[proj([xx,-y,z]),proj([xx,y,z])],false);ctx.stroke()}
  if(state.tech===3){for(let i=0;i<3;i++){let yy=-y*.85+i*y*.55;path(ctx,[proj([-x,yy,z]),proj([0,yy+y*.5,z]),proj([x,yy,z])],false);ctx.stroke()}}
  if(state.tech===7){let n=5;for(let i=0;i<n;i++){let d=i/n;path(ctx,[proj([-x,-y+2*y*d,z]),proj([x,-y+2*y*d,z])],false);ctx.stroke();path(ctx,[proj([-x+2*x*d,-y,z]),proj([-x+2*x*d,y,z])],false);ctx.stroke()}}
  if(state.tech===8){path(ctx,[proj([-x,y,z]),proj([x,-y,z])],false);ctx.lineWidth=mini?3:6;ctx.stroke()}
 }
 if(!mini&&c===boxCanvas){text(ctx,typeNames[state.shape].toUpperCase()+'  •  '+fmt(t.L)+' × '+fmt(t.W)+' × '+fmt(t.H)+' '+state.unit,w/2,31,{size:12,bold:true});if(state.mode!=='guided')text(ctx,progress>=1?'Finished wrap reference':'Schematic stage '+Math.min(state.step+1,selected().steps.length)+' / '+selected().steps.length,w/2,h-30,{size:12,bold:true})}
}
function drawAll(){if(state.page==='studio'){if(state.view==='paper'){if(diagram()){coach.redraw();return}drawFold();drawPreview(miniCanvas,true,true)}else drawPreview(boxCanvas)}else if(state.page==='style')drawPreview(styleCanvas,false,true)}
// A screen-space drag is projected onto the visible panel's plane, producing a true 3D crease hinge.
function planeAt(x,y){if(!frame)return {p:[0,0,0],n:[0,0,1]};let candidates=panels.map((p,i)=>({p,i,proj:p.points.map(frame.project),depth:G.dot(G.center(p.points),frame.cam.eye)})).sort((a,b)=>b.depth-a.depth||b.i-a.i);let hit=candidates.find(v=>G.inPolygon([x,y],v.proj));if(!hit)return {p:[0,0,0],n:[0,0,1]};let n=G.normal(hit.p.points);if(G.dot(n,frame.cam.eye)<0)n=G.mul(n,-1);return {p:hit.p.points[0],n,id:hit.p.id}}
function pointSegDistance(p,a,b){let dx=b[0]-a[0],dy=b[1]-a[1],t=G.clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dy)/Math.max(.00001,dx*dx+dy*dy),0,1);return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dy*t)}
function nearPaper(xy,dist=24){if(!frame)return false;return panels.some(p=>{let q=p.points.map(frame.project);return G.inPolygon(xy,q)||q.some((a,i)=>pointSegDistance(xy,a,q[(i+1)%q.length])<dist)})}
function creasePlanFromScreen(a,b,reference=null){
 if(!frame)return null;let plane=planeAt(...a);
 if(plane.id===undefined){let mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];plane=planeAt(...mid)}
 if(plane.id===undefined){let grip=findGrip(a,false)||findGrip(b,false);if(grip)plane={p:grip.p.points[0],n:grip.n,id:grip.p.id}}
 let x=frame.unproject(...a,plane.p,plane.n),y=frame.unproject(...b,plane.p,plane.n);if(!x||!y||G.len(G.sub(x,y))<.02)return null;
 let panel=panels.find(p=>p.id===plane.id),h={...G.makeHinge(x,y,plane.n),panelId:plane.id},label='Free crease',dir=null;
 if(!state.smartSnap)return {h,label,dir};
 // Nearby suggested hinges, existing marks, and actual box edges have priority.
 let candidates=[];if(reference&&(!panel||reference.panelId===undefined||reference.panelId===panel.id))candidates.push({h:reference,label:'Guide crease',dir:state.side});
 if(panel)for(let m of panel.marks)candidates.push({h:{...G.makeHinge(m[0],m[1],plane.n),panelId:panel.id},label:'Existing crease',dir:null});
 if(isRect()&&state.contact)for(let side of ['near','far','left','right'])for(let level of ['base','top']){let p=G.boxEdgePlan(panels,target(),side,level);if(!p.error&&p.h.panelId===plane.id)candidates.push({h:p.h,label:level==='base'?'Box base edge':'Box top edge',dir:p.dir})}
 let best=null,score=Infinity,mid=G.lerp(x,y,.5);
 for(let c of candidates){let parallel=Math.abs(G.dot(h.u,c.h.u)),err=Math.abs(G.sideOf(mid,c.h))*frame.scale;
  if(parallel>Math.cos(Math.PI/9)&&err<22&&err+(1-parallel)*50<score){best=c;score=err+(1-parallel)*50}}
 if(best)return best;
 if(panel){
  // Snap endpoints to nearby vertices and align within 12° of the local
  // panel's 0/45/90-degree directions; preserve deliberately oblique lines.
  const snapPoint=(v,screen)=>{let near=panel.points.map(w=>({w,d:Math.hypot(frame.project(w)[0]-screen[0],frame.project(w)[1]-screen[1])})).sort((a,b)=>a.d-b.d)[0];return near&&near.d<15?{v:near.w,snapped:true}:{v,snapped:false}};
  let sx=snapPoint(x,a),sy=snapPoint(y,b);x=sx.v;y=sy.v;if(G.len(G.sub(x,y))<.02)return null;
  let longest=panel.points.map((v,i)=>G.sub(panel.points[(i+1)%panel.points.length],v)).sort((a,b)=>G.len(b)-G.len(a))[0],u=G.unit(longest),v=G.unit(G.cross(plane.n,u)),delta=G.sub(y,x),angle=Math.atan2(G.dot(delta,v),G.dot(delta,u)),snap=Math.round(angle/(Math.PI/4))*(Math.PI/4);
  if(!(sx.snapped&&sy.snapped)&&Math.abs(angle-snap)<Math.PI/15){let aim=G.add(G.mul(u,Math.cos(snap)),G.mul(v,Math.sin(snap)));if(sx.snapped)y=G.add(x,G.mul(aim,G.len(delta)));else if(sy.snapped)x=G.sub(y,G.mul(aim,G.len(delta)));else{let center=G.lerp(x,y,.5),half=G.mul(aim,G.len(delta)/2);x=G.sub(center,half);y=G.add(center,half)}label='Snapped '+((Math.round(snap*180/Math.PI)%180+180)%180)+'°'}
  else if(sx.snapped||sy.snapped)label='Corner snap';
  h={...G.makeHinge(x,y,plane.n),panelId:plane.id};
 }
 return {h,label,dir}
}
function setHingeFromScreen(a,b,reference=null){
 let plan=creasePlanFromScreen(a,b,reference);if(!plan){msg('Orbit to face the panel and draw a longer crease.');return}
 hinge=plan.h;hingeMarked=plan.label==='Existing crease';guideActive=false;
 if(plan.label==='Box base edge'||plan.label==='Box top edge'){state.angle=90;$('#foldAngle').value=90;$('#angleReadout').textContent='90°'}
 if(plan.dir!==null){state.side=plan.dir;state.reverse=false;$('#reverseFold').checked=false;$('#foldSide').value=String(state.side)}
 renderStatus();drawAll();if(state.tool==='crease'){mark();setTool('grab');msg(plan.label+' · crease scored. Grab a flap to fold.')}else msg(plan.label+' ready: choose angle or grab the flap.')
}
function useGuide(){
 if(animation||ends)return;setView('paper');let t=target(),m=selected(),idx=Math.min(state.step,m.steps.length-1),A=state.A,B=state.B,angle=state.angle;
 // Initial wrap uses actual box-edge hinges. For subsequent folds, suggested lines
 // are drawn in the largest visible paper panel rather than teleporting geometry.
 let wrapping=state.contact&&isRect();
 if(wrapping&&state.tech===0){for(let side of ['near','far'])for(let level of ['base','top']){let plan=G.boxEdgePlan(panels,t,side,level);if(!plan.error){edgeSide=side;activateEdgePlan(plan,level,false);return}}}
 if(wrapping&&!folds){
  let side=idx%4,xy=[[[ -t.L/2,t.W/2,0],[t.L/2,t.W/2,0]],[[t.L/2,t.W/2,0],[t.L/2,-t.W/2,0]],[[t.L/2,-t.W/2,0],[-t.L/2,-t.W/2,0]],[[-t.L/2,-t.W/2,0],[-t.L/2,t.W/2,0]]][side];
  hinge=G.makeHinge(localBox(xy[0],t),localBox(xy[1],t),[0,0,1]);state.side=1;state.angle=90
 }else{
  let eligible=[...panels].sort((a,b)=>G.area(b.points)-G.area(a.points));let p=eligible[0],n=G.normal(p.points),cam=G.camera(state.yaw,state.tilt);if(G.dot(n,cam.eye)<0)n=G.mul(n,-1);
  let origin=G.center(p.points),u=G.unit(G.sub(p.points[1],p.points[0])),v=G.unit(G.cross(n,u)),low=selected().diagram;
  if(state.mode==='free'){hinge=G.makeHinge(G.sub(origin,G.mul(u,5)),G.add(origin,G.mul(u,5)),n)}
  else {let direction= ['kimono','diamond','sash','lattice','pocket'].includes(low)?G.unit(G.add(u,G.mul(v,idx%2?-.65:.65))): idx%2? v:u;let shift=state.tech===4||state.tech===5?Math.min(A,B)*.12*(idx%3-1):0;let point=G.add(origin,G.mul(G.cross(n,direction),shift));hinge=G.makeHinge(G.sub(point,G.mul(direction,Math.max(A,B))),G.add(point,G.mul(direction,Math.max(A,B))),n)}
  hinge.panelId=p.id;state.side=1;state.angle=state.contact?90:180;
 }
 guideActive=true;hingeMarked=false;setTool('grab');$('#foldSide').value=String(state.side);$('#foldAngle').value=state.angle;$('#angleReadout').textContent=state.angle+'°';renderStatus();drawAll();msg('Suggested crease placed: adjust angle, side or draw your own.')
}
function renderStatus(){let t=target();renderEdgeControls();guideLive();$('#giftPosition').textContent='Gift: '+Math.round(t.yaw*180/Math.PI)+'° · '+fmt(t.cx)+', '+fmt(t.cy)+' '+state.unit;let pending=Boolean(hinge&&!animation),spl=pending?G.splitForFold(panels,hinge,state.side):null;$('#undoBtn').disabled=!past.length||!!animation;$('#redoBtn').disabled=!future.length||!!animation;$('#applyCrease').disabled=!pending||hingeMarked;$('#applyFold').disabled=!pending||!!spl?.error||state.angle===0;$('#layerCount').textContent=panels.length+' panel'+(panels.length===1?'':'s');$('#foldCounter').textContent=folds+' fold'+(folds===1?'':'s')+' · '+creases+' crease'+(creases===1?'':'s');$('#applyFold').textContent='Fold '+state.angle+'°';$('#foldStatus').textContent=animation?'Folding around hinge…':pending?spl?.error?'Crease ready; fold limited':guideActive?'Guide crease ready':'Crease ready':state.tool==='gift'?'Move the gift':state.tool==='grab'?'Ready to grab':'Ready to '+state.tool;$('#foldMessage').textContent=animation?'Rigid-panel rotation with spring damping.':pending?spl?.error||'Drag either side of the crease, or use the precise angle controls.':state.tool==='grab'?'Grab a gold corner or edge handle and drag.':state.tool==='gift'?'Drag the gift footprint; use Gift ±45° to turn it.':state.tool==='orbit'?'Drag to rotate the paper in 3D.':state.tool==='pan'?'Drag to reposition the workspace.':state.tool==='crease'?'Drag across a panel to mark its crease.':state.tool==='corner'?'Tap a gold corner to score its diagonal.':'Drag across a panel to plan a fold.'}
function mark(){if(!hinge||animation||hingeMarked)return;let result=G.markCrease(panels,hinge);if(!result.count){msg('The crease misses the paper. Draw it across a panel.');return}saveHistory();panels=result.panels;creases++;hingeMarked=true;renderStatus();drawAll();msg('Crease marked')}
function apply(){
 if(!hinge||animation)return;let h=hinge,s=G.splitForFold(panels,h,state.side);if(s.error){msg(s.error);return}
 let theta=state.side*(state.reverse?-1:1)*state.angle*Math.PI/180,limit=G.limitAngle(s.moving,h,theta,state.contact?targetInside:null),limited=Math.abs(limit-theta)>0.02;
 if(Math.abs(limit)<.03){msg('Gift contact blocks this fold. Move the crease outside the gift, reverse it, or disable contact.');return}
 saveHistory();if(Math.abs(limit)<Math.PI-.03&&state.tilt<.15){state.tilt=.68;$('#tiltView').textContent='Top view'}
 animation={fixed:s.fixed,moving:s.moving,h,current:0,target:limit,velocity:0,last:performance.now(),started:performance.now(),limited,marked:hingeMarked};renderStatus();cancelAnimationFrame(foldFrame);foldFrame=requestAnimationFrame(tickFold);
}
function tickFold(time){let a=animation;if(!a)return;let dt=Math.min(.032,Math.max(.005,(time-a.last)/1000));a.last=time;let k=145,damp=23;let acc=k*(a.target-a.current)-damp*a.velocity;a.velocity+=acc*dt;a.current+=a.velocity*dt;if((a.target>0&&a.current>a.target)||(a.target<0&&a.current<a.target)){a.current=a.target;a.velocity=0}
 drawFold();if((Math.abs(a.target-a.current)<.003&&Math.abs(a.velocity)<.03)||time-a.started>1500){panels=[...a.fixed,...G.rotatePanels(a.moving,a.h,a.target)];folds++;if(!a.marked)creases++;let deg=Math.round(Math.abs(a.target)*180/Math.PI);animation=null;hinge=null;hingeMarked=false;guideActive=false;renderStatus();drawAll();pointerHint();if(a.grab)checkDrill(a.grab,a.h,a.target);if(!guided())msg(a.limited?'The gift stopped this fold at '+deg+'°':'Folded '+deg+'°')}else foldFrame=requestAnimationFrame(tickFold)
}
function rel(e,c){let r=c.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
// Direct manipulation: handles are actual vertices/edge midpoints in world space.
function gripList(F=frame){
 if(!F)return [];
 let ordered=panels.map((p,i)=>({p,i,depth:G.dot(G.center(p.points),F.cam.eye)})).sort((a,b)=>b.depth-a.depth||b.i-a.i),out=[];
 for(let {p,i} of ordered){
  let n=G.normal(p.points);if(Math.abs(G.dot(n,F.cam.eye))<.12)continue;if(G.dot(n,F.cam.eye)<0)n=G.mul(n,-1);
  for(let j=0;j<p.points.length;j++){
   let a=p.points[j],b=p.points[(j+1)%p.points.length];
   for(let [world,kind,edge] of [[a,'corner',null],[G.lerp(a,b,.5),'edge',[a,b]]]){
    let screen=F.project(world);if(out.some(v=>Math.hypot(v.screen[0]-screen[0],v.screen[1]-screen[1])<8))continue;
    // Do not expose handles that are buried under a higher visible panel.
    if(ordered.some(o=>o.i!==i&&o.depth>G.dot(world,F.cam.eye)+.02&&G.inPolygon(screen,o.p.points.map(F.project))))continue;
    out.push({world,screen,kind,edge,p,n,i});
   }
  }
 }
 return out;
}
function findGrip(xy,allowBody=true){
 let list=gripList(),near=list.sort((a,b)=>Math.hypot(a.screen[0]-xy[0],a.screen[1]-xy[1])-Math.hypot(b.screen[0]-xy[0],b.screen[1]-xy[1]))[0];
 if(near&&Math.hypot(near.screen[0]-xy[0],near.screen[1]-xy[1])<23)return near;
 if(!allowBody||!frame)return null;
 let candidates=panels.map((p,i)=>({p,i,screen:p.points.map(frame.project),depth:G.dot(G.center(p.points),frame.cam.eye)})).sort((a,b)=>b.depth-a.depth||b.i-a.i);
 let hit=candidates.find(o=>G.inPolygon(xy,o.screen));if(!hit)return null;
 let n=G.normal(hit.p.points);if(G.dot(n,frame.cam.eye)<0)n=G.mul(n,-1);let world=frame.unproject(...xy,hit.p.points[0],n);
 return world?{world,screen:xy,kind:'panel',p:hit.p,n,i:hit.i}:null;
}
function drawGrips(ctx,F){
 for(let g of gripList(F)){if(state.tool==='corner'&&g.kind!=='corner')continue;
  let [x,y]=g.screen,selected=hoverGrip&&Math.hypot(hoverGrip.screen[0]-x,hoverGrip.screen[1]-y)<3,rad=g.kind==='corner'?6.5:4.5;
  ctx.save();ctx.shadowColor='#16372f40';ctx.shadowBlur=6;ctx.beginPath();ctx.arc(x,y,rad+(selected?2:0),0,Math.PI*2);ctx.fillStyle=selected?'#fff3cc':'#eac77c';ctx.fill();ctx.lineWidth=1.7;ctx.strokeStyle='#fffef4';ctx.stroke();ctx.restore();
 }
}
function drawGiftHandle(ctx,F){
 let t=target(),p=F.project([t.cx,t.cy,t.H+.01]);ctx.beginPath();ctx.arc(p[0],p[1],13,0,Math.PI*2);ctx.fillStyle='#fff9e8';ctx.fill();ctx.strokeStyle='#a87635';ctx.lineWidth=2;ctx.stroke();ctx.strokeStyle='#77522e';ctx.lineWidth=1.7;path(ctx,[[p[0]-7,p[1]],[p[0]+7,p[1]]],false);ctx.stroke();path(ctx,[[p[0],p[1]-7],[p[0],p[1]+7]],false);ctx.stroke();text(ctx,'DRAG GIFT',p[0],p[1]+25,{size:11,color:'#6c512b',bold:true});
}
function drawLiveGrip(ctx,F,g,p){
 let r=G.rotatePoint(g.grip.world,p.h,p.theta),a=F.project(g.grip.world),b=F.project(r),extent=Math.max(state.A,state.B)*1.4,line=[G.add(p.h.a,G.mul(p.h.u,-extent)),G.add(p.h.a,G.mul(p.h.u,extent))].map(F.project);
 ctx.save();ctx.setLineDash([7,5]);ctx.strokeStyle='#c69542';ctx.lineWidth=2;path(ctx,line,false);ctx.stroke();ctx.strokeStyle='#e6ba70';ctx.lineWidth=1;path(ctx,[a,b],false);ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.arc(b[0],b[1],8,0,Math.PI*2);ctx.fillStyle='#f2d594';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();if(g.current&&Math.hypot(b[0]-g.current[0],b[1]-g.current[1])>12){ctx.beginPath();ctx.arc(g.current[0],g.current[1],7,0,Math.PI*2);ctx.strokeStyle='#8f7044';ctx.lineWidth=1.5;ctx.stroke()}ctx.restore();
}
function giftEdges(){let t=target();return [[[-t.L/2,-t.W/2,0],[t.L/2,-t.W/2,0]],[[t.L/2,-t.W/2,0],[t.L/2,t.W/2,0]],[[t.L/2,t.W/2,0],[-t.L/2,t.W/2,0]],[[-t.L/2,t.W/2,0],[-t.L/2,-t.W/2,0]]].map(e=>e.map(v=>localBox(v,t)))}
function snappedHinge(h,grip,to){
 if(!state.snapEdges||!state.contact||!isRect()||Math.abs(grip.world[2])>.08||Math.abs(grip.n[2])<.99)return null;
 let best=null,dist=Math.max(.25,8/frame.scale);
 for(let [a,b] of giftEdges()){let edge=G.makeHinge(a,b,[0,0,1]),dir=G.sideOf(grip.world,edge)>=0?1:-1;
  let d=Math.abs(G.sideOf(h.a,edge)),parallel=Math.abs(G.dot(h.u,edge.u));
  if(d<dist&&parallel>.91&&Math.abs(G.sideOf(grip.world,edge))>.12&&dir*G.sideOf(to,edge)<.35){best={h:edge,dir};dist=d}
 }
 return best;
}
function updateGrip(g,p,final=false){
 if(!frame||Math.hypot(p[0]-g.start[0],p[1]-g.start[1])<7){g.preview=null;$('#dragReadout').hidden=true;return}
 let {grip}=g,solution,finishTheta;g.error=null;g.preview=null;
 // A drawn hinge stays put; the finger controls its actual 3D hinge angle.
 if(g.existing){
  let h=g.existing,dir=G.sideOf(grip.world,h)>=0?1:-1,sign=dir*(state.reverse?-1:1);
  if(Math.abs(G.sideOf(grip.world,h))<.02){g.error='Grab farther away from the crease.';return}
  let a=G.angleForDrag(grip.world,h,sign,p,frame.project);if(a>Math.PI-.08)a=Math.PI;if(Math.abs(a-Math.PI/2)<.045)a=Math.PI/2;
  solution={h,dir,theta:sign*a,snapped:true,kind:'Marked crease'};finishTheta=solution.theta;
 }else{
  let to=frame.unproject(...p,grip.world,grip.n);if(!to){g.error='Rotate the view to face this panel.';return}
  // Mid-edge grips fold perpendicular to that edge; corners can fold diagonally.
  if(grip.edge){let u=G.unit(G.sub(grip.edge[1],grip.edge[0])),normal=G.unit(G.cross(grip.n,u));to=G.add(grip.world,G.mul(normal,G.dot(G.sub(to,grip.world),normal)))}
  const finish=state.grabFinish==='lift'?Math.PI/2:Math.PI;
  let theta=final?finish:state.grabFinish==='lift'?Math.PI/2:Math.PI*.91;
  solution=G.dragHinge(grip.world,to,grip.n,theta);
  if(!solution){g.preview=null;return}
  let snap=snappedHinge(solution.h,grip,to);
  if(snap){let sign=snap.dir*(state.reverse?-1:1),a=G.angleForDrag(grip.world,snap.h,sign,p,frame.project);if(Math.abs(a-Math.PI/2)<.07)a=Math.PI/2;solution={...snap,theta:sign*a,snapped:true,kind:'Gift edge snap'};finishTheta=solution.theta}
  else{solution.theta*=state.reverse?-1:1;finishTheta=solution.theta;solution.kind=grip.kind==='corner'?'Corner fold':grip.kind==='edge'?'Edge fold':'Panel fold'}
 }
 if(!g.existing)solution.h.panelId=grip.p.id;let sp=G.splitForFold(panels,solution.h,solution.dir);
 if(sp.error){g.preview=null;g.error=sp.error;$('#dragReadout').hidden=false;$('#dragAngle').textContent='—';$('#dragDetail').textContent='Try another direction';return}
 let requested=solution.theta,limited=state.contact?G.limitAngle(sp.moving,solution.h,requested,targetInside):requested;
 g.preview={...sp,...solution,theta:limited,limited:Math.abs(limited-requested)>.03,requested:finishTheta};
 $('#dragReadout').hidden=false;$('#dragAngle').textContent=Math.round(Math.abs(limited)*180/Math.PI)+'°';$('#dragDetail').textContent=g.preview.limited?'Gift contact':solution.kind;
 if(!g.guided)$('#canvasHint').textContent=g.preview.limited?'Gift blocks this fold. Drag elsewhere or turn off contact.':solution.snapped?'Release to crease at the current angle.':'Release to fold. Drag back toward the start to cancel.';
}
function completeGrip(g,p){
 updateGrip(g,p,true);let v=g.preview;if(!v||Math.abs(v.theta)<.045){if(g.error)msg(g.error);else if(v?.limited)msg('Gift contact blocked the fold. Try a different crease.');return}
 saveHistory();panels=[...v.fixed,...G.rotatePanels(v.moving,v.h,v.theta)];folds++;if(!g.existing||!hingeMarked)creases++;hinge=null;hingeMarked=false;guideActive=false;
 let degrees=Math.round(Math.abs(v.theta)*180/Math.PI);state.angle=Math.round(degrees/5)*5;$('#foldAngle').value=state.angle;$('#angleReadout').textContent=state.angle+'°';
 if(!checkDrill(g.grip.world,v.h,v.theta))msg(v.limited?'Gift contact: '+degrees+'° fold':degrees+'° fold · nice!');
 if(degrees<174&&degrees>8&&state.tilt<.1){state.tilt=.68;$('#tiltView').textContent='Top view'}
 renderStatus();
}
function pointerHint(){if(guided()){$('#dragReadout').hidden=true;$('#canvasHint').hidden=!!past.length||playing;$('#canvasHint').textContent='Drag the gold flap to fold. Drag anywhere else to turn.';return}$('#canvasHint').hidden=false;if(ends){$('#canvasHint').textContent='Drag to orbit · Space + drag to pan';return}
 $('#dragReadout').hidden=true;
 $('#canvasHint').textContent=state.tool==='grab'?(hinge?'Grab either side of the gold crease and drag.':'Grab a gold handle to fold; drag the gift to move it.') :state.tool==='gift'?'Drag the gift to move it. Use Gift ±45° to turn it.':state.tool==='orbit'?'Drag to orbit the whole scene.':state.tool==='pan'?'Drag to pan the view.':state.tool==='corner'?'Tap a gold corner to score a diagonal crease.':'Draw a line across the sheet.';
}

function hitGift(xy){
 if(!frame||!state.contact)return false;
 let t=target(),q=frame.unproject(...xy,[0,0,t.H],[0,0,1]);if(!q)return false;
 let dx=q[0]-t.cx,dy=q[1]-t.cy,xx=dx*Math.cos(t.yaw)+dy*Math.sin(t.yaw),yy=-dx*Math.sin(t.yaw)+dy*Math.cos(t.yaw);
 return isRect()?Math.abs(xx)<t.L/2&&Math.abs(yy)<t.W/2:Math.hypot(xx,yy)<t.L/2;
}
foldCanvas.addEventListener('contextmenu',e=>e.preventDefault());
foldCanvas.addEventListener('pointerdown',e=>{
 if(animation||e.button>2)return;let p=rel(e,foldCanvas),t=state.tool;
 if(e.pointerType==='touch'){
  touchPoints.set(e.pointerId,p);foldCanvas.setPointerCapture(e.pointerId);
  if(touchPoints.size===2){let [a,b]=[...touchPoints.values()];if(gesture?.type==='gift')state.giftOffset=gesture.before.giftOffset;gesture={type:'pinch',start:[(a[0]+b[0])/2,(a[1]+b[1])/2],distance:Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])),zoom:state.zoom,pan:[...state.pan]};foldCanvas.classList.add('grabbing');pointerHint();return}
 }
 if(gesture)return;foldCanvas.setPointerCapture(e.pointerId);
 if(ends&&!guided()||e.shiftKey)t='orbit';
 if(spacePan||e.button===1||e.button===2||(!guided()&&!nearPaper(p,26)&&!hitGift(p)&&!['gift','orbit'].includes(t)))t='pan';
 if(guided()){if(t==='grab')t=playing?'orbit':guidedGrab(e,p)||'orbit';if(!t||gesture)return}
 if(t==='corner'){scoreCornerAt(p);return}
 if(t==='grab'&&!hinge&&!findGrip(p,false)&&recallCrease(p))return;
 gesture={type:t==='pan'?'pan':t==='orbit'?'orbit':t==='gift'?'gift':t==='grab'?'grab':'draw',id:e.pointerId,start:p,current:p,pan:[...state.pan],yaw:state.yaw,tilt:state.tilt,reference:hinge};
 if(t==='grab'&&hitGift(p)&&!hinge&&!findGrip(p,false)){gesture.type='gift';t='gift'}
 if(t==='grab'){gesture.grip=findGrip(p);if(!gesture.grip){gesture.type='pan'}else{gesture.existing=hinge;gesture.preview=null;foldCanvas.classList.add('grabbing')}}
 else if(t==='gift'){gesture.target=target();gesture.before=snapshot();gesture.origin=frame?.unproject(...p,[0,0,0],[0,0,1]);foldCanvas.classList.add('grabbing')}
 else if(gesture.type==='draw'){hinge=null;hingeMarked=false;renderStatus()}else if(gesture.type==='pan')foldCanvas.classList.add('grabbing');
 drawFold()
});
foldCanvas.addEventListener('pointermove',e=>{
 let p=rel(e,foldCanvas);
 if(touchPoints.has(e.pointerId))touchPoints.set(e.pointerId,p);
 if(gesture?.type==='pinch'){if(touchPoints.size>=2){let [a,b]=[...touchPoints.values()],mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];state.zoom=G.clamp(gesture.zoom*Math.hypot(a[0]-b[0],a[1]-b[1])/gesture.distance,.35,4);state.pan=[gesture.pan[0]+mid[0]-gesture.start[0],gesture.pan[1]+mid[1]-gesture.start[1]];drawFold()}return}
 if(!gesture){if(guided()){foldCanvas.classList.toggle('grab-ready',overFlap(p));return}if(['grab','corner'].includes(state.tool)){hoverGrip=findGrip(p,false);foldCanvas.classList.toggle('grab-ready',!!hoverGrip);drawFold()}return}
 if(gesture.id!==e.pointerId)return;gesture.current=p;
 if(gesture.type==='pan')state.pan=[gesture.pan[0]+p[0]-gesture.start[0],gesture.pan[1]+p[1]-gesture.start[1]];
 if(gesture.type==='orbit'){state.yaw=gesture.yaw+(p[0]-gesture.start[0])*.009;state.tilt=G.clamp(gesture.tilt+(p[1]-gesture.start[1])*.009,0,1.44);$('#tiltView').textContent=state.tilt>.1?'Top view':'Tilt view'}
 if(gesture.type==='gift'&&gesture.origin){let q=frame.unproject(...p,[0,0,0],[0,0,1]);if(q){let delta=G.sub(q,gesture.origin);state.giftOffset=[G.clamp(gesture.before.giftOffset[0]+delta[0],-state.A,state.A),G.clamp(gesture.before.giftOffset[1]+delta[1],-state.B,state.B)];hinge=null;hingeMarked=false;guideActive=false;renderStatus()}}
 if(gesture.type==='endflap'){dragEnd(gesture,p);return}
 if(gesture.type==='grab')updateGrip(gesture,p);
 if(gesture.type==='draw'&&Math.hypot(p[0]-gesture.start[0],p[1]-gesture.start[1])>7){gesture.snap=creasePlanFromScreen(gesture.start,p,gesture.reference);$('#canvasHint').textContent=gesture.snap?.label==='Free crease'?'Release to score or fold the line.':(gesture.snap?.label||'Draw a longer crease')+' · release to confirm.'}
 drawFold()
});
foldCanvas.addEventListener('pointerup',e=>{
 touchPoints.delete(e.pointerId);if(gesture?.type==='pinch'){gesture=null;foldCanvas.classList.remove('grabbing');pointerHint();drawFold();return}
 if(!gesture||gesture.id!==e.pointerId)return;let g=gesture,p=rel(e,foldCanvas);gesture=null;foldCanvas.classList.remove('grabbing');hoverGrip=null;
 if(g.type==='draw'&&Math.hypot(p[0]-g.start[0],p[1]-g.start[1])>=12)setHingeFromScreen(g.start,p,g.reference);
 if(g.type==='endflap'){releaseEnd(g,p);return}
 if(g.type==='grab'){if(g.guided){releaseFlap(g,p);return}completeGrip(g,p)}
 if(g.type==='gift'&&Math.hypot(p[0]-g.start[0],p[1]-g.start[1])>4){saveHistory(g.before);msg('Gift repositioned');renderStatus()}
 pointerHint();drawAll()
});
foldCanvas.addEventListener('pointercancel',e=>{touchPoints.delete(e.pointerId);if(gesture?.type==='gift')state.giftOffset=gesture.before.giftOffset;if(gesture?.type==='endflap')endTween=null;gesture=null;foldCanvas.classList.remove('grabbing');pointerHint();drawFold()});
foldCanvas.addEventListener('pointerleave',()=>{if(!gesture){hoverGrip=null;drawFold()}});
let boxDrag=null;boxCanvas.addEventListener('pointerdown',e=>{boxCanvas.setPointerCapture(e.pointerId);boxDrag={point:rel(e,boxCanvas),yaw:state.boxYaw,tilt:state.boxTilt}});boxCanvas.addEventListener('pointermove',e=>{if(!boxDrag)return;let p=rel(e,boxCanvas);state.boxYaw=boxDrag.yaw+(p[0]-boxDrag.point[0])*.009;state.boxTilt=G.clamp(boxDrag.tilt+(p[1]-boxDrag.point[1])*.009,.15,1.45);drawPreview(boxCanvas)});boxCanvas.addEventListener('pointerup',()=>boxDrag=null);boxCanvas.addEventListener('pointercancel',()=>boxDrag=null);
function setTool(t){if(['corner','fold','crease'].includes(t))simple=false;state.tool=t;hoverGrip=null;$$('[data-tool]').forEach(b=>{b.classList.toggle('active',b.dataset.tool===t);b.setAttribute('aria-pressed',b.dataset.tool===t)});foldCanvas.style.cursor=['grab','gift','pan','orbit'].includes(t)?'grab':'crosshair';$('#grabOptions').hidden=state.view!=='paper'||t!=='grab';$('#cornerOptions').hidden=state.view!=='paper'||t!=='corner';pointerHint();renderStatus();drawAll()}
function zoom(factor){state.zoom=G.clamp(state.zoom*factor,.4,3);drawAll()}
foldCanvas.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();zoom(Math.exp(-e.deltaY*.002))}},{passive:false});
function drawEdgeHighlight(ctx,F){
 let t=target(),coords={near:[[-t.L/2,t.W/2],[t.L/2,t.W/2]],far:[[-t.L/2,-t.W/2],[t.L/2,-t.W/2]],left:[[-t.L/2,-t.W/2],[-t.L/2,t.W/2]],right:[[t.L/2,-t.W/2],[t.L/2,t.W/2]]}[edgeSide];
 if(!coords)return;ctx.save();for(let z of [0,t.H]){let line=coords.map(v=>F.project(localBox([...v,z+.005],t)));ctx.strokeStyle=z?'#75ae8b':'#dba84a';ctx.lineWidth=3;ctx.setLineDash(z?[4,4]:[]);path(ctx,line,false);ctx.stroke()}ctx.restore()
}
function renderEdgeControls(){refreshEasy();
 let visible=state.view==='paper'&&isRect();$('#edgeWorkbench').hidden=!visible;if(!visible)return;
 $$('[data-edge]').forEach(b=>{b.classList.toggle('active',b.dataset.edge===edgeSide);b.setAttribute('aria-pressed',b.dataset.edge===edgeSide)});
 let base=G.boxEdgePlan(panels,target(),edgeSide,'base'),top=G.boxEdgePlan(panels,target(),edgeSide,'top');
 for(let [id,valid] of [['scoreBase',!base.error],['liftSide',!base.error],['scoreTop',!top.error],['foldOver',!top.error]])$('#'+id).disabled=!!animation||!valid;
 $('#edgeInfo').textContent=animation?'Folding…':!top.error?'Top edge ready: score the next crease, then fold the standing flap inward.':!base.error?'Base edge ready: score the line or lift the flap against the box.':'No free flap on this edge. Select another edge or undo a fold.';
}
function activateEdgePlan(plan,level,scoreOnly=false,foldNow=false){
 if(plan.error){msg(plan.error);return}if(animation)return;
 hinge=plan.h;hingeMarked=panels.some(p=>p.id===hinge.panelId&&p.marks.some(m=>m.every(v=>G.len(G.cross(G.sub(v,hinge.a),hinge.u))<1e-5)));
 state.side=plan.dir;state.reverse=false;state.angle=90;$('#foldSide').value=String(state.side);$('#reverseFold').checked=false;$('#foldAngle').value=90;$('#angleReadout').textContent='90°';
 guideActive=true;state.contact=true;$('#contactMode').checked=true;setView('paper');viewCamera(state.yaw||-.35,Math.max(state.tilt,.78));setTool('grab');
 if(scoreOnly){if(!hingeMarked)mark();msg(level==='top'?'Top crease scored. Fold this flap over the top next.':'Base crease scored. Lift the paper along this edge.')}
 else if(foldNow){apply()}else msg('Box edge hinge selected: grab the gold flap or fold 90°.');
 renderStatus();drawAll();
}
function edgeAction(level,scoreOnly){if(animation||!isRect())return;let plan=G.boxEdgePlan(panels,target(),edgeSide,level);activateEdgePlan(plan,level,scoreOnly,!scoreOnly)}
function scoreCornerAt(xy){
 let choices=gripList().filter(g=>g.kind==='corner').sort((a,b)=>Math.hypot(a.screen[0]-xy[0],a.screen[1]-xy[1])-Math.hypot(b.screen[0]-xy[0],b.screen[1]-xy[1])),g=choices[0];
 if(!g||Math.hypot(g.screen[0]-xy[0],g.screen[1]-xy[1])>25){msg('Tap a gold corner on a visible flap. Orbit if it is hidden.');return}
 let index=g.p.points.findIndex(v=>G.len(G.sub(v,g.world))<1e-6),plan=G.cornerHinge(g.p,index,cornerDepth,frame.cam.eye);if(!plan)return;
 hinge=plan.h;hingeMarked=false;guideActive=false;state.side=plan.dir;state.angle=180;$('#foldSide').value=String(plan.dir);$('#foldAngle').value=180;$('#angleReadout').textContent='180°';mark();setTool('grab');msg('Corner scored '+fmt(plan.depth)+' '+state.unit+' from vertex. Drag the triangle to fold it next.');
}
function recallCrease(xy){
 if(!frame)return false;let best=null,d=10;
 for(let p of panels)for(let m of p.marks){let [a,b]=m.map(frame.project),v=[b[0]-a[0],b[1]-a[1]],l=v[0]**2+v[1]**2;if(l<25)continue;let u=G.clamp(((xy[0]-a[0])*v[0]+(xy[1]-a[1])*v[1])/l,0,1),err=Math.hypot(xy[0]-a[0]-u*v[0],xy[1]-a[1]-u*v[1]);if(err<d){best={p,m};d=err}}
 if(!best)return false;let n=G.normal(best.p.points);if(G.dot(n,frame.cam.eye)<0)n=G.mul(n,-1);hinge={...G.makeHinge(best.m[0],best.m[1],n),panelId:best.p.id};hingeMarked=true;guideActive=false;
 for(let dir of [state.side,-state.side])if(!G.splitForFold(panels,hinge,dir).error){state.side=dir;break}
 $('#foldSide').value=String(state.side);renderStatus();pointerHint();drawAll();msg('Crease selected. Drag the flap to fold it.');return true
}
$$('[data-edge]').forEach(b=>b.onclick=()=>{edgeSide=b.dataset.edge;renderStatus();drawAll()});
$('#scoreBase').onclick=()=>edgeAction('base',true);$('#liftSide').onclick=()=>edgeAction('base',false);$('#scoreTop').onclick=()=>edgeAction('top',true);$('#foldOver').onclick=()=>edgeAction('top',false);
$('#smartSnap').onchange=e=>{state.smartSnap=e.target.checked;msg(state.smartSnap?'Smart crease snap enabled':'Free-angle crease drawing')};
$('#cornerDepth').oninput=e=>{cornerDepth=+e.target.value/100;$('#cornerDepthLabel').textContent=e.target.value+'%'};
function viewCamera(yaw,tilt=state.view==='box'?state.boxTilt:state.tilt){if(state.view==='box'){state.boxYaw=yaw;state.boxTilt=tilt;drawAll();return}state.yaw=yaw;state.tilt=tilt;$('#tiltView').textContent=tilt>.1?'Top view':'Tilt view';drawAll()}
function rotateGift(amount){if(animation||gesture)return;saveHistory();state.giftSpin+=amount;hinge=null;hingeMarked=false;guideActive=false;renderStatus();drawAll();msg('Gift turned '+Math.round(amount*180/Math.PI)+'°')}
function centerGift(){if(animation||gesture)return;saveHistory();let t=target();state.giftOffset=[state.giftOffset[0]-t.cx,state.giftOffset[1]-t.cy];hinge=null;hingeMarked=false;renderStatus();drawAll();msg('Gift centered on paper')}
function startDrill(){
 if(animation)return;let before=snapshot();resetSheet();if(before.folds||before.creases)saveHistory(before);setTool('grab');state.contact=false;$('#contactMode').checked=false;state.grabFinish='flat';$('#grabFinish').value='flat';
 drill={from:[-state.A/2,-state.B/2,0],to:[state.A/2,-state.B/2,0],done:false};
 $('#clearTarget').hidden=false;$('#drillButton').textContent='Restart target';msg('Grab the gold corner and fold it to the green target.');drawAll();$('#canvasArea').scrollIntoView({behavior:'smooth',block:'center'});
}
function drawDrill(ctx,F){let a=F.project(drill.from),b=F.project(drill.to);ctx.save();ctx.setLineDash([4,5]);ctx.strokeStyle='#6cb69d';ctx.lineWidth=2;path(ctx,[a,b],false);ctx.stroke();ctx.setLineDash([]);for(let [p,c] of [[a,'#ecbd67'],[b,'#6ac2a1']]){ctx.beginPath();ctx.arc(p[0],p[1],14,0,Math.PI*2);ctx.strokeStyle=c;ctx.lineWidth=3;ctx.stroke()}text(ctx,drill.done?'TARGET HIT!':'DROP HERE',b[0],b[1]-20,{size:11,bold:true,color:'#236b50'});ctx.restore()}
function checkDrill(from,h,theta){if(!drill||drill.done)return false;let to=G.rotatePoint(from,h,theta),err=G.len(G.sub(to,drill.to));if(G.len(G.sub(from,drill.from))<Math.max(.4,state.A*.04)&&err<Math.max(.3,state.A*.05)){drill.done=true;msg('Target hit! Corner landed within '+fmt(err)+' '+state.unit+'.');return true}msg('Distance to target: '+fmt(err)+' '+state.unit+'. Undo to try again.');return true}
const tour=[
 ['Meet your workspace','Choose a gift shape and enter its measurements. The paper calculator updates the sheet automatically.','Gift setup',()=>{setView('paper');setShape('box');}],
 ['Move the gift','Choose Gift, then drag its footprint anywhere on the paper. Gift ±45° rotates the actual box, not just your view.','Gift',()=>{setTool('gift');rotateGift(Math.PI/4);}],
 ['Grab and fold','Gold handles are corners and edge midpoints. Drag a handle across the paper and release. The fold follows your finger.','Grab',()=>{setTool('grab');startDrill();}],
 ['Draw a custom crease','With Crease, draw a line; the app returns to Grab. Now drag either side around that hinge.','Crease',()=>{useGuide();mark();setTool('grab');}],
 ['Inspect from any angle','View left/right and 3D view spin the camera. Orbit lets you drag the view freely.','Orbit',()=>{viewCamera(-.5,.85);setTool('orbit');}],
 ['Follow a wrapping technique','Guided mode shows one move at a time. Pick any of the 20 techniques from the menu at the top.','Technique guide',()=>setMode('guided')]
];
function showTour(i){
 $$('.tour-highlight').forEach(e=>e.classList.remove('tour-highlight'));tourStep=i;$('#tourBar').hidden=i<0;if(i<0)return;
 $('#tourTitle').textContent=(i+1)+' / '+tour.length+' · '+tour[i][0];$('#tourText').textContent=tour[i][1];$('#tourNext').textContent=i===tour.length-1?'Finish':'Next';
 let selectors=['.settings-panel','[data-tool=gift]','[data-tool=grab]','[data-tool=crease]','[data-tool=orbit]','.pick'];$(selectors[i])?.classList.add('tour-highlight');
}
$('#tourBtn').onclick=()=>{$('#helpDialog').close();activatePage('studio');setView('paper');if(state.tech)setTech(0);setMode('free');simple=false;showTour(0);window.scrollTo({top:0,behavior:'smooth'})};$('#tourDemo').onclick=()=>{if(tourStep>=0&&!animation)tour[tourStep][3]()};$('#tourNext').onclick=()=>showTour(tourStep+1>=tour.length?-1:tourStep+1);$('#tourClose').onclick=()=>showTour(-1);
$('#grabFinish').onchange=e=>state.grabFinish=e.target.value;$('#snapEdges').onchange=e=>state.snapEdges=e.target.checked;$('#drillButton').onclick=startDrill;$('#clearTarget').onclick=()=>{drill=null;$('#clearTarget').hidden=true;$('#drillButton').textContent='Practice target';drawAll()};
$('#spinViewLeft').onclick=()=>viewCamera((state.view==='box'?state.boxYaw:state.yaw)-Math.PI/4);$('#spinViewRight').onclick=()=>viewCamera((state.view==='box'?state.boxYaw:state.yaw)+Math.PI/4);$('#viewTop').onclick=()=>viewCamera(0,0);$('#view3d').onclick=()=>viewCamera(-.35,.8);
$('#giftTurnLeft').onclick=()=>rotateGift(-Math.PI/4);$('#giftTurnRight').onclick=()=>rotateGift(Math.PI/4);$('#giftCenter').onclick=centerGift;
// Detailed lessons are isolated from the user's sheet until they choose Try.
let schoolKey='box',schoolIndex=0,schoolP=1,schoolYaw=-.42,schoolTilt=.83,schoolFrame=0,schoolStarted=0,schoolDrag=null;
const schoolCanvas=$('#schoolCanvas');
function schoolDims(){return isRect()?{...d(),o:state.overlap}:{L:10,W:6,H:3,o:1}}
function schoolDraw(){
 if(!$('#schoolDialog').open)return;let f=fitCanvas(schoolCanvas);if(!f)return;const {ctx,w,h}=f;ctx.fillStyle='#f0f3e9';ctx.fillRect(0,0,w,h);
 if(schoolKey!=='box'){drawIllustratedLesson(ctx,w,h,schoolKey,schoolIndex,schoolP,state.paperColor);return}
 let {L,W,H,o}=schoolDims(),scene=boxLessonScene(schoolIndex,schoolP,L,W,H,o),t=scene.t,cam=G.camera(schoolYaw,schoolTilt),all=[...scene.panels.flatMap(p=>p.points),...surfaceFaces(t,'box','#d5c4a0',{wrapped:0}).flatMap(p=>p.points)],proj0=v=>G.project(v,cam,1,0,0),pr=all.map(proj0),xl=Math.min(...pr.map(p=>p[0])),xr=Math.max(...pr.map(p=>p[0])),yl=Math.min(...pr.map(p=>p[1])),yr=Math.max(...pr.map(p=>p[1])),scale=Math.min((w-62)/Math.max(1,xr-xl),(h-78)/Math.max(1,yr-yl)),cx=w/2-(xl+xr)/2*scale,cy=h/2-(yl+yr)/2*scale,F={cam,scale,cx,cy,w,h,project:v=>G.project(v,cam,scale,cx,cy)};
 drawGrid(ctx,w,h,F);
 let faces=surfaceFaces(t,'box','#d5c4a0',{wrapped:0}),drawables=[...faces.map(p=>({p,box:true})),...scene.panels.map(p=>({p,box:false}))].map((v,i)=>({...v,i,depth:G.dot(G.center(v.p.points),cam.eye)})).sort((a,b)=>a.depth-b.depth||a.i-b.i);
 for(let v of drawables){if(v.box)drawSurface(ctx,v.p,F.project,cam,{opacity:.91});else panelDraw(ctx,v.p,F)}
 if(scene.highlight){let hh=scene.highlight,extent=scene.A*.5,line=[G.add(hh.a,G.mul(hh.u,-extent*.1)),G.add(hh.b,G.mul(hh.u,extent*.1))].map(F.project);ctx.strokeStyle='#d7a44f';ctx.lineWidth=3;ctx.setLineDash([6,4]);path(ctx,line,false);ctx.stroke();ctx.setLineDash([])}
 if(schoolIndex===9){text(ctx,'OPEN END: CONTINUE WITH CORNER TUCKS',w/2,h-20,{size:11,bold:true,color:'#4d6d56'})}
 if(scene.error)text(ctx,scene.error,w/2,h-20,{size:11,bold:true,color:'#9d5c3c'})
}
function schoolTick(time){if(!$('#schoolDialog').open)return;if(!schoolStarted)schoolStarted=time;schoolP=G.clamp((time-schoolStarted)/1100,0,1);schoolP=schoolP*schoolP*(3-2*schoolP);$('#schoolScrub').value=Math.round(schoolP*100);schoolDraw();if(schoolP<1)schoolFrame=requestAnimationFrame(schoolTick)}
function schoolReplay(){cancelAnimationFrame(schoolFrame);schoolStarted=0;schoolP=0;$('#schoolScrub').value=0;schoolDraw();schoolFrame=requestAnimationFrame(schoolTick)}
function schoolShow(index,play=true){
 let lesson=lessons[schoolKey],n=lesson.steps.length;schoolIndex=G.clamp(index,0,n-1);let item=lesson.steps[schoolIndex];$('#schoolStep').textContent='Step '+(schoolIndex+1)+' of '+n;$('#schoolProgress').textContent=Math.round((schoolIndex+1)/n*100)+'%';$('#schoolTitle').textContent=item.title;$('#schoolAction').textContent=item.action;$('#schoolCrease').textContent=item.crease;$('#schoolCheck').textContent=item.check;$('#schoolAvoid').textContent=item.avoid;$('#schoolStage').textContent=lesson.type==='3d'?'3D · '+item.title:'Illustrated · '+item.title;$('#schoolNote').textContent=lesson.type==='3d'?'Real connected-panel geometry, using your current box dimensions. Drag to orbit. The sleeve’s end gussets are shown in the next lesson.':'Illustrative folding diagram, not a physical cloth simulation. The text explains the real crease and tuck sequence.';$('#schoolOrbit').hidden=lesson.type!=='3d';$('#schoolPrev').disabled=schoolIndex===0;$('#schoolNext').textContent=schoolIndex===n-1?(schoolKey==='box'?'End tucks':'Finish'):'Next step';
 $('#schoolPractice').textContent=schoolKey==='box'?'Try this step yourself':schoolKey==='end'?'Practice the ends':'Practice this technique';$('#schoolTrack').innerHTML=lesson.steps.map((_,i)=>'<button data-school-step="'+i+'" aria-label="Go to step '+(i+1)+'" class="'+(i<schoolIndex?'done':i===schoolIndex?'current':'')+'"></button>').join('');$('#schoolOutline').innerHTML=lesson.steps.map((v,i)=>'<li><button data-school-step="'+i+'">'+esc(v.title)+'</button></li>').join('');$$('[data-school-step]').forEach(b=>b.onclick=()=>schoolShow(+b.dataset.schoolStep));if(play)schoolReplay();else{cancelAnimationFrame(schoolFrame);schoolP=1;$('#schoolScrub').value=100;schoolDraw()}
}
function openSchool(key='box'){schoolKey=key;schoolIndex=0;schoolYaw=-.42;schoolTilt=.83;$$('[data-lesson]').forEach(b=>b.classList.toggle('active',b.dataset.lesson===key));if(!$('#schoolDialog').open)$('#schoolDialog').showModal();schoolShow(0,false);requestAnimationFrame(schoolDraw)}
function practiceSchool(){
 let key=schoolKey,index=schoolIndex;$('#schoolDialog').close();
 if(key==='diagonal'||key==='pleat'){practice(key==='diagonal'?1:4);return}
 let dims=schoolDims();if(!isRect()){state.shape='box';state.dims={L:dims.L,W:dims.W,H:dims.H};$$('[data-shape]').forEach(b=>b.classList.toggle('active',b.dataset.shape==='box'));renderDims()}
 setTech(0,false);setMode('guided');activatePage('studio');state.auto=false;$('#autoPaper').checked=false;state.A=dims.L+dims.H+dims.o;state.B=2*(dims.W+dims.H)+dims.o;state.giftOffset=[0,0];state.giftSpin=0;state.contact=true;$('#contactMode').checked=true;refreshDimensions();
 let prev=boxLessonScene(key==='end'?9:Math.max(0,index-1),1,dims.L,dims.W,dims.H,dims.o);if(prev.error){msg(prev.error);return}panels=prev.panels;folds=prev.folds;creases=prev.creases;viewCamera(-.42,.83);setView('paper');
 if(key==='end'){setTool('grab');beginEnds()}else{let act=sleeveAction(index);if(guided()){boxCard();msg('Your turn. Pick up from this step.')}else if(act){edgeSide=act[0];activateEdgePlan(G.boxEdgePlan(panels,target(),act[0],act[1]),act[1],false,false);msg('Practice this hinge: score or drag the highlighted flap.')}else msg('Practice sheet ready. Choose a base edge to begin.')}
 renderStatus();drawAll();$('#canvasArea').scrollIntoView({behavior:'smooth',block:'center'})
}
$('#schoolBtn').onclick=()=>{$('#helpDialog').close();openSchool('box')};$('#edgeLesson').onclick=()=>openSchool('box');
const coach=installCoach({canvas:$('#practiceCanvas'),render:v=>renderCard({...v,text:v.text===null?selected().check:selected().steps[v.text]}),colors:()=>({front:state.paperColor,back:INSIDE,accent:state.ribbonColor}),top:()=>innerWidth<=620?46:0,
 onStep(i){state.step=i;state.showFinished=i>=6;renderGuide()},finish:completeTechnique});
$('#tourStart').onclick=()=>{let b=$('#easy .nextMove');if(b){b.focus({preventScroll:true});b.scrollIntoView({block:'nearest'});msg($('#suggest').textContent)}else msg('Choose an edge to begin.')};
$('#schoolClose').onclick=()=>$('#schoolDialog').close();
$$('[data-lesson]').forEach(b=>b.onclick=()=>openSchool(b.dataset.lesson));$('#schoolPrev').onclick=()=>schoolShow(schoolIndex-1);$('#schoolNext').onclick=()=>{if(schoolIndex<lessons[schoolKey].steps.length-1)schoolShow(schoolIndex+1);else if(schoolKey==='box')openSchool('end');else $('#schoolDialog').close()};$('#schoolReplay').onclick=schoolReplay;$('#schoolScrub').oninput=e=>{cancelAnimationFrame(schoolFrame);schoolP=+e.target.value/100;schoolDraw()};$('#schoolOrbit').onclick=()=>{schoolYaw+=Math.PI/4;schoolDraw()};$('#schoolPractice').onclick=practiceSchool;$('#schoolDialog').addEventListener('close',()=>cancelAnimationFrame(schoolFrame));
schoolCanvas.addEventListener('pointerdown',e=>{if(schoolKey!=='box')return;schoolCanvas.setPointerCapture(e.pointerId);schoolDrag={x:e.clientX,y:e.clientY,yaw:schoolYaw,tilt:schoolTilt}});schoolCanvas.addEventListener('pointermove',e=>{if(!schoolDrag)return;schoolYaw=schoolDrag.yaw+(e.clientX-schoolDrag.x)*.01;schoolTilt=G.clamp(schoolDrag.tilt+(e.clientY-schoolDrag.y)*.01,0,1.4);schoolDraw()});schoolCanvas.addEventListener('pointerup',()=>schoolDrag=null);schoolCanvas.addEventListener('pointercancel',()=>schoolDrag=null);
new ResizeObserver(()=>schoolDraw()).observe(schoolCanvas);
$$('[data-shape]').forEach(b=>b.onclick=()=>setShape(b.dataset.shape));
$$('[data-unit]').forEach(b=>b.onclick=()=>{state.unit=b.dataset.unit;$$('[data-unit]').forEach(c=>c.classList.toggle('active',c===b));renderDims();refreshDimensions(!folds&&!creases);$('#ribbonWidthLabel').textContent=fmt(state.ribbonWidth)+' '+state.unit});
$$('[data-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
$$('[data-page]').forEach(b=>b.onclick=()=>activatePage(b.dataset.page));$('.brand').onclick=e=>{e.preventDefault();activatePage('studio')};
$$('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));$$('[data-tool]').forEach(b=>b.onclick=()=>setTool(b.dataset.tool));
$('#techniqueSelect').innerHTML=methods.map((m,i)=>'<option value="'+i+'">'+(i+1)+'. '+esc(m.name)+'</option>').join('');$('#techniqueSelect').value=state.tech;$('#techniqueSelect').onchange=e=>setTech(+e.target.value);
$('#resetSize').onclick=()=>setShape(state.shape,false);$('#autoPaper').onchange=e=>{state.auto=e.target.checked;refreshDimensions()};for(let [id,k] of [['paperA','A'],['paperB','B'],['rollWidth','roll'],['overlap','overlap']])$('#'+id).onchange=e=>{let v=num(e.target.value);if(Number.isFinite(v))state[k]=G.clamp(v,k==='overlap'?0:1,k==='overlap'?20:300);refreshDimensions(k!=='roll')};
$('#paperPattern').onchange=e=>{state.pattern=e.target.value;drawAll()};$('#openStyle').onclick=()=>activatePage('style');$('#browseTechniques').onclick=$('#browseBottom').onclick=$('#browseTop').onclick=()=>activatePage('library');$('#returnStudio').onclick=()=>activatePage('studio');
$('#librarySearch').oninput=e=>{librarySearch=e.target.value;renderLibrary()};$$('[data-filter]').forEach(b=>b.onclick=()=>{libraryFilter=b.dataset.filter;$$('[data-filter]').forEach(c=>c.classList.toggle('active',c===b));renderLibrary()});
$('#prevStep').onclick=()=>gotoStep(state.step-1);$('#nextStep').onclick=nextStep;$('#guideLine').onclick=useGuide;$('#undoBtn').onclick=undo;$('#redoBtn').onclick=redo;$('#resetPaper').onclick=()=>resetSheet(true);
$('#foldSide').onchange=e=>{state.side=+e.target.value;renderStatus();drawAll()};$('#foldAngle').oninput=e=>{state.angle=+e.target.value;$('#angleReadout').textContent=state.angle+'°';renderStatus();drawAll()};$('#contactMode').onchange=e=>{state.contact=e.target.checked;drawAll();msg(state.contact?'Approximate gift-contact constraint enabled':'Free paper: gift contact disabled')};$('#reverseFold').onchange=e=>{state.reverse=e.target.checked;drawAll()};$('#tiltView').onclick=()=>{state.tilt=state.tilt>.1?0:.75;state.yaw=state.tilt?-.25:0;$('#tiltView').textContent=state.tilt?'Top view':'Tilt view';drawAll()};
$('#applyCrease').onclick=mark;$('#applyFold').onclick=apply;$('#zoomIn').onclick=()=>zoom(1.2);$('#zoomOut').onclick=()=>zoom(1/1.2);$('#fitView').onclick=()=>{state.zoom=1;state.pan=[0,0];drawAll()};$('#togglePreview').onclick=()=>setView('box');$('#resetOrbit').onclick=()=>{state.boxYaw=-.7;state.boxTilt=.85;state.zoom=1;drawAll()};$('#showBoxFinished').onclick=()=>{state.showFinished=!state.showFinished;$('#showBoxFinished').textContent=state.showFinished?'Show current stage':'Show finished';drawAll()};
$('#customPaper').oninput=e=>{state.paperColor=e.target.value;renderSwatches();renderPalettes();drawAll()};$('#customRibbon').oninput=e=>{state.ribbonColor=e.target.value;renderPalettes();drawAll()};$('#ribbonStyle').onchange=e=>{state.ribbonStyle=e.target.value;drawAll()};$('#ribbonWidth').oninput=e=>{state.ribbonWidth=+e.target.value;$('#ribbonWidthLabel').textContent=fmt(state.ribbonWidth)+' '+state.unit;drawAll()};
$$('[data-jump-to]').forEach(b=>b.onclick=()=>$(b.dataset.jumpTo).scrollIntoView({behavior:'smooth',block:'start'}));
$('#helpBtn').onclick=()=>$('#helpDialog').showModal();$$('.close-modal').forEach(b=>b.onclick=()=>b.closest('dialog').close());
document.addEventListener('keydown',e=>{if(ends&&!e.ctrlKey&&!e.metaKey)return;if(['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName))return;if(state.page!=='studio')return;if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();e.shiftKey?redo():undo()}else if(e.key==='Escape'){gesture=null;foldCanvas.classList.remove('grabbing');hinge=null;hingeMarked=false;pointerHint();renderStatus();drawAll()}else if(e.key.toLowerCase()==='g')setTool('grab');else if(e.key.toLowerCase()==='c')setTool('crease');else if(e.key.toLowerCase()==='k')setTool('corner');else if(e.key.toLowerCase()==='o')setTool('orbit');else if(e.key.toLowerCase()==='m')setTool('gift')});
document.addEventListener('keydown',e=>{if(e.code==='Space'&&state.page==='studio'&&!$('#schoolDialog').open&&!['INPUT','SELECT','TEXTAREA','BUTTON'].includes(document.activeElement?.tagName)){spacePan=true;e.preventDefault();foldCanvas.style.cursor='grab'}});document.addEventListener('keyup',e=>{if(e.code==='Space'){spacePan=false;foldCanvas.style.cursor=['grab','gift','pan','orbit'].includes(state.tool)?'grab':'crosshair'}});window.addEventListener('blur',()=>spacePan=false);
// Prevent stale pointer/pending fold state after the scene is rebuilt.
let simple=true,quickPlan=null;
const quick=$('#easy'),shell=$('.canvas-panel');
function cornerPlan(end){
 let t=target(),sign=edgeSide==='near'||edgeSide==='right'?1:-1,axis=['near','far'].includes(edgeSide)?1:0;
 let options=[];
 for(let p of panels)for(let [i,uv] of p.uv.entries()){
 if(Math.abs(Math.abs(uv[0])-state.A/2)>.0001||Math.abs(Math.abs(uv[1])-state.B/2)>.0001||p.points.length===3)continue;
 let normal=G.normal(p.points),v=p.points[i],facing=Math.abs(normal[2])>.5?[0,0,1]:G.sub(v,[t.cx,t.cy,v[2]]);
 let c=G.cornerHinge(p,i,.42,facing);if(!c)continue;
 let dist=sign*uv[axis]/(axis?state.B:state.A)+end*uv[1-axis]/(axis?state.A:state.B);
 if(dist<.99)continue;
 let split=G.splitForFold(panels,c.h,c.dir);
 if(!split.error&&split.moving.length===1)options.push({...c,dist,split});
 }
 return options.sort((a,b)=>b.dist-a.dist)[0]
}
function refreshEasy(){
 quick.hidden=state.view!=='paper'||!isRect()||state.mode==='guided';
 if(state.mode==='guided'){quickPlan=null;shell.classList.remove('simple');if(guided())boxCard();return}
 shell.classList.toggle('simple',simple&&!quick.hidden);
 if(quick.hidden)return;
 $('#switchMode').textContent=simple?'Precision tools':'Quick folds';if(!simple)$('#workspaceSub').textContent='Draw a crease or drag a gold handle to fold.';
 $('#easyBody').hidden=!simple;if(!simple)return;
 const get=(side,level)=>G.boxEdgePlan(panels,target(),side,level);
 let top=get(edgeSide,'top'),base=get(edgeSide,'base');
 quickPlan=!top.error?top:!base.error?base:null;
 const other={near:'far',far:'near',left:'right',right:'left'}[edgeSide];
 let next=[other,'near','far','left','right'].find(s=>!get(s,'top').error||!get(s,'base').error);
 $('#easySide').value=edgeSide;
 $('#up').disabled=!!animation||!!base.error;
 $('#over').disabled=!!animation||!!top.error;
 $('#up').classList.toggle('go',!base.error&&!!top.error);
 $('#over').classList.toggle('go',!top.error);
 $('#switchEdge').disabled=!!animation||!next;
 $('#switchEdge').hidden=!!quickPlan||!next;
 $('#switchEdge').textContent='Use '+next+' edge →';
 $('#switchEdge').onclick=()=>pickEdge(next);
 $('#suggest').textContent=animation?'Folding…':!top.error?'Fold the standing flap over the top.':!base.error?'Lift the highlighted flap against the box.':next?'This side is done. Choose another edge.':'Try a corner tuck or undo a fold.';
 $('#easyUndo').disabled=!past.length||!!animation;
 let a=cornerPlan(1),b=cornerPlan(-1);
 let pick=$('#endPick');pick.options[0].textContent=pick.options[1].textContent='';
 let horizontal=['near','far'].includes(edgeSide);
 pick.options[0].textContent=horizontal?'Right tip':'Near tip';pick.options[1].textContent=horizontal?'Left tip':'Far tip';
 pick.options[0].disabled=!a;pick.options[1].disabled=!b;
 if(!a&&b)pick.value='-1';if(a&&!b)pick.value='1';
 $('#tuck').disabled=!!animation||(!a&&!b);
 $('#cornerScore').disabled=$('#tuck').disabled;
 $('#edgeScore').disabled=!!animation||!quickPlan;
 $('#edgeScore').textContent=!top.error?'Crease top':'Crease edge';
 if((pick.value==='1'?a:b)?.h&&hasMark((pick.value==='1'?a:b).h))$('#cornerScore').disabled=true;
 if(quickPlan&&hasMark(quickPlan.h))$('#edgeScore').disabled=true;
 pick.disabled=!!animation||(!a&&!b);
 if(state.tool==='grab')$('#workspaceSub').textContent='Gold shows the flap. The dashed triangle marks the tuck.';
 $('#easySide').disabled=!!animation;
}
function pickEdge(side){edgeSide=side;hinge=null;hingeMarked=guideActive=false;renderStatus();drawAll()}
$('#easySide').onchange=e=>pickEdge(e.target.value);
$('#switchMode').onclick=()=>{simple=!simple;renderStatus();drawAll()};
$('#easyUndo').onclick=undo;
$('#up').onclick=()=>edgeAction('base',false);
$('#over').onclick=()=>edgeAction('top',false);
function hasMark(h){return panels.some(p=>p.id===h.panelId&&p.marks.some(m=>m.every(v=>G.len(G.cross(G.sub(v,h.a),h.u))<1e-5)))}
$('#edgeScore').onclick=()=>edgeAction(G.boxEdgePlan(panels,target(),edgeSide,'top').error?'base':'top',true);
$('#cornerScore').onclick=()=>{
 const plan=cornerPlan(+$('#endPick').value);if(!plan||animation)return;
 hinge=plan.h;hingeMarked=hasMark(hinge);guideActive=false;state.side=plan.dir;state.angle=180;state.reverse=false;
 $('#foldAngle').value=180;$('#angleReadout').textContent='180°';$('#foldSide').value=plan.dir;$('#reverseFold').checked=false;
 setTool('grab');mark();msg('Diagonal creased. Tap Corner tuck to fold the triangle.')
};
$('#tuck').onclick=()=>{
 if(animation)return;
 let c=cornerPlan(+$('#endPick').value);if(!c)return;
 let theta=c.dir*Math.PI;
 if(state.contact&&Math.abs(G.limitAngle(c.split.moving,c.h,theta,targetInside))<3.13){
 msg('The box blocks this tuck. Try the other corner or lift the flap first.');return}
 hinge=c.h;hingeMarked=hasMark(c.h);guideActive=false;state.angle=180;state.side=c.dir;state.reverse=false;
 $('#foldAngle').value=180;$('#angleReadout').textContent='180°';$('#foldSide').value=c.dir;$('#reverseFold').checked=false;apply()
};
function showQuick(ctx,F){
 if(guided()){showFlap(ctx,F);return}
 if(!simple||quick.hidden||animation||gesture||hinge||state.tool!=='grab')return;
 ctx.save();
 if(quickPlan){
 for(let p of quickPlan.moving){path(ctx,p.points.map(F.project));ctx.fillStyle='rgba(255,208,110,.19)';ctx.fill();ctx.strokeStyle='#fcd180';ctx.lineWidth=2;ctx.stroke()}
 let a=F.project(G.center(quickPlan.moving[0].points)),b=F.project(G.lerp(quickPlan.h.a,quickPlan.h.b,.5));
 if(Math.hypot(a[0]-b[0],a[1]-b[1])>18)drawArrow(ctx,a,b,'#ffdf96')
 }
 let c=cornerPlan(+$('#endPick').value);
 if(c){path(ctx,[c.h.a,c.point,c.h.b].map(F.project));ctx.fillStyle='rgba(255,197,97,.53)';ctx.fill();ctx.strokeStyle='#ffe4ae';ctx.setLineDash([5,3]);ctx.lineWidth=2;ctx.stroke()}
 ctx.restore()
}
$('#endPick').onchange=()=>pickEdge(edgeSide);
function satin(ctx,ps){
 let xs=ps.map(p=>p[0]),ys=ps.map(p=>p[1]),g=ctx.createLinearGradient(Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys));
 g.addColorStop(0,'rgba(255,255,245,.23)');g.addColorStop(.45,'rgba(255,255,245,.025)');g.addColorStop(1,'rgba(9,26,25,.19)');ctx.fillStyle=g;ctx.fill()
}

let ends=null,endFrame=0,endTween=null,endHits=[],endAim=[];
const endNames=['Press top down','Crease diagonals','Tuck left wing','Tuck right wing','Lift bottom flap','Tape end'];
const endTips=['Push the top overhang down against the end face.','Press along the two gold diagonals to form the wings.','Push the left wing flat against the end.','Fold the right wing over the first layer.','Bring the bottom flap up over both wings.','Secure the overlap with a strip of tape.'];
function sleeveReady(){
 if(!isRect()||folds<4)return false;
 let t=target(),local=v=>[(v[0]-t.cx)*Math.cos(t.yaw)+(v[1]-t.cy)*Math.sin(t.yaw),-(v[0]-t.cx)*Math.sin(t.yaw)+(v[1]-t.cy)*Math.cos(t.yaw),v[2]];
 let ps=panels.map(p=>p.points.map(local)),top=ps.filter(p=>p.every(v=>Math.abs(v[2]-t.H)<.05));
 let wall=s=>ps.some(p=>p.every(v=>Math.abs(v[1]-s*t.W/2)<.05)&&Math.max(...p.map(v=>v[2]))>t.H-.05);
 return wall(-1)&&wall(1)&&top.length>=2;
}
function focusEnd(i,from=null){
 ends.side=i;state.pan=[0,0];state.zoom=1;let yaw=target().yaw+(i?1:-1)*1.29;
 if(from!==null){state.yaw=from;glide(yaw,1.19)}else{state.yaw=yaw;state.tilt=1.19}
 renderStatus();drawAll()
}
function beginEnds(){
 if(animation||ends)return;
 let t=target();
 if(!sleeveReady()){
 if(!isRect()||state.tech!==0||(folds||creases)&&!guided()){msg('Finish the two long sides first, or reset for end practice.');return}
 let all=panels;
 for(let side of ['near','far'])for(let level of ['base','top']){
 let p=G.boxEdgePlan(all,t,side,level);if(p.error){msg('Center the box and use automatic paper sizing.');return}
 all=[...p.fixed,...G.rotatePanels(p.moving,p.h,p.theta)]
 }
 saveHistory();panels=all;folds=4;creases=4
 }else saveHistory();
 simple=true;hinge=null;hingeMarked=false;guideActive=false;gesture=null;
 let ext=panels.flatMap(p=>p.points.map(v=>(v[0]-t.cx)*Math.cos(t.yaw)+(v[1]-t.cy)*Math.sin(t.yaw)));
 ends={side:0,stage:[0,0],extra:[Math.max(0,Math.max(...ext)-t.L/2),Math.max(0,-Math.min(...ext)-t.L/2)]};
 focusEnd(0,guided()?state.yaw:null)
}
function exitEnds(){
 if(!ends)return;cancelAnimationFrame(endFrame);endTween=null;
 while(ends&&past.length){future.push(snapshot());historyLoad(past.pop())}
 if(ends)ends=null;
 renderStatus();drawAll()
}
function endMove(k,from=0){
 if(!ends||endTween||k!==ends.stage[ends.side])return;
 saveHistory();let i=ends.side,span=(still()?1:600)*(1-from);endTween={i,k,p:from};let start=performance.now();
 renderStatus();
 function tick(now){
 if(!endTween||!ends)return;
 let u=G.clamp((now-start)/span,0,1);endTween.p=from+(1-from)*u*u*(3-2*u);
 if(u<1){drawFold();endFrame=requestAnimationFrame(tick);return}
 ends.stage[i]++;endTween=null;
 if(k===1)creases+=2;else if(k!==5){folds++;creases++}
 renderStatus();drawAll()
 }
 endFrame=requestAnimationFrame(tick)
}
function highlight(b){if(b&&!b.disabled){b.classList.add('nextMove');b.setAttribute('aria-current','step')}}
function endControls(){
 const busy=!!endTween,i=ends.side,k=ends.stage[i],complete=ends.stage.every(v=>v===6);
 $('#endGuide').textContent=complete?'Both ends closed. Orbit to check the seams.':k===6?'This end is sealed. Turn to the other end.':(i?'Left':'Right')+' end · '+(k+1)+'/6 · '+endTips[k];
 pointerHint();
 $('#workspaceSub').textContent='Follow the gold outline to close each end.';
 $('#layerCount').textContent=ends.stage.filter(x=>x===6).length+' of 2 ends sealed';
 $('#endUndo').disabled=busy||!past.length;
 $('#endRedo').disabled=busy||!future.length;
 $$('[data-end]').forEach(b=>{let j=+b.dataset.end;b.disabled=busy;b.setAttribute('aria-pressed',String(i===j));b.textContent=(j?'Left':'Right')+' end'+(ends.stage[j]===6?' ✓':'');if(k===6&&!complete&&j!==i)highlight(b)});
 $$('[data-closefold]').forEach(b=>{let j=+b.dataset.closefold;b.disabled=busy||j!==k;b.textContent=(j<k?'✓ ':'')+endNames[j];if(j===k)highlight(b)});
 let gap=target().H-2*ends.extra[i];
 $('#shortEnd').hidden=gap<=.01;
 $('#shortEnd').textContent='Short overhang. Add '+fmt(gap/2)+' '+state.unit+' or more at this end for the top and bottom to meet.';
}
function guideLive(){
 $$('.nextMove').forEach(b=>{b.classList.remove('nextMove');b.removeAttribute('aria-current')});
 let active=!!ends&&state.view==='paper';
 shell.classList.toggle('closingEnds',active);
 $('#endControls').hidden=!active;$('#easyBody').hidden=!!ends||!simple;$('#switchMode').hidden=!!ends;
 if(active){endControls();return}
 if(ends||quick.hidden||!simple)return;
 $('#openEnds').hidden=true;if(animation)return;
 $('#tourStart').textContent='Find next move';
 let ready=sleeveReady(),fresh=!folds&&!creases&&state.tech===0;
 $('#openEnds').hidden=!ready&&!fresh;$('#openEnds').textContent=ready?'Fold in the ends →':'Practice ends';
 let next=ready?'openEnds':quickPlan?(!$('#edgeScore').disabled?'edgeScore':!$('#over').disabled?'over':'up'):!$('#switchEdge').hidden?'switchEdge':null;
 if(hingeMarked&&hinge&&cornerPlan(+$('#endPick').value)?.h&&hasMark(cornerPlan(+$('#endPick').value).h))next='tuck';
 if(next)highlight($('#'+next));
 if(ready)$('#suggest').textContent='Both long sides are wrapped. Close the open ends.';
 else if(next==='edgeScore')$('#suggest').textContent='Press a crease against the highlighted box edge.';
 else if(next==='tuck')$('#suggest').textContent='Fold the triangle along the crease you just made.';
}
function orbitBy(dx,dy){
 const box=state.view==='box';viewCamera((box?state.boxYaw:state.yaw)+dx*.27,G.clamp((box?state.boxTilt:state.tilt)+dy*.17,0,1.53))
}
$$('[data-turn]').forEach(b=>b.onclick=()=>orbitBy(...b.dataset.turn.split(',').map(Number)));
document.addEventListener('keydown',e=>{
 if(state.page!=='studio'||$('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 let move={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
 if(move){e.preventDefault();orbitBy(...move)}
},true);
$('#openEnds').onclick=()=>{beginEnds();if(ends)$('#canvasArea').scrollIntoView({block:'start',behavior:'smooth'})};$('#endUndo').onclick=undo;$('#endRedo').onclick=redo;$('#leaveEnds').onclick=exitEnds;
$$('[data-end]').forEach(b=>b.onclick=()=>focusEnd(+b.dataset.end));
$$('[data-closefold]').forEach(b=>b.onclick=()=>endMove(+b.dataset.closefold));
// Local end coordinates: outward distance, across the face, height.
function drawEnds(ctx,F){
 const t=target(),{L,W,H}=t,camera=F.cam.eye;
 const eye=[camera[0]*Math.cos(t.yaw)+camera[1]*Math.sin(t.yaw),camera[1]*Math.cos(t.yaw)-camera[0]*Math.sin(t.yaw),camera[2]];
 const span=L+2*Math.max(...ends.extra),cs=Math.abs(Math.cos(state.yaw-t.yaw)),sn=Math.abs(Math.sin(state.yaw-t.yaw));
 const scale=Math.max(1,Math.min((F.w-64)/(span*cs+W*sn),(F.h-108)/((span*sn+W*cs)*Math.cos(state.tilt)+H*Math.sin(state.tilt))))*state.zoom;
 const offset=G.project(localBox([0,0,H/2],t),F.cam,scale,0,0);
 const proj=p=>G.project(localBox(p,t),F.cam,scale,F.cx-offset[0],F.cy-offset[1]);
 const paper=state.paperColor,aim=[];endHits=[];
 // `outward` is the printed side of a loose flap; seen from behind it is plain.
 function face(points,color,lit=false,outward=null){
 let ps=points.map(proj),back=outward&&G.dot(outward,eye)<0,card=color==='#cdb58e'||color.length>7;path(ctx,ps);ctx.fillStyle=back?shade(INSIDE,.95):card?color:printed(ctx,points,proj,color);ctx.fill();satin(ctx,ps);if(lit)endHits.push(ps);
 ctx.lineJoin='round';ctx.lineWidth=lit?2.7:1;ctx.strokeStyle=lit?'#ffcd64':'#112f2955';ctx.stroke();
 if(lit){ctx.fillStyle='#ffc45942';ctx.fill()}
 }
 function stroke(a,b,gold=false){ctx.save();ctx.setLineDash([5,3]);ctx.lineWidth=gold?3:1.5;ctx.strokeStyle=gold?'#ffcc59':'#fff1c9';path(ctx,[proj(a),proj(b)],false);ctx.stroke();ctx.restore()}
 function end(i){
 let s=i?-1:1,k=ends.stage[i],e=Math.min(ends.extra[i],H,W),lit=j=>i===ends.side&&k===j;
 const v=(x,y,z)=>[s*(L/2+x),-s*y,z],w=W/2;
 const amt=j=>k>j?1:endTween?.i===i&&endTween.k===j?endTween.p:0;
 const top=amt(0)*Math.PI/2,bot=amt(4)*Math.PI/2;
 const wing=[amt(2)*Math.PI/2,amt(3)*Math.PI/2];
 let d=Math.min(e,w,H/2);
 let front=s*eye[0]>0;
 if(front)face([v(0,-w,0),v(0,w,0),v(0,w,H),v(0,-w,H)],'#cdb58e');
 const upper=(a,b)=>v(e*Math.cos(top),a*(w-b),H-e*Math.sin(top)),lower=(a,b)=>v(e*Math.cos(bot),a*(w-b),e*Math.sin(bot));
 const side=(a,z)=>{let angle=wing[a<0?0:1];return v(e*Math.cos(angle),a*(w-e*Math.sin(angle)),z)};
 const topPanel=()=>face([v(0,-w,H),v(0,w,H),upper(1,d),upper(-1,d)],shade(paper,1.14),lit(0),[s*Math.sin(top),0,Math.cos(top)]);
 const bottomPanel=()=>face([v(0,-w,0),v(0,w,0),lower(1,d),lower(-1,d)],shade(paper,1.17),lit(4),[s*Math.sin(bot),0,-Math.cos(bot)]);
 if(k<4)bottomPanel();
 topPanel();
 for(let a of [-1,1]){
 let j=a<0?2:3,q=wing[j-2],A=v(0,a*w,H),B=v(0,a*w,0),C=side(a,H-d),D=side(a,d);
 let high=upper(a,d),low=lower(a,d);
 let out=[s*Math.sin(q),-s*a*Math.cos(q),0];
 let tip=v(e*Math.cos(top),a*w,H-e*Math.sin(top)),foot=side(a,0);
 face([A,high,tip],shade(paper,.96),false,out);face([A,tip,C],shade(paper,.86),lit(1),out);
 face([B,D,foot],shade(paper,.94),false,out);face([B,foot,low],shade(paper,.84),false,out);
 face([A,B,D,C],shade(paper,a===1?1.07:1),lit(j),out);
 if(k>=1&&k<5){stroke(A,lit(1)&&endTween?G.lerp(A,C,amt(1)):C,lit(1));if(k>=2)stroke(B,D,lit(j))}
 if(lit(j)){aim[0]=proj(side(a,H/2));aim[1]=proj(v(0,a*(w-e),H/2));drawArrow(ctx,...aim,'#ffcd64')}
 }
 if(k>=4)bottomPanel();
 if(lit(0)||lit(4)){let b=k===4;aim[0]=proj(b?lower(0,0):upper(0,0));aim[1]=proj(v(0,0,b?e:H-e));drawArrow(ctx,...aim,'#ffca53')}
 if(k>=5){
 let h=Math.min(H*.31,.8),z=Math.min(H*.8,e),b=W*.09;
 face([v(.02,-b,z+h/2),v(.02,b,z+h/2),v(.02,b,z+h/2-h*amt(5)),v(.02,-b,z+h/2-h*amt(5))],'#f5e8bfbb');
 if(lit(5))stroke(v(.02,0,z+h/2),v(.02,0,z-h/2),true)
 }
 }
 let near=eye[0]>=0?0:1;end(1-near);
 let y=eye[1]>=0?W/2:-W/2;
 face([[-L/2,y,0],[L/2,y,0],[L/2,y,H],[-L/2,y,H]],shade(paper,.85));
 face([[-L/2,-W/2,H],[L/2,-W/2,H],[L/2,W/2,H],[-L/2,W/2,H]],paper);
 stroke([-L/2,0,H],[L/2,0,H]);
 end(near);if(!endTween)endAim=aim
}

const observer=new ResizeObserver(()=>requestAnimationFrame(drawAll));[foldCanvas,boxCanvas,miniCanvas,styleCanvas].forEach(c=>observer.observe(c));

// ---------------------------------------------------------------------------
// Guided mode: one instruction, one button. The box wrap (technique 0) drives the
// real paper model; every other technique uses the practice diagram in coach.js.
let playing=false,playTimer=0,glideFrame=0;
function guided(){return state.mode==='guided'&&state.tech===0&&isRect()}
function diagram(){return state.mode==='guided'&&!guided()}
function still(){return matchMedia('(prefers-reduced-motion:reduce)').matches}
function completeTechnique(i){saved[i]=true;try{localStorage.setItem('wrap-studio-progress',JSON.stringify(saved))}catch{}if(state.page==='library')renderLibrary()}
let card={};
function renderCard(v){
 card=v;if(state.view==='box'){v={...v,title:v.done?'Finished wrap':'Preview of the finished look',text:v.done?'Change the paper and ribbon in Colors & tools, or wrap it again.':'Drag to turn it. Go back whenever you are ready for the next move.',note:'',action:v.done?'Wrap it again':'Back to folding',busy:false,canBack:false,canPlay:false}}
 $('#ccCount').textContent=v.count;$('#ccTitle').textContent=v.title;$('#ccText').textContent=v.text;$('#ccNote').textContent=v.note||'';$('#ccNote').hidden=!v.note;
 $('#ccDo').textContent=v.action;$('#ccDo').setAttribute('aria-disabled',String(!!v.busy||!!v.playing));$('#ccBack').disabled=!v.canBack||v.playing;
 $('#ccPlay').hidden=!v.canPlay;$('#ccPlay').textContent=v.playing?'❚❚ Pause':'▶ Watch';$('#ccSkip').hidden=!v.canSkip;
 const track=$('#ccTrack');if(track.children.length!==v.steps||track.dataset.jump!==String(diagram())){track.dataset.jump=diagram();track.innerHTML=Array.from({length:v.steps},(_,i)=>diagram()?'<button aria-label="Go to step '+(i+1)+'"></button>':'<span></span>').join('');[...track.children].forEach((b,i)=>{if(diagram())b.onclick=()=>{setView('paper');coach.jump(i)}})}
 [...track.children].forEach((b,i)=>b.className=i<v.step||v.done?'done':i===v.step?'current':'')
}
function syncGuided(){
 if(state.mode==='guided')$('#workspaceSub').textContent=state.view==='box'?'Schematic preview of the finished gift.':diagram()?'Simplified practice diagram, one move at a time.':'Real folding geometry, sized to your box.';
 const on=state.mode==='guided',flat=diagram();
 document.body.classList.toggle('guided',on);document.body.classList.toggle('diagram',flat&&state.view==='paper');$('#coachCard').hidden=!on;
 foldCanvas.hidden=state.view!=='paper'||flat;boxCanvas.hidden=state.view!=='box';$('#practiceCanvas').hidden=state.view!=='paper'||!flat;
 if(!flat){coach.leave();syncGuided.id=null}
 else if(syncGuided.id!==state.tech){syncGuided.id=state.tech;coach.start(state.tech)}
 else renderCard(card);
 if(guided())boxCard()
}
// What comes next is read from the paper itself, so dragging, tapping, undo and
// the button can never disagree.
const sides=[
 {side:'near',up:['Lift the near side','Bring the gold flap up against the box, pressing a crease along its bottom edge.','Lift the flap'],over:['Fold it over the top','Crease along the top edge, then lay the flap flat across the box.','Fold it over']},
 {side:'far',up:['Lift the far side','Keep the first flap down with one hand. Bring the opposite side up against the box.','Lift the flap'],over:['Overlap and tape the seam','Turn the raw edge under about ½ in, pull it snug over the first flap and tape it down.','Tape the seam']}];
const endText=[
 ['Press the top flap down','Push the paper hanging from the top flat against the end of the box.','Press it down'],
 ['Crease the two diagonals','Two triangles form beside the flap. Run a finger down each gold line to sharpen it.','Crease both'],
 ['Tuck the first wing','Fold the side paper flat against the end, following the diagonal.','Tuck it in'],
 ['Tuck the second wing','Do the same on the other side. The end should look like an envelope.','Tuck it in'],
 ['Lift the bottom flap','Turn its raw edge under, then bring it up over both wings.','Lift the flap'],
 ['Tape the end shut','One short strip across the overlap holds everything.','Tape it']];
function nextBoxMove(){
 if(ends){const i=ends.side,k=ends.stage[i];if(ends.stage.every(v=>v===6))return {done:true,at:16};if(k===6)return {turn:1-i,at:10};return {end:k,at:4+(ends.stage[1-i]===6?6:0)+k,text:endText[k]}}
 if(!folds){const t=target();if(state.B+1e-6<2*(t.W+t.H)||state.A<t.L)return {stuck:true,at:0}}
 for(let j=0;j<2;j++){const v=sides[j],top=G.boxEdgePlan(panels,target(),v.side,'top');if(!top.error)return {plan:top,level:'top',side:v.side,at:j*2+1,text:v.over};
  const base=G.boxEdgePlan(panels,target(),v.side,'base');if(!base.error)return {plan:base,level:'base',side:v.side,at:j*2,text:v.up}}
 return sleeveReady()?{open:true,at:4}:{stuck:true,at:folds}
}
let boxMove=null;
function boxCard(){
 boxMove=nextBoxMove();const m=boxMove,busy=!!animation||!!endTween||!!glideFrame;quickPlan=m.plan||null;if(m.side)edgeSide=m.side;
 const step=m.done?6:m.at<2?0:m.at<4?1:(m.at-4)%6<2?2:(m.at-4)%6<4?3:4;
 if(state.step!==step||state.showFinished!==!!m.done){state.step=step;state.showFinished=!!m.done;renderGuide()}
 if(m.done&&!saved[0])completeTechnique(0);
 let note='';if(ends&&!m.done){const gap=target().H-2*ends.extra[ends.side];if(gap>.01)note='This sheet is short at the ends. Add '+fmt(gap/2)+' '+state.unit+' or more on each end so the flaps meet.'}
 const info=m.done?['Wrapped','Both ends are sealed. Turn it around to check the seams, then see it with a ribbon.','See it with a ribbon']:m.turn!==undefined?['One end done','Turn the box around and close the other end the same way.','Turn the box']:m.open?['Turn to an open end','The long sides are wrapped. Now close the two open ends, one at a time.','Turn the box']:m.stuck?['This sheet will not reach','The paper is too small to go around this box.','Use the right size']:m.text;
 const where=m.done?'All 16 moves':(m.at<4?'Long sides':m.at<10?'First end':'Second end')+' · move '+Math.min(16,m.at+1)+' of 16';
 renderCard({count:where,title:info[0],text:info[1],action:info[2],note,busy,step:m.at,steps:16,done:!!m.done,canBack:!!past.length&&!busy,canPlay:!m.done&&!m.stuck,playing,canSkip:!ends&&!m.stuck&&!busy&&!playing})
}
function boxAct(){
 const m=nextBoxMove();if(animation||endTween||glideFrame)return;
 if(m.done){setView('box');return}
 if(m.stuck){state.auto=true;$('#autoPaper').checked=true;state.giftOffset=[0,0];state.giftSpin=0;refreshDimensions();return}
 if(m.open){beginEnds();return}
 if(m.turn!==undefined){focusEnd(m.turn,state.yaw);return}
 if(m.end!==undefined){endMove(m.end);return}
 foldFlap(m,0)
}
function foldFlap(m,theta){activateEdgePlan(m.plan,m.level,false,true);if(!animation)return;if(still())animation.current=animation.target;else if(theta)animation.current=theta;renderStatus()}
function stopPlaying(){playing=false;clearTimeout(playTimer)}
function playBox(){
 if(playing){stopPlaying();boxCard();pointerHint();return}
 if(nextBoxMove().done)return;playing=true;pointerHint();
 (function run(){if(!playing||!guided()||state.view!=='paper'||state.page!=='studio'){stopPlaying();if(guided())boxCard();return}
  if(!animation&&!endTween&&!glideFrame){if(nextBoxMove().done){stopPlaying();boxCard();pointerHint();return}boxAct();playTimer=setTimeout(run,700)}else playTimer=setTimeout(run,120)})()
}
// Swing the camera instead of cutting, so it is clear which end you moved to.
function glide(yaw,tilt){
 cancelAnimationFrame(glideFrame);const y=state.yaw,t=state.tilt,t0=performance.now(),span=still()?1:650;
 const run=now=>{const u=G.clamp((now-t0)/span,0,1),e=u*u*(3-2*u);state.yaw=y+(yaw-y)*e;state.tilt=t+(tilt-t)*e;glideFrame=u<1?requestAnimationFrame(run):0;if(!glideFrame)renderStatus();drawAll()};
 glideFrame=requestAnimationFrame(run)
}
function showFlap(ctx,F){
 if(!quickPlan||animation||gesture?.type==='grab')return;ctx.save();ctx.lineJoin='round';
 for(const p of quickPlan.moving){path(ctx,p.points.map(F.project));ctx.fillStyle='rgba(245,184,63,.30)';ctx.fill();ctx.strokeStyle='#e2a02f';ctx.lineWidth=2.5;ctx.stroke()}
 const a=G.center(quickPlan.moving[0].points),b=G.lerp(quickPlan.h.a,quickPlan.h.b,.5),mid=[...F.project(b)],from=F.project(a);
 const seg=[quickPlan.h.a,quickPlan.h.b].map(F.project);ctx.setLineDash([7,5]);ctx.strokeStyle='#8a5a12';path(ctx,seg,false);ctx.stroke();ctx.setLineDash([]);
 // Arrow follows the flap's real path: from its middle now to its middle once folded.
 const to=F.project(G.rotatePoint(a,quickPlan.h,quickPlan.theta));if(Math.hypot(to[0]-from[0],to[1]-from[1])>14){ctx.strokeStyle='#fff';ctx.lineWidth=6;path(ctx,[from,to],false);ctx.stroke();ctx.restore();ctx.save();drawArrow(ctx,from,to,'#8a5a12')}
 ctx.restore()
}
function flapPanel(p){return quickPlan&&frame?quickPlan.moving.find(v=>G.inPolygon(p,v.points.map(frame.project))):null}
function overFlap(p){return ends?endHits.some(v=>G.inPolygon(p,v)):!!flapPanel(p)}
function guidedGrab(e,p){
 if(glideFrame||endTween)return 'orbit';
 if(ends){const m=nextBoxMove();if(m.end===undefined||!overFlap(p))return 'orbit';gesture={type:'endflap',id:e.pointerId,start:p,current:p,k:m.end,aim:[...endAim]};foldCanvas.setPointerCapture(e.pointerId);return null}
 const panel=flapPanel(p);if(!panel)return 'orbit';
 let n=G.normal(panel.points);if(G.dot(n,frame.cam.eye)<0)n=G.mul(n,-1);const world=frame.unproject(...p,panel.points[0],n);if(!world)return 'orbit';
 const whole=panels.find(v=>v.id===quickPlan.h.panelId)||panel;
 gesture={type:'grab',guided:true,id:e.pointerId,start:p,current:p,move:boxMove,existing:quickPlan.h,preview:null,grip:{world,screen:p,kind:'panel',p:whole,n}};foldCanvas.setPointerCapture(e.pointerId);foldCanvas.classList.add('grabbing');return null
}
function releaseFlap(g,p){
 const tap=Math.hypot(p[0]-g.start[0],p[1]-g.start[1])<7;if(!tap)updateGrip(g,p);const theta=g.preview?.theta||0;$('#dragReadout').hidden=true;
 if(tap)foldFlap(g.move,0);else if(Math.abs(theta)>.35)foldFlap(g.move,theta);else msg('Drag a little farther. It snaps into place.');
 pointerHint();drawAll()
}
function endFraction(g,p){const [a,b]=g.aim;if(!a||!b)return 0;const v=[b[0]-a[0],b[1]-a[1]];return G.clamp(((p[0]-g.start[0])*v[0]+(p[1]-g.start[1])*v[1])/Math.max(400,v[0]**2+v[1]**2),0,1)}
function dragEnd(g,p){const f=endFraction(g,p);if(!f)endTween=null;else endTween={i:ends.side,k:g.k,p:f};drawFold()}
function releaseEnd(g,p){const f=endFraction(g,p),tap=Math.hypot(p[0]-g.start[0],p[1]-g.start[1])<7;endTween=null;if(tap)endMove(g.k);else if(f>.3)endMove(g.k,f);else drawFold();pointerHint()}
// aria-disabled, not disabled: the button keeps keyboard focus between moves.
$('#ccDo').onclick=()=>{if($('#ccDo').getAttribute('aria-disabled')==='true')return;if(state.view==='box'){const again=card.done;setView('paper');if(again){if(guided()){resetSheet();boxCard()}else coach.act()}return}if(guided())boxAct();else coach.act()};
$('#ccBack').onclick=()=>guided()?undo():coach.back();
$('#ccPlay').onclick=()=>guided()?playBox():coach.play();
$('#ccSkip').onclick=()=>{if(!past.length||folds)resetSheet();beginEnds()};
$('#jumpSetup').onclick=()=>{$('.settings-panel').scrollIntoView({behavior:still()?'auto':'smooth',block:'start'});$('#dimensions input')?.focus({preventScroll:true})};

// Remember the setup, and accept a box handed over from Wrap Measure.
const SETUP='wrap-studio-setup',keep=['shape','dims','unit','paperColor','ribbonColor','pattern','ribbonStyle'];
function saveSetup(){try{localStorage.setItem(SETUP,JSON.stringify(Object.fromEntries(keep.map(k=>[k,state[k]]))))}catch{}}
(function restore(){
 let was={};try{was=JSON.parse(localStorage.getItem(SETUP)||'{}')||{}}catch{}
 const hex=v=>/^#[0-9a-f]{6}$/i.test(v),q=new URLSearchParams(location.search);
 if(presetDims[was.shape]&&Object.keys(presetDims[was.shape]).every(k=>was.dims?.[k]>0&&was.dims[k]<=100)){state.shape=was.shape;state.dims={...was.dims};state.tech=shapeMethod[was.shape]}
 if(was.unit==='cm')state.unit='cm';if(hex(was.paperColor))state.paperColor=was.paperColor;if(hex(was.ribbonColor))state.ribbonColor=was.ribbonColor;
 for(const [k,id] of [['pattern','paperPattern'],['ribbonStyle','ribbonStyle']])if([...$('#'+id).options].some(o=>o.value===was[k])){state[k]=was[k];$('#'+id).value=was[k]}
 if(['in','cm'].includes(q.get('unit')))state.unit=q.get('unit');
 const box=['l','w','h'].map(k=>num(q.get(k)));if(box.every(v=>v>0&&v<=100)){state.shape='box';state.dims={L:box[0],W:box[1],H:box[2]};state.tech=0;
  const t=+q.get('tech');if(q.has('tech')&&Number.isInteger(t)&&t>=0&&t<20&&!/Round/.test(category[t]))state.tech=t}
 $('#customPaper').value=state.paperColor;$('#customRibbon').value=state.ribbonColor;$$('[data-unit]').forEach(b=>b.classList.toggle('active',b.dataset.unit===state.unit));$$('[data-shape]').forEach(b=>b.classList.toggle('active',b.dataset.shape===state.shape));$('#techniqueSelect').value=state.tech
})();
addEventListener('pagehide',saveSetup);document.addEventListener('visibilitychange',()=>{if(document.hidden)saveSetup()});
renderDims();renderSwatches();renderQuick();refreshDimensions();setTool('grab');setMode('guided');renderStatus();drawAll();
new ResizeObserver(()=>requestAnimationFrame(drawAll)).observe($('#practiceCanvas'));
