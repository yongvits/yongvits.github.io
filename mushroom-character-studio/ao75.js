import * as T from 'three';
// Lightweight rest-pose contact occlusion baked into mesh vertex colors.
// No screen-space pass or extra geometry; compatible with standard GLB materials.
const entries=new WeakMap(),smooth=T.MathUtils.smoothstep,clamp=T.MathUtils.clamp;
function concavity(g){
 const p=g.attributes.position,n=g.attributes.normal,ix=g.index?.array,a=new Float32Array(p.count),count=new Uint16Array(p.count);
 if(!n||!ix)return a;
 function edge(i,j){
   const x=p.getX(j)-p.getX(i),y=p.getY(j)-p.getY(i),z=p.getZ(j)-p.getZ(i),len=Math.hypot(x,y,z);
   if(len<1e-6)return;
   a[i]+=Math.max(0,(x*n.getX(i)+y*n.getY(i)+z*n.getZ(i))/len);count[i]++;
 }
 for(let i=0;i<ix.length;i+=3){const x=ix[i],y=ix[i+1],z=ix[i+2];edge(x,y);edge(x,z);edge(y,x);edge(y,z);edge(z,x);edge(z,y);}
 for(let i=0;i<a.length;i++)a[i]=smooth(a[i]/Math.max(1,count[i]),.012,.15);
 return a;
}
export function prepareAO75(root){
 root.updateMatrixWorld(true);
 const head=root.getObjectByName('Head assembly'),body=root.getObjectByName('Chibi body');
 const headSkin=head?.getObjectByName('Head'),hair=head?.children.filter(m=>m.isMesh&&m.userData.editKey==='hair'&&m.geometry?.attributes.position)||[];
 const bins=new Map(),q=.145,v=new T.Vector3(),key=(x,y,z)=>x+','+y+','+z;
 for(const mesh of hair){
  const a=mesh.geometry.attributes.position;
  for(let i=0;i<a.count;i++){
   v.fromBufferAttribute(a,i).applyMatrix4(mesh.matrixWorld);
   const id=key(Math.floor(v.x/q),Math.floor(v.y/q),Math.floor(v.z/q));
   if(!bins.has(id))bins.set(id,[]);bins.get(id).push([v.x,v.y,v.z]);
  }
 }
 function near(x,y,z){
  if(!bins.size)return 0;
  const X=Math.floor(x/q),Y=Math.floor(y/q),Z=Math.floor(z/q);let dist=.17**2;
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){
   for(const p of bins.get(key(X+a,Y+b,Z+c))||[]){const d=(p[0]-x)**2+(p[1]-y)**2+(p[2]-z)**2;if(d<dist)dist=d}
  }
  return 1-smooth(Math.sqrt(dist),.028,.17);
 }
 const torso=body?.getObjectByName('Torso');
 const torsoBox=torso?new T.Box3().setFromObject(torso):null;
 root.traverse(m=>{
  if(!m.isMesh||!m.geometry?.attributes.position||!m.material?.isMeshStandardMaterial)return;
  const g=m.geometry,p=g.attributes.position,position=new T.Vector3();
  const isHair=hair.includes(m),isHead=m===headSkin,name=m.name||'',isTorso=name==='Torso';
  if(!isHair&&!isHead&&!isTorso&&!/Neck|Collar|Sleeve|Trouser leg|Shorts|Cuff|Pocket|Belt|Sock|Shoe|Boot|Arm\.|Hem/i.test(name))return;
  const base=m.material.vertexColors&&g.attributes.color?.array?new Float32Array(g.attributes.color.array):null;
  const weight=new Float32Array(p.count),curve=isHair?concavity(g):null;
  g.computeBoundingBox();const b=g.boundingBox,dy=Math.max(.0001,b.max.y-b.min.y);
  let max=0;
  for(let i=0;i<p.count;i++){
   position.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);
   const localY=p.getY(i),t=clamp((localY-b.min.y)/dy,0,1);
   let w=0;
   if(isHead){
    const under=(1-smooth(localY,-.93,-.58))*.42;
    const fringe=near(position.x,position.y,position.z)*.55;
    w=Math.max(under,fringe);
   }else if(isHair){
    // Concave lock grooves and the tucked hairline, not the lit crowns.
    const h=p.getY(i)-1.43;
    const radius=Math.hypot(p.getX(i)/.79,h,p.getZ(i)/.70);
    const tucked=(1-smooth(radius,1.04,1.23))*.42;
    w=Math.max(curve[i]*.48,tucked*.8);
   }else if(isTorso&&torsoBox){
    const top=torsoBox.max.y,half=Math.max(.05,(torsoBox.max.x-torsoBox.min.x)/2);
    const ax=Math.abs(position.x-(torsoBox.max.x+torsoBox.min.x)*.5)/half;
    const high=Math.exp(-(((position.y-top)/.13)**2));
    const collar=high*(1-smooth(ax,.16,.68))*.82;
    const arm=Math.exp(-(((position.y-top+.18)/.18)**2))*smooth(ax,.62,.94)*.48;
    w=Math.max(collar,arm);
   }else if(/Neck/i.test(name)){w=.68*(.40+.60*Math.abs(t-.5)*2)}
   else if(/Trouser leg|Shorts/i.test(name)){w=.70*smooth(t,.73,1)+.15*(1-smooth(t,0,.16));}
   else if(/Sleeve|Arm\./i.test(name)){w=.58*smooth(t,.74,1);}
   else if(/Pocket|Collar|Cuff|Belt|Hem/i.test(name)){w=.36+.24*(1-smooth(t,0,.22));}
   else if(/Sock|Shoe|Boot/i.test(name)){w=.45*smooth(t,.75,1)+.22*(1-smooth(t,0,.20));}
   weight[i]=clamp(w,0,1);max=Math.max(max,weight[i]);
  }
  if(max>.005)entries.set(g,{base,weight,hadColors:!!g.attributes.color});
 });
}
export function applyAO75(root,state){
 if(!root||!state.ao75)return;
 const strength=clamp((state.aoAmount75??55)/100,0,1), replaced=new Set();
 root.traverse(mesh=>{
   if(!mesh.isMesh||!mesh.geometry)return;
   const g=mesh.geometry,e=entries.get(g);if(!e)return;
   let attr=g.attributes.color;
   if(!attr){attr=new T.BufferAttribute(new Float32Array(e.weight.length*3),3);g.setAttribute('color',attr);}
   const data=attr.array;
   for(let i=0;i<e.weight.length;i++){
    const f=1-.45*strength*e.weight[i],k=i*3;
    data[k]=(e.base?.[k]??1)*f;data[k+1]=(e.base?.[k+1]??1)*f;data[k+2]=(e.base?.[k+2]??1)*f;
   }
   attr.needsUpdate=true;
   if(!mesh.material.vertexColors){
     // Ear, hand, shoulder, and other skin meshes may share this material.
     // Enabling vertexColors globally on a shared material makes meshes without
     // a color attribute black on WebGL. Give only this AO receiver its own material.
     const original=mesh.material;mesh.material=original.clone();replaced.add(original);
     mesh.material.vertexColors=true;mesh.material.needsUpdate=true;
   }
   mesh.material.userData.ao75=true;
 });
 if(replaced.size){root.traverse(o=>{if(o.isMesh)replaced.delete(o.material)});for(const material of replaced)material.dispose();}

}
