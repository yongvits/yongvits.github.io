import * as THREE from 'three';
// Keep the sculpted base normals, but adjust their direction by the actual
// surface-normal change as the eyelid closes. Otherwise the lighting shades a
// closed eye using the steep inward-facing normals of the open eye socket.
function normals(g:THREE.BufferGeometry,p:Float32Array){
 const temp=new THREE.BufferGeometry();temp.setIndex(g.index);temp.setAttribute('position',new THREE.BufferAttribute(p,3));temp.computeVertexNormals();
 return temp.getAttribute('normal').array as Float32Array;
}
export function blinkNormalDelta(g:THREE.BufferGeometry,delta:THREE.BufferAttribute,rest?:Float32Array){
 const p=g.getAttribute('position').array as Float32Array,base=rest??normals(g,p),posed=Float32Array.from(p);
 for(let i=0;i<p.length;i++)posed[i]+=delta.array[i];
 const n=normals(g,posed),original=g.getAttribute('normal').array,out=new Float32Array(p.length);
 for(let i=0;i<p.length;i+=3){
  const dx=n[i]-base[i],dy=n[i+1]-base[i+1],dz=n[i+2]-base[i+2];
  if(Math.hypot(dx,dy,dz)<1e-5)continue;
  let x=original[i]+dx,y=original[i+1]+dy,z=original[i+2]+dz,ln=Math.hypot(x,y,z)||1;
  out[i]=x/ln-original[i];out[i+1]=y/ln-original[i+1];out[i+2]=z/ln-original[i+2];
 }
 return out;
}
type Cache={version:number,delta:Float32Array[],normal:THREE.BufferAttribute};
const cache=new WeakMap<THREE.BufferGeometry,Cache>();
export function renderBlinkNormals<T>(root:THREE.Object3D,fn:()=>T){
 const changed:{g:THREE.BufferGeometry,n:THREE.BufferAttribute}[]=[];
 root.traverse(o=>{const m=o as THREE.Mesh;if(!m.isMesh||m.name!=='body')return;
  const g=m.geometry,p=g.getAttribute('position') as THREE.BufferAttribute,n=g.getAttribute('normal') as THREE.BufferAttribute,inf=m.morphTargetInfluences,d=m.morphTargetDictionary;
  if(!inf||!d)return;const ids=['eyeBlinkLeft','eyeBlinkRight'].map(k=>d[k]),w=ids.map(i=>inf[i]||0);
  if(w.every(v=>v===0))return;
  let c=cache.get(g);if(!c||c.version!==p.version){const rest=normals(g,p.array as Float32Array);c={version:p.version,delta:ids.map(i=>blinkNormalDelta(g,g.morphAttributes.position![i] as THREE.BufferAttribute,rest)),normal:c?.normal??new THREE.BufferAttribute(new Float32Array(n.array.length),3)};cache.set(g,c)}
  for(let i=0;i<n.array.length;i+=3){let x=n.array[i]+c.delta[0][i]*w[0]+c.delta[1][i]*w[1],y=n.array[i+1]+c.delta[0][i+1]*w[0]+c.delta[1][i+1]*w[1],z=n.array[i+2]+c.delta[0][i+2]*w[0]+c.delta[1][i+2]*w[1],l=Math.hypot(x,y,z)||1;c.normal.setXYZ(i/3,x/l,y/l,z/l)}
  c.normal.needsUpdate=true;changed.push({g,n});g.setAttribute('normal',c.normal)
 });
 try{return fn()}finally{for(const {g,n} of changed)g.setAttribute('normal',n)}
}
export function addBlinkNormalTargets(g:THREE.BufferGeometry,names:string[]){
 const rest=normals(g,g.getAttribute('position').array as Float32Array);
 const size=g.getAttribute('position').count*3;
 const zero=new THREE.BufferAttribute(new Float32Array(size),3);
 g.morphAttributes.normal=names.map((name,i)=>/^eyeBlink(Left|Right|Both)$/.test(name)?Object.assign(new THREE.BufferAttribute(blinkNormalDelta(g,g.morphAttributes.position![i] as THREE.BufferAttribute,rest),3),{name}):zero);
}
