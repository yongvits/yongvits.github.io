import * as T from 'three';
import {headwear,carry} from './accessories.js?v=45';
import {material,sphere,stroke,disposeCharacter} from './character33.js?v=1.84';
import {SoftwareRenderer} from './software-renderer.js?v=28.1';
const cache=new Map(),scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,30);
let canvas,renderer;
export function product(key,value,state){
 if(!canvas){
  canvas=document.createElement('canvas');
  const context=canvas.getContext('webgl2',{antialias:true,alpha:true});
  renderer=context?new T.WebGLRenderer({canvas,context,alpha:true}):new SoftwareRenderer(canvas);
  renderer.setSize(288,208,false);
  scene.add(new T.HemisphereLight(0xfffafa,0xffe6de,1.9));
  for(const [x,y,z,k] of [[-3,5,4,2.1],[3,2,-4,2.4],[4,0,4,.5]]){
   const l=new T.DirectionalLight(0xffffff,k);l.position.set(x,y,z);scene.add(l)
  }
 }
 const id=[key,value,key==='hat'?state.hatTint:state.bagTint,state.earTint].join('/');
 if(cache.has(id))return cache.get(id);
 const item=new T.Group(),hat=key==='hat';
 if(hat)headwear(item,{hat:value,hatTint:state.hatTint},material,sphere,stroke);
 else carry(item,{...state,chain:'none',bag:value},[[.36,.5],[.34,1],[.31,1.29],[.23,1.38],[0,1.41]],h=>h,1,material,sphere,stroke);
 // Lay the strap flat for the product card.
 for(const mesh of item.children){
  if(mesh.name==='Crossbody strap'){
   const p=mesh.geometry.attributes.position;
   for(let i=0;i<p.count;i++){
    const z=p.getZ(i);
    if(mesh.name==='Crossbody strap')p.setX(i,p.getX(i)+.29*(.32-z));
    p.setZ(i,.48*z+.52*.19);
   }
   mesh.geometry.computeVertexNormals();
  }
 }
 item.rotation.order='YXZ';
 item.rotation.y=hat?-.42:['pack','boxPack','cub'].includes(value)?Math.PI-.095:-.13;
 item.rotateOnWorldAxis(new T.Vector3(1,0,0),hat?.26:.10);
 scene.add(item);
 const box=new T.Box3().setFromObject(item,true),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
 const r=.565*Math.max(size.x,size.y*288/208);
 camera.position.set(center.x,center.y,8);camera.left=-r;camera.right=r;camera.top=r*208/288;camera.bottom=-camera.top;camera.updateProjectionMatrix();
 try{renderer.render(scene,camera);const url=canvas.toDataURL();if(cache.size>=48)cache.delete(cache.keys().next().value);cache.set(id,url);return url}
 finally{scene.remove(item);disposeCharacter(item)}
}
