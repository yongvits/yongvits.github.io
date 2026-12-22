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
export function editor(area,state,update){
 area.innerHTML=`<fieldset><legend>Draw on face</legend>
 <select aria-label="Feature"><option value="eyeShape">Eyes</option><option value="noseType">Nose</option><option value="mouth">Mouth</option><option value="brows">Eyebrows · mirrored</option><option value="texture">Face texture · freehand</option></select>
 <div class="tools"><button>Brush</button><button>Smooth Brush</button><button>Fill Color</button></div>
 <label class="range">Smoothing <output>55</output><input type="range" min="1" max="100" value="55"></label>
 <p role="status"></p>
 <canvas width="720" height="420" aria-label="Drawing pad" style="width:100%;height:auto;touch-action:none;background:#ffdfc9;border-radius:15px;border:2px solid #22283e"></canvas>
 <div style="display:flex;gap:8px;align-items:center"><input aria-label="Ink" type="color" value="#352634"><input aria-label="Brush size" style="width:40%" type="range" min="3" max="70" value="15"><button>Undo</button><button>Clear</button></div>
 <p>Clear restores the preset. Choosing a new shape replaces its drawing.</p></fieldset>`;
 const pad=area.querySelector('canvas'),ctx=pad.getContext('2d'),select=area.querySelector('select');
 const [amount,color,size]=area.querySelectorAll('input'),[brush,soft,bucket,undo,clear]=area.querySelectorAll('button');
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
  for(const btn of [brush,soft,bucket])btn.setAttribute('aria-pressed',btn===b);
  amount.parentElement.style.display=b===soft?'grid':'none';
  size.disabled=b===bucket;
  message.textContent=b===bucket?'Pick a color and tap inside a closed outline.':'Draw a stroke and lift to preview.';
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
  syncEyes();update();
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
  undo.disabled=clear.disabled=!lines().length;
 }
 select.onchange=syncEyes;
 undo.onclick=()=>{paths.reset();lines().pop();paint();update()};
 clear.onclick=()=>{paths.reset();lines().length=0;paint();update()};
 function point(e){
  const b=pad.getBoundingClientRect();
  return [Math.min(720,Math.max(0,(flipped()?b.right-e.clientX:e.clientX-b.left)*720/b.width)),Math.min(420,Math.max(0,(e.clientY-b.top)*420/b.height))];
 }
 pad.onpointerdown=e=>{
  if(active!==null)return;

  const [x,y]=point(e);
  if(mode===bucket){
   const mask=document.createElement('canvas');mask.width=720;mask.height=420;
   const m=mask.getContext('2d');
   for(const line of visibleLines())if(line.points)outline(m,line);
   const spans=region(m.getImageData(0,0,720,420).data,x,y);
   if(!spans){message.textContent='Tap inside a closed shape. Check for gaps in the outline.';return}
   lines().push({symmetry:enabled(),hex:color.value,spans});paint();update();tool(bucket);return;
  }
  active=e.pointerId;pad.setPointerCapture(active);
  if(mode===paths.toggle){const count=lines().length;paths.down(x,y);if(enabled()&&lines().length>count){lines().at(-1).symmetry=true;paint()}return}
  raw=[[x,y],[x+.1,y]];
  lines().push({symmetry:enabled(),hex:color.value,width:+size.value,points:raw});paint();
 };
 pad.onpointermove=e=>{
  if(active!==e.pointerId)return;
  if(mode===paths.toggle){paths.move(...point(e));return}
  const p=raw,[x,y]=point(e),[a,b]=p.at(-1);
  if(Math.hypot(x-a,y-b)>3){if(p.length===2&&Math.abs(p[1][0]-p[0][0])<.2&&p[1][1]===p[0][1])p.pop();p.push([x,y]);lines().at(-1).points=mode===soft?smooth(raw,+amount.value):raw;paint()}
 };
 pad.onlostpointercapture=()=>{active=null;paths.end();update()};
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
   const path=points.map(project);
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
