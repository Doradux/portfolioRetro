import { BufferGeometry, Float32BufferAttribute } from 'three';

// Cross sections are [depth, width, height, fillet, vertical offset].
// Walk back to front, then inwards for a recessed lip. XY is the face.
export function mould(sections, steps=6, open=false) {
  const pos=[], index=[], uv=[];
  const stride=4*(steps+1);
  const [width,height]=sections[0].slice(1);
  sections.forEach(([z,w,h,r,offset=0],row)=>{
    const start=row*stride;
    for(let corner=0;corner<4;corner++){
      const cx=(corner===0||corner===3?1:-1)*(w/2-r);
      const cy=(corner<2?1:-1)*(h/2-r)+offset;
      for(let j=0;j<=steps;j++){
        const angle=(corner+j/steps)*Math.PI/2;
        const x=cx+r*Math.cos(angle), y=cy+r*Math.sin(angle);
        pos.push(x,y,z);
        uv.push(x/width+.5,y/height+.5);
        if(!row)continue;
        const a=start+corner*(steps+1)+j, b=start+(a-start+1)%stride;
        index.push(a-stride,b-stride,a, a,b-stride,b);
      }
    }
  });
  if(!open){
    // Separate cap vertices preserve crisp seams and flat top normals.
    for(const front of [false,true]){
      const base=pos.length/3, start=front?(sections.length-1)*stride:0;
      pos.push(...pos.slice(start*3,(start+stride)*3));
      uv.push(...uv.slice(start*2,(start+stride)*2));
      for(let j=1;j<stride-1;j++){
        if(front)index.push(base,base+j,base+j+1);
        else index.push(base,base+j+1,base+j);
      }
    }
  }
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}
