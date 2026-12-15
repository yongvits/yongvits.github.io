import * as T from 'three';
import {headwear,carry} from './accessories.js?v=47';
import {material,sphere,stroke,disposeCharacter} from './character33.js?v=50';
import {makeFootwear} from './footwear.js?v=50';
import {SoftwareRenderer} from './software-renderer.js?v=28.1';
const cache=new Map(),scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,30);
let canvas,renderer;
export function product(key,value,state){
 if(!canvas){
  canvas=document.createElement('canvas');
  const context=canvas.getContext('webgl2',{antialias:true,alpha:true});
  renderer=context?new T.WebGLRenderer({canvas,context,alpha:true}):new SoftwareRenderer(canvas);
  renderer.setSize(180,130,false);
  scene.add(new T.HemisphereLight(0xfffafa,0xffe6de,1.9));
  for(const [x,y,z,k] of [[-3,5,4,2.1],[3,2,-4,2.4],[4,0,4,.5]]){
   const l=new T.DirectionalLight(0xffffff,k);l.position.set(x,y,z);scene.add(l)
  }
 }
 const id=[key,value,key==='hat'?state.hatTint:key==='footwear'?state.shoeColor:state.bagTint,state.earTint].join('/');
 if(cache.has(id))return cache.get(id);
 const item=new T.Group(),hat=key==='hat';
 if(hat)headwear(item,{hat:value,hatTint:state.hatTint},material,sphere,stroke);
 else if(key==='footwear')for(const side of [-1,1]){
  if(!makeFootwear(item,{...state,footwear:value},side,.155,1,.068,.08))
   sphere(item,'Original shoe',material(state.shoeColor||'#423a48'),side*.155,.068,.032,.102,.068,.139);
 }
 else carry(item,{...state,chain:'none',bag:value},[[.36,.5],[.34,1],[.31,1.29],[.23,1.38],[0,1.41]],h=>h,1,material,sphere,stroke);
 item.rotation.order='YXZ';
 item.rotation.y=key==='footwear'?-.65:hat?-.42:['pack','boxPack','cub'].includes(value)?Math.PI-.095:-.13;
 item.rotateOnWorldAxis(new T.Vector3(1,0,0),key==='footwear'?.44:hat?.26:.10);
 scene.add(item);
 const box=new T.Box3().setFromObject(item,true),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
 const r=.565*Math.max(size.x,size.y*288/208);
 camera.position.set(center.x,center.y,8);camera.left=-r;camera.right=r;camera.top=r*208/288;camera.bottom=-camera.top;camera.updateProjectionMatrix();
 try{renderer.render(scene,camera);const url=canvas.toDataURL('image/webp',.82);if(cache.size>=48)cache.delete(cache.keys().next().value);cache.set(id,url);return url}
 finally{scene.remove(item);disposeCharacter(item)}
}

// Only render cards near the viewport, at most one per frame.
const pendingTiles=new WeakMap(),queue=new Set();
let frame=0;
const observer=new IntersectionObserver(entries=>{
 for(const entry of entries){
  if(entry.isIntersecting)queue.add(entry.target);
  else queue.delete(entry.target);
 }
 if(queue.size&&!frame)frame=requestAnimationFrame(renderNext);
},{rootMargin:'300px 0px'});
function renderNext(){
 frame=0;
 for(const img of queue){
  queue.delete(img);
  const args=pendingTiles.get(img);
  if(!img.isConnected||!args)continue;
  observer.unobserve(img);
  img.src=product(...args);
  break;
 }
 if(queue.size)frame=requestAnimationFrame(renderNext);
}
export function gearTile(img,key,value,state){
 pendingTiles.set(img,[key,value,{...state}]);
 observer.observe(img);
}
export function clearGearTiles(container){
 for(const img of container.querySelectorAll('img')){
  observer.unobserve(img);
  queue.delete(img);
 }
}
