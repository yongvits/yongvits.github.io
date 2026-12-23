import * as T from 'three';
// Two light, sculpted droplets on each cheek. Each drop uses a single mesh
// with a handful of absolute morph targets along the face's curved surface.
const SEG=24,RINGS=4;
const index=[];
for(let j=0;j<RINGS;j++)for(let i=0;i<SEG;i++){
 const a=j*SEG+i,b=j*SEG+(i+1)%SEG,c=a+SEG,d=b+SEG;
 index.push(a,b,c,b,d,c);
}
const stages=[
 [0,0], [.13,.84], [.40,1], [.72,.79], [1,0]
];
function positions(depth,x,y,side,travel,phase,scale){
 const cy=y-travel*phase,cx=x+side*(.044*phase+.012*Math.sin(phase*Math.PI));
 const p=[];
 for(let j=0;j<=RINGS;j++)for(let i=0;i<SEG;i++){
  const u=j/RINGS,a=i/SEG*Math.PI*2;
  // The top is a softly tapered point; the lower half is a rounded bulb.
  const xx=cx+Math.sin(a)*(.038*scale)*u*(1-.40*Math.cos(a));
  const yy=cy+Math.cos(a)*(.065*scale)*u;
  const bulge=.022*scale*Math.sqrt(Math.max(0,1-u*u));
  p.push(xx,yy,depth(xx,yy)+.012+bulge);
 }
 return p;
}
export function makeTears772(parent,depth,x,y,side){
 // Travel length adapts to eye height so the drops stop on the lower cheek.
 const travel=Math.max(.22,Math.min(.43,y-.90));
 const out=[];
 const colors=[];
 for(let j=0;j<=RINGS;j++)for(let i=0;i<SEG;i++){
  const u=j/RINGS,a=i/SEG*Math.PI*2;
  const shine=Math.max(0,1-Math.hypot(u*Math.sin(a)+.35,u*Math.cos(a)-.38)*1.75);
  const c=new T.Color('#82c9ea').lerp(new T.Color('#e1f7ff'),.72*shine+.12*(1-u));colors.push(c.r,c.g,c.b);
 }
 for(let k=0;k<2;k++){
  const g=new T.BufferGeometry();g.setIndex(index);
  g.setAttribute('position',new T.Float32BufferAttribute(positions(depth,x,y,side,travel,0,0),3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.morphAttributes.position=stages.map(([t,size],i)=>{
   const p=new T.Float32BufferAttribute(positions(depth,x,y,side,travel,t,size),3);p.name='TearStage'+i;return p;
  });
  g.computeVertexNormals();
  const m=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.36,side:T.DoubleSide});
  const mesh=new T.Mesh(g,m);mesh.name='Tear_'+(side>0?'L':'R')+'_'+k;
  mesh.userData.tearFall77={offset:k*.5+(side>0?.11:0)};
  parent.add(mesh);mesh.updateMorphTargets();out.push(mesh);
 }
 return out;
}
// A complete cycle is split across four segments. Smoothstep only the size
// envelopes via the precomputed profiles; interpolation itself is continuous.
export function tearStageWeight772(mesh,key,w){
 const i=Number(key.slice(9)),power=Math.max(0,Math.min(1,w.Tears||0));
 if(!power||!Number.isFinite(i))return 0;
 const phase=T.MathUtils.euclideanModulo((w.tearPhase77||0)+mesh.userData.tearFall77.offset,1);
 const stops=[0,.13,.40,.72,1];
 let k=0;while(k<3&&phase>=stops[k+1])k++;
 const t=(phase-stops[k])/(stops[k+1]-stops[k]);
 return power*(i===k?1-t:i===k+1?t:0);
}
