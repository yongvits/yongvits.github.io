import * as T from 'three';
export const lashNames={auto:'Original',off:'None',single:'Single flick',pair:'Double',trio:'Classic trio',fine:'Natural',fan:'Fan',sweep:'Cat sweep',doll:'Doll',manga:'Manga',lower:'Lower lashes',both:'Top & bottom'};
function strands(style){
 const list=[];
 function row(n,start,end,len,thick,lean=0,sign=1){
  for(let i=0;i<n;i++){
   const f=i/Math.max(1,n-1),u=start+(end-start)*f;
   const l=len*(style==='manga'&&i%2?.45:style==='sweep'?.55+.55*f:1);
   const angle=u*.88+lean;
   list.push([u,sign,Math.sin(angle)*l,sign*Math.cos(angle)*l,thick]);
  }
 }
 switch(style){
 case 'single':row(1,.9,.9,.093,.015,.29);break;
 case 'pair':row(2,.74,.94,.075,.011,.17);break;
 case 'trio':row(3,.54,.94,.08,.012,.1);break;
 case 'fine':row(6,.08,.92,.043,.006);break;
 case 'fan':row(7,-.38,.94,.075,.009);break;
 case 'sweep':row(5,.44,.95,.108,.014,.43);break;
 case 'doll':row(5,-.68,.76,.092,.012);break;
 case 'manga':row(9,-.62,.94,.097,.016);break;
 case 'both':row(4,.21,.91,.072,.011);
 case 'lower':row(3,.32,.87,.046,.008,0,-1);break;
 }
 return list;
}
export function lashIcon(style){
 const strokes=strands(style).map(([u,s,x,y,w])=>{
  const a=69+40*u,b=60-s*22*Math.sqrt(1-u*u);
  return '<path d="M'+a+' '+b+' q'+(x*65)+' '+(-y*170)+' '+(x*230)+' '+(-y*230)+'" stroke-width="'+w*390+'"/>';
 }).join('');
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 104"><rect width="144" height="104" fill="#edb894"/><ellipse cx="69" cy="60" rx="40" ry="22" fill="#fff8ed"/><circle cx="69" cy="60" r="21" fill="#33232a"/><circle cx="63" cy="52" r="4" fill="white"/><g stroke="#33232a" fill="none" stroke-linecap="round"><path d="M29 60 A40 22 0 0 1 109 60" stroke-width="5"/>'+strokes+'</g></svg>';
 return 'data:image/svg+xml,'+encodeURIComponent(svg);
}
// A curved ribbon with a constant-radius round cap at both ends. Build the
// same topology for open and blink states, without adding extra draw calls.
export function roundRibbon77(path,r,n=10,cap=8){
 const points=[],indices=[];
 const frame=t=>{const a=path(Math.max(0,t-.005)),b=path(Math.min(1,t+.005)),dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;return [dx/len,dy/len]};
 for(let k=0;k<=n;k++){
  const t=k/n,[x,y]=path(t),[dx,dy]=frame(t);
  points.push([x-dy*r,y+dx*r],[x+dy*r,y-dx*r]);
  if(k){const j=k*2;indices.push(j-2,j,j+1,j-2,j+1,j-1)}
 }
 for(const end of [false,true]){
  const t=end?1:0,[x,y]=path(t),[dx,dy]=frame(t);
  const center=points.length;points.push([x,y]);
  const first=end?n*2+1:0,last=end?n*2:1;
  let prev=first;
  for(let k=1;k<cap;k++){
   const a=k*Math.PI/cap,along=(end?1:-1)*Math.sin(a),across=(end?-1:1)*Math.cos(a);
   const i=points.length;points.push([x+r*(dx*along-dy*across),y+r*(dy*along+dx*across)]);indices.push(center,prev,i);prev=i;
  }
  indices.push(center,prev,last);
 }
 return {points,indices};
}
function outward77(indices,pos){
 for(let i=0;i<indices.length;i+=3){
  const [a,b,c]=indices.slice(i,i+3).map(n=>n*3);
  if((pos[b]-pos[a])*(pos[c+1]-pos[a+1])<(pos[b+1]-pos[a+1])*(pos[c]-pos[a]))
   [indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]];
 }
}
export function roundedLash77(head,mat,project,path,r){
 const shape=roundRibbon77(path,r),pos=shape.points.flatMap(([x,y])=>project(x,y,.013));
 outward77(shape.indices,pos);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(shape.indices);g.computeVertexNormals();
 const mesh=new T.Mesh(g,mat);mesh.name='Lash';head.add(mesh);
 return mesh;
}
export function addLashes(head,eyes,s,side,depth,mat){
 const styles=strands(s.lashStyle);
 if(!styles.length||!eyes.length)return;
 let min=Infinity,max=-Infinity;
 const vertices=[],edges=[];
 for(const mesh of eyes){
  const p=mesh.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=side*p.getX(i);min=Math.min(min,x);max=Math.max(max,x);
   const v={x,y:p.getY(i),mesh,i};vertices.push(v);
   if(['Upper contour','Lower contour','Eye white','Upper lid','Smile lid','Spiral'].includes(mesh.userData.eyeFeature77))edges.push(v);
  }
 }
 const candidates=edges.length?edges:vertices;
 if(!candidates.length)return;
 const keys=new Set(eyes.flatMap(m=>(m.geometry.morphAttributes.position||[]).map(a=>a.name)));
 const pos=[],idx=[],morphs={};
 for(const [u,sign,dx,dy,width] of styles){
  const x=min+(max-min)*(u+1)/2,score=v=>sign*v.y-3*Math.abs(v.x-x);
  const root=candidates.reduce((a,b)=>score(a)>score(b)?a:b);
  const eyeScale=.83+s.eyes*.0034,scale=(.5+s.lashLength*.01)*eyeScale;
  const radius=width*(.45+s.lashWeight*.011)*eyeScale;
  const n=pos.length/3,defs=root.mesh.geometry.morphAttributes.position||[];
  function shape(blink){return roundRibbon77(t=>[side*dx*scale*t*(.55+.45*t),dy*scale*t*(blink?.32:1)],radius)}
  const open=shape(false),closed=shape(true);
  function place(arr,centerX,centerY,shape){
   for(const [ox,oy] of shape.points){const X=centerX+ox,Y=centerY+oy;arr.push(X,Y,depth(X,Y)+.017)}
  }
  place(pos,side*root.x,root.y,open);idx.push(...open.indices.map(i=>i+n));
  for(const key of keys){
   // Eyelashes attach to the lid, not to moving pupils or gaze highlights.
   const p=key==='Blink'?(defs.find(a=>a.name===key)||root.mesh.geometry.attributes.position):root.mesh.geometry.attributes.position;
   place(morphs[key]??=[],p.getX(root.i),p.getY(root.i),key==='Blink'?closed:open);
  }
 }
 outward77(idx,pos);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
 if(keys.size)g.morphAttributes.position=Object.entries(morphs).map(([key,data])=>{const a=new T.Float32BufferAttribute(data,3);a.name=key;return a;});
 const ink=mat.clone();ink.side=T.DoubleSide;
 const mesh=new T.Mesh(g,ink);mesh.name=side>0?'Lashes_L':'Lashes_R';head.add(mesh);
}
