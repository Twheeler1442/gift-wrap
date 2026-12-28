import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from '../studio/geometry.js';

const boxes=[[10,6,3],[6,6,6],[12,9,.5],[4,8,2],[3,3,14],[40,30,12],[1,1,1],[20,4,2]];

test('the calculated sheet wraps both long sides of any box',()=>{
 for(const [L,W,H] of boxes){
  const t={L,W,H,cx:0,cy:0,yaw:0};let panels=G.makeSheet(L+H+1,2*(W+H)+1);const area=panels.reduce((n,p)=>n+G.area(p.points),0);
  for(const side of ['near','far'])for(const level of ['base','top']){
   const plan=G.boxEdgePlan(panels,t,side,level);assert.ok(!plan.error,`${[L,W,H]} ${side} ${level}: ${plan.error}`);
   panels=[...plan.fixed,...G.rotatePanels(plan.moving,plan.h,plan.theta)];
  }
  assert.ok(Math.abs(panels.reduce((n,p)=>n+G.area(p.points),0)-area)<1e-6,'folding keeps the paper area');
  assert.ok(panels.every(p=>p.points.every(v=>v[2]>-1e-6&&v[2]<H+1e-6)),'paper lies against the box');
  assert.ok(panels.filter(p=>p.points.every(v=>Math.abs(v[2]-H)<1e-6)).length>=2,'both flaps lie on top');
 }
});

// Unfold the box onto a sheet turned 45° and sample every face.
const covers=(D,l,w,h)=>{
 const on=(x,y)=>Math.abs(x)+Math.abs(y)<=D+1e-9,n=40;
 for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
  const x=l*(i/n-.5),y=w*(j/n-.5),z=h*j/n;
  if(!on(x,w/2+z)||!on(l/2+z,w*(i/n-.5)))return false;
  if(!on(x,w+h-y)&&!on(x,w+h+y)&&!on(l+h-x,y)&&!on(l+h+x,y))return false;
 }
 return true
};
test('diamond wrap size is the true minimum before overlap',()=>{
 for(const [l,w,h] of boxes){const D=(l+w)/2+h;assert.ok(covers(D,l,w,h),`${[l,w,h]} is covered`);assert.ok(!covers(D*.98,l,w,h),`${[l,w,h]} has no spare`)}
});
test('both apps use that size',()=>{
 assert.match(readFileSync(new URL('../quick/index.html',import.meta.url),'utf8'),/Math\.SQRT2\*\(\(a\+b\)\/2\+H\+o\)/);
 assert.match(readFileSync(new URL('../studio/app.js',import.meta.url),'utf8'),/\(\(L\+W\)\/2\+H\+o\)\*Math\.SQRT2/);
});
