import React from 'react';
import * as THREE from 'three';
import { KEY_LAYOUT } from '../lib/keyboardLayout.js';
import { mould } from '../lib/moulding.js';
import { paint,useResource } from './Parts.jsx';

const legends={
  Escape:'ESC',PrintScreen:'PRT',Delete:'DEL',Backquote:'~',Minus:'-',Equal:'=',
  Backspace:'BK',Insert:'INS',Tab:'TAB',BracketLeft:'[',BracketRight:']',
  Backslash:'\\',Home:'HM',CapsLock:'CAP',Semicolon:';',Quote:"'",Enter:'RET',
  End:'END',PageUp:'PU',ShiftLeft:'SH',ShiftRight:'SH',Comma:',',Period:'.',Slash:'/',
  ArrowUp:'↑',ArrowLeft:'←',ArrowRight:'→',ArrowDown:'↓',PageDown:'PD',
  IntlBackslash:'<>',NumLock:'NUM',NumpadDivide:'/',NumpadMultiply:'×',
  NumpadSubtract:'–',NumpadAdd:'+',NumpadDecimal:'.',NumpadEnter:'↵'
};
function legend(code){
  return legends[code]||code.replace(/^(Digit|Key|Numpad)/,'').replace(/Left|Right/,'')
    .replace('Control','Ctrl').toUpperCase();
}
export function capColor(code){
  if(code==='Escape')return '#ec693a';
  if(code==='Enter'||code==='NumpadEnter'||code.startsWith('Arrow'))return '#65a59e';
  if(legend(code).length>1||code.startsWith('F'))return '#a6a49a';
  return '#f9f0da';
}

// The atlas travels with each key. UVs outside the top sample a blank corner.
function atlas(ctx,w,h){
  ctx.fillStyle='white';ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#24282b';ctx.textAlign='center';ctx.textBaseline='middle';
  KEY_LAYOUT.forEach(({code},i)=>{
    const label=legend(code);
    ctx.font='bold '+(label.length===1?52:32)+'px Arial';
    ctx.fillText(label,i%16*96+48,Math.floor(i/16)*96+50,77);
  });
}
function capGeometry(){
  const g=mould([[-.049,.177,.169,.018],[.027,.149,.143,.019],
    [.041,.14,.133,.019],[.046,.131,.126,.017]],3);
  const uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++){
    if(i<uv.count-16)uv.setXY(i,.01,.01);
    else uv.setXY(i,(uv.getX(i)-.5)*1.3+.5,(uv.getY(i)-.5)*1.3+.5);
  }
  g.rotateX(-Math.PI/2);
  g.setAttribute('tile',new THREE.InstancedBufferAttribute(
    new Float32Array(KEY_LAYOUT.flatMap((_,i)=>[i%16,7-Math.floor(i/16)])),2));

  return g;
}
function applyAtlas(shader){
  shader.vertexShader='attribute vec2 tile;\n'+shader.vertexShader
    .replace('#include <uv_vertex>','#include <uv_vertex>\n vMapUv=(vMapUv+tile)/vec2(16.,8.);');
}
export default function Keycaps({keysRef}){
  const geometry=useResource(capGeometry,[]);
  const map=useResource(()=>paint(1536,768,atlas),[]);
  return <instancedMesh ref={keysRef} args={[geometry,undefined,KEY_LAYOUT.length]} castShadow receiveShadow>
    <meshStandardMaterial map={map} roughness={.63} onBeforeCompile={applyAtlas}/>
  </instancedMesh>;
}
