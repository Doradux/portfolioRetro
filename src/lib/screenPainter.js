import { pixelName,pixelComputer } from './pixelArt.js';
import { projects, tech, experiences, navItems, socials } from './content.js';

export const SW = 1200;
export const SH = 900;

const C = {
  bg: '#0b1719',
  panel: '#112628',
  panel2: '#193133',
  line: '#345052',
  text: '#e8f3db',
  muted: '#88a8a1',
  lime: '#c6ee90',
  orange: '#ebc48e',
  blue: '#99d4dc'
};

function rr(ctx,x,y,w,h,r,fill,stroke) {
  ctx.beginPath(); ctx.roundRect(x,y,w,h,r);
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.4;ctx.stroke();}
}
function tx(ctx,s,x,y,size=24,color=C.text,font='DM Sans',weight=500) {
  ctx.fillStyle=color; ctx.font=weight+' '+size+'px "'+font+'"'; ctx.fillText(s,x,y);
}
function mono(ctx,s,x,y,size=19,color=C.muted,weight=400) {
  tx(ctx,s,x,y,size,color,'Space Mono',weight);
}
function line(ctx,x,y,w,color=C.line) {
  ctx.fillStyle=color;ctx.fillRect(x,y,w,1.2);
}
function wrap(ctx,str,x,y,maxWidth,lh=36,maxLines=5) {
  const words=str.split(' ');let lineText='',n=0;
  for (let i=0;i<words.length;i++) {
    const test=lineText+words[i]+' ';
    if(ctx.measureText(test).width>maxWidth && lineText) {
      ctx.fillText(lineText,x,y+n*lh);n++;lineText=words[i]+' ';
      if(n>=maxLines)return;
    } else lineText=test;
  }
  if(lineText&&n<maxLines)ctx.fillText(lineText,x,y+n*lh);
}
function button(ctx,regions,txtLabel,x,y,w,h,action,kind='primary',id=null) {
  const primary=kind==='primary';
  ctx.fillStyle='#061314';ctx.fillRect(x+5,y+5,w,h);
  rr(ctx,x,y,w,h,0,primary?C.lime:'#19312e',primary?null:'#acc6a4');
  const ink=primary?'#122b26':C.text;
  mono(ctx,txtLabel,x+22,y+h/2+8,21,ink,700);
  mono(ctx,'>',x+w-37,y+h/2+9,26,ink,700);
  regions.push({x,y,w,h,action,id});
}
function mainHeader(ctx,kicker,heading,subtitle){
  mono(ctx,kicker,316,163,20,C.lime,700);
  mono(ctx,heading,313,247,56,C.text,700);
  if(subtitle)tx(ctx,subtitle,316,292,23,C.muted);
}
function titleSmall(ctx,n,title,x,y,w=360){
  mono(ctx,n,x,y,16,C.lime,700);
  tx(ctx,title,x,y+41,27,C.text,'DM Sans',700);
  line(ctx,x,y+58,w);
}
function drawHome(ctx,regions){
  mono(ctx,'$ whoami',91,190,32,C.orange,700);
  pixelName(ctx,94,239);
  pixelComputer(ctx,764,211);
  mono(ctx,'Full stack developer  /  Seville, Spain',92,590,31,C.text);
  mono(ctx,'Computer Engineering student at UNED',92,641,28,C.lime);
  button(ctx,regions,'VIEW PROJECTS',92,685,303,76,'projects');
  button(ctx,regions,'ABOUT ME',421,685,240,76,'about','secondary');
}
function drawAbout(ctx,regions){
  mainHeader(ctx,'02 / WHO_AM_I.TXT','Beyond code.','I work as a developer and study Computer Engineering at UNED.');
  rr(ctx,315,320,807,181,0,C.panel,'#395754');
  ctx.font='500 26px "DM Sans"';ctx.fillStyle=C.text;
  wrap(ctx,'I am Marcos, a full stack software developer. I enjoy turning real problems into useful digital products, from business applications to multimedia platforms, games and artificial intelligence tools.',342,365,747,36,5);
  titleSmall(ctx,'>','EXPERIENCE',318,545,370);
  experiences.forEach((e,i)=>{
    const y=640+i*93;
    mono(ctx,e.period,320,y,15,C.lime);
    tx(ctx,e.role,520,y,23,C.text,'DM Sans',700);
    mono(ctx,e.company.toUpperCase(),520,y+29,15,C.muted);
  });
  button(ctx,regions,'GET IN TOUCH',819,787,293,51,'contact','secondary');
}
export const PROJECTS_PER_PAGE=6;
export function filterProjects(filter='all'){
  return projects.filter(p=>filter==='all' || (filter==='other'
    ? p.visibility==='local'||p.visibility==='professional'
    : p.visibility===filter));
}
function shrinkText(ctx,label,maxWidth,size,minSize=17,font='DM Sans',weight=700){
  let s=size;
  while(s>minSize){
    ctx.font=weight+' '+s+'px "'+font+'"';
    if(ctx.measureText(label).width<=maxWidth)break;
    s--;
  }
  let result=label;
  while(ctx.measureText(result).width>maxWidth&&result.length>3)result=result.slice(0,-2)+'…';
  return {size:s,text:result};
}
function drawProjects(ctx,regions,selected,projectPage=0,projectFilter='all'){
  mainHeader(ctx,'03 / DIRECTORY.PROJECTS','Projects',projects.length+' projects / public + private archives');
  if(selected){
    const p=projects.find(x=>x.id===selected);
    if(!p)return;
    mono(ctx,'← BACK TO DIRECTORY',317,332,18,C.lime,700);
    regions.push({x:313,y:306,w:375,h:44,action:'projects',id:'back'});
    rr(ctx,315,370,805,356,0,C.panel,'#4a5c55');
    mono(ctx,p.number+' / '+p.category,341,413,17,C.lime);
    mono(ctx,p.label+'  ·  '+p.year,341,442,14,C.orange);
    const headline=shrinkText(ctx,p.title,751,50,24);
    tx(ctx,headline.text,339,505,headline.size,C.text,'DM Sans',800);
    ctx.font='500 24px "DM Sans"';ctx.fillStyle=C.text;
    wrap(ctx,p.detail||p.description,342,550,740,33,4);
    mono(ctx,'TECH / '+p.stack.join(' / ').slice(0,69),341,696,15,C.muted);
    if(p.link){
      button(ctx,regions,'OPEN GITHUB REPO',317,745,322,62,'external','primary',p.link);
      if(p.curseforge)button(ctx,regions,'VIEW ON CURSEFORGE',660,745,361,62,'external','secondary',p.curseforge);
    } else {
      rr(ctx,317,746,596,59,8,'#1b3835','#3b514d');
      mono(ctx,p.visibility==='private'?'PRIVATE REPOSITORY  ·  SOURCE NOT PUBLIC':
          p.visibility==='professional'?'PROPRIETARY WORK  ·  CODE CONFIDENTIAL':
          'LOCAL PROJECT  ·  YOU ARE HERE',336,783,16,C.lime);
    }
    mono(ctx,'REPOSITORY / '+(p.repo||'N/A').slice(0,40),318,833,14,C.muted);
    return;
  }

  const filters=[
    ['all','ALL',projects.length],
    ['public','PUBLIC',filterProjects('public').length],
    ['private','PRIVATE',filterProjects('private').length],
    ['other','OTHER',filterProjects('other').length]
  ];
  filters.forEach(([value,label,count],i)=>{
    const x=316+i*203,y=301,w=194,h=44,active=value===projectFilter;
    rr(ctx,x,y,w,h,0,active?'#bfe89c':'#172f30',active?null:'#385655');
    mono(ctx,label+' '+count,x+18,y+29,20,active?'#173126':C.muted,active?700:400);
    regions.push({x,y,w,h,action:'project-filter',id:value});
  });
  const visible=filterProjects(projectFilter);
  const pageCount=Math.max(1,Math.ceil(visible.length/PROJECTS_PER_PAGE));
  const safePage=Math.max(0,Math.min(pageCount-1,projectPage));
  visible.slice(safePage*PROJECTS_PER_PAGE,(safePage+1)*PROJECTS_PER_PAGE).forEach((p,i)=>{
    const x=316,y=356+i*70,w=804,h=68;
    if(i%2===0){ctx.fillStyle=C.panel;ctx.fillRect(x,y,w,h);}
    ctx.fillStyle=p.hue;
    ctx.fillRect(x+14,y+23,37,24);ctx.fillRect(x+14,y+17,18,8);
    ctx.fillStyle=C.bg;ctx.fillRect(x+18,y+24,29,3);
    const headline=shrinkText(ctx,p.title,546,26,18,'Space Mono');
    mono(ctx,headline.text,x+69,y+30,headline.size,C.text,700);
    const stack=shrinkText(ctx,p.stack.slice(0,3).join(' / '),550,16,13,'Space Mono',400);
    mono(ctx,stack.text,x+69,y+54,stack.size,C.muted);
    mono(ctx,p.visibility.toUpperCase(),x+620,y+40,17,C.orange,700);
    mono(ctx,'>',x+w-34,y+42,23,C.lime,700);
    regions.push({x,y,w,h,action:'project',id:p.id});
  });

  const left=316,bottomY=786,arrowH=46;
  const prevEnabled=safePage>0,nextEnabled=safePage<pageCount-1;
  rr(ctx,left,bottomY,116,arrowH,0,'#1b3431',prevEnabled?'#638472':'#2c4240');
  mono(ctx,'← PREV',left+18,bottomY+29,19,prevEnabled?C.lime:'#4f6561',700);
  if(prevEnabled)regions.push({x:left,y:bottomY,w:116,h:arrowH,action:'project-page',id:-1});
  rr(ctx,left+132,bottomY,116,arrowH,0,'#1b3431',nextEnabled?'#638472':'#2c4240');
  mono(ctx,'NEXT →',left+145,bottomY+29,19,nextEnabled?C.lime:'#4f6561',700);
  if(nextEnabled)regions.push({x:left+132,y:bottomY,w:116,h:arrowH,action:'project-page',id:1});
  mono(ctx,'PAGE '+(safePage+1)+' / '+pageCount+'    ·    '+visible.length+' PROJECTS',762,bottomY+29,17,C.muted,700);
}
function drawSkills(ctx){
  mainHeader(ctx,'04 / ENVIRONMENT.VARS','My toolkit','Tools I use to build, test and ship software.');
  tech.forEach((category,i)=>{
    const col=i%2,row=Math.floor(i/2),x=314+col*414,y=333+row*248,w=391,h=231;
    rr(ctx,x,y,w,h,0,C.panel,'#395754');
    mono(ctx,'0'+(i+1)+'   '+category.label,x+21,y+40,18,C.lime,700);
    line(ctx,x+21,y+60,w-42);
    category.items.forEach((item,n)=>{
      const colItem=n%2,rowItem=Math.floor(n/2);
      const px=x+20+colItem*187,py=y+82+rowItem*36;
      rr(ctx,px,py,173,30,0,'#1b3837');
      mono(ctx,item,px+9,py+21,item.length>13?12:14,C.text);
    });
  });
}
function drawContact(ctx,regions){
  mainHeader(ctx,'05 / CONNECT.EXE','Let\'s talk.','An idea, a project, or just want to say hello?');
  rr(ctx,313,332,807,192,0,C.panel,'#49615b');
  tx(ctx,'LET\'S BUILD',339,415,45,C.text,'DM Sans',800);
  tx(ctx,'SOMETHING.',338,470,58,C.lime,'DM Sans',800);
  button(ctx,regions,'SEND AN EMAIL',315,570,807,68,'external','primary',socials.email);
  button(ctx,regions,'VISIT GITHUB',315,663,392,65,'external','secondary',socials.github);
  button(ctx,regions,'VIEW LINKEDIN',731,663,390,65,'external','secondary',socials.linkedin);
  mono(ctx,'MARCOS DORADO / FULL STACK DEVELOPER / SEVILLE',320,787,16,C.muted);
}
export function drawScreen(canvas,page,selected,hovered,projectPage=0,projectFilter="all"){
  const ctx=canvas.getContext('2d');
  const regions=[];
  ctx.clearRect(0,0,SW,SH);
  const bg=ctx.createLinearGradient(0,0,SW,SH);
  bg.addColorStop(0,'#0d2425');bg.addColorStop(.65,C.bg);bg.addColorStop(1,'#142727');
  ctx.fillStyle=bg;ctx.fillRect(0,0,SW,SH);
  // A single menu bar, with the current section in reverse video.
  ctx.fillStyle='#e2e8cc';ctx.fillRect(0,0,SW,91);
  line(ctx,0,97,SW,'#b6cb9d');
  for(let i=0;i<3;i++){
    ctx.fillStyle=['#da6039','#e5a331','#438976'][i];
    for(let j=0;j<7;j++)ctx.fillRect(38+i*13+2*(6-j),31+j*5,10,5);
  }
  mono(ctx,'DORADos',96,60,32,'#112524',700);
  const edges=[276,432,603,834,990,1180];
  navItems.forEach((item,i)=>{
    const x=edges[i],w=edges[i+1]-x,active=page===item.id;
    if(active||hovered===i){
      ctx.fillStyle=active?'#132c29':'#b2c7a6';
      ctx.fillRect(x,0,w,91);
    }
    const ink=active?C.text:'#152928';
    mono(ctx,String(i+1),x+17,58,23,active?C.lime:'#476954',700);
    mono(ctx,item.label,x+47,59,27,ink,700);
    regions.push({x,y:0,w,h:91,action:item.id});
  });

  if(page==='home')drawHome(ctx,regions);
  else{
    // Centre the original 808-pixel content area and move its hitboxes with it.
    const inset=119;
    ctx.save();ctx.translate(-inset,0);
    const first=regions.length;
    if(page==='about')drawAbout(ctx,regions);
    if(page==='projects')drawProjects(ctx,regions,selected,projectPage,projectFilter);
    if(page==='skills')drawSkills(ctx);
    if(page==='contact')drawContact(ctx,regions);
    ctx.restore();
    for(let i=first;i<regions.length;i++)regions[i].x-=inset;
  }
  const path=page==='home'?'/home/dorado/whoami':'/home/dorado/'+page;
  line(ctx,38,847,1124,'#78917e');
  mono(ctx,path,55,880,21,C.muted);
  mono(ctx,'[1-5] Menu   [+/-] Zoom',796,880,21,C.muted);
  if(hovered>=navItems.length&&regions[hovered]){
    const r=regions[hovered];
    rr(ctx,r.x,r.y,r.w,r.h,0,'rgba(200,237,155,.12)','#e7edcc');
  }
  return regions;
}
