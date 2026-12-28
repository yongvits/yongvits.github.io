import {compact72} from './perf72.js?v=77.3';
import * as T from 'three';
import {SoftwareRenderer} from './software-renderer.js?v=77.3';
import {Raster} from './lab-raster.js';
import {character,defaults,disposeCharacter} from './character33.js?v=80.2f';
export const cuts={sweep:'Side sweep',spikes:'Tokyo crop',bluntBob:'Blunt bob',lob:'Soft lob',sideBraid:'Side braid',curls:'Cloud curls'};
export const shades={'#302432':'Ink','#623b33':'Chestnut','#b54e2d':'Copper','#e1a34f':'Honey','#e98686':'Rose','#96b2d8':'Sky','#47796e':'Jade'};
export const labColors=Object.keys(shades);
export function lights(){
 const group=new T.Group();
 group.add(new T.HemisphereLight(0xfff7ee,0xffdfdc,1.89));
 for(const [x,y,z,p] of [[-4,6,4,1.87],[3,4,-4,2.18],[3,1,3,.61]]){
  const l=new T.DirectionalLight(0xffffff,p);l.position.set(x,y,z);group.add(l)
 }
 return group;
}
export function gallery(face,bodyDefaults=defaults){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1.29,1.29,1.29,-1.29,.01,30);
 camera.position.set(0,2.92,8);scene.add(lights());
 const cache=new Map(),queue=new Set(),compact=compact72();
 let renderer,bodyFallback,canvas,frame;
 function prepare(width,height){
  if(!renderer){
   canvas=document.createElement('canvas');
   const context=compact?null:canvas.getContext('webgl2',{alpha:true,antialias:true});
   renderer=context?new T.WebGLRenderer({canvas,context,alpha:true}):new Raster(canvas);
  }
  if(canvas.width!==width||canvas.height!==height)renderer.setSize(width,height,false);
 }
 function render(hair,color,angles,settings={},faceCard=false){
  prepare(compact?128:160,compact?128:160);
  const bound=['fanKnot','orbitBuns','jetCrop','cloudPerm','ribbonWave','featherPony74'].includes(hair)?1.47:1.29;
  camera.top=camera.right=bound;camera.bottom=camera.left=-bound;camera.updateProjectionMatrix();
  const m=character({...defaults,...face,browColor:'#533332',shirt:'#227d76',...settings,hair,hairColor:color,previewLite:compact});
  const head=m.getObjectByName('Head assembly');camera.position.y=head.position.y+1.53*head.scale.y;
  const radius=bound*Math.max(head.scale.x/1.09,head.scale.y/.89,head.scale.z/1.2);camera.top=camera.right=radius;camera.bottom=camera.left=-radius;camera.updateProjectionMatrix();
  if(faceCard){
   for(const part of m.children)if(part!==head)part.visible=false;
   camera.position.y=new T.Box3().setFromObject(head).getCenter(new T.Vector3()).y;
   camera.top=camera.right=1.24;camera.bottom=camera.left=-1.24;camera.updateProjectionMatrix();
  }
  scene.add(m);
  try{return angles.map(a=>{
   m.rotation.y=a;const hairRenderer=renderer instanceof Raster&&/feather(?:Pony)?74/.test(hair)?(bodyFallback??=new SoftwareRenderer(canvas)):renderer;hairRenderer.render(scene,camera);return canvas.toDataURL('image/webp',.82)
  })}finally{scene.remove(m);disposeCharacter(m)}
 }
 function renderBody(build){
  prepare(compact?144:180,compact?104:130);
  const m=character({...bodyDefaults,build,previewLite:compact});
  const verticalHalf=2.40,horizontalHalf=verticalHalf*180/130;
  camera.top=verticalHalf;camera.bottom=-verticalHalf;
  camera.right=horizontalHalf;camera.left=-horizontalHalf;
  camera.position.y=2.20;camera.updateProjectionMatrix();
  scene.add(m);
  try{
   const bodyRenderer=renderer instanceof Raster?(bodyFallback??=new SoftwareRenderer(canvas)):renderer;
   bodyRenderer.render(scene,camera);
   return canvas.toDataURL('image/webp',.82);
  }finally{scene.remove(m);disposeCharacter(m)}
 }
 function priority(img){
  const r=img.getBoundingClientRect();
  return r.bottom<0?-r.bottom+innerHeight:r.top>innerHeight?r.top:Math.max(0,r.top)*.01;
 }
 function schedule(){
  if(!frame&&queue.size&&!document.hidden)frame=compact?setTimeout(next,100):requestAnimationFrame(next);
 }
 document.addEventListener('visibilitychange',schedule);
 function next(){
  frame=0;
  const ordered=[...queue].map(img=>[img,priority(img)]).sort((a,b)=>a[1]-b[1]);
  for(const [img] of ordered){
   queue.delete(img);
   if(!img.isConnected)continue;
   const hair=img.dataset.hair,shape=img.dataset.faceShape;
   const build=img.dataset.bodyBuild;
   const id=build?'body:'+build:shape?'face:'+shape:'hair:'+hair;
   if(!cache.has(id)){if(cache.size>=(compact?60:120))cache.delete(cache.keys().next().value);cache.set(id,build?renderBody(build):shape
    ?render('bald','#302432',[0],{face:shape,frames:'off',hat:'none',earStyle:'none',facialHair:'off',ink:null},true)[0]
    :render(hair,img.dataset.shade,[-.21])[0]);}
   img.src=cache.get(id);observer.unobserve(img);break
  }
  schedule()
 }
 const observer=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting)queue.add(e.target);else queue.delete(e.target);
  schedule()
 },{rootMargin:'360px 0px'});
 function tile(img,hair,i){
  img.width=img.height=160;img.style.cssText='aspect-ratio:1;background:#efeade;height:auto;border-radius:12px';
  const lab=Object.keys(cuts).indexOf(hair);
  img.dataset.shade=/feather(?:Pony)?74/.test(hair)?'#805a47':labColors[lab<0?i%7:[2,0,1,3,4,1][lab]];
  img.dataset.hair=hair;
  const id='hair:'+hair;
  if(cache.has(id))img.src=cache.get(id);else observer.observe(img)
 }
 function faceTile(img,shape){
  img.width=img.height=160;
  img.style.cssText='aspect-ratio:1;object-fit:contain;background:#f1eadc;height:auto;border-radius:12px';
  img.dataset.faceShape=shape;
  const id='face:'+shape;
  if(cache.has(id))img.src=cache.get(id);else observer.observe(img);
 }
 function bodyTile(img,build){
  img.width=180;img.height=130;
  img.style.cssText='aspect-ratio:18/13;object-fit:contain;background:#f1eadc;height:auto;border-radius:12px';
  img.dataset.bodyBuild=build;
  const id='body:'+build;
  if(cache.has(id))img.src=cache.get(id);else observer.observe(img);
 }
 function compare(color,styles=cuts,settings={}){
  const dialog=document.createElement('dialog');
  dialog.style.cssText='max-width:96vw;border-radius:18px;border:2px solid;color:#24243a;background:#fffaed;padding:12px';
  dialog.innerHTML='<button type="button">Close ×</button><div style="display:grid;grid-template-columns:repeat(3,1fr);max-width:810px;gap:4px"></div>';
  document.body.append(dialog);dialog.onclose=()=>dialog.remove();dialog.querySelector('button').onclick=()=>dialog.close();dialog.showModal();
  const grid=dialog.lastElementChild;
  const rows=[];
  for(const [hair,label] of Object.entries(styles)){
   const title=document.createElement('strong');title.style.gridColumn='1/-1';title.textContent=label;grid.append(title);
   rows.push(()=>{
    const list=render(hair,color,[0,-Math.PI/2,-Math.PI],settings);
    title.after(...list.map((src,i)=>{const img=new Image();img.alt=label+' '+['Front','Side','Back'][i];img.style.cssText='width:100%;background:#efeade;border-radius:10px';img.src=src;return img}))
   })
  }
  function step(){if(!dialog.open||!rows.length)return;rows.shift()();requestAnimationFrame(step)}
  requestAnimationFrame(step);
 }
 return {tile,faceTile,bodyTile,compare,clear(){observer.disconnect();queue.clear();if(frame){if(compact)clearTimeout(frame);else cancelAnimationFrame(frame)}frame=0}}
}
