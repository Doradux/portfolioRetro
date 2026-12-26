import * as THREE from 'three';

// The cable never points vertically. Projecting the desk normal onto its
// cross-section gives stable rings without allocating a moving frame per tick.
export function makeCableSurface(segments){
  const sides=10, radius=.021;
  const geometry=new THREE.BufferGeometry();
  const coordinates=new THREE.BufferAttribute(new Float32Array((segments+1)*sides*3),3);
  const normals=new THREE.BufferAttribute(new Float32Array(coordinates.array.length),3);
  geometry.setAttribute('position',coordinates.setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('normal',normals.setUsage(THREE.DynamicDrawUsage));
  const indices=[];
  for(let i=0;i<segments;i++)for(let j=0;j<sides;j++){
    const a=i*sides+j,b=i*sides+(j+1)%sides;
    indices.push(a,b,a+sides,b,b+sides,a+sides);
  }
  geometry.setIndex(indices);
  const samples=Array.from({length:segments+1},()=>new THREE.Vector3());
  const along=new THREE.Vector3(),side=new THREE.Vector3(),up=new THREE.Vector3();
  const normal=new THREE.Vector3(),point=new THREE.Vector3();
  const ring=Array.from({length:sides},(_,j)=>{
    const angle=j*Math.PI*2/sides;
    return [Math.cos(angle),Math.sin(angle)];
  });
  function update(curve){
    for(let i=0;i<=segments;i++)curve.getPoint(i/segments,samples[i]);
    for(let i=0;i<=segments;i++){
      along.subVectors(samples[Math.min(i+1,segments)],samples[Math.max(0,i-1)]).normalize();
      side.set(along.z,0,-along.x).normalize();
      up.crossVectors(along,side);
      for(let j=0;j<sides;j++){
        const [c,s]=ring[j];
        normal.copy(side).multiplyScalar(c).addScaledVector(up,s);
        point.copy(samples[i]).addScaledVector(normal,radius);
        const k=i*sides+j;
        coordinates.setXYZ(k,point.x,point.y,point.z);
        normals.setXYZ(k,normal.x,normal.y,normal.z);
      }
    }
    normals.needsUpdate=coordinates.needsUpdate=true;
    geometry.computeBoundingSphere();
  }
  return {geometry,update};
}
