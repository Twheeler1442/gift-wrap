import * as G from './geometry.js';
const step=(title,action,crease,check,avoid)=>({title,action,crease,check,avoid});
export const lessons={
 box:{name:'Lift & fold over',type:'3d',steps:[
 step('Size and center the sheet','Place the gift face down and parallel to the sheet edges. Cut around the long faces with 1 in of overlap; leave about half the gift height at each open end.','Find the two long bottom edges. These are the first hinges, not the center of the paper.','Both long paper wings extend beyond the box by at least its height plus half its width.','Do not start with the box tilted for this technique.'),
 step('Score the first base edge','Hold the box steady. Draw a crease directly along its near bottom edge. Run your fingertip along the line without folding the flap yet.','The crease follows the full straight base edge and extends through the paper.','A straight, golden line meets the bottom edge exactly.','A crease too far inside the footprint will collide with the box.'),
 step('Lift the near flap 90°','Pull the long free edge toward the box. Lift it until the paper is vertical and flush against the near face.','Rotate around the base crease, not around the top of the box.','The paper covers the side and extends above the top by roughly half the width.','Avoid pulling hard or letting the box slide.'),
 step('Score the next crease at the top','While holding the standing paper against the side, press it along the upper edge of the box with your thumbs.','This new crease lies at height H, parallel to the base crease. It divides the raised panel into a side panel and a top flap.','The side stays flat; the remaining flap projects above the corner.','Do not fold the entire raised panel again from its original base.'),
 step('Fold the upper flap over','Rotate only the material above the new crease inward through 90°. Keep the side panel against the box.','Use the top crease as a hinge; the base crease should not move.','The free flap lies flat across part of the top.','If the flap hits the box, confirm that the crease is at its top edge.'),
 step('Score the opposite base edge','Turn the view or walk around the box. Locate the far bottom edge of the second paper wing and press a straight crease there.','This line is parallel to your first base crease, on the opposite side.','The first three panels remain in place.','Do not grab the first flap while positioning the second.'),
 step('Lift the far flap 90°','Raise the second wing until it is flush against the far face. Keep the first top flap pressed down.','Use the far base line as your hinge.','A second standing flap extends above the top edge.','Avoid dragging the first side up as well.'),
 step('Score the far top edge','Press the standing second flap along the far upper corner. This is the final long hinge.','Score exactly at the box height, parallel to the far base line.','The two sections of the standing flap can rotate independently.','Do not crease the box face or the seam itself.'),
 step('Fold over and overlap','Bring the second top flap inward until it overlaps the first. On real paper, a small turned-under raw edge makes a cleaner seam.','Fold the second flap at its upper crease; the side stays upright.','The paper forms a continuous sleeve with a neat seam and both ends open.','Stop if there is no overlap; start with more paper or reposition.'),
 step('Seal the sleeve; prepare the ends','Secure the overlapping seam with double-sided tape, then work on one open end at a time.','Run a fingertip along each long corner to sharpen the four crease lines.','Both open ends have even margins. Continue with Corners & end tucks.','Do not seal an end until the sleeve is stable.')
 ]},
 end:{name:'Corners & end tucks',type:'diagram',steps:[
 step('Inspect the open end','Look straight at one open end of a wrapped sleeve. Equal paper extends from the top, bottom and two sides.','Locate all four corners of the rectangular end face.','About H/2 plus a little overlap extends beyond the end on each side of the sleeve.','Excessive overhang makes the triangular wings bulky.'),
 step('Push the upper flap down','Place fingers on the outer edge of the top overhang. Rotate it downward against the end face, keeping the seam held.','The hinge is the upper horizontal edge of the end face.','The top flap covers the upper portion; loose paper forms a wing on each side.','Do not pull the upper flap away from the box.'),
 step('Pinch the first diagonal corner','With the top flap held down, push the adjacent side paper inward. Pinch the diagonal line that appears from the top corner.','Score from the upper corner toward the outside edge. The diagonal defines a triangular gusset.','The paper has a crisp triangle, not a rounded crumple.','Do not force a random diagonal. Follow where the paper naturally meets.'),
 step('Mirror the diagonal on the other side','Hold the first crease with one finger and repeat the pinch on the opposite side.','Mirror the first diagonal at the opposite upper corner.','The two wing creases are symmetric, with the top flap flat.','Avoid pulling one wing tighter than the other.'),
 step('Tuck the first wing inward','Fold the left triangular wing toward the center of the end face. Press the hinge against the vertical box edge.','Use the vertical edge and diagonal gusset lines together.','The wing lies flat, and its excess is directed toward the center.','A single rigid fold cannot reproduce the whole gusset; pinch the diagonal as the side closes.'),
 step('Tuck the second wing','Bring the opposite wing onto the first or toward its center. Use a finger to flatten the paper against the corner.','The mirrored diagonal and the opposite vertical edge form the tuck.','The two wing tips do not protrude beyond the end face.','Do not fold the final lower flap yet.'),
 step('Turn the bottom raw edge under','Pinch a narrow strip along the bottom flap’s raw edge, folding it toward the unprinted side.','Score a short parallel line, roughly 1/4–1/2 inch from the raw edge.','The raw cut is hidden and the final flap remains large enough to reach the center.','Do not use so much paper for the turned edge that a gap remains.'),
 step('Lift the closing flap','Fold the lower flap upward against the end face, covering the two wings. Smooth from the center outward.','Use the bottom edge of the box as the last hinge.','The turned-under edge overlaps the upper flap and the wings are trapped underneath.','Avoid taping over a loose wing or a bulky corner.'),
 step('Seal and repeat','Attach hidden tape under the closing flap. Rotate the box and repeat the sequence on the second end.','Pinch all four corners lightly to sharpen the edges.','Both ends are clean, straight, and free of exposed cardboard.','Avoid using a hard tool on fragile boxes or delicate paper.')
 ]},
 diagonal:{name:'Japanese diagonal',type:'diagram',steps:[
 step('Set the paper and rotate the gift','Lay the sheet pattern-side down. Rotate the rectangular gift roughly 45° relative to the sheet, then position it near one corner.','The closest paper corner should be able to reach onto the box after passing its height.','Three corners are over the sheet and the near corner may project slightly past its edge.','Use a generous dry-fit sheet; 45° is a starting angle, not a universal rule.'),
 step('Dry-fit the starting flap','Lift the near paper corner up the nearest side and over a portion of the top. Adjust the position until it reaches securely.','Press along the nearest lower and upper edges; these are two separate crease lines.','The triangular flap covers roughly a third of the broad face.','Do not cut the sheet until the far end is also checked.'),
 step('Pinch the side corner','Hold the first flap. Push the loose side paper in toward the nearby corner, pinching the diagonal that naturally forms.','Crease along the vertical box edge, then the diagonal between the loose corners.','A clean triangular tuck points inward rather than sticking out.','Never force the first crease straight through the box footprint.'),
 step('Fold the side panel over','Keep the triangular tuck trapped while lifting the side panel. Press at the upper edge before bringing it inward.','The top edge of the side is the next folding hinge.','The side panel overlaps the first flap with a flat corner.','Do not release the first flap or let the gift shift.'),
 step('Tip once, holding the paper','Grip the paper and box together. Roll the gift over its narrow face without sliding the paper away.','The next crease is along the new contact edge.','The assembled layers travel with the box.','Rotating the camera alone is not the same as rolling the physical gift.'),
 step('Tip onto the broad face','Roll the box again onto the opposite broad face. Keep tension gentle and keep the existing fold lines aligned.','Press the newly exposed lower edge.','Enough free paper reaches the remaining uncovered faces.','If not, unfold and reposition; never stretch paper to reach.'),
 step('Fold remaining side and far flap','Tuck the free corner in, crease the side, then lift the remaining far paper flap over the exposed face.','Repeat the base edge, top edge, and diagonal corner sequence.','The flap covers both far corners with a clean overlap.','Check coverage before securing the final seam.'),
 step('Turn under and seal','Fold the final raw edge under itself by about 1/2 inch and secure with hidden tape.','The finished diagonal seam should be straight and flat.','The paper is snug, without visible raw cuts or exposed corners.','Do not tape until the full wrap is aligned.')
 ]},
 pleat:{name:'Accordion pleats',type:'diagram',steps:[
 step('Reserve excess paper','Choose a decorative face. Add twice each desired pleat depth to your normal cut allowance.','Mark the start and finish of the decorative panel.','For 3 half-inch pleats, reserve at least 3 inches of paper.','Do not use the paper needed to cover the gift for the decoration.'),
 step('Mark evenly spaced lines','On the flat sheet, use a ruler or measured guides to mark parallel lines at the chosen spacing.','Every line is parallel, evenly spaced, and perpendicular to the paper edge.','The marks form a consistent sequence of equal intervals.','Avoid eyeballing the spacing if a straight finish is important.'),
 step('Make the first mountain fold','Bring the first line upward into a ridge, leaving the adjacent paper flat.','The raised crease is a mountain fold.','The ridge follows a straight line along the sheet.','Do not flatten the next line in the same direction.'),
 step('Reverse the next crease','Fold the adjacent line the opposite way to make a valley.','Alternate mountain and valley; the profile forms a Z.','Both creases are parallel and the two layers align.','Two folds in the same direction will make a roll, not a pleat.'),
 step('Repeat the sequence','Continue alternating mountain and valley folds with equal depth. Flatten each finished pleat gently.','Use the same spacing; align the ends of the folds.','A stack of even ridges forms without twisting.','Stop and correct one uneven fold before moving on.'),
 step('Wrap and position the pleats','Secure the underside of the pleats with small pieces of tape. Position the decorative face over the gift and complete the standard side and end wrap.','Use the normal box-edge creases for the actual wrap.','The pleats sit on the display face, not underneath a corner.','Do not pull the pleats open while wrapping.')
 ]}
};
// The sleeve lesson is generated by the same geometry engine as free practice.
const sleeveActions=[null,['near','base','score'],['near','base','fold'],['near','top','score'],['near','top','fold'],['far','base','score'],['far','base','fold'],['far','top','score'],['far','top','fold'],null];
export function boxLessonScene(index,progress,L=10,W=6,H=3,overlap=1){
 const A=L+H+overlap,B=2*(W+H)+overlap,t={L,W,H,cx:0,cy:0,yaw:0};let panels=G.makeSheet(A,B),folds=0,creases=0,highlight=null,active=null;
 for(let i=1;i<=Math.min(index,8);i++){const [edge,level,op]=sleeveActions[i],plan=G.boxEdgePlan(panels,t,edge,level);if(plan.error)return {panels,t,A,B,error:plan.error,folds,creases};let curr=i===index,amount=curr?progress:1;
  if(op==='score'){if(amount>.12){panels=G.markCrease(panels,plan.h).panels;creases++}if(curr){highlight=plan.h;active={edge,level,op}}}
  else{panels=[...plan.fixed,...G.rotatePanels(plan.moving,plan.h,plan.theta*amount)];if(amount>.999)folds++;if(curr){highlight=plan.h;active={edge,level,op}}}
 }
 return {panels,t,A,B,highlight,active,folds,creases};
}
export const sleeveAction=i=>sleeveActions[i]||null;

// Instructional diagrams: explicitly illustrative, not a rigid/cloth solver.
export function drawIllustratedLesson(ctx,w,h,key,index,p,paper='#316454'){
 const X=w/2,Y=h*.52,S=Math.min(w/440,h/320),color='#326f57',back='#e5d7b7',gold='#bc8436',dark='#284c3d',fade='#c7d6c7';
 ctx.save();ctx.translate(X,Y);ctx.scale(S,S);
 const poly=(pts,fill,stroke=dark,lw=1.8)=>{ctx.beginPath();pts.forEach((a,i)=>i?ctx.lineTo(...a):ctx.moveTo(...a));ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=lw;ctx.strokeStyle=stroke;ctx.stroke()};
 const line=(a,b,col=gold,dash=false,lw=2.5)=>{ctx.beginPath();ctx.setLineDash(dash?[6,5]:[]);ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.stroke();ctx.setLineDash([])};
 const text=(s,x,y,size=12,c=dark)=>{ctx.fillStyle=c;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='600 '+size+'px system-ui';ctx.fillText(s,x,y)};
 const arrow=(a,b)=>{line(a,b,gold,false,2.8);let ang=Math.atan2(b[1]-a[1],b[0]-a[0]);poly([b,[b[0]-10*Math.cos(ang-.5),b[1]-10*Math.sin(ang-.5)],[b[0]-10*Math.cos(ang+.5),b[1]-10*Math.sin(ang+.5)]],gold,gold,1)};
 const mix=(a,b,p)=>a.map((v,i)=>v.map((x,j)=>x+(b[i][j]-x)*p));
 if(key==='end'){
  const x=110,y=60,ext=57,box=[[-x,-y],[x,-y],[x,y],[-x,y]];
  poly(box,back,'#998765',2);
  const topOpen=[[-x,-y],[x,-y],[x,-y-ext],[-x,-y-ext]],topDown=[[-x,-y],[x,-y],[x,-y+ext],[-x,-y+ext]];
  const wingL=[[-x,-y],[-x,y],[-x-ext,y],[-x-ext,-y]],wingR=[[x,-y],[x,y],[x+ext,y],[x+ext,-y]],leftFlat=[[-x,-y],[-x,y],[-x+ext,y-ext],[-x+ext,-y+ext]],rightFlat=[[x,-y],[x,y],[x-ext,y-ext],[x-ext,-y+ext]];
  const bottomOpen=[[-x,y],[x,y],[x,y+ext],[-x,y+ext]],bottomUp=[[-x,y],[x,y],[x-ext*.55,y-ext-5],[-x+ext*.55,y-ext-5]];
  poly(index>=1?mix(topOpen,topDown,index===1?p:1):topOpen,index>=1?color:paper);
  poly(index>=4?mix(wingL,leftFlat,index===4?p:1):wingL,index>=4?color:paper);
  poly(index>=5?mix(wingR,rightFlat,index===5?p:1):wingR,index>=5?color:paper);
  poly(index>=7?mix(bottomOpen,bottomUp,index===7?p:1):bottomOpen,index>=7?color:paper);
  if(index===1){line([-x,-y],[x,-y],gold,true,3);arrow([0,-y-ext-17],[0,-y+20])}
  if(index>=2&&index<7){line([-x,-y],index>=4?[-x+ext,-y+ext]:[-x-ext,-y+ext],gold,true,3);if(index>=3)line([x,-y],index>=5?[x-ext,-y+ext]:[x+ext,-y+ext],gold,true,3)}
  if(index===2||index===3){let s=index===2?-1:1;arrow([s*(x+ext+22),-y-21],[s*(x+12),-y+14]);text('PINCH',s*(x+ext+8),-y-33)}
  if(index===4)arrow([-x-ext-18,0],[-x+ext,0]);if(index===5)arrow([x+ext+18,0],[x-ext,0]);
  if(index===6){line([-x,y+ext-13],[x,y+ext-13],gold,true,3);arrow([0,y+ext+16],[0,y+ext-22]);text('TURN RAW EDGE UNDER',0,y+ext+30)}
  if(index===7){line([-x,y],[x,y],gold,true,3);arrow([0,y+ext+18],[0,y-17])}
  if(index===8){line([-x+ext*.55,y-ext-5],[x-ext*.55,y-ext-5],'#e4ca8d',false,4);text('HIDDEN TAPE',0,0,12,'#fff5d8')}
 }else if(key==='diagonal'){
  poly([[-190,0],[0,-142],[190,0],[0,142]],paper,'#294e3d',2);
  let angle=-Math.PI/4,offset=[-30,25],base=[[-77,-43],[77,-43],[77,43],[-77,43]],rot=(v,a=angle,o=offset)=>[v[0]*Math.cos(a)-v[1]*Math.sin(a)+o[0],v[0]*Math.sin(a)+v[1]*Math.cos(a)+o[1]];
  let q=base.map(v=>rot(v));if(index>=4&&index<=5){let a=angle+(index-3)*Math.PI/2*p;q=base.map(v=>rot(v,a,[0,0]))}
  poly(q,back,'#8e7e60',2);
  if(index===0){line([-155,100],[155,-100],'#fcdb89',true);text('45° STARTING ANGLE',0,-120,12,'#fff6db')}
  if(index>=1){let v=[q[3],q[2],[0,142]],fold=[q[3],q[2],[offset[0]+20,offset[1]-20]];poly(mix(v,fold,index===1?p:1),color,'#e0c890',1.8);line(q[3],q[2],gold,true)}
  if(index>=2){let a=q[3],b=q[0],c=[-190,0];poly([a,b,c],index>=3?color:back,'#b6a673',1.5);line(a,c,gold,true,3);if(index===2)arrow([-199,30],[-85,25])}
  if(index===3)arrow([-142,-15],[0,15]);
  if(index===4||index===5){arrow([65,103],[123,15]);text('ROLL THE GIFT',0,-125,13,'#fff5d8');text('HOLD PAPER AGAINST BOX',0,123,11,'#fff5d8')}
  if(index>=6){poly([q[0],q[1],[0,-142]],index===7?color:back,'#d5ba80',2);arrow([0,-127],[0,-10]);if(index===7)line(q[0],q[1],gold,true,3)}
 }else{
  let left=-170,right=170,u=17,top=-68,bottom=68;poly([[left,top],[right,top],[right,bottom],[left,bottom]],paper,'#1c4937',2);
  for(let i=0;i<8;i++){let x=-75+i*u;if(index>=1)line([x,top],[x,bottom],i%2? '#e7cb93':'#f4e9d1',true,2)}
  if(index>=2){let count=index===2?1:index===3?2:Math.min(8,Math.max(4,Math.round(8*p)));let x=-75;
    for(let i=0;i<count;i++){let a=x+i*u,b=a+u;poly([[a,top],[b,top+8],[b,bottom-8],[a,bottom]],i%2?'#204a37':'#72a187','#183d32',1.2)}
    let profile=[[-75,116]];for(let i=0;i<count;i++)profile.push([-75+(i+1)*u,i%2?116:91]);for(let i=1;i<profile.length;i++)line(profile[i-1],profile[i],gold,false,3);
    text('MOUNTAIN / VALLEY PROFILE',0,139,12);if(index===2||index===3)arrow([0,-95],[index===2?-75:-58,-42]);}
  if(index===0)text('EXTRA PAPER FOR PLEATS',0,-100,14);
 }
 ctx.restore()
}
