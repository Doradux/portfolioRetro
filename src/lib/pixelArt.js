// Seven rows of five pixels, with an extra column between letters.
const letters={
  M:[17,27,21,21,17,17,17], A:[14,17,17,31,17,17,17],
  R:[30,17,17,30,20,18,17], C:[15,16,16,16,16,16,15],
  O:[14,17,17,17,17,17,14], S:[15,16,16,14,1,1,30],
  D:[30,17,17,17,17,17,30]
};
export function pixelName(ctx,x,y){
  for(const [row,word] of ['MARCOS','DORADO'].entries()){
    for(const offset of [7,0]){
      ctx.fillStyle=offset?'#244d43':row?'#b9ec93':'#f1ebd2';
      [...word].forEach((letter,col)=>{
        letters[letter].forEach((bits,j)=>{
          for(let i=0;i<5;i++){
            if(bits&(16>>i))ctx.fillRect(x+(col*6+i)*17+offset,y+row*152+j*18+offset,17,18);
          }
        });
      });
    }
  }
}

// A miniature version of the machine on the desk, on a six-pixel grid.
export function pixelComputer(ctx,x,y){
  ctx.save();
  ctx.translate(x,y);ctx.scale(6,6);
  const paper='#f3e7c7',shadow='#72948a',mid='#b7c8a9',ink='#102427',green='#c0f991';
  const box=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  function shell(x,y,w,h,color){
    box(x+1,y,w-2,h,color);box(x,y+1,w,h-2,color);
  }
  box(1,49,60,2,'#204038');
  for(let i=0;i<8;i++)box(48+i,29+i,2,1,shadow);
  box(56,36,1,7,shadow);
  shell(10,0,39,32,shadow);
  shell(6,0,39,32,paper);
  shell(8,2,35,25,mid);
  shell(9,3,33,23,ink);
  box(10,4,31,21,'#163433');
  for(let i=0;i<5;i++){
    box(16+i,10+i,2,1,green);box(16+i,18-i,2,1,green);
  }
  box(24,18,9,1,green);
  ['#cb6541','#ffad54',green].forEach((c,i)=>box(9+i*2,28,2,2,c));
  box(37,28,2,2,shadow);box(40,28,2,2,'#e2603c');
  for(let i=0;i<5;i++)box(46,8+2*i,2,1,ink);
  box(18,32,15,2,mid);
  shell(4,34,47,7,shadow);shell(4,34,43,7,paper);
  for(let i=0;i<9;i++)box(7+i*2,36,1,3,shadow);
  box(28,36,16,3,shadow);box(29,37,12,1,ink);
  box(6,41,38,1,ink);
  for(let i=0;i<4;i++){
    box(4-i,42+i*2,39,2,mid);
    for(let k=0;k<12;k++)box(5-i+k*3,42+i*2,2,1,paper);
  }
  box(12,48,13,1,paper);box(1,50,39,1,shadow);
  shell(51,42,9,9,mid);box(52,43,3,3,paper);box(56,43,3,3,paper);
  ctx.restore();
}
