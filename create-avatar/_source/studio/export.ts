import * as THREE from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import type {HumanAvatar} from '../src/human/runtime';
import {refineGeometry} from './refine';
import type {ExportPose} from './pose';
import {addBlinkNormalTargets} from './blink-normals';
import {makeSkinAtlas} from './appearance';
import {pbrAtlases} from './pbr';
import {VISEMES} from './visemes';
const both=[['eyeBlinkBoth','eyeBlinkLeft','eyeBlinkRight'],['eyeWideBoth','eyeWideLeft','eyeWideRight'],['eyeSquintBoth','eyeSquintLeft','eyeSquintRight']];
function posedGeometry(mesh:THREE.SkinnedMesh,geometry:THREE.BufferGeometry){
 mesh.updateMatrixWorld(true);mesh.skeleton.update();const p=geometry.getAttribute('position'),n=geometry.getAttribute('normal'),j=geometry.getAttribute('skinIndex'),w=geometry.getAttribute('skinWeight'),m=mesh.skeleton.boneMatrices,v=new THREE.Vector3();if(!j||!w)return;
 const M=new Float32Array(16),mat=new THREE.Matrix4(),linear=new THREE.Matrix3(),morphs=geometry.morphAttributes.position??[];
 for(let i=0;i<p.count;i++){M.fill(0);for(let k=0;k<4;k++){const id=j.array[i*4+k]*16,s=w.array[i*4+k];if(s<=0)continue;for(let t=0;t<16;t++)M[t]+=m[id+t]*s}mat.fromArray(M);linear.setFromMatrix4(mat);v.fromBufferAttribute(p,i).applyMatrix4(mat);p.setXYZ(i,v.x,v.y,v.z);v.fromBufferAttribute(n,i).transformDirection(mat);n.setXYZ(i,v.x,v.y,v.z);for(const morph of morphs){v.fromBufferAttribute(morph,i);if(v.lengthSq()<1e-16)continue;v.applyMatrix3(linear);morph.setXYZ(i,v.x,v.y,v.z)}}p.needsUpdate=true;n.needsUpdate=true;
}
export async function combinedGLB(av:HumanAvatar,rig:boolean,high=false,pose?:ExportPose){
 const meshes:THREE.SkinnedMesh[]=[],hair:THREE.SkinnedMesh[]=[];av.group.traverse(o=>{if((o as THREE.Mesh).isMesh&&o.visible&&!o.userData.softPass)(o.name.startsWith('hair-')?hair:meshes).push(o as THREE.SkinnedMesh)});
 const bake=!rig&&!!pose?.bakeCurrent;
 const baked=bake?meshes.map(m=>{const g=m.geometry.clone();posedGeometry(m,g);return g}):null;
 const maps=meshes.map(m=>Array.from(new Set<number>(m.geometry.index!.array as ArrayLike<number>)).sort((a,b)=>a-b));
 const total=maps.reduce((n,m)=>n+m.length,0),idxLen=meshes.reduce((n,m)=>n+(m.geometry.index?.count??0),0);
 const p=new Float32Array(total*3),n=new Float32Array(total*3),uv=new Float32Array(total*2),col=new Float32Array(total*3),joint=new Uint16Array(total*4),w=new Float32Array(total*4),id=new Uint32Array(idxLen);
 const original=av.expressionNames.filter(s=>s!=='neckTense'),names=[...original,...both.map(b=>b[0]),...Object.keys(VISEMES)];
 const del=names.map(()=>new Float32Array(total*3));let v=0,t=0;
 for(let mi=0;mi<meshes.length;mi++){const m=meshes[mi],g=baked?.[mi]??m.geometry,map=maps[mi],count=map.length,reverse=new Map(map.map((x,j)=>[x,j]));
 for(const [key,array,dim] of [['position',p,3],['normal',n,3],['uv',uv,2],['color',col,3],['skinIndex',joint,4],['skinWeight',w,4]] as const){const a=g.getAttribute(key);if(a)for(let j=0;j<count;j++)for(let k=0;k<dim;k++)array[(v+j)*dim+k]=a.array[map[j]*dim+k]}
 for(let i=0;i<g.index!.count;i++)id[t+i]=reverse.get(g.index!.getX(i))!+v;t+=g.index!.count;
 const morph=g.morphAttributes.position||[];
 for(let j=0;j<original.length;j++){const k=av.expressionNames.indexOf(original[j]);if(morph[k])for(let i=0;i<count;i++)for(let a=0;a<3;a++)del[j][(v+i)*3+a]=morph[k].array[map[i]*3+a]}
 for(let j=0;j<both.length;j++){const a=morph[av.expressionNames.indexOf(both[j][1])],b=morph[av.expressionNames.indexOf(both[j][2])];if(a&&b)for(let i=0;i<count;i++)for(let k=0;k<3;k++)del[original.length+j][(v+i)*3+k]=a.array[map[i]*3+k]+b.array[map[i]*3+k]}
 for(const [vi,coeff] of Object.values(VISEMES).entries()){const target=del[original.length+both.length+vi];for(const [name,amp] of Object.entries(coeff)){const a=morph[av.expressionNames.indexOf(name)];if(a)for(let i=0;i<count;i++)for(let k=0;k<3;k++)target[(v+i)*3+k]+=a.array[map[i]*3+k]*amp}}
 v+=count}
 const body=meshes.find(m=>m.name==='body'),bodyMat=body?.material as THREE.MeshStandardMaterial|undefined,bodyMap=bodyMat?.map;let atlas:THREE.Texture|undefined;const pbr=bodyMap&&bodyMat?pbrAtlases(bodyMat):null;
 const eyeMesh=meshes.find(m=>m.name.startsWith('eyes-')),eyeMap=eyeMesh?.userData.irisTexture?(eyeMesh.material as THREE.MeshStandardMaterial).map:null;
 if(bodyMap||eyeMap){atlas=makeSkinAtlas(bodyMap??null,eyeMap);let o=0;for(let i=0;i<meshes.length;i++){for(let j=0;j<maps[i].length;j++){let v=(o+j)*2;if(meshes[i]===body){uv[v+1]*=2/3}else if(meshes[i]===eyeMesh&&eyeMap){uv[v]=uv[v]*.5;uv[v+1]=2/3+uv[v+1]/3}else{uv[v]=meshes[i].name.startsWith('teeth-')?.65:.85;uv[v+1]=.92}}o+=maps[i].length}}
 baked?.forEach(g=>g.dispose());
 let g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(new THREE.BufferAttribute(id,1));g.morphTargetsRelative=true;g.morphAttributes.position=del.map((d,i)=>Object.assign(new THREE.BufferAttribute(d,3),{name:names[i]}));
 if(rig){g.setAttribute('skinIndex',new THREE.BufferAttribute(joint,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(w,4));}
 if(high){const old=g;g=refineGeometry(old);old.dispose()}
 addBlinkNormalTargets(g,names);
 const mat=av.group.userData.unlitSkin?new THREE.MeshBasicMaterial({vertexColors:true,color:0xffffff,map:atlas??null,toneMapped:false}):new THREE.MeshStandardMaterial({vertexColors:true,color:0xffffff,roughness:pbr?1:.65,metalness:pbr?1:0,map:atlas??null,normalMap:pbr?.normal??null,normalScale:pbr?.normalScale??new THREE.Vector2(1,1),roughnessMap:pbr?.orm??null,metalnessMap:pbr?.orm??null});
 let mesh:THREE.Mesh,exportSkeleton:THREE.Skeleton|undefined;
 if(rig){const sk=new THREE.SkinnedMesh(g,mat);const source=av.bones,bs=source.map((b,i)=>{const c=b.clone(false),r=pose?.rest[i];if(r){c.position.copy(r.position);c.quaternion.copy(r.quaternion);c.scale.copy(r.scale)}return c});source.forEach((b,i)=>{const parent=source.indexOf(b.parent as THREE.Bone);if(parent>=0)bs[parent].add(bs[i]);else sk.add(bs[i])});sk.updateMatrixWorld(true);exportSkeleton=new THREE.Skeleton(bs);sk.bind(exportSkeleton);mesh=sk;}
 else mesh=new THREE.Mesh(g,mat);
 mesh.name='Avatar_Combined';mesh.updateMorphTargets();mesh.morphTargetDictionary=Object.fromEntries(names.map((name,i)=>[name,i]));
 const weights=Object.fromEntries(av.expressionNames.map((name,i)=>[name,meshes[0].morphTargetInfluences?.[i]||0]));
 for(let i=0;i<original.length;i++)mesh.morphTargetInfluences![i]=weights[original[i]]||0;
 both.forEach(([name,l,r],i)=>{let lv=weights[l]||0,rv=weights[r]||0,s=Math.min(lv,rv);mesh.morphTargetInfluences![original.length+i]=s;mesh.morphTargetInfluences![original.indexOf(l)]=lv-s;mesh.morphTargetInfluences![original.indexOf(r)]=rv-s});
 const root=new THREE.Group();root.name='Mushroom_Avatar';root.add(mesh);
 const hairMaterials:THREE.Material[]=[],hairBaked:THREE.BufferGeometry[]=[];
 for(const h of hair){
  const s=h.material as THREE.MeshStandardMaterial,params={map:s.map,color:s.color.clone(),side:THREE.DoubleSide,alphaTest:.25,transparent:false,depthWrite:true};
  const hm=av.group.userData.unlitSkin?new THREE.MeshBasicMaterial({...params,toneMapped:false}):new THREE.MeshStandardMaterial({...params,roughness:.65,metalness:0,normalMap:s.normalMap});
  hairMaterials.push(hm);let hmMesh:THREE.Mesh;
  if(rig&&exportSkeleton){const sk=new THREE.SkinnedMesh(h.geometry,hm);root.add(sk);root.updateMatrixWorld(true);sk.bind(exportSkeleton,mesh.matrixWorld);hmMesh=sk;}else{const hg=bake?h.geometry.clone():h.geometry;if(bake){posedGeometry(h,hg);hairBaked.push(hg)}hmMesh=new THREE.Mesh(hg,hm);root.add(hmMesh)}
  hmMesh.name='Hair_Cards_'+h.name.substring(5);
 }
 const clips:THREE.AnimationClip[]=[];
 if(exportSkeleton&&pose?.current){exportSkeleton.bones.forEach((b,i)=>{const p=pose.current![i];b.position.copy(p.position);b.quaternion.copy(p.quaternion);b.scale.copy(p.scale)})}
 if(exportSkeleton&&pose?.animation){const a=pose.animation,tracks:THREE.KeyframeTrack[]=[];for(let i=0;i<exportSkeleton.bones.length;i++){const b=exportSkeleton.bones[i],qs=a.frames.flatMap(f=>f[i].quaternion.toArray()),ps=a.frames.flatMap(f=>f[i].position.toArray());tracks.push(new THREE.QuaternionKeyframeTrack(b.uuid+'.quaternion',a.times,qs));if(i===0||b.name.endsWith('Shoulder'))tracks.push(new THREE.VectorKeyframeTrack(b.uuid+'.position',a.times,ps))}clips.push(new THREE.AnimationClip(pose.label??'Action',a.duration,tracks))}
 root.updateMatrixWorld(true);
 const result=await new GLTFExporter().parseAsync(hair.length?root:mesh,{binary:true,onlyVisible:true,animations:clips}) as ArrayBuffer;for(const m of hairMaterials)m.dispose();for(const b of hairBaked)b.dispose();g.dispose();mat.dispose();atlas?.dispose();pbr?.normal.dispose();pbr?.orm.dispose();
 // Facial deltas are mostly zero; sparse accessors retain exact Float32 geometry
 // and rigging while reducing download size without lossy quantization.
 try{const [{WebIO},{sparse},{KHRMaterialsUnlit}]=await Promise.all([import('@gltf-transform/core'),import('@gltf-transform/functions'),import('@gltf-transform/extensions')]);const io=new WebIO().registerExtensions([KHRMaterialsUnlit]);const doc=await io.readBinary(new Uint8Array(result));await doc.transform(sparse({ratio:.5}));const out=await io.writeBinary(doc);return out.buffer.slice(out.byteOffset,out.byteOffset+out.byteLength) as ArrayBuffer;}catch{return result;}
}
