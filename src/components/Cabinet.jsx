import React from 'react';
import {Body,Decal,Plastic,Slots} from './Parts.jsx';

const cream='#ede1c5', seam='#635f54', dark='#343935';
const hood=[
  [-1.36,2.24,2.02,.29],[-1.28,2.48,2.20,.34],[-.26,3.98,3.22,.27],
  [-.19,4.14,3.37,.23],[-.1,4.21,3.43,.22],[.06,4.21,3.43,.22]
];
const bezel=[
  [.08,4.23,3.45,.21,-.202],[.39,4.23,3.45,.21,-.202],
  [.48,4.205,3.43,.21,-.202],[.525,4.16,3.39,.205,-.202],
  [.547,4.09,3.32,.19,-.202],[.548,4.03,3.26,.185,-.202]
];
// The return lip runs down to the tube, leaving the interactive glass exposed.
const surround=[
  [.544,3.98,3.04,.205],[.576,3.96,3.02,.2],[.593,3.92,2.98,.19],
  [.594,3.88,2.94,.18],[.583,3.85,2.91,.176],[.556,3.65,2.74,.139]
];
const gasket=[
  [.554,3.66,2.75,.14],[.594,3.60,2.72,.13],[.642,3.54,2.655,.12],
  [.65,3.51,2.626,.11],[.65,3.485,2.60,.10],[.61,3.48,2.59,.10]
];

export function wordmark(ctx,w,h){
  ['#ef6642','#ffad42','#f6d87d','#60b6a5'].forEach((color,i)=>{
    ctx.fillStyle=color;
    ctx.fillRect(0,i*h/4,w*.162,h/4+.4);
  });
  ctx.fillStyle='#f8eed3';
  ctx.font='900 '+h*.88+'px Arial';
  ctx.textBaseline='middle';
  ctx.fillText('DORADO',w*.21,h*.55,w*.77);
}
function dialPanel(ctx,w,h){
  ctx.fillStyle='#3e403a';ctx.font='bold 34px monospace';
  ctx.fillText('MD–14   •   COLOR DISPLAY',4,h*.72,w-12);
}
function power(ctx){
  ctx.strokeStyle='#ffefd6';ctx.lineWidth=44;ctx.lineCap='round';
  ctx.beginPath();ctx.arc(256,267,166,-1.03,Math.PI+1.03);ctx.stroke();
  ctx.beginPath();ctx.moveTo(256,60);ctx.lineTo(256,248);ctx.stroke();
}
function Dial({x}){
  return <group position={[x,-.747,.555]} rotation={[Math.PI/2,0,0]}>
    <mesh><cylinderGeometry args={[.088,.095,.026,28]}/><meshStandardMaterial color={dark}/></mesh>
    <mesh position={[0,.036,0]} castShadow>
      <cylinderGeometry args={[.061,.072,.064,20]}/><meshStandardMaterial color="#aba491" flatShading/>
    </mesh>
    <Plastic size={[.01,.004,.046]} position={[0,.069,-.031]} color={dark}/>
  </group>;
}
function ComputerBase(){
  return <group position={[0,-1.45,-.22]}>
    <Plastic size={[4.38,.43,1.76]} radius={.064} color="#c9bda4"/>
    <Plastic size={[4.31,.377,.11]} position={[0,0,.864]} radius={.045} color={seam}/>
    <Plastic size={[4.29,.364,.10]} position={[0,0,.88]} radius={.039} color={cream}/>
    <Slots count={32} size={[.026,.19,.008]} spacing={.049} position={[-1.17,.003,.932]}/>
    <Plastic size={[.32,.18,.022]} position={[-.102,0,.935]} radius={.012} color={dark}/>
    <Plastic size={[.246,.029,.012]} position={[-.102,.045,.949]} color="#ffa852"/>
    <Plastic size={[1.42,.258,.025]} position={[.88,0,.933]} color={seam}/>
    <Plastic size={[1.38,.223,.032]} position={[.88,0,.944]} color="#bbb5a2"/>
    <Plastic size={[1.17,.053,.01]} position={[.88,.032,.962]} color="#292926"/>
    <Plastic size={[.22,.052,.049]} position={[1.35,-.061,.973]} color={cream}/>
    <mesh position={[.365,-.062,.968]}><boxGeometry args={[.068,.022,.008]}/><meshBasicMaterial color="#fdb545"/></mesh>
    <Plastic size={[.23,.20,.02]} position={[1.853,0,.938]} color={dark}/>
    <Plastic size={[.185,.146,.053]} position={[1.853,0,.96]} color="#70978b"/>
    <Slots count={22} size={[.027,.007,.625]} spacing={.058} position={[-1.36,.215,.07]} color="#655d4d"/>
  </group>;
}

export default function Cabinet({effects,onEffectsToggle}){
  return <group>
    <Body sections={hood} position={[0,.8,0]} color="#b4ab93"/>
    <Plastic size={[4.18,3.40,.058]} radius={.025} position={[0,.8,.069]} color={seam}/>
    <Body sections={bezel} position={[0,1,0]} color={cream}/>
    <Body sections={surround} open position={[0,1,0]} color="#c4b8a0"/>
    <Body sections={gasket} open position={[0,1,0]} color="#414642"/>
    <Plastic size={[3.88,.012,.007]} position={[0,-.565,.548]} color="#9d9480"/>
    <Plastic size={[.862,.19,.025]} position={[-1.43,-.746,.555]} radius={.012} color={dark}/>
    <Decal size={[.774,.126]} position={[-1.43,-.746,.57]} draw={wordmark}/>
    <Decal size={[1.02,.111]} position={[-.39,-.749,.551]} draw={dialPanel}/>
    <Slots count={14} size={[.018,.132,.007]} spacing={.033} position={[.477,-.746,.548]}/>
    <Dial x={.96}/><Dial x={1.20}/>
    <Plastic size={[.087,.045,.025]} position={[1.454,-.748,.554]} color={seam}/>
    <mesh position={[1.454,-.748,.568]}><boxGeometry args={[.06,.023,.009]}/>
      <meshBasicMaterial color={effects?'#bbff7a':'#647058'} toneMapped={false}/>
    </mesh>
    <Plastic size={[.234,.213,.03]} position={[1.747,-.746,.55]} color={dark}/>
    <group position={[1.747,-.746,effects?.583:.597]}
      onClick={e=>{e.stopPropagation();onEffectsToggle?.();}}>
      <Plastic size={[.19,.17,.061]} color="#e46232" radius={.026}/>
      <Decal size={[.112,.112]} position={[0,0,.032]} draw={power}/>
    </group>
    <mesh position={[0,-1.023,-.15]}><cylinderGeometry args={[.635,.54,.23,40]}/>
      <meshStandardMaterial color="#a7997d"/></mesh>
    <Plastic size={[1.83,.148,1.26]} position={[0,-1.161,-.145]} radius={.067} color="#cec4ad"/>
    <ComputerBase/>
  </group>;
}
