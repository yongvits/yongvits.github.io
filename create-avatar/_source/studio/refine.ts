import * as THREE from 'three';
// One edge-refinement level, sharing each indexed edge. The curved midpoint
// uses the endpoint tangent planes, so original landmarks and UV seams stay
// coincident. Morph deltas and skin influences are interpolated on that edge.
type Topology={ids:number[],edges:number[],index:Uint32Array,count:number};
const topologies=new WeakMap<THREE.BufferGeometry,Topology>();
function topology(g:THREE.BufferGeometry):Topology{
 const old=topologies.get(g);if(old)return old;
 const ix=g.index!;const ids=Array.from(new Set<number>(ix.array as ArrayLike<number>)).sort((a,b)=>a-b),rev=new Map(ids.map((v,i)=>[v,i]));
 const edges:number[]=[],map=new Map<number,number>(),index=new Uint32Array(ix.count*4),n=ids.length;
 const edge=(a:number,b:number)=>{let lo=Math.min(a,b),hi=Math.max(a,b),k=lo*n+hi,r=map.get(k);if(r!==undefined)return r;r=n+edges.length/2;edges.push(ids[lo],ids[hi]);map.set(k,r);return r};
 for(let t=0;t<ix.count;t+=3){let a=rev.get(ix.getX(t))!,b=rev.get(ix.getX(t+1))!,c=rev.get(ix.getX(t+2))!,ab=edge(a,b),bc=edge(b,c),ca=edge(c,a);
 index.set([a,ab,ca,ab,b,bc,ca,bc,c,ab,bc,ca],t*4)}
 const out={ids,edges,index,count:n+edges.length/2};topologies.set(g,out);return out;
}
function attribute(src:THREE.BufferAttribute,t:Topology,normal=false){
 const size=src.itemSize,arr=new Float32Array(t.count*size),raw=src.array;let o=0;
 for(const i of t.ids){for(let k=0;k<size;k++)arr[o++]=raw[i*size+k]}
 for(let i=0;i<t.edges.length;i+=2){const a=t.edges[i]*size,b=t.edges[i+1]*size;for(let k=0;k<size;k++)arr[o+k]=(raw[a+k]+raw[b+k])*.5;if(normal){const l=Math.hypot(arr[o],arr[o+1],arr[o+2])||1;arr[o]/=l;arr[o+1]/=l;arr[o+2]/=l}o+=size;}
 return new THREE.BufferAttribute(arr,size);
}
function positions(src:THREE.BufferGeometry,t:Topology){
 const p=src.getAttribute('position') as THREE.BufferAttribute,n=src.getAttribute('normal') as THREE.BufferAttribute,out=attribute(p,t),a=new THREE.Vector3(),b=new THREE.Vector3(),d=new THREE.Vector3(),na=new THREE.Vector3(),nb=new THREE.Vector3(),off=new THREE.Vector3();
 for(let i=0;i<t.edges.length;i+=2){const x=t.edges[i],y=t.edges[i+1];a.fromBufferAttribute(p,x);b.fromBufferAttribute(p,y);d.subVectors(b,a);na.fromBufferAttribute(n,x).normalize();nb.fromBufferAttribute(n,y).normalize();
  // Quadratic tangent-plane correction, bounded near sharp anatomical edges.
  off.copy(na).multiplyScalar(-d.dot(na)*.25).addScaledVector(nb,d.dot(nb)*.25);
  const cap=d.length()*.12;if(off.length()>cap&&cap>0)off.setLength(cap);a.add(b).multiplyScalar(.5).add(off);out.setXYZ(t.ids.length+i/2,a.x,a.y,a.z);
 }
 return out;
}
function skin(g:THREE.BufferGeometry,t:Topology){
 const j=g.getAttribute('skinIndex'),w=g.getAttribute('skinWeight');if(!j||!w)return null;
 const J=new Uint16Array(t.count*4),W=new Float32Array(t.count*4),n=t.ids.length;
 for(let i=0;i<n;i++){let id=t.ids[i];for(let k=0;k<4;k++){J[i*4+k]=j.array[id*4+k];W[i*4+k]=w.array[id*4+k]}}
 for(let i=0;i<t.edges.length;i+=2){const m=new Map<number,number>();for(const v of [t.edges[i],t.edges[i+1]])for(let k=0;k<4;k++){let x=j.array[v*4+k],a=w.array[v*4+k]*.5;if(a>0)m.set(x,(m.get(x)||0)+a)}const top=[...m.entries()].sort((a,b)=>b[1]-a[1]||a[0]-b[0]).slice(0,4),sum=top.reduce((s,x)=>s+x[1],0)||1,o=(n+i/2)*4;for(let k=0;k<top.length;k++){J[o+k]=top[k][0];W[o+k]=top[k][1]/sum}}
 return [new THREE.BufferAttribute(J,4),new THREE.BufferAttribute(W,4)] as const;
}
export function refineGeometry(src:THREE.BufferGeometry,existing?:THREE.BufferGeometry){
 const t=topology(src),g=existing??new THREE.BufferGeometry();
 const update=(key:string,a:THREE.BufferAttribute)=>{const before=g.getAttribute(key);if(before&&before.count===a.count&&before.itemSize===a.itemSize){before.array.set(a.array);before.needsUpdate=true}else g.setAttribute(key,a)};
 update('position',positions(src,t));update('normal',attribute(src.getAttribute('normal') as THREE.BufferAttribute,t,true));
 if(src.getAttribute('uv'))update('uv',attribute(src.getAttribute('uv') as THREE.BufferAttribute,t));
 if(src.getAttribute('color'))update('color',attribute(src.getAttribute('color') as THREE.BufferAttribute,t));
 if(existing){const sw=skin(src,t);if(sw){update('skinIndex',sw[0]);update('skinWeight',sw[1]);}}
 if(!existing){g.setIndex(new THREE.BufferAttribute(t.index,1));if(src.getAttribute('uv'))g.setAttribute('uv',attribute(src.getAttribute('uv') as THREE.BufferAttribute,t));const sw=skin(src,t);if(sw){g.setAttribute('skinIndex',sw[0]);g.setAttribute('skinWeight',sw[1]);}
  g.morphTargetsRelative=src.morphTargetsRelative;
  // Eyes have no blend shapes. An empty array is NOT equivalent to no
  // attribute in Three.js WebGLRenderer: it enters the morph updater, which
  // expects morphTargetInfluences and allocates a zero-layer texture.
  // Keep the same morph contract as the original mesh on WebGL devices.
  const morphs=src.morphAttributes.position;
  if(morphs?.length)g.morphAttributes.position=morphs.map(a=>Object.assign(attribute(a as THREE.BufferAttribute,t),{name:a.name}));
 }
 g.computeBoundingSphere();return g;
}
export class RefinedPreview{
 private cache=new Map<THREE.SkinnedMesh,{source:THREE.BufferGeometry,high:THREE.BufferGeometry}>();
 refresh(root:THREE.Object3D){const active=new Set<THREE.SkinnedMesh>();root.traverse(o=>{const m=o as THREE.SkinnedMesh;if(!m.isMesh||!m.visible||m.name.startsWith('hair-'))return;active.add(m);let c=this.cache.get(m);if(c&&c.source!==m.geometry){c.high.dispose();c=undefined}const high=refineGeometry(m.geometry,c?.high);this.cache.set(m,{source:m.geometry,high})});for(const [m,x] of this.cache)if(!active.has(m)){x.high.dispose();this.cache.delete(m)}}
 refreshEyeUV(){for(const [m,c] of this.cache){if(!m.name.startsWith('eyes-'))continue;const a=attribute(c.source.getAttribute('uv') as THREE.BufferAttribute,topology(c.source)),b=c.high.getAttribute('uv');if(b&&b.count===a.count){b.array.set(a.array);b.needsUpdate=true}else c.high.setAttribute('uv',a)}}
 dispose(){for(const x of this.cache.values())x.high.dispose();this.cache.clear()}
 render<T>(fn:()=>T):T{for(const [m,c] of this.cache)m.geometry=c.high;try{return fn()}finally{for(const [m,c] of this.cache)m.geometry=c.source}}
}
