import assert from 'node:assert/strict';
import {makeMouseCableCurve,makeMouseCableDynamics,updateMouseCableCurve,
  COMPUTER_CABLE_CLEARANCE} from '../src/lib/mouseCable.js';

const safe=COMPUTER_CABLE_CLEARANCE;
const yaw=.24;
let checked=0;
for(let xi=0;xi<=8;xi++) {
  for(let zi=0;zi<=8;zi++) {
    const x=2.37+(3.03-2.37)*xi/8;
    const z=2.15+(2.89-2.15)*zi/8;
    const curve=updateMouseCableCurve(makeMouseCableCurve(),x,z,yaw);
    assert(curve.points.length>10);
    const socket=curve.getPoint(0);
    assert(Math.abs(socket.x-(x-Math.sin(yaw)*.426))<1e-9,'cord leaves rotated mouse nose');
    assert(Math.abs(socket.z-(z-Math.cos(yaw)*.426))<1e-9,'cord stays attached on mouse movement');
    const end=curve.getPoint(1);
    assert(end.z<safe.minZ-.30,'plug must terminate behind computer');
    for(let i=0;i<=500;i++){
      const p=curve.getPoint(i/500);
      if(p.z>=safe.minZ&&p.z<=safe.maxZ){
        assert(p.x>=safe.safeX,
          'cord must not cross PC at mouse('+x+','+z+') curve('+p.x+','+p.z+')');
      }
      assert(p.y>=-1.645,'cable should remain supported just above desktop');
    }
    checked++;
  }
}
console.log('PASS: mouse cable clears PC case in '+checked+' positions, remains attached and routes behind cabinet');


// The sleeve exits along the mouse axis. The free links keep momentum and
// settle on the desk without resetting to a prescribed path.
{
  const c=makeMouseCableCurve(), d=makeMouseCableDynamics();
  const advance=(x,z)=>updateMouseCableCurve(c,x,z,yaw,d,1/60);
  advance(2.7,2.50);
  const old=c.points.map(p=>p.clone());
  advance(3.03,2.89);
  assert(c.points[0].distanceTo(old[0])>.47);
  assert(c.points[12].distanceTo(old[12])<.17,'slack should not teleport');
  const moved=c.points[5].clone();
  for(let i=0;i<110;i++)advance(3.03,2.89);
  assert(moved.distanceTo(c.points[5])>.01,'expected inertia after abrupt stop');
  const settled=c.points.map(p=>p.clone());
  for(let i=0;i<60;i++)advance(3.03,2.89);
  c.points.forEach((p,i)=>assert(p.distanceTo(settled[i])<.001,'cable drifts at rest'));
  for(let i=0;i<8;i++){
    advance(i%2?2.37:3.03,i%2?2.15:2.89);
    assertRouteClear(c,i);
  }
}

function assertRouteClear(curve, step){
  const [a,b]=curve.points;
  const heading=Math.atan2(a.x-b.x,a.z-b.z);
  assert(Math.abs(heading-yaw)<1e-6,'cable exits at an angle to the mouse');
  assert(Math.abs(curve.getLength()-4.796)<.115,'cable length changed excessively');
  for(let i=0;i<=240;i++){
    const point=curve.getPoint(i/240);
    if(point.z>=safe.minZ&&point.z<=safe.maxZ){
      assert(point.x>=safe.safeX,
        'flexing cable entered PC side at frame '+step+': '+point.x);
    }
    assert(Math.hypot(point.x-3.81,point.z+.97)>.535,'cord intersects lamp');
    assert(point.y>=-1.645,'flexing cable intersected desk at frame '+step);
    assert(Number.isFinite(point.x)&&Number.isFinite(point.y)&&Number.isFinite(point.z),
      'cable must remain finite');
  }
}
// Simulate repeated reversals + jitter at 30, 60 and 120 FPS.
for(const fps of [30,60,120]){
  const curve=makeMouseCableCurve(), dynamics=makeMouseCableDynamics();
  for(let step=0;step<420;step++){
    const x=2.70+.33*Math.sin(step*.105*60/fps);
    const z=2.52+.37*Math.sin(step*.081*60/fps);
    updateMouseCableCurve(curve,x,z,yaw,dynamics,1/fps);
    assertRouteClear(curve,step);
  }
}
console.log('PASS: cable keeps length, plug alignment and clearance at 30/60/120 FPS and never intersects PC');
