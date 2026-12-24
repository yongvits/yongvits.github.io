import * as T from 'three';
import {crossSection} from './faces.js?v=53.0';

export function softenHair795(head,first,state){
 if(!state.softDetails795)return;
 const p=new T.Vector3(),d=new T.Vector3(),q=new T.Vector3(),avg=new T.Vector3(),sum=new T.Vector3();
 const width=y=>Math.max(.35,.79*crossSection(state.face,T.MathUtils.clamp(y-1.43,-1,1),state.jaw,state));
 const radius=v=>Math.hypot(v.x/width(v.y),v.y-1.43,v.z/.70);
 for(const m of head.children.slice(first)){
  if(!m.isMesh||m.userData.ornament||/scalp|hair cap|hair tie|hair ribbon|clip|ornament/i.test(m.name))continue;
  const g=m.geometry,pos=g.attributes.position,ix=g.index?.array;
  if(!pos||!ix||pos.count<20)continue;
  m.updateMatrix();const matrix=m.matrix.clone(),inverse=matrix.clone().invert();
  const groups=[],map=new Map(),remap=new Uint32Array(pos.count);
  let minY=Infinity,maxY=-Infinity;
  for(let i=0;i<pos.count;i++){
   p.fromBufferAttribute(pos,i).applyMatrix4(matrix);
   minY=Math.min(minY,p.y);maxY=Math.max(maxY,p.y);
   const k=[p.x,p.y,p.z].map(x=>Math.round(x*1e5)).join('/');
   let id=map.get(k);if(id===undefined){id=groups.length;map.set(k,id);groups.push({p:p.clone(),ids:[],near:new Set()});}
   groups[id].ids.push(i);remap[i]=id;
  }
  for(let i=0;i<ix.length;i+=3){
   const a=remap[ix[i]],b=remap[ix[i+1]],c=remap[ix[i+2]];
   for(const [j,k] of [[a,b],[b,c],[c,a]])if(j!==k){groups[j].near.add(k);groups[k].near.add(j);}
  }
  const span=Math.max(.15,maxY-minY),next=[];
  for(const v of groups){
   const r=radius(v.p),lower=1-T.MathUtils.smoothstep(v.p.y,minY+span*.46,minY+span*.80);
   const free=T.MathUtils.smoothstep(r,1.006,1.11),gain=lower*free;
   if(v.near.size<2||gain<.004){next.push(v.p.clone());continue}
   avg.set(0,0,0);let meanEdge=0;
   for(const j of v.near){avg.add(groups[j].p);meanEdge+=v.p.distanceTo(groups[j].p)}
   avg.multiplyScalar(1/v.near.size);meanEdge/=v.near.size;
   d.copy(avg).sub(v.p);
   // Only the lower, free ends and higher-curvature points are softened.
   // Limit displacement so clump volume, overall shape, and scalp fit survive.
   const curvature=d.length()/Math.max(.001,meanEdge);
   d.multiplyScalar(gain*(.22+.50*T.MathUtils.smoothstep(curvature,.12,.68)));
   if(d.length()>.031)d.setLength(.031);
   q.copy(v.p).add(d);const rq=radius(q);
   if(rq<Math.max(1.006,r-.014))q.copy(v.p).addScaledVector(d,.25);
   next.push(q.clone());
  }
  for(let j=0;j<groups.length;j++){p.copy(next[j]).applyMatrix4(inverse);for(const i of groups[j].ids)pos.setXYZ(i,p.x,p.y,p.z);}
  pos.needsUpdate=true;g.computeVertexNormals();
  // Coincident UV seam vertices get shared normals, not visible seams.
  const n=g.attributes.normal;
  if(n)for(const v of groups)if(v.ids.length>1){
   sum.set(0,0,0);for(const i of v.ids)sum.add(d.fromBufferAttribute(n,i));
   if(sum.lengthSq()>.001){sum.normalize();for(const i of v.ids)n.setXYZ(i,sum.x,sum.y,sum.z)}
  }
  g.computeBoundingBox();g.computeBoundingSphere();
 }
}
