import React from 'react';
import * as THREE from 'three';
import {Shadow,paint,useResource} from './Parts.jsx';

// Each leaf has a separate stem, a folded midrib, split margins and a rolled tip.
// [base x/y/z, yaw, roll, pitch, length, half-width, colour]
const leaves=[
  [-.15,1.58,-.16,-.44, .42,.17,1.31,.45,'#578958'],
  [ .09,1.68,-.24, .38,-.21,.16,1.52,.47,'#78a862'],
  [ .22,1.42,-.04, .26,-.98,.33,1.26,.46,'#488657'],
  [-.24,1.37, .04,-.35,1.17,.23,1.21,.42,'#729648'],
  [-.08,1.48, .21,-.03, .14,.49,1.17,.46,'#568548'],
  [ .26,1.14, .21, .35,-1.34,.33, .95,.34,'#72a054'],
  [-.18,1.19, .28,-.45,1.45,.29, .96,.36,'#416c3f'],
  [ .04,1.15, .31, .06,-.57,.96, .93,.32,'#669746']
];

function veins(ctx,w,h){
  const light=ctx.createLinearGradient(0,0,w,0);
  ['#879384','#edffdf','#b5ceae','#fffdd9','#aac9a5','#82987d'].forEach(
    (color,i)=>light.addColorStop([0,.43,.493,.5,.514,1][i],color));
  ctx.fillStyle=light;ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='#e2f09f9c';ctx.lineCap='round';
  for(let i=0;i<14;i++){
    const y=h*(.93-i*.062);
    ctx.lineWidth=i%2?1:2.6;
    for(const side of [-1,1]){
      ctx.beginPath();ctx.moveTo(w/2,y);
      ctx.quadraticCurveTo(w*(.5+.26*side),y-h*.065,w*(.5+side*.49),y-h*.157);
      ctx.stroke();
    }
  }
  ctx.beginPath();ctx.moveTo(w*.492,h);ctx.lineTo(w*.5,0);ctx.lineTo(w*.508,h);
  ctx.fillStyle='#cee285';ctx.fill();
}

function splitLeaf(length,width,seed){
  const pos=[],uv=[],triangles=[];
  const rows=64,columns=16;
  for(let j=0;j<=rows;j++){
    const t=j/rows;
    for(let i=0;i<=columns;i++){
      const s=i*2/columns-1,side=Math.sign(s),edge=Math.abs(s);
      // Narrow lobes cut into the edges at staggered heights on each side.
      let slit=0;
      for(let k=0;k<4;k++){
        const d=(t-.24-.161*k-.021*side-.012*Math.sin(seed+k*4))/.026;
        slit+=Math.exp(-d*d)*(.46+.15*Math.sin(k+seed+side));
      }
      const span=Math.pow(Math.max(.00001,Math.sin(Math.PI*t)),.61)*(1.26-.6*t);
      const x=width*s*span*(1-slit)+length*.073*t*t*Math.sin(seed*5);
      const y=length*(t-.135*t*t+.115*edge*span*(2*t-.78));
      const z=length*(.55*t*t*t-.068*edge*span+.09*Math.sin(t*3.14)*s*Math.sin(seed));
      pos.push(x,y,z);
      uv.push(.5+.5*s*(1-slit),t);
      if(i<columns&&j<rows){
        const a=j*(columns+1)+i,b=a+columns+1;
        triangles.push(a,a+1,b,b,a+1,b+1);
      }
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(triangles);
  geo.computeVertexNormals();
  return geo;
}

function Leaf({data,seed,map}){
  const [x,y,z,yaw,roll,pitch,length,width,color]=data;
  const geometry=useResource(()=>splitLeaf(length,width,seed),[length,width,seed]);
  const stem=React.useMemo(()=>new THREE.CubicBezierCurve3(
    new THREE.Vector3(x*.26,.782,z*.26),
    new THREE.Vector3(x*.51,1.13,z*.42),
    new THREE.Vector3(x*.81,y-.04,z*.86),
    new THREE.Vector3(x,y,z)),[x,y,z]);
  return <>
    <mesh castShadow>
      <tubeGeometry args={[stem,10,.017,7,false]}/>
      <meshStandardMaterial color="#739346"/>
    </mesh>
    <mesh position={[x,y,z]} rotation={[pitch,yaw,roll,'YXZ']} geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial map={map} color={color} roughness={.49}
        emissive={color} emissiveIntensity={.12} side={THREE.DoubleSide}/>
    </mesh>
  </>;
}

function stoneware(){
  const profile=[[.26,.081],[.325,.111],[.35,.16],[.413,.695],[.412,.752],[.394,.776],[.365,.772],[.354,.724]];
  const geo=new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),144);
  const p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
    const depth=1+.016*Math.cos(Math.atan2(p.getX(i),p.getZ(i))*36);
    p.setXYZ(i,p.getX(i)*depth,p.getY(i),p.getZ(i)*depth);
  }
  geo.computeVertexNormals();
  return geo;
}

export default function Plant(){
  const map=useResource(()=>paint(384,512,veins),[]);
  const pot=useResource(stoneware,[]);
  return <group position={[-3.97,-1.665,-.96]}>
    <Shadow size={[1.64,1.55]} position={[0,.005,0]}/>
    <mesh castShadow receiveShadow position={[0,.055,0]}>
      <cylinderGeometry args={[.421,.36,.11,48]}/>
      <meshStandardMaterial color="#944c34"/>
    </mesh>
    <mesh geometry={pot} castShadow receiveShadow>
      <meshStandardMaterial color="#c66843" roughness={.73}/>
    </mesh>
    <mesh position={[0,.755,0]} rotation={[Math.PI/2,0,0]}>
      <torusGeometry args={[.399,.035,10,48]}/>
      <meshStandardMaterial color="#e59363" roughness={.58}/>
    </mesh>
    <mesh position={[0,.752,0]}>
      <cylinderGeometry args={[.368,.365,.035,36]}/>
      <meshStandardMaterial color="#261a15" roughness={1}/>
    </mesh>
    {leaves.map((data,i)=><Leaf key={i} data={data} seed={i} map={map}/>)}
  </group>;
}
