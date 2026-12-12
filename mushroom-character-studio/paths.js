// Cubic Bezier segments with automatic tangents and optional corner nodes.
export function sample(line){
 const a=line.nodes,n=a.length,out=[],segments=[];
 if(n===1)return {points:[a[0].slice(0,2),[a[0][0]+.1,a[0][1]]],segments};
 const at=i=>a[line.closed?(i+n)%n:Math.max(0,Math.min(n-1,i))];
 for(let i=0;i<n-(line.closed?0:1);i++){
  const p=at(i),q=at(i+1),count=Math.max(5,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/8));
  for(let j=i?1:0;j<=count;j++){
   const t=j/count,u=1-t;
   const xy=[0,1].map(k=>{
    const b=p[k]+(p[2]?0:(q[k]-at(i-1)[k])/6);
    const c=q[k]-(q[2]?0:(at(i+2)[k]-p[k])/6);
    return Math.max(0,Math.min(k?420:720,u**3*p[k]+3*u*u*t*b+3*u*t*t*c+t**3*q[k]));
   });
   out.push(xy);segments.push(i);
  }
 }
 return {points:out,segments};
}
export function pathEditor({area,pad,lines,paint,update,color,size,message,choose}){
 const toggle=document.createElement('button'),box=document.createElement('div');
 toggle.textContent='Path';area.querySelector('.tools').append(toggle);
 box.innerHTML='<div class="tools"><button>New path</button><button>Close path</button><button>Corner</button><button>Delete point</button></div><div class="tools"><button>Undo edit</button><button>Redo edit</button></div>';
 pad.after(box);box.hidden=true;
 const [add,close,corner,del,undo,redo]=box.querySelectorAll('button');
 let current=null,index=-1,drag=false,history=[],future=[];
 const selected=()=>lines().includes(current)?current:null;
 function reset(){current=null;index=-1;history=[];future=[];drag=false}
 function sync(){
  const l=selected();
  close.disabled=!l||l.nodes.length<3;close.textContent=l?.closed?'Open path':'Close path';
  del.disabled=corner.disabled=!l?.nodes[index];
  corner.textContent=l?.nodes[index]?.[2]?'Smooth':'Corner';
  undo.disabled=!history.length;redo.disabled=!future.length;
 }
 function snapshot(){
  return {items:lines().map(l=>l.nodes?{...l,nodes:l.nodes.map(n=>n.slice())}:l),slot:lines().indexOf(current),index};
 }
 function remember(){history.push(snapshot());if(history.length>40)history.shift();future=[]}
 function restore(from,to){
  if(!from.length)return;
  to.push(snapshot());const s=from.pop();
  lines().splice(0,lines().length,...s.items);current=lines()[s.slot];index=s.index;
  if(current){color.value=current.hex;size.value=current.width}
  paint();update();
 }
 undo.onclick=()=>restore(history,future);redo.onclick=()=>restore(future,history);
 const refresh=()=>{if(selected())current.points=sample(current).points;paint()};
 function edit(fn){if(!selected())return;remember();fn();refresh();update()}
 close.onclick=()=>edit(()=>current.closed=!current.closed);
 corner.onclick=()=>edit(()=>current.nodes[index][2]=!current.nodes[index][2]);
 del.onclick=()=>edit(()=>{
  current.nodes.splice(index,1);
  if(current.nodes.length<3)current.closed=false;
  if(!current.nodes.length){lines().splice(lines().indexOf(current),1);current=null}
  index=-1;
 });
 add.onclick=()=>{current=null;index=-1;paint()};
 color.onchange=size.onchange=()=>{if(!box.hidden)edit(()=>{current.hex=color.value;current.width=+size.value})};
 toggle.onclick=()=>{choose(toggle);paint()};
 function mode(b){
  box.hidden=b!==toggle;toggle.setAttribute('aria-pressed',!box.hidden);
  if(!box.hidden){
   message.textContent='Tap to add points. Drag a point to move it. Tap a line to insert a point.';
   sync();
  }
 }
 function down(x,y){
  remember();drag=true;
  let hit=null,best=19;
  for(const l of lines())if(l.nodes)l.nodes.forEach(([a,b],i)=>{
   const d=Math.hypot(x-a,y-b);
   if(d<best){best=d;hit={l,i}}
  });
  if(hit){current=hit.l;index=hit.i}
  else{
   best=15;
   for(const l of lines())if(l.nodes){
    const {points,segments}=sample(l);
    points.forEach(([a,b],i)=>{
     const d=Math.hypot(x-a,y-b);
     if(d<best&&segments.length){best=d;hit={l,i:segments[i]+1}}
    });
   }
   if(hit){current=hit.l;index=hit.i}
   else{
    if(!selected()||current.closed){
     current={nodes:[],hex:color.value,width:+size.value,closed:false};lines().push(current);
    }
    index=current.nodes.length;
   }
   current.nodes.splice(index,0,[x,y,false]);
  }
  color.value=current.hex;size.value=current.width;refresh();
 }
 function move(x,y){
  if(!drag||!selected())return;
  const p=current.nodes[index];p[0]=x;p[1]=y;refresh();
 }
 function draw(ctx){
  if(box.hidden)return;
  sync();
  for(const l of lines())if(l.nodes)l.nodes.forEach(([x,y,sharp],i)=>{
   ctx.fillStyle=l===current&&i===index?'#ff932f':'white';ctx.strokeStyle='#076967';ctx.lineWidth=3;
   ctx.beginPath();if(sharp)ctx.rect(x-8,y-8,16,16);else ctx.arc(x,y,9,0,Math.PI*2);
   ctx.fill();ctx.stroke();
  });
 }
 return {toggle,mode,down,move,draw,reset,end(){drag=false}};
}
