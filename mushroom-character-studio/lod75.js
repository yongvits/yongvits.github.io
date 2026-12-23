import * as T from 'three';
import {MeshoptSimplifier} from './vendor/meshopt_simplifier75.js';
let ready=false;
try{if(MeshoptSimplifier.supported){await MeshoptSimplifier.ready;ready=true}}catch(_){}
// Topology-preserving QEM simplification. Keep the original smooth normals
// and vertex pigment; compact unused vertices, not only the index list.
export function hairLOD75(geometry,target){
 const old=geometry.index;if(!ready||!old||old.count<=target*3)return geometry;
 const attrs=geometry.attributes,p=attrs.position;
 const normal=attrs.normal,col=attrs.color,uv=attrs.uv;
 const input=new Uint32Array(old.array),positions=new Float32Array(p.array);
 const weights=[],stride=(normal?3:0)+(col?1:0),a=new Float32Array(p.count*stride);
 if(normal)weights.push(.12,.12,.12);if(col)weights.push(.12);
 for(let i=0;i<p.count;i++){let k=i*stride;if(normal){a[k++]=normal.getX(i);a[k++]=normal.getY(i);a[k++]=normal.getZ(i)}if(col)a[k]=col.getX(i);}
 const count=Math.max(6,Math.floor(target)*3);
 let result;
 try{result=(stride?MeshoptSimplifier.simplifyWithAttributes(input,positions,3,a,stride,weights,null,count,.035,['RegularizeLight']):MeshoptSimplifier.simplify(input,positions,3,count,.035,['RegularizeLight']))[0]}
 catch(_){return geometry}
 if(!result||result.length===0||result.length>=input.length)return geometry;
 // Keep reduction strict where possible while respecting surface discontinuities.
 const out=new T.BufferGeometry(),remap=new Map(),arrays=Object.fromEntries(Object.keys(attrs).map(k=>[k,[]])),idx=[];
 for(const index of result){
   if(!remap.has(index)){
     remap.set(index,remap.size);
     for(const [name,attr] of Object.entries(attrs)){for(let j=0;j<attr.itemSize;j++)arrays[name].push(attr.array[index*attr.itemSize+j]);}
   }
   idx.push(remap.get(index));
 }
 for(const [name,attr] of Object.entries(attrs))out.setAttribute(name,new T.Float32BufferAttribute(arrays[name],attr.itemSize,attr.normalized));
 out.setIndex(idx);out.computeBoundingBox();out.computeBoundingSphere();out.userData.sourceTriangles=old.count/3;
 geometry.dispose();return out;
}
