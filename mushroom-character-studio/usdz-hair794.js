import * as T from 'three';

// Preserve the viewport's authored smooth normals, also through skin poses.
export function isHair794(mesh){
 return mesh.userData.editKey==='hair'&&!mesh.userData.ornament&&!/hair tie|hair clip|ribbon|clip ornament/i.test(mesh.name);
}
export function preserveHairNormals794(mesh,g){
 const src=mesh.geometry.attributes.normal;if(!src||src.count!==g.attributes.position.count)return;
 const si=mesh.geometry.attributes.skinIndex,sw=mesh.geometry.attributes.skinWeight;
 const skinned=mesh.isSkinnedMesh&&si&&sw;
 const world=new T.Matrix3().getNormalMatrix(mesh.matrixWorld),deform=new T.Matrix4(),bone=new T.Matrix4(),final=new T.Matrix4(),normal=new T.Matrix3(),n=new T.Vector3();
 const out=g.attributes.normal;
 for(let i=0;i<src.count;i++){
  n.fromBufferAttribute(src,i);
  if(skinned){
   deform.elements.fill(0);
   for(let k=0;k<4;k++){
    const w=sw.getComponent(i,k);if(w<=1e-7)continue;
    bone.fromArray(mesh.skeleton.boneMatrices,si.getComponent(i,k)*16);
    for(let q=0;q<16;q++)deform.elements[q]+=bone.elements[q]*w;
   }
   final.copy(mesh.matrixWorld).multiply(mesh.bindMatrixInverse).multiply(deform).multiply(mesh.bindMatrix);
   n.applyNormalMatrix(normal.getNormalMatrix(final));
  }else n.applyNormalMatrix(world);
  if(Number.isFinite(n.x+n.y+n.z)&&n.lengthSq()>.5)out.setXYZ(i,n.x,n.y,n.z);
 }
 out.needsUpdate=true;
}

// Padded per-triangle texture colors remain unchanged. Face-varying UVs
// keep the mesh's geometric points shared instead of splitting every face.
// Weld coincident smooth seam vertices only when their bone weights agree.
export function shareHairPoints794(g,cornerUV){
 const p=g.attributes.position,n=g.attributes.normal,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,idx=g.index.array;
 if(!p||!n||g.morphAttributes.position?.length)return g;
 const groups=new Map(),remap=new Uint32Array(p.count),keep=[],normalSums=[],v=new T.Vector3(),ref=new T.Vector3();
 for(let i=0;i<p.count;i++){
  let key=[p.getX(i),p.getY(i),p.getZ(i)].map(x=>Math.round(x*1e5)).join('/');
  if(si&&sw){
   const weights=[];
   for(let j=0;j<4;j++){const w=sw.getComponent(i,j);if(w>1e-6)weights.push([si.getComponent(i,j),Math.round(w*1e5)])}
   weights.sort((a,b)=>a[0]-b[0]);key+='|'+weights.map(a=>a.join(':')).join('/');
  }
  const list=groups.get(key)||[];
  v.fromBufferAttribute(n,i).normalize();
  let j=list.find(k=>ref.fromBufferAttribute(n,keep[k]).normalize().dot(v)>.58);
  if(j===undefined){j=keep.length;keep.push(i);normalSums.push(v.clone());list.push(j);groups.set(key,list)}
  else normalSums[j].add(v);
  remap[i]=j;
 }
 const attrs={};
 for(const [name,a] of Object.entries(g.attributes)){
  if(name==='uv'||name==='uv1'||name==='uv2'||name==='uv3'||name==='color')continue;
  const data=new a.array.constructor(keep.length*a.itemSize);
  for(let i=0;i<keep.length;i++)for(let k=0;k<a.itemSize;k++)data[i*a.itemSize+k]=a.getComponent(keep[i],k);
  attrs[name]=new T.BufferAttribute(data,a.itemSize,a.normalized);
 }
 for(let j=0;j<keep.length;j++){const a=normalSums[j].normalize();attrs.normal.setXYZ(j,a.x,a.y,a.z)}
 const next=new T.BufferGeometry();for(const [k,a] of Object.entries(attrs))next.setAttribute(k,a);
 next.setIndex(Array.from(idx,i=>remap[i]));
 next.userData.faceVaryingUV794=new T.BufferAttribute(cornerUV,2);
 next.computeBoundingBox();next.computeBoundingSphere();g.dispose();
 return next;
}
