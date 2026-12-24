// Static low-LOD versions of the original Character Studio characters. Each
// vendor is baked from the actual model and a relaxed rig pose; no extra live
// skeleton, blend shape buffers or heavy independent animation mixers remain.
import * as T from 'three';
import {character,defaults,disposeCharacter} from './character33.js?v=79.1';
import {autoRig} from './rig.js?v=77.2';
import {hairLOD75} from './lod75.js?v=75.0';
import {globePoint78,globeFrame78} from './thai-globe78.js?v=78.0';
const styles=[
 {skin:'#dfaa83',hair:'ws75_02',hairColor:'#3e3331',outfit:'udon',shirt:'#e8d6ab',pants:'#5a7167',brows:'soft',mouth:'smile'},
 {skin:'#bc8865',hair:'ms75_04',hairColor:'#3a2f2a',outfit:'takoyaki',shirt:'#b87663',pants:'#49585d',mouth:'smile'},
 {skin:'#d8a07e',hair:'ws75_04',hairColor:'#624b39',outfit:'ramen',shirt:'#e1caa4',pants:'#657e78',mouth:'smile'}
];
function append(batch,g,m){
 const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,c=g.attributes.color,base=batch.p.length/3;
 for(let i=0;i<p.count;i++){
  batch.p.push(p.getX(i),p.getY(i),p.getZ(i));
  batch.n.push(n.getX(i),n.getY(i),n.getZ(i));
  if(batch.map){batch.uv.push(uv?.getX(i)??0,uv?.getY(i)??0);}
  const tint=m.color||new T.Color(1,1,1);
  batch.c.push(tint.r*(m.vertexColors&&c?c.getX(i):1),tint.g*(m.vertexColors&&c?c.getY(i):1),tint.b*(m.vertexColors&&c?c.getZ(i):1));
 }
 for(const k of g.index.array)batch.idx.push(k+base);
}
export function makeVendors781(scene,market){
 const vendors=[],counts=[];
 for(const [i,item] of market.entries()){
  const state={...defaults,...styles[i%styles.length],previewLite:true,skates60:false,naturalEyes:true,lashStyle:'none',hairSway:0};
  let source,rig,mixer;
  try{
   source=character(state);rig=autoRig(source);mixer=new T.AnimationMixer(source);
   mixer.clipAction(rig.clip('Idle',{bakeFace:false})).play();mixer.update(.18);rig.updateFace(source.userData.faceWeights,0,1);source.updateMatrixWorld(true);rig.skeleton.update();
   const batches=new Map(),v=new T.Vector3();
   source.traverse(m=>{
    if(!m.isMesh||!m.geometry?.index||!m.visible)return;
    let g=m.geometry.clone();g.morphAttributes={};
    const p=g.attributes.position;
    for(let j=0;j<p.count;j++){m.getVertexPosition(j,v);p.setXYZ(j,v.x,v.y,v.z);}
    g.applyMatrix4(m.matrixWorld);g.computeVertexNormals();
    for(const k of Object.keys(g.attributes))if(!['position','normal','uv','color'].includes(k))g.deleteAttribute(k);
    const target=Math.max(24,Math.floor(g.index.count/3*(m.name==='Face'?.32:.16)));
    g=hairLOD75(g,target);
    const map=m.material.map||null,key=map?.uuid||'solid';
    if(!batches.has(key))batches.set(key,{map,p:[],n:[],uv:[],c:[],idx:[]});
    append(batches.get(key),g,m.material);g.dispose();
   });
   const npc=new T.Group();npc.name='Vendor '+item.name;let tris=0;
   for(const b of batches.values()){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));
    g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));if(b.map)g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));g.setIndex(b.idx);
    const m=new T.Mesh(g,new T.MeshStandardMaterial({color:'#ffffff',vertexColors:true,map:b.map,roughness:.93,side:T.DoubleSide}));m.castShadow=true;m.receiveShadow=true;npc.add(m);tris+=b.idx.length/3;
   }
   const bb=new T.Box3().setFromObject(npc),size=bb.getSize(new T.Vector3()),scale=1.40/Math.max(.4,size.y);
   npc.scale.setScalar(scale);
   const side=item.x>0?1:-1,x=item.x-side*.34,z=item.z+1.28;
   const f=globeFrame78(x,z);
   const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(f.east,f.up,f.north));
   npc.quaternion.copy(q).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-side*Math.PI/2));
   npc.position.copy(globePoint78(x,-bb.min.y*scale,z));scene.add(npc);vendors.push(npc);counts.push(tris);
  }finally{if(mixer)mixer.stopAllAction();rig?.skeleton.dispose();if(source)disposeCharacter(source);}
 }
 return {vendors,counts};
}
