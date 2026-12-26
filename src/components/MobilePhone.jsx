import React,{useCallback,useEffect,useMemo,useRef,useState} from 'react';
import * as THREE from 'three';
import {Body,Plastic,Slots,Decal,flat,Shadow} from './Parts.jsx';
import {wordmark} from './Cabinet.jsx';
import {phoneProjectLinks,paintPhoneScreen,PHONE_SCREEN_WIDTH,PHONE_SCREEN_HEIGHT} from '../lib/phonePainter.js';
import {initialPhoneFocus,updatePhoneFocus} from '../lib/phoneNavigation.js';
import {playKeyboard} from '../lib/retroAudio.js';

const LCD_Z=-.43;
const lower=[
  [-.09,1.31,2.65,.23],[-.078,1.397,2.746,.23],[-.037,1.48,2.828,.214],
  [.003,1.502,2.858,.211]
];
const band=[[.002,1.495,2.85,.21],[.016,1.495,2.85,.21]];
const padHorizontal=[[.111,.877,.248,.085],[.118,.872,.243,.085]];
const padVertical=[[.111,.28,.768,.083],[.117,.277,.764,.083]];
const upper=[
  [.014,1.504,2.86,.211],[.043,1.50,2.85,.21],[.086,1.46,2.817,.199],
  [.104,1.415,2.785,.18],[.111,1.365,2.74,.17]
];
const rim=[
  [.11,1.357,1.554,.086],[.129,1.346,1.541,.078],[.139,1.313,1.511,.062],
  [.139,1.238,1.461,.047],[.126,1.20,1.422,.038]
];
function keyLabels(ctx,w,h){
  ctx.fillStyle='#cee1d4';ctx.font='bold 20px monospace';ctx.textAlign='center';
  ctx.fillText('BACK',w*.098,h*.73);
  ctx.fillText('MENU',w*.902,h*.73);
}
const controls=[
  {id:'up',x:0,z:.49},
  {id:'down',x:0,z:1.01},
  {id:'left',x:-.29,z:.75},
  {id:'right',x:.29,z:.75},
  {id:'ok',x:0,z:.75},
  {id:'back',x:-.48,z:1.17},
  {id:'menu',x:.48,z:1.17}
];
// Render hardware symbols with explicit vector paths, never with Unicode
// glyphs that iOS/Android can substitute with colored emoji.
function drawKeySymbol(ctx,id){
  ctx.save();
  ctx.translate(64,64);
  ctx.fillStyle=id==='ok'?'#fff5dc':'#213f3b';
  ctx.strokeStyle='#324b3b';
  ctx.lineJoin='round';ctx.lineCap='round';
  if(['up','down','left','right'].includes(id)){
    const turns={up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2};
    ctx.rotate(turns[id]);
    ctx.beginPath();ctx.moveTo(0,-31);ctx.lineTo(29,20);ctx.lineTo(-29,20);
    ctx.closePath();ctx.fill();
  }else if(id==='back'){
    ctx.lineWidth=9;
    ctx.beginPath();ctx.moveTo(-28,7);ctx.bezierCurveTo(-20,-28,23,-28,29,5);
    ctx.stroke();
    ctx.beginPath();ctx.moveTo(-35,-5);ctx.lineTo(-17,-19);ctx.lineTo(-14,8);
    ctx.closePath();ctx.fill();
  }else if(id==='menu'){
    ctx.lineWidth=10;
    for(const y of [-23,0,23]){
      ctx.beginPath();ctx.moveTo(-31,y);ctx.lineTo(31,y);ctx.stroke();
    }
  }else{
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='700 47px Arial,sans-serif';
    ctx.fillText('OK',0,3);
  }
  ctx.restore();
}
const keyMap={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',
  Enter:'ok',' ':'ok',Escape:'back',Backspace:'back',m:'menu',M:'menu'};
function PhoneKey({item,active,onActivate,onRelease}){
  const labelCanvas=useMemo(()=>{
    const c=document.createElement('canvas');c.width=128;c.height=128;
    const ctx=c.getContext('2d');ctx.clearRect(0,0,128,128);
    drawKeySymbol(ctx,item.id);
    return c;
  },[item.id]);
  const texture=useMemo(()=>{
    const map=new THREE.CanvasTexture(labelCanvas);
    map.colorSpace=THREE.SRGBColorSpace;
    return map;
  },[labelCanvas]);
  useEffect(()=>()=>texture.dispose(),[texture]);
  const aux=['back','menu'].includes(item.id);
  const ok=item.id==='ok';
  const w=aux?.269:.25, h=aux?.171:.219;
  const sections=useMemo(()=>[
    [-.036,w,h,.064],[.009,w,h,.065],[.026,w-.016,h-.014,.061],
    [.031,w-.036,h-.032,.058]
  ],[w,h]);
  return <group position={[item.x,active?.124:.147,item.z]}
    onPointerDown={e=>{e.stopPropagation();onActivate(item.id);}}
    onPointerUp={e=>{e.stopPropagation();onRelease(item.id);}}
    onPointerOut={()=>onRelease(item.id)}
    onClick={e=>e.stopPropagation()}>
    <Body sections={sections} rotation={flat} color={ok?'#ec602c':aux?'#94c2b5':'#f1e7ce'}/>
    <mesh position={[0,.032,0]} rotation={flat}>
      <planeGeometry args={[.188,aux?.138:.177]}/>
      <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false}/>
    </mesh>
    <mesh visible={false}>
      <boxGeometry args={[aux?.32:.284,.082,aux?.277:.256]}/>
    </mesh>
  </group>;
}
export default function MobilePhone({isMobile=false,page='home',selectedProject=null,onNavigate,onProject}){
  const [focus,setFocus]=useState(()=>initialPhoneFocus(page));
  const focusRef=useRef(focus);
  const [activeKey,setActiveKey]=useState(null);
  const canvas=useMemo(()=>{
    const c=document.createElement('canvas');
    c.width=PHONE_SCREEN_WIDTH;c.height=PHONE_SCREEN_HEIGHT;
    return c;
  },[]);
  const texture=useMemo(()=>{
    const t=new THREE.CanvasTexture(canvas);
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
    return t;
  },[canvas]);
  useEffect(()=>()=>texture.dispose(),[texture]);
  useEffect(()=>{
    paintPhoneScreen(canvas,{page,selectedProject,focus});
    texture.needsUpdate=true;
    let active=true;
    document.fonts.ready.then(()=>{
      if(active){paintPhoneScreen(canvas,{page,selectedProject,focus});texture.needsUpdate=true;}
    });
    return ()=>{active=false;};
  },[canvas,texture,page,selectedProject,focus]);
  function tapLink(e){
    if(!isMobile||!e.uv||e.button!==0)return;
    const x=e.uv.x*PHONE_SCREEN_WIDTH,y=(1-e.uv.y)*PHONE_SCREEN_HEIGHT;
    const link=phoneProjectLinks({page,selectedProject,focus}).find(b=>
      x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);
    if(link?.url?.startsWith('https://')){
      e.stopPropagation();
      window.open(link.url,'_blank','noopener,noreferrer');
    }
  }
  const activate=useCallback(action=>{
    if(!isMobile)return;
    const {state,command}=updatePhoneFocus(focusRef.current,action,{page,selectedProject});
    focusRef.current=state;setFocus(state);
    playKeyboard('Phone'+action);
    if(command?.kind==='navigate')onNavigate(command.page);
    if(command?.kind==='project')onProject(command.id);
    if(command?.kind==='external'){
      if(command.url.startsWith('mailto:'))window.location.href=command.url;
      else if(command.url.startsWith('https://'))window.open(command.url,'_blank','noopener,noreferrer');
    }
  },[isMobile,page,selectedProject,onNavigate,onProject]);
  useEffect(()=>{
    if(!isMobile)return;
    const down=e=>{
      if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
      const action=keyMap[e.key];
      if(!action)return;
      e.preventDefault();activate(action);setActiveKey(action);
    };
    const up=e=>{const action=keyMap[e.key];if(action)setActiveKey(v=>v===action?null:v);};
    const reset=()=>setActiveKey(null);
    window.addEventListener('keydown',down);
    window.addEventListener('keyup',up);
    window.addEventListener('blur',reset);
    return ()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',reset);};
  },[isMobile,activate]);
  const hit=useCallback(action=>{activate(action);setActiveKey(action);},[activate]);
  const release=useCallback(action=>setActiveKey(v=>v===action?null:v),[]);
  return <group
    position={isMobile?[-3.22,-1.575,.45]:[-2.92,-1.623,0]}
    rotation={[0,isMobile?.055:-.07,0]}
    scale={isMobile?[.90,1,1]:[.46,.46,.46]}>
    <Shadow size={[2.45,4.7]} position={[0,-.083,0]}/>
    <Body sections={lower} rotation={flat} color="#253335"/>
    <Body sections={band} rotation={flat} color="#dcaa63"/>
    <Body sections={upper} rotation={flat} color="#305853" roughness={.395}/>
    <Body sections={rim} open rotation={flat} position={[0,0,LCD_Z]} color="#152522"/>
    <mesh position={[0,.124,LCD_Z]} rotation={flat} onClick={tapLink}>
      <planeGeometry args={[1.212,1.431]}/>
      <meshBasicMaterial map={texture} color="#bdd1b7" toneMapped={false} side={THREE.DoubleSide}/>
    </mesh>
    <Decal size={[.312,.051]} position={[-.447,.113,-1.288]} draw={wordmark} rotation={flat}/>
    <Slots count={15} size={[.014,.005,.051]} spacing={.029} position={[0,.112,-1.29]} color="#122623"/>
    <mesh position={[.49,.115,-1.289]}>
      <cylinderGeometry args={[.019,.025,.01,16]}/><meshBasicMaterial color="#b4fa7b" toneMapped={false}/>
    </mesh>
    <Plastic size={[.056,.063,.323]} position={[-.752,0,-.58]} color="#a6b0a5"/>
    <Plastic size={[.056,.063,.168]} position={[.752,0,-.734]} color="#d8783c"/>
    <Body sections={padHorizontal} rotation={flat} position={[0,0,.75]} color="#122a28"/>
    <Body sections={padVertical} rotation={flat} position={[0,0,.75]} color="#122a28"/>
    <Decal size={[1.194,.076]} position={[0,.113,1.314]} draw={keyLabels} rotation={flat}/>
    <Slots count={7} spacing={.032} size={[.016,.005,.035]} position={[0,.112,1.272]} color="#122623"/>
    {controls.map(item=><PhoneKey key={item.id} item={item}
      active={isMobile&&activeKey===item.id}
      onActivate={hit} onRelease={release}/>)}
  </group>;
}
