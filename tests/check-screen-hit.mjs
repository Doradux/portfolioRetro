import assert from 'node:assert/strict';
import {crtSampleUv,screenRegionAtUv,REFRESH_SPEED,REFRESH_RADIUS,REFRESH_SHIFT} from '../src/lib/screenHit.js';

// At rest the same pixel must stay put until the refresh band reaches its row.
for (const uv of [{x:.5,y:.5},{x:.21,y:.03},{x:.88,y:.97}]) {
  const rest=crtSampleUv(uv,true,-1);
  for (const offset of [-.4,-.08,.08,.4]) {
    const time=(1+rest.y+offset)/REFRESH_SPEED;
    assert.deepEqual(crtSampleUv(uv,true,time),rest);
  }
  for (const [offset,weight] of [[0,1],[REFRESH_RADIUS/2,.5],[-REFRESH_RADIUS/2,.5]]) {
    const time=(1+rest.y+offset)/REFRESH_SPEED;
    const sample=crtSampleUv(uv,true,time);
    assert.equal(sample.y,rest.y);
    assert(Math.abs(sample.x-rest.x-REFRESH_SHIFT*weight)<1e-10);
  }
}
console.log("PASS: CRT picture is stationary outside the refresh band");

// Invert the shader UV sample to find precisely where any canvas pixel
// actually appears on the curved monitor's physical glass.
function rawUvForVisiblePixel(x,y,time,effects=true) {
  const goal={x:x/1200,y:1-y/900};
  const raw={...goal};
  if(effects) {
    for(let i=0;i<16;i++){
      const sample=crtSampleUv(raw,true,time);
      raw.x += goal.x - sample.x;
      raw.y += goal.y - sample.y;
    }
  }
  return raw;
}
import {drawScreen} from '../src/lib/screenPainter.js';
import {projects,navItems} from '../src/lib/content.js';

// Exercise the real painted regions even when there is no browser in CI.
const ctx=new Proxy({
  createLinearGradient:()=>({addColorStop(){}}),
  measureText:t=>({width:t.length*13})
},{get:(target,key)=>target[key]??(()=>{})});
const canvas={getContext:()=>ctx};
const directory=drawScreen(canvas,'projects',null,-1,1);
const next=directory.find(r=>r.action==='project-page'&&r.id===1);
const previous=directory.find(r=>r.action==='project-page'&&r.id===-1);
const back=drawScreen(canvas,'projects',projects[0].id,-1).find(r=>r.id==='back');
for(const {id} of navItems){
  const regions=drawScreen(canvas,id,null,-1);
  assert.deepEqual(regions.slice(0,5).map(r=>r.action),navItems.map(n=>n.id));
  regions.forEach((r,i)=>{
    const uv=rawUvForVisiblePixel(r.x+r.w/2,r.y+r.h/2,3);
    assert.equal(screenRegionAtUv(regions,uv,1200,900,true,3),i,'unreachable '+r.action);
  });
}
for(const time of [0,3,10,45,100]){
  for(const rect of [next,previous,back]){
    // The visible top, center and bottom of the button are all clickable.
    for(const offset of [2,rect.h/2,rect.h-2]){
      const uv=rawUvForVisiblePixel(rect.x+rect.w/2,rect.y+offset,time);
      const point=crtSampleUv(uv,true,time);
      assert(Math.abs(point.x-(rect.x+rect.w/2)/1200)<1e-9);
      assert(Math.abs(point.y-(1-(rect.y+offset)/900))<1e-9);
      assert.equal(screenRegionAtUv([rect],uv,1200,900,true,time),0,
        'visible button must click: '+rect.id+' at '+offset+' time '+time);
    }
    // The apparent pixels outside the drawn rounded button are NOT clickable.
    for(const offset of [-6,rect.h+6]){
      const uv=rawUvForVisiblePixel(rect.x+rect.w/2,rect.y+offset,time);
      assert.equal(screenRegionAtUv([rect],uv,1200,900,true,time),-1,
        'outside button must not click: '+rect.id+' at '+offset+' time '+time);
    }
  }
}
const visibleNextTop=rawUvForVisiblePixel(next.x+next.w/2,next.y+2,3);
const belowNext=rawUvForVisiblePixel(next.x+next.w/2,next.y+next.h+3,3);
// Regression for the actual bug: the unwarped UV misses the visible top,
// and accepts a click BELOW the visible bottom instead.
assert.equal(screenRegionAtUv([next],visibleNextTop,1200,900),-1);
assert.equal(screenRegionAtUv([next],belowNext,1200,900),0);
assert.equal(screenRegionAtUv([next],visibleNextTop,1200,900,true,3),0);
assert.equal(screenRegionAtUv([next],belowNext,1200,900,true,3),-1);
// Turning the CRT effects off must return to the regular screen UV mapping.
const unwarped=rawUvForVisiblePixel(next.x+next.w/2,next.y+2,3,false);
assert.deepEqual(crtSampleUv(unwarped,false,3),unwarped);
assert.equal(screenRegionAtUv([next],unwarped,1200,900,false,3),0);
assert.equal(screenRegionAtUv([next],null,1200,900,true,3),-1);
console.log('PASS: CRT shader-aligned hitboxes for PREV, NEXT and BACK across effects and scan times');
const trade=drawScreen(canvas,'projects',projects[2].id,-1);
const buttons=trade.filter(r=>r.action==='external');
assert.deepEqual(buttons.map(b=>b.id),[projects[2].link,projects[2].curseforge]);
for(const b of buttons){
  const uv=rawUvForVisiblePixel(b.x+b.w/2,b.y+b.h/2,3);
  assert.equal(trade[screenRegionAtUv(trade,uv,1200,900,true,3)].id,b.id);
}
