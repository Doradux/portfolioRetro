import React,{useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mould} from '../lib/moulding.js';

export const flat=[-Math.PI/2,0,0];

export function useResource(build,deps){
  const res=useMemo(build,deps);
  useEffect(()=>()=>res.dispose(),[res]);
  return res;
}

export function paint(width,height,draw){
  const c=document.createElement('canvas');
  c.width=width;c.height=height;
  draw(c.getContext('2d'),width,height);
  const t=new THREE.CanvasTexture(c);
  t.colorSpace=THREE.SRGBColorSpace;
  t.anisotropy=8;
  return t;
}

export function Body({sections,open=false,color,roughness=.54,metalness=.04,...props}){
  const geometry=useResource(()=>mould(sections,7,open),[sections,open]);
  return <mesh geometry={geometry} castShadow receiveShadow {...props}>
    <meshStandardMaterial color={color} roughness={roughness} metalness={metalness}/>
  </mesh>;
}

export function Plastic({size,radius=.04,color,roughness=.65,metalness=.025,children,...props}){
  const geometry=useResource(()=>new RoundedBoxGeometry(...size,2,radius),[...size,radius]);
  return <mesh geometry={geometry} castShadow receiveShadow {...props}>
    <meshStandardMaterial color={color} roughness={roughness} metalness={metalness}/>
    {children}
  </mesh>;
}

export function Slots({count,spacing,size,color='#332e29',...props}){
  const ref=useRef();
  useLayoutEffect(()=>{
    const matrix=new THREE.Matrix4();
    for(let i=0;i<count;i++){
      ref.current.setMatrixAt(i,matrix.makeTranslation((i-(count-1)/2)*spacing,0,0));
    }
    ref.current.instanceMatrix.needsUpdate=true;
    ref.current.computeBoundingSphere();
  },[count,spacing]);
  return <instancedMesh ref={ref} args={[undefined,undefined,count]} {...props}>
    <boxGeometry args={size}/>
    <meshStandardMaterial color={color} roughness={.9}/>
  </instancedMesh>;
}

export function Decal({size,draw,...props}){
  const map=useResource(()=>paint(512,Math.max(32,Math.round(512*size[1]/size[0])),draw),[draw,...size]);
  return <mesh {...props}>
    <planeGeometry args={size}/>
    <meshBasicMaterial map={map} transparent depthWrite={false} toneMapped={false}/>
  </mesh>;
}

function contact(ctx,w,h){
  ctx.scale(w,h);
  const shade=ctx.createRadialGradient(.5,.5,.12,.5,.5,.5);
  shade.addColorStop(0,'#140b08e0');
  shade.addColorStop(.55,'#17090292');
  shade.addColorStop(1,'#140a0400');
  ctx.fillStyle=shade;ctx.fillRect(0,0,1,1);
}

export function Shadow({size,position}){
  return <Decal size={size} draw={contact} position={position} rotation={flat}/>;
}
