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
export function addLashes(head,eyes,s,side,depth,mat){
 const styles=strands(s.lashStyle);
 if(!styles.length||!eyes.length)return;
 const vertices=[];
 let min=Infinity,max=-Infinity;
 for(const mesh of eyes){
  const p=mesh.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=side*p.getX(i);min=Math.min(min,x);max=Math.max(max,x);
   vertices.push({x,y:p.getY(i),mesh,i});
  }
 }
 const keys=new Set(eyes.flatMap(m=>(m.geometry.morphAttributes.position||[]).map(a=>a.name)));
 const pos=[],idx=[],morphs={};
 for(const [u,sign,dx,dy,width] of styles){
  const x=min+(max-min)*(u+1)/2;
  const score=v=>sign*v.y-3*Math.abs(v.x-x);
  const root=vertices.reduce((a,b)=>score(a)>score(b)?a:b);
  const scale=(.5+s.lashLength*.01)*(.83+s.eyes*.0034);
  const n=pos.length/3;
  const defs=root.mesh.geometry.morphAttributes.position||[];
  for(let k=0;k<=10;k++){
   const t=k/10,r=width*(.45+s.lashWeight*.011)*(1-t*.97),angle=Math.atan2(dy,dx);
   for(const edge of [-1,1]){
    const ox=side*(dx*scale*t*(.55+.45*t)-edge*Math.sin(angle)*r);
    const oy=dy*scale*t+edge*Math.cos(angle)*r;
    function place(arr,a,b,blink){
     const X=a+ox,Y=b+oy*(blink?.32:1);
     arr.push(X,Y,depth(X,Y)+.017);
    }
    place(pos,side*root.x,root.y,false);
    for(const key of keys){const p=defs.find(a=>a.name===key)||root.mesh.geometry.attributes.position;place(morphs[key]??=[],p.getX(root.i),p.getY(root.i),key==='Blink');}
   }
   const j=n+k*2;
   if(k)idx.push(j-2,j,j+1,j-2,j+1,j-1);
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setIndex(idx);g.computeVertexNormals();
 if(keys.size)g.morphAttributes.position=Object.entries(morphs).map(([key,data])=>{
  const a=new T.Float32BufferAttribute(data,3);a.name=key;return a;
 });
 const ink=mat.clone();ink.side=T.DoubleSide;
 const mesh=new T.Mesh(g,ink);mesh.name=side>0?'Lashes_L':'Lashes_R';head.add(mesh);
}
