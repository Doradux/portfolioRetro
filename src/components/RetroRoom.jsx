import React, { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

import Desk from './Desk.jsx';
import Plant from './Plant.jsx';
import {Plastic,Slots,useResource,paint} from './Parts.jsx';

function WindowWithBlinds(){
  return <group position={[-4.22,2.17,-5.28]}>
    <mesh position={[0,0,.02]}><planeGeometry args={[3.08,3.04]}/><meshBasicMaterial color="#6085a4" toneMapped={false}/></mesh>
    <mesh position={[0,0,.029]}><planeGeometry args={[2.87,2.81]}/><meshBasicMaterial color="#bba3aa" transparent opacity={.27} toneMapped={false}/></mesh>
    <mesh position={[-.92,-1.04,.04]}><boxGeometry args={[.64,.52,.01]}/><meshBasicMaterial color="#7e9e90" transparent opacity={.28}/></mesh>
    <mesh position={[.72,-.95,.04]}><boxGeometry args={[.84,.66,.01]}/><meshBasicMaterial color="#718f80" transparent opacity={.26}/></mesh>
    {[[-1.60,0,.17,3.46],[1.60,0,.17,3.46],[0,1.61,3.35,.16],[0,-1.61,3.35,.18]].map(([x,y,w,h],i)=><mesh key={i} castShadow position={[x,y,.13]}><boxGeometry args={[w,h,.26]}/><meshStandardMaterial color="#c8b99c" roughness={.86}/></mesh>)}
    <mesh castShadow position={[0,-1.69,.30]}><boxGeometry args={[3.56,.16,.55]}/><meshStandardMaterial color="#b8a88b" roughness={.83}/></mesh>
    <mesh castShadow position={[0,0,.16]}><boxGeometry args={[.083,3.04,.14]}/><meshStandardMaterial color="#d0c1a6"/></mesh>
    {Array.from({length:13},(_,i)=><group key={i} position={[0,1.33-i*.215,.24]}>
      <mesh castShadow rotation={[.34,0,0]}><boxGeometry args={[3.00,.085,.23]}/><meshStandardMaterial color={i%2?'#d2c7ad':'#e3d7bb'} roughness={.8}/></mesh>
      <mesh position={[0,-.095,.03]}><boxGeometry args={[2.94,.014,.05]}/><meshStandardMaterial color="#8a816d"/></mesh>
    </group>)}
    <mesh castShadow position={[0,1.55,.32]}><boxGeometry args={[3.20,.21,.36]}/><meshStandardMaterial color="#b8aa8f" roughness={.86}/></mesh>
    {[-1.16,1.16].map(x=><mesh key={x} position={[x,0,.378]}>
      <boxGeometry args={[.037,3.04,.012]}/><meshStandardMaterial color="#b5ac99"/>
    </mesh>)}
    <mesh position={[1.37,-.30,.44]}><cylinderGeometry args={[.018,.018,1.78,8]}/><meshStandardMaterial color="#bdb5a0"/></mesh>
    <mesh position={[1.37,-1.18,.44]}><sphereGeometry args={[.054,12,12]}/><meshStandardMaterial color="#b6a78b"/></mesh>
  </group>;
}

const beamVertex="varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";
const beamFragment="uniform float uTime; varying vec2 vUv; void main(){float edge=pow(max(0.,1.-abs(vUv.x-.5)*2.),1.3);float fade=sin(vUv.y*3.14159265);float a=edge*pow(max(0.,fade),.45)*(.92+.08*sin(uTime*.3+vUv.y*3.))*.041; gl_FragColor=vec4(vec3(.48,.7,1.),a);}";
function LightShafts({reducedMotion}){
 const mat=useMemo(()=>new THREE.ShaderMaterial({
   uniforms:{uTime:{value:0}},vertexShader:beamVertex,fragmentShader:beamFragment,
   transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false
 }),[]);
 const geometries=useMemo(()=>{
   const arr=[];
   for(let k=0;k<7;k++)for(let layer=0;layer<3;layer++){
     // Retro sunlight falls across the desktop (not just the rear floor).
     // The ribbons fade before the bottom rather than ending abruptly.
     const sx=-5.3+k*.34,sy=3.3-k*.075,sz=-4.99+layer*.10;
     const ex=-3.45+k*.41,ey=-1.54,ez=1.4+layer*.68;
     const width=.15+layer*.11;
     const geo=new THREE.BufferGeometry();
     geo.setAttribute('position',new THREE.Float32BufferAttribute([
       sx-width,sy,sz, sx+width,sy,sz, ex-width*2.5,ey,ez, ex+width*2.5,ey,ez
     ],3));
     geo.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));
     geo.setIndex([0,2,1,1,2,3]);geo.computeVertexNormals();arr.push(geo);
   }
   return arr;
 },[]);
 useEffect(()=>()=>{mat.dispose();geometries.forEach(g=>g.dispose());},[mat,geometries]);
 useFrame(({clock})=>{mat.uniforms.uTime.value=reducedMotion?0:clock.elapsedTime;});
 return <group>{geometries.map((g,i)=><mesh key={i} geometry={g} material={mat} frustumCulled={false} renderOrder={3}/>)}</group>;
}
const dustVertex="attribute float aPhase; attribute float aSpeed; uniform float uTime; varying float vBright; void main(){vec3 p=position;p.x+=sin(uTime*aSpeed+aPhase)*.11;p.y+=cos(uTime*aSpeed*.7+aPhase)*.10;p.z+=sin(uTime*aSpeed*.5+aPhase)*.11;vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(24./max(1.,-mv.z),1.2,5.2);gl_Position=projectionMatrix*mv;vBright=.65+.35*sin(aPhase*2.+uTime*.4);}";
const dustFragment="varying float vBright;void main(){float a=pow(max(0.,1.-length(gl_PointCoord-.5)*2.),1.4)*vBright*.46;if(a<.015)discard;gl_FragColor=vec4(vec3(.69,.84,1.),a);}";
function DustMotes({reducedMotion}){
 const resources=useMemo(()=>{
   const total=390, pos=new Float32Array(total*3),phase=new Float32Array(total),speed=new Float32Array(total);
   let seed=1543;const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
   for(let i=0;i<total;i++){
     const t=rnd(),b=rnd();
     // Floating dust follows the beam all the way towards the desk.
     pos[i*3]=-5.2+t*(2.1+b*2.7)+(rnd()-.5)*1.4;
     pos[i*3+1]=3.8-t*5.2+(rnd()-.5)*1.4;
     pos[i*3+2]=-4.7+t*8.5+(rnd()-.5)*1.9;
     phase[i]=rnd()*6.283;speed[i]=.09+rnd()*.23;
   }
   const geo=new THREE.BufferGeometry();
   geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
   geo.setAttribute('aPhase',new THREE.BufferAttribute(phase,1));
   geo.setAttribute('aSpeed',new THREE.BufferAttribute(speed,1));
   const mat=new THREE.ShaderMaterial({vertexShader:dustVertex,fragmentShader:dustFragment,
     uniforms:{uTime:{value:0}},transparent:true,depthWrite:false,
     blending:THREE.AdditiveBlending,toneMapped:false});
   return {geo,mat};
 },[]);
 useEffect(()=>()=>{resources.geo.dispose();resources.mat.dispose();},[resources]);
 useFrame(({clock})=>{resources.mat.uniforms.uTime.value=reducedMotion?0:clock.elapsedTime;});
 return <points geometry={resources.geo} material={resources.mat} frustumCulled={false} renderOrder={4}/>;
}
function RoomDecor(){
 return <>
    <group position={[4.77,2.77,-5.05]}>
      <Plastic size={[3.42,.155,.78]} position={[0,-.58,.15]} color="#754932"/>
      {[-1.18,1.18].map(x=><Plastic key={x} size={[.106,.446,.43]} position={[x,-.864,.022]} color="#353c3a"/>)}
      {Array.from({length:11},(_,i)=>{
        const h=.63+(i*7%5)*.083;
        return <group key={i} position={[-1.42+i*.207,-.5+h/2,.187]}>
          <Plastic size={[.194,h,.462]} radius={.021}
            color={['#618782','#bf603d','#d5ba7b','#4a6867','#b2a288'][i%5]}/>
          <Slots count={2} spacing={.052} size={[.015,.157,.008]}
            position={[0,.27*h,.232]} rotation={[0,0,Math.PI/2]} color="#e8d7a3"/>
          <Plastic size={[.116,h*.22,.009]} position={[0,-.12*h,.23]} color="#d3c7ac"/>
        </group>;
      })}
      <Plastic size={[.656,.687,.48]} position={[1.15,-.156,.155]} color="#935338"/>
      <Plastic size={[.598,.626,.024]} position={[1.15,-.156,.403]} color="#302d28"/>
      {[.15,.202].map((r,i)=><mesh key={r} rotation={[Math.PI/2,0,0]} position={[1.15,-.156,.435-i*.02]}>
        <cylinderGeometry args={[r,r*.94,.048,32]}/><meshStandardMaterial color={i?'#181c1d':'#5a5142'}/>
      </mesh>)}
    </group>
    <mesh position={[0,-2.31,-5.14]} receiveShadow><boxGeometry args={[18,.24,.22]}/><meshStandardMaterial color="#554638" roughness={.9}/></mesh>
    <Plant/>
 </>;
}
// A real rectangular hole, rather than a solid wall hidden behind a bright
// window texture. The wall casts occlusion shadows *outside* the opening.
function wallFinish(ctx,w,h){
  const light=ctx.createRadialGradient(w*.30,h*.48,42,w*.30,h*.48,w*.73);
  light.addColorStop(0,'#4f7b86');
  light.addColorStop(.28,'#354e5b');
  light.addColorStop(.69,'#263342');
  light.addColorStop(1,'#131f30');
  ctx.fillStyle=light;
  ctx.fillRect(0,0,w,h);
  const shade=ctx.createLinearGradient(0,0,0,h);
  shade.addColorStop(0,'#10232b91');
  shade.addColorStop(.51,'#10232b00');
  shade.addColorStop(.84,'#10232ba3');
  ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
}
function WallPanel({bounds,texture}){
  const [left,right,bottom,top]=bounds;
  const geometry=useResource(()=>{
    const plane=new THREE.PlaneGeometry(right-left,top-bottom);
    const uv=plane.attributes.uv;
    for(let i=0;i<uv.count;i++){
      uv.setXY(i,((uv.getX(i)?right:left)+10)/20,((uv.getY(i)?top:bottom)+3.75)/11);
    }
    return plane;
  },bounds);
  return <mesh position={[(left+right)/2,(bottom+top)/2,-5.43]}
    geometry={geometry} castShadow receiveShadow>
    <meshStandardMaterial map={texture} roughness={1} side={THREE.DoubleSide}/>
  </mesh>;
}
function RearWallWithOpening(){
  const texture=useResource(()=>paint(512,256,wallFinish),[]);
  const wallLeft=-10,wallRight=10,wallBottom=-3.75,wallTop=7.25;
  const holeLeft=-5.74,holeRight=-2.70,holeBottom=.72,holeTop=3.63;
  const panels=[
    [wallLeft,holeLeft,wallBottom,wallTop],
    [holeRight,wallRight,wallBottom,wallTop],
    [holeLeft,holeRight,wallBottom,holeBottom],
    [holeLeft,holeRight,holeTop,wallTop]
  ];
  return <group>
    {panels.map((bounds,i)=><WallPanel key={i} bounds={bounds} texture={texture}/>)}
  </group>;
}
function WindowSunlight(){
  const target=useMemo(()=>{
    const point=new THREE.Object3D();
    // Everything aims along the same window-to-desktop line. No unrelated
    // shadow-casting lamp is present on the left wall.
    point.position.set(-.30,-1.665,1.20);
    return point;
  },[]);
  return <>
    <primitive object={target}/>
    {/* Behind the monitor, just inside the real slatted window. */}
    <directionalLight
      position={[-4.22,3.10,-6.05]}
      target={target}
      intensity={.46}
      color="#98c6ff"
      castShadow
      shadow-mapSize={[2048,2048]}
      shadow-bias={-.00028}
      shadow-normalBias={.025}
      shadow-radius={3.8}
      shadow-camera-left={-9}
      shadow-camera-right={9}
      shadow-camera-top={9}
      shadow-camera-bottom={-9}
      shadow-camera-near={.1}
      shadow-camera-far={25}
    />
    <spotLight
      position={[-4.22,3.10,-6.05]}
      target={target}
      color="#bedaff"
      intensity={9}
      distance={17}
      angle={.56}
      penumbra={.78}
      decay={2}
    />
  </>;
}
export default function RetroRoom({reducedMotion=false,isMobile}){
 return <>
   <color attach="background" args={['#292820']}/>
   <fog attach="fog" args={['#292820',14,29]}/>
   <ambientLight intensity={isMobile?.63:.135} color="#cad6ff"/>
   <hemisphereLight args={['#bbd7ff','#624335',isMobile?1.32:.29]}/>
   {!isMobile&&<WindowSunlight/>}
   <directionalLight position={[-3,4,5]} color="#dce8ff" intensity={isMobile?1.34:.39}/>
   <pointLight position={[0,.25,1.5]} color="#80ede1" intensity={1.36} distance={3.7}/>
   {!isMobile&&<pointLight position={[4.7,3.3,-3.22]} color="#ffd7a9" intensity={.98} distance={4.8}/>}
   {!isMobile&&<RearWallWithOpening/>}
   <mesh receiveShadow position={[-8.5,1.75,0]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[14,11]}/><meshStandardMaterial color="#121928" roughness={1}/></mesh>
   <mesh receiveShadow position={[8.5,1.75,0]} rotation={[0,-Math.PI/2,0]}><planeGeometry args={[14,11]}/><meshStandardMaterial color="#1d1b25" roughness={1}/></mesh>
   <mesh receiveShadow position={[0,-2.47,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[50,50]}/><meshStandardMaterial color="#292d27" roughness={.98}/></mesh>
   <mesh position={[0,7,0]} rotation={[Math.PI/2,0,0]}><planeGeometry args={[18,16]}/><meshStandardMaterial color="#49473f" roughness={1}/></mesh>
   <Desk isMobile={isMobile}/>
   {!isMobile&&<>
     <WindowWithBlinds/>
     <pointLight position={[-3.81,.89,.53]} color="#ffdb9c" intensity={1.04} distance={3.6}/>
     <RoomDecor/>
     <LightShafts reducedMotion={reducedMotion}/>
     <DustMotes reducedMotion={reducedMotion}/>
   </>}
 </>;
}
