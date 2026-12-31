import {compact72,gameBuffer72,disposeGame72} from './perf72.js?v=77.3';
import * as T from 'three';
import {planetCameraControls,viewMove,gameJumpClip} from './planet-play.js?v=1.82';
import {makeCity,cityMotion,buildings,smallHomes781,bridge781,rail,TRICKS} from './city68.js?v=1.83';
import {makeVendors781} from './thai-vendors781.js?v=1.82';
import {globePoint78,globeFrame78,tangent78,worldBox78,globeRadius78} from './thai-globe78.js?v=1.83';
import {jumpTiming} from './planet-play.js?v=1.82';
const clamp=T.MathUtils.clamp,up=new T.Vector3(0,1,0);
// Use the same skeletal joint names and rig as the editor. These are sampled
// variations of its game jump, with smooth envelopes and a fixed landing pose.
export function skateClip(T,base,name,model){
 const air=name==='Safety Grab'||name==='Spin',dur=air?base.duration:.5;
 const count=air?64:30,times=Array.from({length:count+1},(_,i)=>dur*i/count);
 const deg=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z));
 const tracks=base.tracks.map(track=>{
  const values=[],sample=track.createInterpolant(),bone=track.name.split('.')[0];
  for(const t of times){
   const f=clamp((t-jumpTiming.plant)/jumpTiming.flight,0,1);
   const w=air?Math.pow(Math.sin(Math.PI*f),2):1;
   const v=Array.from(sample.evaluate(air?t:.046));
   let a=[0,0,0];
   if(name==='Safety Grab'){
    const edits={Spine:[.34,0,-.19],HeadBone:[-.25,0,.15],UpperArm_L:[1.05,.1,-.22],Forearm_L:[-.28,0,.32],
     UpperArm_R:[-.18,0,-.24],Forearm_R:[-.21,0,-.24],Thigh_L:[-.48,0,.12],Shin_L:[.42,0,0],Foot_L:[.06,0,0],Thigh_R:[.13,0,-.09],Shin_R:[-.20,0,0],Foot_R:[.07,0,0]};
    a=edits[bone]||a;
   }else if(name==='Spin'){
    const edits={Spine:[.07,.21,0],HeadBone:[-.08,-.18,0],UpperArm_L:[.32,0,-.48],UpperArm_R:[.34,0,.48],Forearm_L:[-.50,0,.22],Forearm_R:[-.50,0,-.22]};
    a=edits[bone]||a;
   }else{
    const pose={
     'Powerslide':{Spine:[.14,0,-.24],HeadBone:[-.14,0,.20],UpperArm_L:[-.42,0,.38],UpperArm_R:[.14,0,-.53],Forearm_L:[-.25,0,0],Forearm_R:[-.40,0,0]},
     'Frontside Grind':{Spine:[.13,0,.04],HeadBone:[-.12,.45,0],UpperArm_L:[-.32,0,.68],UpperArm_R:[-.32,0,-.68],Forearm_L:[-.46,0,0],Forearm_R:[-.46,0,0]},
     'Soul Grind':{Spine:[.10,.24,-.12],HeadBone:[-.09,-.18,.12],UpperArm_L:[-.50,0,.42],UpperArm_R:[.25,0,-.56],Forearm_L:[-.50,0,.12],Forearm_R:[-.28,0,-.16],Thigh_L:[0,.34,.08],Shin_L:[0,.12,-.08],Foot_L:[0,.45,0],Thigh_R:[0,-.30,-.07],Shin_R:[0,-.22,.07],Foot_R:[0,-.28,0]}
    }[name]||{};
    a=pose[bone]||a;
   }
   if(track.name.endsWith('.quaternion')){const q=new T.Quaternion().fromArray(v);q.multiply(deg(...a.map(x=>x*w))).normalize();values.push(...q.toArray())}
   else values.push(...v);
  }
  return new track.constructor(track.name,times,values);
 });
 // Fit the grab to the actual character's arm length and raised skate,
 // rather than assuming one fixed set of proportions for all avatars.
 if(name==='Safety Grab'&&model){
  const arm=model.getObjectByName('UpperArm_L'),fore=model.getObjectByName('Forearm_L'),hand=model.getObjectByName('Hand_L'),foot=model.getObjectByName('Foot_L'),shin=model.getObjectByName('Shin_L');
  const entries=tracks.map(track=>({track,bone:model.getObjectByName(track.name.split('.')[0]),key:track.name.split('.')[1]})).filter(e=>e.bone&&['quaternion','position'].includes(e.key));
  const saved=entries.map(e=>e.bone[e.key].clone());
  const armTrack=entries.find(e=>e.bone===arm&&e.key==='quaternion')?.track,foreTrack=entries.find(e=>e.bone===fore&&e.key==='quaternion')?.track;
  if(arm&&fore&&hand&&foot&&shin&&armTrack&&foreTrack){
   const u=fore.position.length(),v=hand.position.length(),span=u+v;
   for(let i=0;i<times.length;i++){
    const f=clamp((times[i]-jumpTiming.plant)/jumpTiming.flight,0,1),w=Math.pow(Math.sin(Math.PI*f),2);
    if(w<.005)continue;
    for(const {track,bone,key} of entries)bone[key].fromArray(track.values,i*track.getValueSize());
    model.updateMatrixWorld(true);
    const ankle=foot.getWorldPosition(new T.Vector3()),knee=shin.getWorldPosition(new T.Vector3());
    const target=arm.parent.worldToLocal(ankle.lerp(knee,.22)).sub(arm.position);
    target.x+=span*.09; // approach the boot from the outside
    const axis=target.clone().normalize(),d=clamp(target.length(),Math.abs(u-v)+.015,span*.985);
    const pole=new T.Vector3(1,0,-.45).addScaledVector(axis,-axis.dot(new T.Vector3(1,0,-.45))).normalize();
    const h=(u*u+d*d-v*v)/(2*d);
    const upper=axis.clone().multiplyScalar(h).addScaledVector(pole,Math.sqrt(Math.max(0,u*u-h*h)));
    const lower=axis.clone().multiplyScalar(d).sub(upper);
    const q1=new T.Quaternion().setFromUnitVectors(fore.position.clone().normalize(),upper.normalize());
    const q2=new T.Quaternion().setFromUnitVectors(hand.position.clone().normalize(),lower.applyQuaternion(q1.clone().invert()).normalize());
    const weight=Math.min(1,w*1.5);
    arm.quaternion.slerp(q1,weight).normalize().toArray(armTrack.values,i*4);
    fore.quaternion.slerp(q2,weight).normalize().toArray(foreTrack.values,i*4);
   }
   entries.forEach((e,i)=>e.bone[e.key].copy(saved[i]));model.updateMatrixWorld(true);
  }
 }
 return new T.AnimationClip(name,dur,tracks);
}
export function openCity(dialog,{makeAvatar,SoftwareRenderer,disposeAvatar,onClose,initialSkate=true}){
 const canvas=dialog.querySelector('canvas'),status=dialog.querySelector('[data-play-status]');
 const run=dialog.querySelector('[data-play-run]'),jump=dialog.querySelector('[data-play-jump]'),skate=dialog.querySelector('[data-play-skate]'),zoom=dialog.querySelector('[data-play-zoom]'),reset=dialog.querySelector('[data-play-reset]');
 const trickSelect=dialog.querySelector('[data-play-trick-select]'),trickButton=dialog.querySelector('[data-play-trick]');
 const context=canvas.getContext('webgl2',{alpha:true,antialias:!compact72(),powerPreference:compact72()?'low-power':'default'});
 const renderer=context?new T.WebGLRenderer({context,canvas,alpha:true}):new SoftwareRenderer(canvas);
 if(!context){renderer.clipNear=true;renderer.maxEdge=1000;}
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.05,140);
 const world=makeCity(scene),motion=cityMotion(),npcs=makeVendors781(scene,world.market,{compact:compact72(),software:!context});
 const marketDemo=new URLSearchParams(location.search).has('market'),cameraHeading=marketDemo?1.08:.32;
 if(marketDemo){motion.teleport(1.35,-11.9);motion.state.facing.set(Math.sin(cameraHeading),0,Math.cos(cameraHeading));}
 if(context){
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  world.sun.castShadow=true;world.sun.shadow.mapSize.set(512,512);world.sun.shadow.camera.left=-5;world.sun.shadow.camera.right=5;world.sun.shadow.camera.top=5;world.sun.shadow.camera.bottom=-5;world.sun.shadow.camera.near=.10;world.sun.shadow.camera.far=19;world.sun.shadow.bias=-.0003;world.sun.shadow.normalBias=.022;world.sun.shadow.camera.updateProjectionMatrix();
  scene.traverse(o=>{if(o.isMesh)o.receiveShadow=true});
 }

 const frame=new T.Group(),holder=new T.Group();frame.add(holder);scene.add(frame);
 const shadow=new T.Mesh(new T.CircleGeometry(.27,24),new T.MeshBasicMaterial({color:'#273748',transparent:true,opacity:.30,depthWrite:false}));shadow.rotation.x=-Math.PI/2;scene.add(shadow);
 let model,rig,mixer,clips,action,previous,closed=false,sprint=false,overview=false,raf=0,last=0,lastDraw=-Infinity,skating=initialSkate;
 const input=new Set(),pointers=new Map(),events=new AbortController(),{signal}=events;
 const view=planetCameraControls(canvas,signal);
 let orbit=view.step(0);
 const cameraAim=new T.Vector3(),target=new T.Vector3(),desired=new T.Vector3(),heading=new T.Vector3(0,0,1),north=new T.Vector3(0,1,0),basis=new T.Matrix4(),right=new T.Vector3(),forward=new T.Vector3(),origin=new T.Vector3(0,-globeRadius78,0),planeNormal=new T.Vector3(0,0,1);let worldMix=0;
 let snapped=false,feedback='',feedbackUntil=0,lost=false;
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;status.textContent='Graphics paused · restoring…'},{signal});
 canvas.addEventListener('webglcontextrestored',()=>{lost=false;lastDraw=-Infinity;size();draw(1,performance.now(),true)},{signal});
 const blockers=[...buildings,...smallHomes781].map(worldBox78);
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
  model.traverse(o=>{if(o.isMesh){o.castShadow=!!context;o.receiveShadow=!!context;}});
  mixer=new T.AnimationMixer(model);
  clips=Object.fromEntries(['Idle','Walk','Run','Skate glide'].map(n=>[n,rig.clip(n,{bakeFace:false})]));
  clips.Jump=gameJumpClip(model,rig,clips.Idle);
  for(const name of ['Safety Grab','Spin','Powerslide','Frontside Grind','Soul Grind'])clips[name]=skateClip(T,clips.Jump,name,model);
  previous=action=null;pose('Idle');mixer.update(0);rig.updateFace(model.userData.faceWeights,0,1);
  motion.setSkate(skating);dialog.querySelector('[data-play-tricks]').hidden=!skating;trickSelect.disabled=trickButton.disabled=!skating;run.textContent=skating?(sprint?'Boost ✓':'Boost'):(sprint?'Run ✓':'Run');skate.setAttribute('aria-pressed',String(skating));skate.textContent=skating?'Skate ✓':'Skate';
 }
 function pose(name){
  if(previous===name)return;
  const next=mixer.clipAction(clips[name]);
  next.reset().setEffectiveWeight(1).setEffectiveTimeScale(1).play();
  if(['Jump','Spin','Safety Grab'].includes(name)){next.setLoop(T.LoopOnce,1);next.clampWhenFinished=true}
  action?.crossFadeTo(next,['Jump','Spin','Safety Grab'].includes(name)?.05:.13,false);
  previous=name;action=next;
 }
 function size(){
  const {width:w,height:h}=canvas.getBoundingClientRect();if(w<=0||h<=0)return;
  if(context){renderer.setPixelRatio(gameBuffer72(w,h,window.devicePixelRatio||1));renderer.setSize(w,h,false)}
  else{const s=Math.min(1.2,1000/Math.max(w,h),Math.sqrt(620000/(w*h)));renderer.setSize(w*s,h*s,false)}
  camera.aspect=w/h;camera.updateProjectionMatrix();
 }
 function draw(dt,t,immediate=false){
  const p=motion.state;
  const coord=p.travel,globeUp=coord.up;
  const grindYaw=p.grinding?(p.grindStyle==='Soul Grind'?.35:Math.PI/2)*(1-Math.exp(-16*p.trickAge)):0;
  frame.position.copy(origin).addScaledVector(globeUp,globeRadius78+p.pos.y);
  forward.copy(coord.east).multiplyScalar(p.facing.x).addScaledVector(coord.north,p.facing.z).normalize().applyAxisAngle(globeUp,p.trickYaw+grindYaw);
  right.crossVectors(globeUp,forward).normalize();
  frame.quaternion.setFromRotationMatrix(basis.makeBasis(right,globeUp,forward));
  shadow.position.copy(origin).addScaledVector(globeUp,globeRadius78+p.ground+.022);shadow.quaternion.setFromUnitVectors(planeNormal,globeUp);
  shadow.scale.setScalar(1+p.height*.42);shadow.material.opacity=.3/(1+2*p.height);
  for(const [i,token] of world.tokens.entries()){
   const anchor=token.userData.anchor78??(token.userData.anchor78={x:token.position.x,z:token.position.z});
   token.visible=!p.picked.has(i);
   globePoint78(anchor.x,.56+.08*Math.sin(t*.003+i),anchor.z,token.position);
   const tb=globeFrame78(anchor.x,anchor.z);
   token.quaternion.setFromRotationMatrix(basis.makeBasis(tb.east,tb.up,tb.north));token.rotateY(t*.0018+i);
  }
  const blend=immediate||!snapped?1:1-Math.exp(-10*dt);snapped=true;
  const goal=origin.clone().addScaledVector(globeUp,globeRadius78+p.ground+p.height*.35);
  cameraAim.lerp(goal,blend);
  north.lerp(globeUp,blend).normalize();
  heading.copy(coord.east).multiplyScalar(Math.sin(orbit.yaw+cameraHeading)).addScaledVector(coord.north,Math.cos(orbit.yaw+cameraHeading)).normalize();heading.addScaledVector(north,-heading.dot(north)).normalize();
  const distance=(camera.aspect<.8?4.35:4.70)/Math.exp(orbit.zoom),tilt=clamp(.21+orbit.tilt,.10,1.24);
  target.copy(cameraAim).addScaledVector(heading,.38).addScaledVector(north,.77);
  desired.copy(target).addScaledVector(north,Math.sin(tilt)*distance).addScaledVector(heading,-Math.cos(tilt)*distance);
  // Keep the follow camera outside the curved ground even when zoomed out.
  const offset=desired.clone().sub(target);
  ray.origin.copy(target);ray.direction.copy(offset).normalize();
  let dist=offset.length();
  for(const box of blockers){const h=ray.intersectBox(box,hit);if(h)dist=Math.min(dist,Math.max(1.8,h.distanceTo(target)-.3))}
  desired.copy(target).addScaledVector(ray.direction,dist);
  worldMix+=(Number(overview)-worldMix)*(immediate?1:1-Math.exp(-5*dt));
  if(worldMix>.0001){
   const halfV=T.MathUtils.degToRad(camera.fov*.5),half=Math.min(halfV,Math.atan(Math.tan(halfV)*camera.aspect));
   const range=(globeRadius78+4.4)/Math.sin(half)*1.02/Math.exp(orbit.zoom*.28);
   const angle=clamp(1.07+orbit.tilt,.48,1.28);
   const far=origin.clone().addScaledVector(globeUp,range*Math.sin(angle)).addScaledVector(heading,-range*Math.cos(angle));
   desired.lerp(far,worldMix);target.lerp(origin,worldMix);
  }
  camera.position.copy(desired);camera.up.copy(north).lerp(up,worldMix).normalize();camera.lookAt(target);
  const trainLead=((t*.0024+8)%45)-20;for(const car of world.trainCars){const x=trainLead-car.userData.offset,z=world.trainZ;car.visible=Math.abs(x)<16;globePoint78(x,world.trainY,z,car.position);const f=globeFrame78(x,z);car.quaternion.setFromRotationMatrix(basis.makeBasis(f.east,f.up,f.north));}
  if(context){
   const floor=origin.clone().addScaledVector(globeUp,globeRadius78+p.ground);
   world.sun.target.position.copy(floor);world.sun.position.copy(floor).addScaledVector(globeUp,5.1).addScaledVector(coord.east,-5.5).addScaledVector(coord.north,3.5);
   world.sun.target.updateMatrixWorld();world.sun.shadow.autoUpdate=!overview;world.sun.shadow.needsUpdate=!overview;
   shadow.material.opacity=overview?.24:.12/(1+2*p.height);
  }

  npcs.update(t,immediate?0:dt,p.pos,overview);
  renderer.angle=24;renderer.render(scene,camera);
  if(new URLSearchParams(location.search).has('perf'))window.thaiWorld78=()=>({chart:p.pos.toArray(),surface:frame.position.toArray(),up:globeUp.toArray(),radius:globeRadius78,distance:p.distance,heading:heading.toArray(),overview,bridge:p.bridge,ground:p.ground,vendorTriangles:npcs.counts,npcs:npcs.stats(),signCount:world.signMeshes.length,signRatios:world.signMeshes.map(m=>m.userData.signRatio781),train:world.trainCars.map(c=>c.position.toArray()),triangles:renderer.info?.render?.triangles??null,buffer:[canvas.width,canvas.height]});
 }
 function tick(t){
  if(closed||document.hidden)return;if(lost){last=t;raf=requestAnimationFrame(tick);return;}const dt=last?Math.min(.055,(t-last)/1000):1/60;last=t;
  const held=(...a)=>a.some(n=>input.has(n)||[...pointers.values()].includes(n));
  const x=Number(held('keyd','arrowright','right'))-Number(held('keya','arrowleft','left'));
  const z=Number(held('keyw','arrowup','up'))-Number(held('keys','arrowdown','down'));
  const running=sprint||held('shiftleft','shiftright');
  orbit=view.step(dt);const [vx,vz]=viewMove(x,z,orbit.yaw+cameraHeading);
  const p=motion.step(vx,vz,running,dt,npcs.blocks);
  const state=p.grinding?p.grindStyle:p.trick==='Powerslide'?'Powerslide':p.jumpTime>=0?(p.trick==='Safety Grab'?'Safety Grab':p.trick.endsWith('Spin')?'Spin':'Jump'):p.speed>.085?(skating?'Skate glide':running?'Run':'Walk'):'Idle';
  pose(state);if(['Jump','Spin','Safety Grab'].includes(state))action.time=Math.max(0,p.jumpTime-dt);
  if(state==='Skate glide')action.setEffectiveTimeScale(clamp(p.speed/3.1,.38,1.55));
  mixer.update(dt);
    rig.updateFace({...model.userData.faceWeights,tearClock77:t/1000,talkClock182:t/1000},action?.time||0,action?.getClip().duration||1);
  if(t-lastDraw>=(context?(compact72()?32:15):48)){const elapsed=lastDraw===-Infinity?dt:Math.min(.10,(t-lastDraw)/1000);lastDraw=t;draw(elapsed,t)}
  const label=p.trick||({Idle:'Explore',Walk:'Walking',Run:'Running','Skate glide':p.stance?'Fakie':'Skating',Jump:'Jumping'}[state]||state);
  const text=(t<feedbackUntil?feedback:label)+' · Tokens '+p.score+'/6'+(p.trickScore?' · '+p.trickScore+' pts':'')+(p.score===6?' · All collected!':'');
  if(status.textContent!==text)status.textContent=text;
  raf=requestAnimationFrame(tick);
 }
 const supported=new Set(['keyw','keya','keys','keyd','arrowleft','arrowright','arrowup','arrowdown','shiftleft','shiftright','space','keye','keyq']);
 dialog.addEventListener('keydown',e=>{const k=e.code.toLowerCase();if(!supported.has(k)||e.target.tagName==='SELECT'||(k==='space'&&e.target.tagName==='BUTTON'))return;e.preventDefault();if(k==='space'&&!e.repeat)motion.jump();else if(k==='keye'&&!e.repeat)toggleSkate();else if(k==='keyq'&&!e.repeat)doTrick();else input.add(k)},{signal});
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
 function doTrick(){
  if(!skating)return;
  const name=trickSelect.value,ok=motion.trick(name);
  if(!ok&&name==='Powerslide'&&motion.state.speed<.55){feedback='Build speed first';feedbackUntil=performance.now()+1300}
  else if(ok){feedbackUntil=0}
 }
 function toggleSkate(){if(motion.state.jumpTime>=0||motion.state.grinding||motion.state.trick)return;skating=!skating;makePlayer();draw(1,performance.now(),true)}
 actionButton(run,()=>{sprint=!sprint;run.setAttribute('aria-pressed',String(sprint));run.textContent=skating?(sprint?'Boost ✓':'Boost'):(sprint?'Run ✓':'Run')});
 actionButton(jump,()=>motion.jump());
 actionButton(skate,toggleSkate);
 actionButton(trickButton,doTrick);
 trickSelect.addEventListener('change',()=>canvas.focus({preventScroll:true}),{signal});
 zoom.addEventListener('click',()=>{overview=!overview;zoom.setAttribute('aria-pressed',String(overview));canvas.focus({preventScroll:true})},{signal});
 reset.addEventListener('click',()=>{clear();feedbackUntil=0;motion.reset();view.reset();overview=false;zoom.setAttribute('aria-pressed','false');sprint=false;run.setAttribute('aria-pressed','false');run.textContent=skating?'Boost':'Run';draw(1,performance.now(),true);canvas.focus({preventScroll:true})},{signal});
 dialog.querySelector('[data-play-close]').addEventListener('click',()=>dialog.close(),{signal});
 dialog.addEventListener('close',()=>{
  if(closed)return;closed=true;events.abort();resize.disconnect();cancelAnimationFrame(raf);disposePlayer();npcs.dispose();
  const seen=new Set();scene.traverse(o=>{for(const r of [o.geometry,o.material,o.material?.map,o.material?.gradientMap])if(r&&!seen.has(r)){r.dispose();seen.add(r)}});
  world.sun.shadow.dispose();disposeGame72(renderer,context,canvas);scene.clear();delete window.thaiWorld78;onClose?.();
 },{signal});
 const resize=new ResizeObserver(size);resize.observe(canvas);
 run.setAttribute('aria-pressed','false');zoom.setAttribute('aria-pressed','false');
 makePlayer();dialog.showModal();size();draw(1,performance.now(),true);canvas.focus({preventScroll:true});raf=requestAnimationFrame(tick);
}

