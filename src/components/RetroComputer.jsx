import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import RetroRoom from './RetroRoom.jsx';
import MobilePhone from './MobilePhone.jsx';
import Cabinet from './Cabinet.jsx';
import Keycaps,{capColor} from './Keycaps.jsx';
import MouseShell from './MouseShell.jsx';
import {Plastic,Shadow} from './Parts.jsx';
import * as THREE from 'three';
import { drawScreen, SW, SH } from '../lib/screenPainter.js';
import { screenRegionAtUv } from '../lib/screenHit.js';
import { KEY_LAYOUT } from '../lib/keyboardLayout.js';
import { preloadSounds, playKeyboard, playMouseDown, playMouseUp } from '../lib/retroAudio.js';
import { createMouseButtonTracker } from '../lib/mouseButtonTracker.js';
import {makeCableSurface} from '../lib/cableSurface.js';
import {makeMouseCableCurve,makeMouseCableDynamics,updateMouseCableCurve} from '../lib/mouseCable.js';

const vertexShader = "varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}";
const fragmentShader = "\nuniform sampler2D uMap;\nuniform float uTime;\nuniform float uEffects;\nvarying vec2 vUv;\nfloat rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\nvoid main(){\n vec2 c=vUv*2.0-1.0;\n vec2 uv=vUv+c*dot(c,c)*.029*uEffects;\n float roll=fract(uTime*.061);\n float seamDist=abs(fract(uv.y-roll+.5)-.5);\n float band=exp(-pow(seamDist*24.,2.));\n uv.x+=(.0014*sin(uv.y*21.5-uTime*1.37)+.0008*sin(uv.y*59.+uTime*.65)+.0030*band)*uEffects;\n float rgb=.00145*uEffects;\n vec3 color=vec3(texture2D(uMap,uv+vec2(rgb,0.)).r,texture2D(uMap,uv).g,texture2D(uMap,uv-vec2(rgb,0.)).b);\n float scan=1.-.065*(.5+.5*cos(uv.y*900.*3.14159));\n color*=mix(1.,scan*(.97+.03*sin(uv.x*1200.*3.14159)),uEffects);\n color+=(rnd(floor(uv*vec2(1200.,900.))+floor(uTime*24.))-.5)*.006*uEffects;\n color+=vec3(.011,.024,.016)*band*uEffects;\n color*=1.-.26*pow(clamp(length(c)/1.42,0.,1.),1.7);\n float refl=pow(max(0.,1.-length((vUv-vec2(.12,.94))*vec2(.75,1.3))),7.);\n color+=vec3(.035,.055,.055)*refl;\n vec2 edge=abs(uv-.5)-vec2(.476,.468);\n float mask=1.-smoothstep(.028,.033,length(max(edge*vec2(1.333,1.),0.)));\n color=mix(vec3(.002,.004,.004),color,mask);\n float gleam=1.-smoothstep(.0,.13,abs(vUv.x+.19*vUv.y-.26));\n color+=vec3(.014,.019,.016)*gleam*pow(vUv.y,3.);\n gl_FragColor=vec4(color,1.0);\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n}\n";
// Periodic distance wraps the rolling interference band across the top/bottom
// UV seam: it fades out of one edge and enters smoothly at the other.
function Keyboard(){
  const keys=useRef();
  const space=useRef();
  const dummy=useMemo(()=>new THREE.Object3D(),[]);
  const pressed=useRef(new Set());
  const heights=useRef(new Float32Array(KEY_LAYOUT.length));
  const spaceHeight=useRef(0);

  useEffect(()=>{
    const down=e=>{
      if(e.isComposing||e.repeat||pressed.current.has(e.code))return;
      pressed.current.add(e.code);
      playKeyboard(e.code);
    };
    const up=e=>pressed.current.delete(e.code);
    const reset=()=>pressed.current.clear();
    window.addEventListener('keydown',down);
    window.addEventListener('keyup',up);
    window.addEventListener('blur',reset);
    document.addEventListener('visibilitychange',reset);
    return ()=>{
      window.removeEventListener('keydown',down);
      window.removeEventListener('keyup',up);
      window.removeEventListener('blur',reset);
      document.removeEventListener('visibilitychange',reset);
    };
  },[]);

  useLayoutEffect(()=>{
    KEY_LAYOUT.forEach((key,i)=>{
      dummy.position.set(key.x,.204,key.z);
      dummy.scale.set(...key.scale);
      dummy.updateMatrix();
      keys.current.setMatrixAt(i,dummy.matrix);
      keys.current.setColorAt(i,new THREE.Color(capColor(key.code)));
    });
    keys.current.instanceMatrix.needsUpdate=true;
  },[dummy]);

  useFrame((_,dt)=>{
    // Active keys animate with a crisp 45 ms depression and a slightly slower
    // rebound; the other caps keep their matrices unchanged.
    let changed=false;
    const easing=1-Math.exp(-Math.min(dt,.08)*24);
    const active=pressed.current;
    KEY_LAYOUT.forEach((key,i)=>{
      const target=active.has(key.code)?.060:0;
      const next=THREE.MathUtils.lerp(heights.current[i],target,easing);
      const settled=Math.abs(next-target)<.0005?target:next;
      if(Math.abs(settled-heights.current[i])<.00015)return;
      heights.current[i]=settled;
      dummy.position.set(key.x,.204-settled,key.z);
      dummy.scale.set(...key.scale);
      dummy.updateMatrix();
      keys.current.setMatrixAt(i,dummy.matrix);
      changed=true;
    });
    if(changed)keys.current.instanceMatrix.needsUpdate=true;

    const target=active.has('Space')?.060:0;
    const next=THREE.MathUtils.lerp(spaceHeight.current,target,easing);
    spaceHeight.current=Math.abs(next-target)<.0005?target:next;
    if(space.current)space.current.position.y=.193-spaceHeight.current;
  });

  return <group position={[-.23,-1.49,2.38]} rotation={[.10,-.02,0]}>
    {/* Front lip touches the desk; low-profile rear feet support the raised edge. */}
    {[-1.67,1.77].map((x,i)=><Plastic key={'foot-'+i} size={[.30,.125,.22]}
      position={[x,-.170,-.53]} radius={.035} color="#777568"/>)}
    <Plastic size={[4.17,.197,1.36]} position={[.13,-.01,.05]} radius={.08} color="#938d7d"/>
    <Plastic size={[4.17,.102,1.36]} position={[.13,.061,.05]} radius={.048} color="#ece1c7"/>
    <Plastic size={[3.022,.025,1.069]} position={[-.221,.116,0]} radius={.012} color="#514f48"/>
    <Plastic size={[.734,.024,.902]} position={[1.75,.116,-.005]} color="#514f48"/>
    {[0,1,2].map(i=><mesh key={i} position={[1.55+i*.19,.12,-.528]}>
      <boxGeometry args={[.105,.018,.032]}/><meshBasicMaterial color={i===0?'#abf78c':'#797866'}/>
    </mesh>)}
    <Keycaps keysRef={keys}/>
    <Plastic ref={space} size={[.93,.091,.16]} position={[-.23,.193,.473]} radius={.03} color="#c1baa5"/>
  </group>;
}

// Angle the mouse nose inward, toward the computer (left), not outward.
const MOUSE_INWARD_YAW=.24;
const MOUSE_BOUNDARIES={minX:2.37,maxX:3.03,minZ:2.15,maxZ:2.89};

const CABLE_SEGMENTS=40;
function MouseAndShadow(){
  const {pointer}=useThree();
  const mouse=useRef();
  const shade=useRef();
  const leftButton=useRef();
  const rightButton=useRef();
  const cable=useMemo(()=>makeCableSurface(CABLE_SEGMENTS),[]);
  useEffect(()=>()=>cable.geometry.dispose(),[cable]);
  const tracker=useRef(null);
  if(!tracker.current) {
    tracker.current=createMouseButtonTracker(playMouseDown,playMouseUp);
  }
  const pressed=tracker.current.pressed;
  const curve=useMemo(()=>makeMouseCableCurve(),[]);
  const cableDynamics=useMemo(()=>makeMouseCableDynamics(),[]);
  const texture=useMemo(()=>{
    const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;
    const ctx=canvas.getContext('2d');
    const grad=ctx.createRadialGradient(64,64,5,64,64,62);
    grad.addColorStop(0,'rgba(16,11,7,.45)');
    grad.addColorStop(.45,'rgba(16,11,7,.27)');
    grad.addColorStop(1,'rgba(16,11,7,0)');
    ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
    return new THREE.CanvasTexture(canvas);
  },[]);
  useEffect(()=>()=>texture.dispose(),[texture]);
  useEffect(()=>{
    const listener=tracker.current;
    const down=e=>listener.onMouseDown(e);
    const up=e=>listener.onMouseUp(e);
    const move=e=>listener.onMouseMove(e);
    const reset=()=>listener.reset();
    const lost=e=>{if(!e.relatedTarget)reset();};
    const visibility=()=>{if(document.hidden)reset();};
    window.addEventListener('mousedown',down);
    window.addEventListener('mouseup',up);
    window.addEventListener('mousemove',move);
    window.addEventListener('mouseout',lost);
    window.addEventListener('blur',reset);
    document.addEventListener('visibilitychange',visibility);
    return ()=>{
      window.removeEventListener('mousedown',down);
      window.removeEventListener('mouseup',up);
      window.removeEventListener('mousemove',move);
      window.removeEventListener('mouseout',lost);
      window.removeEventListener('blur',reset);
      document.removeEventListener('visibilitychange',visibility);
      reset();
    };
  },[]);
  useFrame((_,dt)=>{
    if(!mouse.current||!shade.current||!leftButton.current||!rightButton.current)return;
    const targetX=THREE.MathUtils.clamp(2.70+pointer.x*.34,MOUSE_BOUNDARIES.minX,MOUSE_BOUNDARIES.maxX);
    const targetZ=THREE.MathUtils.clamp(2.50-pointer.y*.36,MOUSE_BOUNDARIES.minZ,MOUSE_BOUNDARIES.maxZ);
    const ease=1-Math.exp(-Math.min(dt,.07)*13.5);
    mouse.current.position.x=THREE.MathUtils.lerp(mouse.current.position.x,targetX,ease);
    mouse.current.position.z=THREE.MathUtils.lerp(mouse.current.position.z,targetZ,ease);
    shade.current.position.x=mouse.current.position.x;
    shade.current.position.z=mouse.current.position.z;
    // Each button moves independently. The housing remains stationary.
    leftButton.current.position.y=THREE.MathUtils.lerp(
      leftButton.current.position.y,.121-(pressed.has(0)?.032:0),ease);
    rightButton.current.position.y=THREE.MathUtils.lerp(
      rightButton.current.position.y,.121-(pressed.has(2)?.032:0),ease);

    updateMouseCableCurve(curve,mouse.current.position.x,mouse.current.position.z,
      MOUSE_INWARD_YAW,cableDynamics,dt);
    if(cableDynamics.still<=1.3)cable.update(curve);
  });
  return <group>
    <mesh ref={shade} position={[2.70,-1.660,2.50]} rotation={[-Math.PI/2,0,MOUSE_INWARD_YAW]} renderOrder={1}>
      <planeGeometry args={[.95,1.27]}/>
      <meshBasicMaterial map={texture} transparent depthWrite={false} opacity={.38} polygonOffset polygonOffsetFactor={-2}/>
    </mesh>
    <mesh geometry={cable.geometry} castShadow receiveShadow>
      <meshStandardMaterial color="#282c2d" roughness={.49}/>
    </mesh>
    <mesh geometry={cable.geometry} position={[.012,-1.658,.014]} scale={[1,.002,1.008]}>
      <meshBasicMaterial transparent opacity={.46} depthWrite={false} color="#0b0706"/>
    </mesh>
    <group ref={mouse} position={[2.70,-1.5675,2.50]} rotation={[0,MOUSE_INWARD_YAW,0]}>
      <MouseShell leftButton={leftButton} rightButton={rightButton}/>
    </group>
  </group>;
}
function Monitor({page,selectedProject,onNavigate,onProject,projectPage,projectFilter,onProjectPage,onProjectFilter,effects,onEffectsToggle}){
  const canvas=useMemo(()=>{const c=document.createElement('canvas');c.width=SW;c.height=SH;return c;},[]);
  const texture=useMemo(()=>{const t=new THREE.CanvasTexture(canvas);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;return t;},[canvas]);
  const regions=useRef([]), hovered=useRef(-1);
  // Keep the actual screen-space pointer position across CRT content updates.
  // Changing pages does not fire another pointermove when the cursor is still.
  const pointerUv=useRef(null);
  const shader=useMemo(()=>new THREE.ShaderMaterial({
    uniforms:{uMap:{value:texture},uTime:{value:0},uEffects:{value:1}},
    vertexShader,fragmentShader,side:THREE.FrontSide,toneMapped:false
  }),[texture]);
  const screenGeo=useMemo(()=>{
    const geo=new THREE.PlaneGeometry(3.54,2.65,48,48),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i)/1.77,y=p.getY(i)/1.325;p.setZ(i,.10*(1-x*x)*(1-y*y));}
    geo.computeVertexNormals();return geo;
  },[]);
  function redraw(){
    // First reconstruct the current page's interactive regions, then resolve
    // hover using the last real pointer position (not an outdated region index).
    const currentRegions=drawScreen(canvas,page,selectedProject,-1,projectPage,projectFilter);
    const idx=screenRegionAtUv(currentRegions,pointerUv.current,SW,SH,effects,shader.uniforms.uTime.value);
    hovered.current=idx;
    if(idx>=0)drawScreen(canvas,page,selectedProject,idx,projectPage,projectFilter);
    regions.current=currentRegions;
    texture.needsUpdate=true;
    document.body.style.cursor=idx>=0?'pointer':'auto';
  }
  useEffect(()=>{
    redraw();
    let active=true;
    // Ignore stale async font callbacks from a page that has since changed.
    document.fonts.ready.then(()=>{if(active)redraw();});
    return ()=>{active=false;};
  },[page,selectedProject,projectPage,projectFilter,canvas,texture,effects]);
  useEffect(()=>()=>{shader.dispose();texture.dispose();screenGeo.dispose();document.body.style.cursor='auto';},[shader,texture,screenGeo]);
  useFrame(({clock})=>{shader.uniforms.uTime.value=clock.elapsedTime;shader.uniforms.uEffects.value=effects?1:0;});
  function move(e){
    e.stopPropagation();
    pointerUv.current=e.uv?{x:e.uv.x,y:e.uv.y}:null;
    const idx=screenRegionAtUv(regions.current,pointerUv.current,SW,SH,effects,shader.uniforms.uTime.value);
    if(idx!==hovered.current)redraw();
  }
  function click(e){
    if(e.button!==0)return;
    e.stopPropagation();
    pointerUv.current=e.uv?{x:e.uv.x,y:e.uv.y}:null;
    const idx=screenRegionAtUv(regions.current,pointerUv.current,SW,SH,effects,shader.uniforms.uTime.value);
    if(idx<0)return;
    const r=regions.current[idx];
    if(r.action==='project')onProject(r.id);
    else if(r.action==='project-page')onProjectPage(r.id);
    else if(r.action==='project-filter')onProjectFilter(r.id);
    else if(r.action==='external'){
      if(r.id.startsWith('mailto:'))window.location.href=r.id;
      else window.open(r.id,'_blank','noopener,noreferrer');
    } else onNavigate(r.action);
  }
  function leave(){
    pointerUv.current=null;
    if(hovered.current!==-1)redraw();
    else document.body.style.cursor='auto';
  }
  return <group>
    <Cabinet effects={effects} onEffectsToggle={onEffectsToggle}/>
    <mesh geometry={screenGeo} material={shader} position={[0,1.00,.622]}
      onPointerMove={move}
      onPointerOut={leave}
      onPointerDown={click}
    />
  </group>;
}
function SceneContents(props){
  useEffect(()=>{void preloadSounds();},[]);
  return <>
    <RetroRoom isMobile={props.isMobile} reducedMotion={props.reducedMotion}/>
    {/* The computer is rigidly placed in the world, never rotated by the cursor. */}
    <group rotation={[0,-.055,0]}>
      {!props.isMobile && <Monitor {...props}/>}
      {!props.isMobile && <>
        <Shadow position={[0,-1.661,-.12]} size={[6.9,3.8]}/>
        <Shadow position={[-.1,-1.66,2.4]} size={[6.25,2.46]}/>
        <Keyboard/>
      </>}
      {!props.isMobile && <MouseAndShadow/>}
      <MobilePhone {...props}/>
    </group>
    <ContactShadows key={props.isMobile?'phone':'pc'} position={[0,-1.655,0]} opacity={.17} scale={8} blur={1.8} far={2.3} frames={1} resolution={256} color="#18110d"/>
  </>;
}
function CameraMotion({zoom=0,reducedMotion=false,isMobile=false}){
  const {camera,pointer,size}=useThree();
  const target=useMemo(()=>new THREE.Vector3(),[]);
  const smoothLook=useMemo(()=>new THREE.Vector3(),[]);
  const currentFov=useRef(null);

  useFrame(({clock},delta)=>{
    const fov=isMobile?68:37;
    if(currentFov.current!==fov){
      camera.fov=fov;
      camera.updateProjectionMatrix();
      currentFov.current=fov;
    }

    if(isMobile){
      // Almost top-down: the camera's image plane is nearly parallel to
      // the tabletop and remains stable while using the phone's D-pad.
      // The short distance makes the phone larger; the FOV retains a margin
      // around the full body in both portrait and landscape orientations.
      camera.position.set(-3.24,.94,.66);
      // Keep the entire handset and its side switches visible on narrow phones.
      camera.position.y+=Math.max(0,1.14*size.height/size.width-2.48);
      camera.lookAt(-3.24,-1.54,.45);
      return;
    }
    const aspect=size.width/size.height;
    const z=Math.max(10.05-zoom*3.75,.72+6.96/aspect);
    // Raise the eye and the focal point as we approach the CRT, keeping
    // the complete top frame visible even with the zoom at its maximum.
    camera.position.set(0,1.51+zoom*.14,z);

    // A single, frame-rate-independent smoothing pass avoids the previous
    // accumulated delay from target lerp + quaternion slerp.
    // Fade parallax as the glass fills the viewport. Keep zoom itself in sync
    // with the dolly so that a row cannot slide away from a click after zooming.
    const motion=reducedMotion?0:1-zoom;
    const t=clock.elapsedTime;
    const yaw=motion*(pointer.x*.024+Math.sin(t*.22)*.00065);
    const pitch=motion*(pointer.y*.009+Math.cos(t*.18)*.00048);
    target.set(yaw*z,pitch*z,0);

    const response=1-Math.exp(-Math.min(delta,.075)*11.5);
    smoothLook.lerp(target,response);
    camera.lookAt(smoothLook.x,.19+zoom*.67+smoothLook.y,0);
  });
  return null;
}
export default function RetroComputer(props){
  return <Canvas className="retro-canvas" frameloop="always" shadows dpr={[1,1.45]} camera={{position:[0,1.28,9.45],fov:37,near:.1,far:50}} gl={{antialias:true,alpha:false,powerPreference:'high-performance'}}>
    <CameraMotion zoom={props.zoom} reducedMotion={props.reducedMotion} isMobile={props.isMobile}/><SceneContents {...props}/>
  </Canvas>;
}
