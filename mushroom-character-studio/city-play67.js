import * as T from 'three';
import {planetCameraControls,viewMove,gameJumpClip} from './planet-play.js?v=52.10orbit';
import {makeCity,cityMotion,buildings,rail} from './city67.js?v=67.0';
const clamp=T.MathUtils.clamp,up=new T.Vector3(0,1,0);
export function openCity(dialog,{makeAvatar,SoftwareRenderer,disposeAvatar,onClose,initialSkate=true}){
 const canvas=dialog.querySelector('canvas'),status=dialog.querySelector('[data-play-status]');
 const run=dialog.querySelector('[data-play-run]'),jump=dialog.querySelector('[data-play-jump]'),skate=dialog.querySelector('[data-play-skate]'),zoom=dialog.querySelector('[data-play-zoom]'),reset=dialog.querySelector('[data-play-reset]');
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true});
 const renderer=context?new T.WebGLRenderer({context,canvas,alpha:true}):new SoftwareRenderer(canvas);
 if(!context)renderer.clipNear=true;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.05,140);
 const world=makeCity(scene),motion=cityMotion();
 const frame=new T.Group(),holder=new T.Group();frame.add(holder);scene.add(frame);
 const shadow=new T.Mesh(new T.CircleGeometry(.27,24),new T.MeshBasicMaterial({color:'#273748',transparent:true,opacity:.30,depthWrite:false}));shadow.rotation.x=-Math.PI/2;scene.add(shadow);
 let model,rig,mixer,clips,action,previous,closed=false,sprint=false,overview=false,raf=0,last=0,lastDraw=-Infinity,skating=initialSkate;
 const input=new Set(),pointers=new Map(),events=new AbortController(),{signal}=events;
 const view=planetCameraControls(canvas,signal);
 let orbit=view.step(0);
 const cameraAim=new T.Vector3(),target=new T.Vector3(),desired=new T.Vector3(),heading=new T.Vector3(0,0,1);
 let snapped=false;
 const blockers=buildings.map(b=>new T.Box3(new T.Vector3(b.x-b.w/2-.12,0,b.z-b.d/2-.12),new T.Vector3(b.x+b.w/2+.12,b.h+.64,b.z+b.d/2+.12)));
 const ray=new T.Ray(),hit=new T.Vector3();
 function clear(){input.clear();pointers.clear();view.clear()}
 function disposePlayer(){
  if(!model)return;
  mixer.stopAllAction();mixer.uncacheRoot(model);holder.remove(model);disposeAvatar(model,rig);model=null;
 }
 function makePlayer(){
  disposePlayer();
  ({model,rig}=makeAvatar({skate:skating}));
  const box=new T.Box3().setFromObject(model),size=box.getSize(new T.Vector3());
  holder.scale.setScalar(clamp(1.30/Math.max(.15,size.y),.25,1.9));model.position.y-=clamp(box.min.y,-.35,.25);holder.add(model);
  mixer=new T.AnimationMixer(model);
  clips=Object.fromEntries(['Idle','Walk','Run','Skate glide'].map(n=>[n,rig.clip(n,{bakeFace:false})]));
  clips.Jump=gameJumpClip(model,rig,clips.Idle);
  clips.Grind=new T.AnimationClip('Rail grind',.4,clips.Jump.tracks.map(t=>{
   const value=Array.from(t.createInterpolant().evaluate(.044));
   return new t.constructor(t.name,[0,.4],[...value,...value]);
  }));
  previous=action=null;pose('Idle');mixer.update(0);
  motion.setSkate(skating);skate.setAttribute('aria-pressed',String(skating));skate.textContent=skating?'Skate ✓':'Skate';
 }
 function pose(name){
  if(previous===name)return;
  const next=mixer.clipAction(clips[name]);
  next.reset().setEffectiveWeight(1).setEffectiveTimeScale(1).play();
  if(name==='Jump'){next.setLoop(T.LoopOnce,1);next.clampWhenFinished=true}
  action?.crossFadeTo(next,name==='Jump'?.05:.12,false);
  previous=name;action=next;
 }
 function size(){
  const {width:w,height:h}=canvas.getBoundingClientRect();if(w<=0||h<=0)return;
  if(context){renderer.setPixelRatio(Math.min(1.3,window.devicePixelRatio||1,950/Math.max(w,h)));renderer.setSize(w,h,false)}
  else{const s=Math.min(1,520/Math.max(w,h));renderer.setSize(w*s,h*s,false)}
  camera.aspect=w/h;camera.updateProjectionMatrix();
 }
 function draw(dt,t,immediate=false){
  const p=motion.state;
  frame.position.copy(p.pos);frame.rotation.y=Math.atan2(p.facing.x,p.facing.z);
  shadow.position.set(p.pos.x,p.ground+.018,p.pos.z);shadow.scale.setScalar(1+p.height*.42);shadow.material.opacity=.3/(1+2*p.height);
  for(const [i,token] of world.tokens.entries()){token.visible=!p.picked.has(i);token.rotation.y=t*.0018+i;token.position.y=.56+.08*Math.sin(t*.003+i)}
  const blend=immediate||!snapped?1:1-Math.exp(-10*dt);snapped=true;
  cameraAim.lerp(new T.Vector3(p.pos.x,p.pos.y*.36,p.pos.z),blend);
  heading.set(Math.sin(orbit.yaw+.30),0,Math.cos(orbit.yaw+.30));
  const distance=(overview?Math.max(16,18/Math.sqrt(camera.aspect)):5.7)/Math.exp(orbit.zoom),tilt=clamp((overview?.98:.26)+orbit.tilt,.14,1.30);
  target.copy(cameraAim).addScaledVector(heading,overview?1.0:1.05).addScaledVector(up,overview?.72:.90);
  desired.copy(target).addScaledVector(up,Math.sin(tilt)*distance).addScaledVector(heading,-Math.cos(tilt)*distance);
  const offset=desired.clone().sub(target);
  ray.origin.copy(target);ray.direction.copy(offset).normalize();
  let dist=offset.length();
  for(const b of blockers){const h=ray.intersectBox(b,hit);if(h)dist=Math.min(dist,Math.max(1.4,h.distanceTo(target)-.25))}
  camera.position.copy(target).addScaledVector(ray.direction,dist);camera.up.copy(up);camera.lookAt(target);
  renderer.angle=24;renderer.render(scene,camera);
 }
 function tick(t){
  if(closed||document.hidden)return;const dt=last?Math.min(.055,(t-last)/1000):1/60;last=t;
  const held=(...a)=>a.some(n=>input.has(n)||[...pointers.values()].includes(n));
  const x=Number(held('keyd','arrowright','right'))-Number(held('keya','arrowleft','left'));
  const z=Number(held('keyw','arrowup','up'))-Number(held('keys','arrowdown','down'));
  const running=sprint||held('shiftleft','shiftright');
  orbit=view.step(dt);const [vx,vz]=viewMove(x,z,orbit.yaw+.30);
  const p=motion.step(vx,vz,running,dt);
  const state=p.grinding?'Grind':p.jumpTime>=0?'Jump':p.speed>.085?(skating?'Skate glide':running?'Run':'Walk'):'Idle';
  pose(state);if(state==='Jump')action.time=Math.max(0,p.jumpTime-dt);
  if(state==='Skate glide')action.setEffectiveTimeScale(clamp(p.speed/3.1,.38,1.55));
  mixer.update(dt);
  if(t-lastDraw>=(context?15:32)){const elapsed=lastDraw===-Infinity?dt:Math.min(.10,(t-lastDraw)/1000);lastDraw=t;draw(elapsed,t)}
  const label={Idle:'Explore',Walk:'Walking',Run:'Running','Skate glide':'Skating',Jump:'Jumping',Grind:'Grinding!'}[state];
  const text=label+' · Tokens '+p.score+'/6'+(p.grinds?' · Grinds '+p.grinds:'')+(p.score===6?' · All collected!':'');
  if(status.textContent!==text)status.textContent=text;
  raf=requestAnimationFrame(tick);
 }
 const supported=new Set(['keyw','keya','keys','keyd','arrowleft','arrowright','arrowup','arrowdown','shiftleft','shiftright','space','keye']);
 dialog.addEventListener('keydown',e=>{const k=e.code.toLowerCase();if(!supported.has(k)||e.target.tagName==='SELECT'||(k==='space'&&e.target.tagName==='BUTTON'))return;e.preventDefault();if(k==='space'&&!e.repeat)motion.jump();else if(k==='keye'&&!e.repeat)toggleSkate();else input.add(k)},{signal});
 window.addEventListener('keyup',e=>input.delete(e.code.toLowerCase()),{signal});
 window.addEventListener('blur',clear,{signal});
 document.addEventListener('visibilitychange',()=>{clear();cancelAnimationFrame(raf);last=0;if(!document.hidden&&!closed)raf=requestAnimationFrame(tick)},{signal});
 for(const type of ['contextmenu','selectstart'])dialog.addEventListener(type,e=>e.preventDefault(),{signal});
 const press=(button,fn)=>button.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;e.preventDefault();fn(e);if(e.pointerType==='mouse')canvas.focus({preventScroll:true})},{signal});
 const release=e=>pointers.delete(e.pointerId);
 for(const type of ['pointerup','pointercancel'])window.addEventListener(type,release,{signal,capture:true});
 for(const b of dialog.querySelectorAll('[data-direction]')){
  press(b,e=>{pointers.set(e.pointerId,b.dataset.direction);b.setPointerCapture(e.pointerId)});
  b.addEventListener('lostpointercapture',release,{signal});
 }
 function actionButton(button,fn){press(button,fn);button.addEventListener('click',e=>{if(e.detail===0&&!e.pointerType)fn()},{signal})}
 function toggleSkate(){if(motion.state.jumpTime>=0||motion.state.grinding)return;skating=!skating;makePlayer();draw(1,performance.now(),true)}
 actionButton(run,()=>{sprint=!sprint;run.setAttribute('aria-pressed',String(sprint));run.textContent=sprint?'Boost ✓':'Boost'});
 actionButton(jump,()=>motion.jump());
 actionButton(skate,toggleSkate);
 zoom.addEventListener('click',()=>{overview=!overview;zoom.setAttribute('aria-pressed',String(overview));canvas.focus({preventScroll:true})},{signal});
 reset.addEventListener('click',()=>{clear();motion.reset();view.reset();sprint=false;run.setAttribute('aria-pressed','false');run.textContent='Boost';draw(1,performance.now(),true);canvas.focus({preventScroll:true})},{signal});
 dialog.querySelector('[data-play-close]').addEventListener('click',()=>dialog.close(),{signal});
 dialog.addEventListener('close',()=>{
  if(closed)return;closed=true;events.abort();resize.disconnect();cancelAnimationFrame(raf);disposePlayer();
  const seen=new Set();scene.traverse(o=>{for(const r of [o.geometry,o.material,o.material?.map])if(r&&!seen.has(r)){r.dispose();seen.add(r)}});
  renderer.dispose?.();scene.clear();onClose?.();
 },{signal});
 const resize=new ResizeObserver(size);resize.observe(canvas);
 run.setAttribute('aria-pressed','false');zoom.setAttribute('aria-pressed','false');
 makePlayer();dialog.showModal();size();draw(1,performance.now(),true);canvas.focus({preventScroll:true});raf=requestAnimationFrame(tick);
}
