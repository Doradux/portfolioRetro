import React from 'react';
import {Body,Plastic,flat,Slots} from './Parts.jsx';

const foot=[
  [-.0975,.498,.76,.14],[-.084,.559,.83,.15],[-.046,.591,.862,.155],
  [-.018,.598,.868,.158]
];
const shell=[
  [-.012,.598,.868,.16],[.029,.609,.87,.17],[.064,.589,.852,.17],
  [.081,.565,.817,.168],[.092,.543,.792,.161]
];
const palm=[
  [.082,.553,.482,.117,-.147],[.107,.561,.455,.14,-.143],
  [.149,.535,.409,.15,-.132],[.179,.431,.345,.157,-.119],
  [.195,.315,.246,.12,-.112],[.201,.202,.152,.073,-.114]
];
const paddle=[
  [-.035,.231,.304,.047],[.011,.233,.308,.049],[.032,.221,.289,.045],
  [.041,.20,.267,.044]
];
export default function MouseShell({leftButton,rightButton}){
  return <>
    <Body sections={foot} rotation={flat} color="#575b52"/>
    <Body sections={shell} rotation={flat} color="#c0b59b"/>
    <Body sections={palm} rotation={flat} color="#f0e5c7"/>
    <Plastic size={[.476,.023,.278]} color="#494940" position={[0,.087,-.227]}/>
    {[-1,1].map(side=><group key={side} ref={side<0?leftButton:rightButton}
      position={[side*.15,.121,-.218]} rotation={[-.115,0,-side*.055]}>
      <Body sections={paddle} rotation={flat} color="#f4ead5"/>
    </group>)}
    <mesh position={[0,.14,-.246]} rotation={[0,0,Math.PI/2]}>
      <cylinderGeometry args={[.067,.067,.053,24]}/><meshStandardMaterial color="#373c39"/>
    </mesh>
    <Slots count={5} position={[0,.205,-.246]} rotation={[0,Math.PI/2,0]}
      size={[.006,.005,.046]} spacing={.013} color="#797969"/>
    <mesh position={[0,.062,-.408]} rotation={[Math.PI/2,0,0]}>
      <cylinderGeometry args={[.045,.032,.066,14]}/><meshStandardMaterial color="#414540"/>
    </mesh>
  </>;
}
