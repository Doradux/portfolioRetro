import * as THREE from 'three';

export const COMPUTER_CABLE_CLEARANCE={maxX:2.2,minZ:-1.07,maxZ:.95,safeX:2.38};
const table=-1.641;
const links=22;
const stepLength=.218;
const socketHeight=-1.5055;
const plug=new THREE.Vector3(1.72,-1.596,-1.65);
const vectors=()=>Array.from({length:links+1},()=>new THREE.Vector3());

// The contact plane also applies between nodes of the interpolated cable.
class DeskCurve extends THREE.CatmullRomCurve3 {
  getPoint(t,target){
    const p=super.getPoint(t,target);
    p.y=Math.max(table,p.y);
    return p;
  }
}
export function makeMouseCableCurve(){
  return new DeskCurve(vectors(),false,'centripetal');
}
export function makeMouseCableDynamics(){
  return {initialized:false,still:0,previous:vectors(),move:new THREE.Vector3(),start:new THREE.Vector3()};
}

function projectContacts(p){
  p.y=Math.max(table,p.y);
  // Keep the cable alongside the PC with clearance for the interpolated curve.
  const corner=Math.max(0,p.z-1.08,-1.18-p.z);
  if(corner<.23)p.x=Math.max(p.x,2.44-1.1*corner);
  const x=p.x-3.81,z=p.z+.97; // lamp foot in the computer's local coordinates
  const d=Math.hypot(x,z);
  if(d<.583){
    p.x=3.81+.583*(d?x/d:-1);
    p.z=-.97+.583*z/(d||1);
  }
}

// The first link is the flexible strain relief at the front of the mouse.
// Both ends are kinematic. All the intermediate links keep their own history.
function pin(nodes,x,z,yaw){
  nodes[0].set(x,socketHeight,z);
  const run=Math.sqrt(stepLength**2-.037**2);
  nodes[1].set(x-run*Math.sin(yaw),socketHeight-.037,z-run*Math.cos(yaw));
  nodes[links].copy(plug);
}
function constrain(nodes,move,iterations){
  for(let pass=0;pass<iterations;pass++){
    // The plastic sheath resists folding. Relax curvature, then project the
    // distance constraints in alternating directions to avoid directional bias.
    for(let i=1;i<links;i++){
      const left=nodes[i-1],centre=nodes[i],right=nodes[i+1];
      move.addVectors(left,right).addScaledVector(centre,-2);
      const bend=i===1?.24:.042;
      if(i>2)left.addScaledVector(move,-bend);
      if(i>1)centre.addScaledVector(move,2*bend);
      if(i<links-1)right.addScaledVector(move,-bend);
    }
    for(let k=1;k<links;k++){
      const i=pass%2?k:links-k, a=nodes[i], b=nodes[i+1];
      move.subVectors(b,a);
      const distance=move.length();
      if(distance<1e-8)continue;
      move.multiplyScalar((distance-stepLength)/distance);
      if(i!==1)a.addScaledVector(move,i===links-1?1:.5);
      if(i!==links-1)b.addScaledVector(move,i===1?-1:-.5);
    }
    for(let i=2;i<links;i++)projectContacts(nodes[i]);
  }
}
function layCable(nodes,state){
  // Only used on mount. No spring or target curve pulls the cord back here.
  const path=new THREE.CatmullRomCurve3([nodes[1],
    new THREE.Vector3(nodes[1].x,table,nodes[1].z-.32),
    new THREE.Vector3(2.84,table,.87),new THREE.Vector3(3.13,table,.33),
    new THREE.Vector3(2.74,table,-.74),new THREE.Vector3(2.48,table,-1.39),plug]);
  for(let i=2;i<links;i++)path.getPointAt((i-1)/(links-1),nodes[i]);
  for(let i=0;i<24;i++)constrain(nodes,state.move,12);
  for(let i=0;i<=links;i++)state.previous[i].copy(nodes[i]);
  state.initialized=true;
}

export function updateMouseCableCurve(curve,mouseX,mouseZ,yaw,dynamics=null,delta=1/60){
  const state=dynamics??makeMouseCableDynamics();
  const x=mouseX-Math.sin(yaw)*.426,z=mouseZ-Math.cos(yaw)*.426;
  const nodes=curve.points;
  if(state.initialized&&nodes[0].x===x&&nodes[0].z===z){
    state.still+=delta;
    if(state.still>1.3)return curve;
  }else state.still=0;

  if(!state.initialized){
    pin(nodes,x,z,yaw);
    layCable(nodes,state);
  }else{
    const {start,move,previous}=state;
    start.copy(nodes[0]);
    const time=THREE.MathUtils.clamp(delta,0,.066);
    const steps=Math.max(1,Math.ceil(time*120),Math.ceil(Math.hypot(x-start.x,z-start.z)/.06));
    const dt=time/steps;
    for(let k=1;k<=steps;k++){
      pin(nodes,THREE.MathUtils.lerp(start.x,x,k/steps),THREE.MathUtils.lerp(start.z,z,k/steps),yaw);
      for(let i=2;i<links;i++){
        const p=nodes[i];
        const drag=p.y<=table+.002?19:5;
        move.subVectors(p,previous[i]);
        previous[i].copy(p);
        p.addScaledVector(move,Math.exp(-drag*dt));
        p.y-=13*dt*dt;
      }
      constrain(nodes,move,16);
    }
  }
  curve.needsUpdate=true;
  return curve;
}
