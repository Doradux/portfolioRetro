import React from 'react';
import * as THREE from 'three';
import {Decal,Plastic,Shadow,flat,paint,useResource} from './Parts.jsx';
import {wordmark} from './Cabinet.jsx';

function walnut(ctx,w,h){
  let seed=3415;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const img=ctx.createImageData(w,h);
  for(let y=0;y<h;y++){
    const strip=Math.floor(y/192);
    const tone=[3,-5,2,-3,6,0,-6,5][strip];
    const seam=y%192<2?-24:0;
    for(let x=0;x<w;x++){
      const u=x/w;
      const grain=y+5*Math.sin(13*u+.058*y)+10*Math.sin(6*u+.013*y)
        +16*Math.exp(-((u-.39)**2*84+(y-410)**2*.0004));
      const pore=Math.sin(grain*.68+1.6*Math.sin(grain*.091+2*u));
      const v=tone+seam+6*Math.sin(grain*.15)+3*pore-12*Math.pow(Math.max(0,pore),8)
        +3*Math.sin(grain*2.7)+(rand()-.5)*12;
      const i=4*(y*w+x);
      img.data[i]=119+v;img.data[i+1]=77+v*.78;img.data[i+2]=54+v*.62;img.data[i+3]=255;
    }
  }
  ctx.putImageData(img,0,0);
}

const shade=[
  [.11,.43],[.134,.41],[.137,.25],[.26,.205],[.333,.128],
  [.407,.006],[.482,-.19],[.493,-.206],[.494,-.231],[.47,-.233]
];
const pedestal=[[0,0],[.485,0],[.51,.024],[.505,.076],[.47,.112],
  [.235,.148],[.155,.171],[.125,.195],[.125,.29],[0,.29]];
function Turned({profile,color}){
  const points=React.useMemo(()=>profile.map(([x,y])=>new THREE.Vector2(x,y)),[profile]);
  return <mesh castShadow receiveShadow>
    <latheGeometry args={[points,48]}/>
    <meshStandardMaterial color={color} side={THREE.DoubleSide} metalness={.24} roughness={.34}/>
  </mesh>;
}
const steel='#263438', enamel='#df5d2f', brass='#d09a5e';
function Arm({from,to}){
  const [x,y]=from, dx=to[0]-x, dy=to[1]-y;
  const length=Math.hypot(dx,dy);
  return <group position={[x,y,0]} rotation={[0,0,-Math.atan2(dx,dy)]}>
    {[-1,1].map(side=><Plastic key={side} size={[.056,length,.065]}
      position={[side*.067,length/2,0]} color={steel} metalness={.42} radius={.018}/>)}
    <Plastic size={[.18,.08,.105]} position={[0,length*.24,0]} color={brass} radius={.012}/>
  </group>;
}
const joints=[[0,.29],[.53,1.76],[-.575,2.994]];
function lampGlow(ctx,w,h){
  const light=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
  light.addColorStop(0,'#ffd58073');
  light.addColorStop(.4,'#ffab403d');
  light.addColorStop(1,'#ff9b2400');
  ctx.fillStyle=light;ctx.fillRect(0,0,w,h);
}
function TaskLamp(){
  return <group position={[3.858,-1.665,-.76]}>
    <Decal position={[-.94,2.51,.64]} size={[2.04,2.04]} draw={lampGlow}/>
    <Shadow size={[1.7,1.7]} position={[0,.005,0]}/>
    <Turned profile={pedestal} color={enamel}/>
    {joints.map(([x,y],i)=><group key={i} position={[x,y,0]} rotation={[Math.PI/2,0,0]}>
      <mesh castShadow><cylinderGeometry args={[.132,.132,.16,32]}/><meshStandardMaterial color={steel}/></mesh>
      <mesh position={[0,.095,0]}><cylinderGeometry args={[.079,.086,.038,24]}/><meshStandardMaterial color={brass} metalness={.35}/></mesh>
      <mesh position={[0,.122,0]}><cylinderGeometry args={[.039,.039,.022,6]}/><meshStandardMaterial color={steel}/></mesh>
    </group>)}
    <Arm from={joints[0]} to={joints[1]}/><Arm from={joints[1]} to={joints[2]}/>
    <group position={[-.78,2.695,.055]} rotation={[-.46,0,-.585]}>
      <Turned profile={shade} color={enamel}/>
      <mesh position={[0,.42,0]}><cylinderGeometry args={[.095,.095,.086,32]}/><meshStandardMaterial color={steel}/></mesh>
      <mesh position={[0,.297,0]}><cylinderGeometry args={[.14,.14,.024,32]}/><meshStandardMaterial color={brass}/></mesh>
      <mesh position={[0,-.228,0]} rotation={[Math.PI/2,0,0]}>
        <circleGeometry args={[.474,48]}/><meshBasicMaterial side={THREE.DoubleSide} color="#ffdc96" toneMapped={false}/>
      </mesh>
      <mesh position={[0,-.212,0]} scale={[1,.68,1]}>
        <sphereGeometry args={[.212,24,16]}/><meshBasicMaterial color="#fff4d0" toneMapped={false}/>
      </mesh>
      <pointLight position={[0,-.59,0]} color="#ffa958" intensity={8.6} distance={5.5} decay={2}/>
    </group>
  </group>;
}

function Diskette({color,...props}){
  return <group {...props}>
    <Plastic size={[.808,.045,.84]} radius={.02} color={color}/>
    <Plastic size={[.51,.01,.273]} position={[0,.023,-.275]} color="#b9b8ad" metalness={.48}/>
    <Plastic size={[.094,.008,.227]} position={[.132,.028,-.273]} color="#252827"/>
    <Plastic size={[.63,.008,.448]} position={[0,.023,.163]} color="#ece3c8"/>
    <Decal size={[.62,.106]} rotation={flat} position={[0,.029,-.002]} draw={wordmark}/>
    <mesh rotation={flat} position={[0,.028,-.002]}><planeGeometry args={[.626,.111]}/><meshStandardMaterial color="#324c48"/></mesh>
    {[.14,.23,.32].map(z=><mesh key={z} position={[0,.028,z]}>
      <boxGeometry args={[.541,.002,.006]}/><meshBasicMaterial color="#837f6f"/>
    </mesh>)}
  </group>;
}

export default function Desk({isMobile}){
  const wood=useResource(()=>paint(2048,1536,walnut),[]);
  return <>
    <Plastic size={[13,.225,7.2]} position={[0,-1.78,.57]} radius={.064} color="#724128"/>
    <mesh receiveShadow rotation={flat} position={[0,-1.665,.57]}>
      <planeGeometry args={[12.9,7.1]}/>
      <meshStandardMaterial map={wood} roughness={.57}/>
    </mesh>
    {!isMobile&&<>
      <TaskLamp/>
      <Shadow size={[1.79,1.83]} position={[-3.2,-1.662,2.06]}/>
      <Diskette color="#345b60" position={[-3.16,-1.641,2.04]} rotation={[0,.14,0]}/>
      <Diskette color="#c15130" position={[-3.28,-1.593,1.97]} rotation={[0,-.21,0]}/>
    </>}
  </>;
}
