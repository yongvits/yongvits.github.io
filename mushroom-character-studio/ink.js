import {joinLast,erase} from './finish59.js?v=59.0';
import {pathEditor} from './paths.js';
import {crossSection} from './faces.js?v=53.0';
import {smooth,outline,region} from './paint.js';
import {SphereGeometry,Mesh,BufferGeometry,Float32BufferAttribute} from "three";
// Store one logical edit so Undo and path changes affect both halves together.
export function reflectedInk(lines){
 return lines.flatMap(l=>{
   if(l.symmetry!==true)return [l];
   if(l.spans){
     const spans=[];
     for(const [a,b,y] of l.spans){
       spans.push([a,b,y],[720-b,720-a,y]);
     }
     spans.sort((a,b)=>a[2]-b[2]||a[0]-b[0]);
     const merged=[];
     for(const row of spans){
       const last=merged.at(-1);
       if(last&&row[2]===last[2]&&row[0]<=last[1])last[1]=Math.max(row[1],last[1]);
       else merged.push(row);
     }
     return [{...l,spans:merged}];
   }
   if(l.points.every(([x])=>Math.abs(x-360)<.2))return [l];
   return [l,{...l,points:l.points.map(([x,y])=>[720-x,y])}];
 });
}
export function editor(area,state,commit){
 area.innerHTML=`<fieldset><legend>Draw on face</legend>
 <select aria-label="Feature"><option value="eyeShape">Eyes</option><option value="noseType">Nose</option><option value="mouth">Mouth</option><option value="brows">Eyebrows · mirrored</option><option value="texture">Face texture · freehand</option></select>
 <div class="tools"><button>Brush</button><button>Smooth Brush</button><button>Fill Color</button></div>
 <label class="range">Smoothing <output>55</output><input type="range" min="1" max="100" value="55"></label>
 <p role="status"></p>
 <canvas width="720" height="420" aria-label="Drawing pad" style="width:100%;height:auto;touch-action:none;background:#ffdfc9;border-radius:15px;border:2px solid #22283e"></canvas>
 <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center"><input aria-label="Ink" type="color" value="#352634"><input aria-label="Brush size" style="width:26%" type="range" min="3" max="70" value="15"><button>Undo</button><button>Clear</button></div>
 <p>Two-finger tap to undo · Three-finger tap to redo. Clear restores the preset. Choosing a new shape replaces its drawing.</p></fieldset>`;
 const pad=area.querySelector('canvas'),ctx=pad.getContext('2d'),select=area.querySelector('select');
 const [amount,color,size]=area.querySelectorAll('input'),[brush,soft,bucket,undo,clear]=area.querySelectorAll('button');
 const rubber=document.createElement('button'),redo=document.createElement('button');
 rubber.textContent='Eraser';redo.textContent='Redo';undo.after(redo);
 const tools=area.querySelector('.tools');tools.append(rubber);
 tools.style.cssText='display:flex;flex-wrap:wrap;gap:4px';
 rubber.onclick=()=>tool(rubber);
 const message=area.querySelector('[role=status]');
 const symmetry=document.createElement('button');
 symmetry.type='button';symmetry.hidden=true;
 symmetry.style.cssText='min-height:44px;width:100%;margin:0 0 8px;border-radius:12px;font-weight:600';
 message.after(symmetry);
 const enabled=()=>select.value==='texture'&&state.faceSymmetry===true;
 const visibleLines=()=>select.value==='texture'?reflectedInk(lines()):lines();
 function syncSwitch(){
   symmetry.hidden=select.value!=='texture';
   symmetry.textContent='↔  Symmetry · '+(enabled()?'On':'Off');
   symmetry.setAttribute('aria-pressed',String(enabled()));
   symmetry.style.background=enabled()?'#196866':'#fffdf5';
   symmetry.style.color=enabled()?'white':'#263b32';
 }
 symmetry.onclick=()=>{
   if(active!==null)return;
   state.faceSymmetry=!enabled();paths.reset();syncSwitch();paint();
 };
 let mode,raw,paths;
 function tool(b){
  mode=b;paths?.reset();
  for(const btn of [brush,soft,bucket,rubber])btn.setAttribute('aria-pressed',btn===b);
  amount.parentElement.style.display=b===soft?'grid':'none';
  size.disabled=b===bucket;
  message.textContent=b===rubber?'Drag to erase. Brush size sets the eraser width.':b===bucket?'Pick a color and tap inside a closed outline.':'Draw a stroke and lift to preview.';
  paths?.mode(b);if(paths)paint();
 }
 amount.oninput=()=>area.querySelector('output').textContent=amount.value;
 for(const btn of [brush,soft,bucket])btn.onclick=()=>tool(btn);
 tool(soft);
 state.ink??={};
 const eyeTools=document.createElement('div');
 eyeTools.innerHTML='<label style="display:flex;align-items:center;gap:8px"><input type="checkbox" style="width:22px;height:22px">Mirror eyes</label><select aria-label="Edit eye"><option value="eyeShape">Screen right</option><option value="eyeOther">Screen left</option></select><small>Turn off Mirror to edit each eye separately.</small>';
 select.after(eyeTools);
 const mirror=eyeTools.querySelector('input'),sideMenu=eyeTools.querySelector('select');
 mirror.checked=!Object.hasOwn(state.ink,'eyeOther');
 const flipped=()=>select.value==='eyeShape'&&!mirror.checked&&sideMenu.value==='eyeOther';
 const lines=()=>state.ink[flipped()?'eyeOther':select.value]??=[];
 const histories=new Map();
 function history(){
   const key=flipped()?'eyeOther':select.value;
   if(!histories.has(key))histories.set(key,{past:[],future:[],now:JSON.stringify(lines())});
   return histories.get(key);
 }
 function update(){
   const h=history(),next=JSON.stringify(lines());
   if(next!==h.now){h.past.push(h.now);if(h.past.length>40)h.past.shift();h.now=next;h.future=[]}
   paint();commit();
 }
 function step(forward){
   const h=history(),src=forward?h.future:h.past,dst=forward?h.past:h.future;
   if(!src.length)return;
   paths.reset();dst.push(h.now);h.now=src.pop();lines().splice(0,lines().length,...JSON.parse(h.now));paint();commit();
 }
 paths=pathEditor({area,pad,lines,paint,update,color,size,message,choose:tool});
 function syncEyes(){
  paths.reset();
  syncSwitch();
  eyeTools.hidden=select.value!=='eyeShape';
  sideMenu.hidden=mirror.checked;
  paint();
 }
 mirror.onchange=()=>{
  if(!mirror.checked){
   state.ink.eyeOther=structuredClone(state.ink.eyeShape||[]);
  }else{
   const current=state.ink[sideMenu.value]||[];
   if(JSON.stringify(state.ink.eyeOther)!==JSON.stringify(state.ink.eyeShape||[])&&!confirm('Copy the selected eye to both sides?')){
    mirror.checked=false;return;
   }
   state.ink.eyeShape=current;delete state.ink.eyeOther;sideMenu.value='eyeShape';
  }
  histories.clear();syncEyes();update();
 };
 sideMenu.onchange=syncEyes;
 let active=null;
 function paint(){
  ctx.clearRect(0,0,720,420);ctx.lineCap=ctx.lineJoin='round';
  ctx.setLineDash([9,10]);ctx.lineWidth=2;ctx.strokeStyle='#bc866c';
  ctx.beginPath();ctx.moveTo(360,0);ctx.lineTo(360,420);ctx.moveTo(0,210);ctx.lineTo(720,210);ctx.stroke();ctx.setLineDash([]);
  if(select.value==='texture'){
   if(enabled()){
    ctx.save();ctx.strokeStyle='#196866';ctx.lineWidth=3;ctx.setLineDash([10,7]);
    ctx.beginPath();ctx.moveTo(360,0);ctx.lineTo(360,420);ctx.stroke();ctx.restore();
   }
   ctx.save();ctx.strokeStyle='#a66556';ctx.globalAlpha=.48;ctx.setLineDash([6,6]);
   const h=y=>210-(y-1.43)*280;
   for(const sign of [-1,1]){
    const y=1.48+(state.eyeY-50)*.0022;
    const x=360+sign*360*Math.asin((.29+(state.spacing-50)*.00155)/(.79*crossSection(state.face,y-1.43,state.jaw,state)*Math.sqrt(1-(y-1.43)**2)))/1.26;
    ctx.beginPath();ctx.ellipse(x,h(y),53,32,0,0,Math.PI*2);ctx.stroke();
   }
   const lip=h(1.06+(state.mouthY-50)*.0018);
   ctx.beginPath();ctx.moveTo(285,lip);ctx.quadraticCurveTo(360,lip+24,435,lip);ctx.stroke();ctx.restore();
  }
  ctx.save();
  if(flipped()){ctx.translate(720,0);ctx.scale(-1,1)}
  const drawn=visibleLines();
  for(const line of drawn)if(line.spans){
   ctx.fillStyle=line.hex;
   for(const [a,b,y] of line.spans)ctx.fillRect(a,y,b-a,1);
  }
  for(const line of drawn)if(line.points)outline(ctx,line);
  paths.draw(ctx);ctx.restore();
  undo.disabled=!history().past.length;redo.disabled=!history().future.length;clear.disabled=!lines().length;
 }
 select.onchange=syncEyes;
 undo.onclick=()=>step(false);redo.onclick=()=>step(true);
 clear.onclick=()=>{paths.reset();lines().length=0;paint();update()};
 function point(e){
  const b=pad.getBoundingClientRect();
  return [Math.min(720,Math.max(0,(flipped()?b.right-e.clientX:e.clientX-b.left)*720/b.width)),Math.min(420,Math.max(0,(e.clientY-b.top)*420/b.height))];
 }
  function boundaries(){
   const mask=document.createElement('canvas');mask.width=720;mask.height=420;
   const m=mask.getContext('2d');
   for(const line of visibleLines())if(line.points)outline(m,line);
   return m.getImageData(0,0,720,420).data;
  }
  function refreshFills(){
   const fills=lines().filter(l=>l.spans&&Array.isArray(l.seed)&&l.seed.length===2);
   if(!fills.length)return;
   const mask=boundaries();
   for(const l of fills){
     const [x,y]=l.seed;
     if(Number.isFinite(x)&&Number.isFinite(y))l.spans=region(mask,x,y)||l.spans;
   }
  }
  function fill(x,y){
   const spans=region(boundaries(),x,y);
   if(!spans){message.textContent='Tap inside a closed shape. Check for gaps in the outline.';return}
   lines().push({symmetry:enabled(),hex:color.value,spans,seed:[x,y]});paint();update();tool(bucket);return;
  }
 const fingers=new Map();
 let count=0,start=0,moved=false,before,previous;
 pad.style.userSelect='none';pad.style.webkitTouchCallout='none';pad.oncontextmenu=e=>e.preventDefault();
 function cancel(){
   if(active===null)return;
   active=null;paths.reset();lines().splice(0,lines().length,...JSON.parse(before));paint();
 }
 function rub(p){
   let a=previous||p,r=+size.value/2,list=lines();
   if(select.value==='texture'&&!enabled())list=list.flatMap(l=>{
     if(!l.symmetry)return [l];
     const pair=reflectedInk([l]);
     const touched=pair.some(q=>erase([q],p,r+Math.hypot(p[0]-a[0],p[1]-a[1]))[0]!==q);
     return touched?pair.map(q=>({points:q.points,spans:q.spans,hex:q.hex,width:q.width})):[l]
   });
   const n=Math.max(1,Math.ceil(Math.hypot(p[0]-a[0],p[1]-a[1])/Math.max(1,r*.8)));
   for(let j=1;j<=n;j++){
     const x=a[0]+(p[0]-a[0])*j/n,y=a[1]+(p[1]-a[1])*j/n;
     list=erase(list,[x,y],r);if(enabled())list=erase(list,[720-x,y],r);
   }
   for(const l of list)if(l.spans)delete l.seed;
   previous=p;lines().splice(0,lines().length,...list);paint()
 }
 pad.onpointerdown=e=>{
   if(e.pointerType==='touch'){
     if(!fingers.size){count=0;start=e.timeStamp;moved=false}
     fingers.set(e.pointerId,[e.clientX,e.clientY]);pad.setPointerCapture(e.pointerId);
     count=Math.max(count,fingers.size);
     if(count>1){if(fingers.has(active))cancel();return}
   }
   if(active!==null)return;
   before=JSON.stringify(lines());previous=null;
   const [x,y]=point(e);
  active=e.pointerId;pad.setPointerCapture(active);
  if(mode===bucket)return;
  if(mode===rubber){rub([x,y]);return}
  if(mode===paths.toggle){const count=lines().length;paths.down(x,y);if(enabled()&&lines().length>count){lines().at(-1).symmetry=true;paint()}return}
  raw=[[x,y],[x+.1,y]];
  lines().push({symmetry:enabled(),hex:color.value,width:+size.value,points:raw});paint();
 };
 pad.onpointermove=e=>{
  const f=fingers.get(e.pointerId);
  if(f&&Math.hypot(e.clientX-f[0],e.clientY-f[1])>13)moved=true;
  if(active!==e.pointerId||mode===bucket)return;
  if(mode===rubber){rub(point(e));return}
  if(mode===paths.toggle){paths.move(...point(e));return}
  const p=raw,[x,y]=point(e),[a,b]=p.at(-1);
  if(Math.hypot(x-a,y-b)>3){if(p.length===2&&Math.abs(p[1][0]-p[0][0])<.2&&p[1][1]===p[0][1])p.pop();p.push([x,y]);lines().at(-1).points=mode===soft?smooth(raw,+amount.value):raw;paint()}
 };
 pad.onpointerup=e=>{
  if(fingers.delete(e.pointerId)&&count>1){
    if(!fingers.size&&!moved&&e.timeStamp-start<420&&(count===2||count===3))step(count===3);
    return;
  }
  if(active!==e.pointerId)return;
  active=null;
  if(mode===bucket){fill(...point(e));return}
  if(mode===brush||mode===soft)joinLast(lines());
  paths.end();if(mode!==rubber)refreshFills();update();
 };
 pad.onlostpointercapture=pad.onpointercancel=e=>{
  if(fingers.delete(e.pointerId))moved=true;
  if(e.pointerId===active)cancel();
 };
 syncEyes();
}

export function inkMesh(state,key,side,parent,depth,stroke,material,eyeTop=0){
 const lines=key==='eyeShape'&&side<0&&state.ink?.eyeOther!==undefined?state.ink.eyeOther:state.ink?.[key];
 if(!lines?.length)return false;
 const brow=key==='brows',texture=key==='texture';
 const eye=key==='eyeShape',mouth=key==='mouth';
 const cx=(eye||brow)?.29+(state.spacing-50)*.00155:0;
 const cy=brow?Math.max(eyeTop+.11,1.72+(state.eyeY+state.browY-100)*.0022):eye?1.48+(state.eyeY-50)*.0022:mouth?1.06+(state.mouthY-50)*.0018:1.312+(state.noseY-50)*.0018;
 const scale=(texture?1.75:brow?.39:eye?.32*(.65+.007*state.eyes):mouth?.24+.0036*state.mouthWidth:.19*(.62+.008*state.nose))/720;
 const tilt=eye?(state.eyeAngle-50)*.009:0;
 const drawn=texture?reflectedInk(lines):lines;
 drawn.forEach(({points,width,hex,spans},i)=>{
  const project=([u,v])=>{
   if(texture){
    const y=1.43+(210-v)/280;
    const x=.79*crossSection(state.face,y-1.43,state.jaw,state)*Math.sqrt(1-(y-1.43)**2)*Math.sin((u-360)*1.26/360);
    return [x,y,depth(x,y)+(spans?.004:.006)+i*.00008];
   }
   const dx=(u-360)*scale,dy=(210-v)*scale;
   const x=side*(cx+dx*Math.cos(tilt)-dy*Math.sin(tilt)),y=cy+dy*Math.cos(tilt)+dx*Math.sin(tilt);
   return [x,y,depth(x,y)+(spans?.004:.009)+i*.00008];
  };
  const name='Ink_'+key+'_'+(side>0?'L':'R')+'_'+i;
  let mesh;
  if(spans){
   const vertices=[],indices=[];
   for(const [left,right,y] of spans)for(let x=left;x<right;x+=(texture?9:24)){
    const end=Math.min(right,x+(texture?9:24)),n=vertices.length/3;
    const a=side>0?x:end,b=side>0?end:x;
    vertices.push(...project([a,y]),...project([a,y+1]),...project([b,y+1]),...project([b,y]));
    indices.push(n,n+1,n+2,n,n+2,n+3);
   }
   const geometry=new BufferGeometry();
   geometry.setAttribute('position',new Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();
   mesh=new Mesh(geometry,material(hex));mesh.name=name;parent.add(mesh);
  }else{
   // Resample long segments so they follow the curved cheek instead of cutting through it.
   const path=[project(points[0])];
   for(let j=1;j<points.length;j++){
     const [a,b]=points[j-1],[x,y]=points[j],n=Math.max(1,Math.ceil(Math.hypot(x-a,y-b)/7));
     for(let k=1;k<=n;k++)path.push(project([a+(x-a)*k/n,b+(y-b)*k/n]));
   }
   mesh=stroke(parent,name,material(hex),path,width*scale*.5);
   if(points.length===2&&Math.hypot(points[1][0]-points[0][0],points[1][1]-points[0][1])<1){mesh.geometry.dispose();mesh.geometry=new SphereGeometry(width*scale*.5,20,12).translate(...path[0]);}
  }
  if(eye){
   const g=mesh.geometry,p=g.attributes.position.clone();
   for(let j=0;j<p.count;j++){
    const x=p.getX(j),y=cy+(p.getY(j)-cy)*.07;
    p.setXYZ(j,x,y,depth(x,y)+(spans?.004:.01)+i*.00008);
   }
   p.name='Blink';g.morphAttributes.position=[p];mesh.updateMorphTargets();
  }
 });
 return true;
}
