// Small rigid-panel origami geometry engine. Units: inches, radians.
export const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]), mul=(a,s)=>a.map(v=>v*s), dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], len=a=>Math.hypot(...a), unit=a=>mul(a,1/(len(a)||1)), lerp=(a,b,t)=>add(a,mul(sub(b,a),t)), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const EPS=1e-7;
export function normal(poly){for(let i=1;i<poly.length-1;i++){let n=cross(sub(poly[i],poly[0]),sub(poly[i+1],poly[0]));if(len(n)>EPS)return unit(n)}return [0,0,1]}
export const center=ps=>mul(ps.reduce(add,[0,0,0]),1/ps.length);
export const area=ps=>{let a=0;for(let i=1;i<ps.length-1;i++)a+=len(cross(sub(ps[i],ps[0]),sub(ps[i+1],ps[0])))/2;return a}
export const makeSheet=(a,b)=>[{points:[[-a/2,-b/2,0],[a/2,-b/2,0],[a/2,b/2,0],[-a/2,b/2,0]],uv:[[-a/2,-b/2],[a/2,-b/2],[a/2,b/2],[-a/2,b/2]],marks:[],id:'sheet'}];
export const sideOf=(point,hinge)=>dot(sub(point,hinge.a),hinge.side);
export function makeHinge(a,b,n){let u=unit(sub(b,a));return {a,b,u,n:unit(n),side:unit(cross(n,u))}}
export function rotatePoint(p,h,theta){const v=sub(p,h.a),u=h.u,c=Math.cos(theta),s=Math.sin(theta);return add(h.a,add(add(mul(v,c),mul(cross(u,v),s)),mul(u,dot(u,v)*(1-c))))}
export function clipPoly(points,h,dir){let out=[];for(let i=0;i<points.length;i++){let a=points[i],b=points[(i+1)%points.length],da=dir*sideOf(a,h),db=dir*sideOf(b,h),ina=da>=-EPS,inb=db>=-EPS;if(ina)out.push(a);if(ina!==inb&&Math.abs(da-db)>EPS)out.push(lerp(a,b,da/(da-db)))}return out.filter((p,i)=>!i||len(sub(p,out[i-1]))>EPS).filter((p,i,arr)=>i!==arr.length-1||len(sub(p,arr[0]))>EPS)}
export function clipSegment(seg,h,dir){let [a,b]=seg,da=dir*sideOf(a,h),db=dir*sideOf(b,h);if(da>=-EPS&&db>=-EPS)return [a,b];if(da<-EPS&&db<-EPS)return null;let p=lerp(a,b,da/(da-db));return da>=-EPS?[a,p]:[p,b]}
export function hingeSegment(poly,h){let pts=[];for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length],da=sideOf(a,h),db=sideOf(b,h);if(Math.abs(da)<EPS)pts.push(a);if(da*db<0)pts.push(lerp(a,b,da/(da-db)))}if(pts.length<2)return null;pts.sort((a,b)=>dot(a,h.u)-dot(b,h.u));return len(sub(pts[0],pts.at(-1)))>EPS?[pts[0],pts.at(-1)]:null}
const coplanar=(p,h)=>p.points.every(v=>Math.abs(dot(sub(v,h.a),h.n))<1e-5);
// Paper vertices retain original sheet coordinates. This separates stacked
// layers that happen to occupy the same 3D position from actual attachments.
function clipMaterial(p,h,dir) {
 let points=[],uv=[];
 function push(w,t){if(!points.length||len(sub(w,points.at(-1)))>EPS){points.push(w);uv.push(t)}}
 for(let i=0;i<p.points.length;i++){let j=(i+1)%p.points.length,a=p.points[i],b=p.points[j],da=dir*sideOf(a,h),db=dir*sideOf(b,h),ina=da>=-EPS,inb=db>=-EPS;
  if(ina)push(a,p.uv[i]);if(ina!==inb&&Math.abs(da-db)>EPS){let t=da/(da-db);push(lerp(a,b,t),lerp(p.uv[i],p.uv[j],t))}}
 if(points.length>1&&len(sub(points[0],points.at(-1)))<EPS){points.pop();uv.pop()}
 return {points,uv};
}
const axisDist=(v,h)=>len(cross(sub(v,h.a),h.u));
// Find a shared interval on two material edges, then test its actual
// world-space endpoints. A fold acts as a hinge only along that interval.
function linkedAwayFromHinge(p,q,h){
 for(let i=0;i<p.uv.length;i++)for(let j=0;j<q.uv.length;j++){
  let a=p.uv[i],b=p.uv[(i+1)%p.uv.length],c=q.uv[j],d=q.uv[(j+1)%q.uv.length],v=sub(b,a),ll=dot(v,v);
  if(ll<EPS)continue;
  const det=(x,y)=>x[0]*y[1]-x[1]*y[0],tol=1e-6*Math.sqrt(ll);
  if(Math.abs(det(v,sub(c,a)))>tol||Math.abs(det(v,sub(d,a)))>tol)continue;
  let u=dot(sub(c,a),v)/ll,w=dot(sub(d,a),v)/ll,lo=Math.max(0,Math.min(u,w)),hi=Math.min(1,Math.max(u,w));if((hi-lo)*Math.sqrt(ll)<1e-6)continue;
  let P=lerp(p.points[i],p.points[(i+1)%p.points.length],lo),Q=lerp(p.points[i],p.points[(i+1)%p.points.length],hi);
  if(axisDist(P,h)>1e-5||axisDist(Q,h)>1e-5)return true;
 }
 return false;
}
export function markCrease(panels,h){let count=0;let result=panels.map(p=>{if(!coplanar(p,h)||(h.panelId!==undefined&&p.id!==h.panelId))return p;let segment=hingeSegment(p.points,h);if(!segment)return p;count++;return {...p,marks:[...p.marks,segment]}});return {panels:result,count}}
export function splitForFold(panels,h,dir){
 let pieces=[],candidates=[];
 for(let p of panels){
  // Old in-memory sheets without material coordinates are upgraded on their initial plane.
  if(!p.uv)p={...p,uv:p.points.map(v=>v.slice(0,2))};
  let vals=p.points.map(v=>dir*sideOf(v,h)),min=Math.min(...vals),max=Math.max(...vals),cp=coplanar(p,h),seg=cp?hingeSegment(p.points,h):null;
  if(cp&&min<-EPS&&max>EPS){
   let a=clipMaterial(p,h,-dir),b=clipMaterial(p,h,dir);
   if(a.points.length>2&&b.points.length>2&&area(a.points)>EPS&&area(b.points)>EPS){
    let fixed={...p,...a,id:p.id+':a',marks:[...p.marks.map(m=>clipSegment(m,h,-dir)).filter(Boolean),...(seg?[seg]:[])]},moving={...p,...b,id:p.id+':b',marks:[...p.marks.map(m=>clipSegment(m,h,dir)).filter(Boolean),...(seg?[seg]:[])]};
    let fi=pieces.push({p:fixed,origin:p.id,sign:-1})-1,mi=pieces.push({p:moving,origin:p.id,sign:1})-1;candidates.push({mi,fi,origin:p.id,score:area(moving.points)});continue;
   }
  }
  let k=pieces.push({p,origin:p.id,sign:cp&&max>EPS&&min>=-EPS?1:cp&&max<=EPS?-1:0})-1;
  if(cp&&seg&&max>EPS&&min>=-EPS)candidates.push({mi:k,fi:-1,origin:p.id,score:area(p.points)});
 }
 const eligible=candidates.filter(v=>h.panelId===undefined||v.origin===h.panelId).sort((a,b)=>b.score-a.score);
 let chosen=eligible[0];if(!chosen)return {error:'Choose a crease that crosses the selected paper panel and leaves material on both sides.'};
 let seen=new Set([chosen.mi]),queue=[chosen.mi];while(queue.length){let i=queue.pop();for(let j=0;j<pieces.length;j++)if(!seen.has(j)&&linkedAwayFromHinge(pieces[i].p,pieces[j].p,h)){seen.add(j);queue.push(j)}}
 if(chosen.fi!==-1&&seen.has(chosen.fi))return {error:'This flap is held by another crease. Score or fold the connecting corner first, then try again.'};
 let moving=pieces.filter((_,i)=>seen.has(i)).map(v=>v.p),fixed=[];for(let original of panels){let parts=pieces.map((v,i)=>({v,i})).filter(o=>o.v.origin===original.id);let stationary=parts.filter(o=>!seen.has(o.i));if(stationary.length===parts.length)fixed.push(original);else fixed.push(...stationary.map(o=>o.v.p))}
 if(!fixed.length)return {error:'This would rotate the entire sheet. Select a crease inside the paper or at a connected fold.'};
 return {fixed,moving};
}
// A rectangular gift's base/top edges are true world-space axes. The top
// crease is usable only when a previously lifted panel reaches that height.
export function boxEdgePlan(panels,t,edge,level){
 const {L,W,H,cx,cy,yaw}=t,rot=v=>[cx+v[0]*Math.cos(yaw)-v[1]*Math.sin(yaw),cy+v[0]*Math.sin(yaw)+v[1]*Math.cos(yaw),v[2]],rv=v=>[v[0]*Math.cos(yaw)-v[1]*Math.sin(yaw),v[0]*Math.sin(yaw)+v[1]*Math.cos(yaw),v[2]];
 let z=level==='top'?H:0;
 const edges={near:[[-L/2,W/2,z],[L/2,W/2,z],[0,1,0]],far:[[L/2,-W/2,z],[-L/2,-W/2,z],[0,-1,0]],left:[[-L/2,-W/2,z],[-L/2,W/2,z],[-1,0,0]],right:[[L/2,W/2,z],[L/2,-W/2,z],[1,0,0]]};
 let [a,b,out]=edges[edge]||edges.near,worldOut=rv(out),n=level==='top'?mul(worldOut,-1):[0,0,1],h=makeHinge(rot(a),rot(b),n),want=level==='top'?[0,0,1]:worldOut,dir=dot(h.side,want)>=0?1:-1;
 let candidates=panels.filter(p=>coplanar(p,h)&&hingeSegment(p.points,h)&&Math.max(...p.points.map(v=>dir*sideOf(v,h)))>EPS);
 candidates.sort((p,q)=>{const score=p=>{let seg=hingeSegment(p.points,h),x=dot(sub(seg[0],h.a),h.u),y=dot(sub(seg[1],h.a),h.u),span=len(sub(h.b,h.a));return Math.max(0,Math.min(span,Math.max(x,y))-Math.max(0,Math.min(x,y)))+area(p.points)*1e-6};return score(q)-score(p)});
 for(let p of candidates){let hinged={...h,panelId:p.id},split=splitForFold(panels,hinged,dir);if(!split.error)return {...split,h:hinged,dir,theta:dir*Math.PI/2}}
 return {error:level==='top'?'Lift this side to 90° first. Its paper must extend above the top edge.':'No free paper meets this base edge. Move the gift or choose another side.'};
}
export function cornerHinge(panel,index,fraction=.35,facing=null){
 let p=panel.points,n=normal(p);if(facing&&dot(n,facing)<0)n=mul(n,-1);
 let c=p[index],a=p[(index+p.length-1)%p.length],b=p[(index+1)%p.length],dep=Math.min(len(sub(a,c)),len(sub(b,c)))*clamp(fraction,.08,.9);
 if(dep<EPS)return null;
 let f=add(c,mul(unit(sub(a,c)),dep)),g=add(c,mul(unit(sub(b,c)),dep)),h={...makeHinge(f,g,n),panelId:panel.id},dir=sideOf(c,h)>0?1:-1;
 return {h,dir,depth:dep,point:c};
}
export function rotatePanels(panels,h,theta){return panels.map(p=>({...p,points:p.points.map(v=>rotatePoint(v,h,theta)),marks:p.marks.map(m=>m.map(v=>rotatePoint(v,h,theta)))}))}
export function samplePanel(p,resolution=0.7){let pts=[];for(let i=1;i<p.points.length-1;i++){let a=p.points[0],b=p.points[i],c=p.points[i+1],n=clamp(Math.ceil(Math.max(len(sub(a,b)),len(sub(a,c)),len(sub(b,c)))/resolution),3,22);for(let j=0;j<=n;j++)for(let k=0;k<=n-j;k++)pts.push(add(a,add(mul(sub(b,a),j/n),mul(sub(c,a),k/n))))}return pts}
export function limitAngle(moving,h,theta,inside){if(!inside)return theta;const pts=moving.flatMap(p=>samplePanel(p));const n=Math.max(1,Math.ceil(Math.abs(theta)/(Math.PI/90)));let last=0;for(let i=1;i<=n;i++){let t=theta*i/n;if(pts.some(p=>inside(rotatePoint(p,h,t))))return last;last=t}return theta}
export function camera(yaw=0,tilt=0){let right=[Math.cos(yaw),Math.sin(yaw),0],h=[-Math.sin(yaw),Math.cos(yaw),0],down=add(mul(h,Math.cos(tilt)),[0,0,-Math.sin(tilt)]),eye=add(mul(h,Math.sin(tilt)),[0,0,Math.cos(tilt)]);return {right,down,eye}}
export function project(v,cam,scale,cx,cy){return [cx+dot(v,cam.right)*scale,cy+dot(v,cam.down)*scale,dot(v,cam.eye)]}
export function unproject(x,y,cam,scale,cx,cy,point,n){let v=add(mul(cam.right,(x-cx)/scale),mul(cam.down,(y-cy)/scale)),den=dot(n,cam.eye);if(Math.abs(den)<0.03)return null;return add(v,mul(cam.eye,dot(sub(point,v),n)/den))}
export function inPolygon(pt,poly){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let a=poly[i],b=poly[j];if((a[1]>pt[1])!==(b[1]>pt[1])&&pt[0]<(b[0]-a[0])*(pt[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside}return inside}

// A point dragged over its own plane creates a perpendicular-bisector hinge.
// At 180 degrees the picked point is reflected exactly onto the destination.
export function dragHinge(from,to,n,theta=Math.PI){
 const v=sub(to,from),flat=sub(v,mul(n,dot(v,n))),distance=len(flat);
 if(distance<EPS)return null;
 const direction=unit(flat),travel=distance/Math.max(.05,1-Math.cos(theta)),a=add(from,mul(direction,travel)),u=unit(cross(n,direction));
 return {h:makeHinge(a,add(a,u),n),dir:1,theta,distance};
}
// Nearest angle on a rigid hinge arc in the current screen projection.
// Top view naturally maps a drag toward the hinge to 90 degrees and across it to 180.
export function angleForDrag(point,h,sign,screen,project){
 let best=0,cost=Infinity;
 const error=a=>{let q=project(rotatePoint(point,h,sign*a));return (q[0]-screen[0])**2+(q[1]-screen[1])**2};
 for(let i=0;i<=90;i++){let a=Math.PI*i/90,e=error(a);if(e<cost){best=a;cost=e}}
 let lo=Math.max(0,best-Math.PI/90),hi=Math.min(Math.PI,best+Math.PI/90);
 for(let i=0;i<12;i++){let a=(2*lo+hi)/3,b=(lo+2*hi)/3;if(error(a)<error(b))hi=b;else lo=a}
 return (lo+hi)/2;
}
