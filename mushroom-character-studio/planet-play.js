import {compact72,gameBuffer72,disposeGame72} from './perf72.js?v=77.3';
import * as T from 'three';

export const radius=4.8;
const top=new T.Vector3(0,1,0),north0=new T.Vector3(0,0,1);
const clamp=T.MathUtils.clamp;
const speedWalk=1.72,speedRun=3.55;
export const jumpTiming={plant:.08,flight:.56,recover:.14,height:.45};
const {plant,flight,recover,height:jumpHeight}=jumpTiming;
const touchdown=plant+flight,jumpDuration=touchdown+recover;
const ease=x=>.5-.5*Math.cos(Math.PI*clamp(x,0,1));

export function jumpSample(t){
  if(t<0||t>=jumpDuration)return {phase:'ground',height:0};
  if(t<plant)return {phase:'plant',height:0};
  if(t<touchdown){
    const f=(t-plant)/flight;
    return {phase:'flight',height:4*jumpHeight*f*(1-f)};
  }
  return {phase:'land',height:0};
}
export function planetMotion(){
  const up=top.clone(),north=north0.clone(),facing=north.clone();
  const right=new T.Vector3(),goal=new T.Vector3(),axis=new T.Vector3();
  const rotation=new T.Quaternion();
  const values={up,north,facing,height:0,speed:0,distance:0,jumpTime:-1,jumpPhase:'ground'};
  function reset(){
    up.copy(top);north.copy(north0);facing.copy(north0);
    values.height=values.speed=values.distance=0;values.jumpTime=-1;values.jumpPhase='ground';
  }
  function jump(){if(values.jumpTime>=0)return false;values.jumpTime=0;return true}
  function step(x,z,run,dt){
    dt=clamp(dt,0,.055);
    // The follow camera looks toward north: its screen-right is north × up.
    right.crossVectors(north,up).normalize();
    const magnitude=Math.min(1,Math.hypot(x,z));
    const speed=magnitude*(run?speedRun:speedWalk);
    values.speed+=(speed-values.speed)*(1-Math.exp(-15*dt));
    if(magnitude>0){
      goal.copy(north).multiplyScalar(z).addScaledVector(right,x).normalize();
      // Rotate heading on the tangent plane, including clean 180-degree turns.
      const signed=Math.atan2(axis.crossVectors(facing,goal).dot(up),facing.dot(goal));
      facing.applyAxisAngle(up,signed*(1-Math.exp(-17*dt))).normalize();
      if(dt>0){
        axis.crossVectors(up,goal).normalize();
        const distance=values.speed*dt;
        rotation.setFromAxisAngle(axis,distance/radius);
        up.applyQuaternion(rotation).normalize();
        north.applyQuaternion(rotation).addScaledVector(up,-north.dot(up)).normalize();
        facing.applyQuaternion(rotation).addScaledVector(up,-facing.dot(up)).normalize();
        values.distance+=distance;
      }
    }
    if(values.jumpTime>=0){
      values.jumpTime+=dt;
      const sample=jumpSample(values.jumpTime);
      values.height=sample.height;values.jumpPhase=sample.phase;
      if(sample.phase==='ground')values.jumpTime=-1;
    }
    return values;
  }
  return {state:values,step,jump,reset};
}

// A one-shot game pose, independent of the Studio's looping Hop clip.
export function gameJumpClip(model,rig,idle){
  const number=(name)=>idle.tracks.find(t=>t.name===name)?.values;
  const hips=model.getObjectByName('Hips');
  const lengths=['L','R'].map(side=>model.getObjectByName('Shin_'+side).position.length()+model.getObjectByName('Foot_'+side).position.length());
  const restHip=hips.position.clone();
  const samples=64,times=Array.from({length:samples+1},(_,i)=>jumpDuration*i/samples);
  const base=Object.fromEntries(rig.skeleton.bones.map(b=>[b.name,new T.Quaternion().fromArray(number(b.name+'.quaternion')||[0,0,0,1])]));
  const values=Object.fromEntries(Object.keys(base).map(name=>[name,[]])),positions=[];
  const qx=new T.Quaternion(),qz=new T.Quaternion(),x=new T.Vector3(1,0,0),z=new T.Vector3(0,0,1);
  const qdeg=(a,b)=>new T.Quaternion().setFromEuler(new T.Euler(a,0,b));
  const restArms=['L','R'].map(s=>{const v=model.getObjectByName('Forearm_'+s).position;return Math.atan2(Math.abs(v.x),-v.y)});
  // [time, knee half-angle, torso lean, arm swing, elbow flex, toe pitch]
  const keys=[
    [0,.055,.04,0,.15,0],
    [.052,.46,.20,.43,.22,0],
    [plant,.10,.095,-.78,.47,0],
    [plant+.10,.24,-.015,-1.15,.63,.22],
    [plant+.26,.58,.11,-.61,.78,.21],
    [plant+.44,.35,.12,-.34,.52,.14],
    [touchdown,.16,.12,-.18,.28,0],
    [touchdown+.050,.52,.19,.16,.52,0],
    [jumpDuration,.060,.045,0,.16,0]
  ];
  for(const t of times){
    const i=Math.max(1,keys.findIndex(k=>k[0]>=t)),a=keys[i-1],b=keys[i],f=ease((t-a[0])/(b[0]-a[0]));
    const [bend,lean,arm,elbow,toe]=a.slice(1).map((v,j)=>T.MathUtils.lerp(v,b[j+1],f));
    const lift=jumpSample(t).height/jumpHeight;
    const keysAt={Spine:qdeg(lean,0),HeadBone:qdeg(-lean*.78,0)};
    const hipDrop=Math.max(...lengths)*(1-Math.cos(bend));
    positions.push(restHip.x,restHip.y-hipDrop,restHip.z);
    for(const [i,side] of ['L','R'].entries()){
      const k=i===0?1:-1,leg=bend+k*.10*lift;
      keysAt['Thigh_'+side]=qdeg(-leg,0);
      keysAt['Shin_'+side]=qdeg(2*leg,0);
      keysAt['KneeSupport_'+side]=qdeg(leg,0);
      keysAt['Foot_'+side]=qdeg(-leg+toe,0);
      keysAt['UpperArm_'+side]=qx.setFromAxisAngle(x,arm+k*.13*lift).clone()
        .multiply(qz.setFromAxisAngle(z,k*(.38+.12*lift)))
        .multiply(qz.setFromAxisAngle(z,-k*restArms[i]));
      keysAt['Forearm_'+side]=qz.setFromAxisAngle(z,k*restArms[i]).clone()
        .multiply(qx.setFromAxisAngle(x,-elbow))
        .multiply(qz.setFromAxisAngle(z,-k*restArms[i]));
    }
    for(const name of Object.keys(base)){
      if(name.startsWith('Hair')) {
        const sway=(model.userData.hairSway??50)/50;
        const amplitude=name.includes('Crown')?.18:name.startsWith('HairTip')?1:.78;
        const phase=t/jumpDuration,lag=name.startsWith('HairTip')?.18:.09;
        const pulse=Math.sin(Math.PI*phase)**2*Math.sin(2*Math.PI*(phase-lag));
        keysAt[name]=base[name].clone().multiply(qdeg(.24*pulse*amplitude*sway,(name.endsWith('L')?1:name.endsWith('R')?-1:0)*.065*pulse*amplitude*sway));
      }
      values[name].push(...(keysAt[name]||base[name]).toArray());
    }
  }
  return new T.AnimationClip('Planet Jump',jumpDuration,[
    ...Object.entries(values).map(([name,v])=>new T.QuaternionKeyframeTrack(name+'.quaternion',times,v)),
    new T.VectorKeyframeTrack('Hips.position',times,positions)
  ]);
}

function makeWorld(scene){
  const mat=color=>new T.MeshStandardMaterial({color,roughness:.97});
  const land=mat('#90b772'),path=mat('#e5ca94'),grass=[mat('#79a967'),mat('#a7c47f'),mat('#6f9e63')];
  const bark=mat('#754d3c'),leaves=[mat('#4e8959'),mat('#6c9f65'),mat('#d2a761')];
  const ivory=mat('#fff1c7'),red=mat('#bb5947'),honey=mat('#d59145'),pink=mat('#d37c81'),stone=mat('#aaa7a0');
  const mesh=(g,m,x=0,y=0,z=0)=>{
    // The Studio's CPU renderer expects indexed triangles, while Three's
    // IcosahedronGeometry uses a flat non-indexed triangle list by default.
    if(!g.index)g.setIndex(Array.from({length:g.getAttribute('position').count},(_,i)=>i));
    const o=new T.Mesh(g,m);o.position.set(x,y,z);return o;
  };
  const planet=mesh(new T.SphereGeometry(radius,64,36),land);scene.add(planet);
  const cone=new T.ConeGeometry(.38,.75,8),treeTop=new T.IcosahedronGeometry(.37,0);
  const trunk=new T.CylinderGeometry(.075,.13,.57,7),stem=new T.CylinderGeometry(.07,.105,.24,8);
  const cap=new T.SphereGeometry(.225,20,12,0,Math.PI*2,0,Math.PI*.55);
  const dot=new T.IcosahedronGeometry(.035,0),rock=new T.IcosahedronGeometry(.23,0);
  const norm=(x,y,z)=>new T.Vector3(x,y,z).normalize();
  function site(n){
    const g=new T.Group();g.position.copy(n).multiplyScalar(radius-.015);
    g.quaternion.setFromUnitVectors(top,n);scene.add(g);return g;
  }
  function trail(n,w,m,raise=.025){
    const pos=[...n.clone().multiplyScalar(radius+raise)],idx=[],u=new T.Vector3().crossVectors(n,Math.abs(n.y)<.94?top:north0).normalize(),v=new T.Vector3().crossVectors(n,u);
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12;
      const q=n.clone().addScaledVector(u,w*Math.cos(a)).addScaledVector(v,w*.77*Math.sin(a)).normalize().multiplyScalar(radius+raise);
      pos.push(q.x,q.y,q.z);idx.push(0,i+1,(i+1)%24+1);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
    scene.add(mesh(geo,m));
  }
  // A rounded loop of stepping stones wraps around the complete planet.
  for(let i=0;i<34;i++){
    const a=2*Math.PI*i/34;
    trail(norm(.20*Math.sin(2*a),Math.cos(a),Math.sin(a)),.075+(i%3)*.010,path,.034);
  }
  const golden=Math.PI*(3-Math.sqrt(5));
  for(let i=0;i<32;i++){
    const y=1-2*(i+.5)/32,a=i*golden,r=Math.sqrt(1-y*y);
    const n=norm(Math.cos(a)*r,y,Math.sin(a)*r);
    if(n.y>.91&&Math.abs(n.x)<.29)continue;
    const g=site(n);
    trail(n,.085+(i%4)*.018,grass[i%3],.019+(i%3)*.004);
    if(i%3===0){
      g.add(mesh(trunk,bark,0,.27,0));
      if(i%2===0){g.add(mesh(cone,leaves[i%3],0,.65,0));g.add(mesh(cone,leaves[(i+1)%3],0,.92,0))}
      else{g.add(mesh(treeTop,leaves[(Math.floor(i/3)+1)%3],0,.64,0));g.add(mesh(treeTop,leaves[0],.17,.84,.06))}
    }else if(i%3===1){
      for(let j=0;j<2;j++){
        const x=(j-.5)*.43,z=j*.10;
        g.add(mesh(stem,ivory,x,.13,z),mesh(cap,j===0?red:honey,x,.27,z));
        for(let d=0;d<3;d++){
          const a=d*Math.PI*2/3;
          g.add(mesh(dot,ivory,x+.12*Math.cos(a),.455,z+.12*Math.sin(a)));
        }
      }
    }else{
      const r=mesh(rock,i%2?stone:pink,0,.13,0);r.scale.set(1,.68,.85);g.add(r);
      const small=mesh(rock,stone,.25,.07,.05);small.scale.setScalar(.52);g.add(small);
    }
    g.rotateY(i*.83);
  }
  // The first tree and two mushrooms frame the spawn without blocking the path.
  for(const [x,z,tint] of [[-.34,.2,red],[.26,.32,honey]]){
    const g=site(norm(x,1,z));
    g.add(mesh(stem,ivory,0,.13,0),mesh(cap,tint,0,.27,0));
    for(const a of [0,2.1,4.2])g.add(mesh(dot,ivory,.12*Math.cos(a),.45,.12*Math.sin(a)));
  }
  scene.add(new T.HemisphereLight('#fff1d9','#85a69a',2.05));
  const sun=new T.DirectionalLight('#fff3d1',2.25);sun.position.set(4,8,5);scene.add(sun);
}

// Move in the same screen-relative basis even after a full camera orbit.
export function viewMove(x,z,yaw){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  return [x*c-z*s,z*c+x*s];
}
export function planetCameraControls(canvas,signal){
  const points=new Map(),current={yaw:0,tilt:0,zoom:0};
  let yaw=0,tilt=0,zoom=0;
  const zoomBy=delta=>{zoom=clamp(zoom+delta,Math.log(.64),Math.log(1.8))};
  const distance=()=>{const [a,b]=points.values();return Math.max(8,Math.hypot(a.x-b.x,a.y-b.y))};
  function release(e){if(points.delete(e.pointerId)&&!points.size)canvas.classList.remove('is-orbiting')}
  function clear(){points.clear();canvas.classList.remove('is-orbiting')}
  canvas.addEventListener('pointerdown',e=>{
    if((e.pointerType==='mouse'&&e.button!==0)||points.size>=2)return;
    e.preventDefault();points.set(e.pointerId,{x:e.clientX,y:e.clientY});
    canvas.setPointerCapture(e.pointerId);canvas.classList.add('is-orbiting');
    if(e.pointerType==='mouse')canvas.focus({preventScroll:true});
  },{signal});
  canvas.addEventListener('pointermove',e=>{
    const p=points.get(e.pointerId);
    if(!p)return;
    e.preventDefault();
    const span=points.size===2?distance():0;
    const dx=e.clientX-p.x,dy=e.clientY-p.y;
    p.x=e.clientX;p.y=e.clientY;
    if(span)zoomBy(Math.log(distance()/span));
    else{
      const sensitivity=3.3/Math.max(300,Math.min(canvas.clientHeight,canvas.clientWidth));
      yaw-=dx*sensitivity;
      tilt=clamp(tilt+dy*sensitivity,-.23,.70);
    }
  },{signal});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])
    canvas.addEventListener(type,release,{signal});
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    const px=e.deltaY*(e.deltaMode===1?19:e.deltaMode===2?canvas.clientHeight:1);
    zoomBy(-clamp(px,-400,400)*(e.ctrlKey?.008:.0018));
  },{signal,passive:false});
  return {
    clear,
    reset(){clear();yaw=tilt=zoom=current.yaw=current.tilt=current.zoom=0},
    step(dt){
      const a=1-Math.exp(-22*dt);
      current.yaw+=(yaw-current.yaw)*a;
      current.tilt+=(tilt-current.tilt)*a;
      current.zoom+=(zoom-current.zoom)*a;
      return current;
    }
  };
}

export function openPlanet(dialog,{makeAvatar,SoftwareRenderer,disposeAvatar,onClose}){
  const canvas=dialog.querySelector('canvas'),status=dialog.querySelector('[data-play-status]');
  const runButton=dialog.querySelector('[data-play-run]'),jumpButton=dialog.querySelector('[data-play-jump]');
  const finish=dialog.querySelector('[data-play-close]'),resetButton=dialog.querySelector('[data-play-reset]'),zoomButton=dialog.querySelector('[data-play-zoom]');
  let overview=false;zoomButton?.setAttribute('aria-pressed','false');runButton.setAttribute('aria-pressed','false');
  const context=canvas.getContext('webgl2',{alpha:true,antialias:!compact72(),powerPreference:compact72()?'low-power':'default'});
  const renderer=context?new T.WebGLRenderer({context,canvas,alpha:true}):new SoftwareRenderer(canvas);
  if(!context){renderer.maxEdge=1000;renderer.clipNear=true;}
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1,.025,100),motion=planetMotion();
  makeWorld(scene);
  const {model,rig}=makeAvatar();
  const frame=new T.Group(),holder=new T.Group(),basis=new T.Matrix4(),right=new T.Vector3(),desired=new T.Vector3(),target=new T.Vector3();
  const ground=new T.Box3().setFromObject(model);
  const size=ground.getSize(new T.Vector3()),scale=clamp(1.30/Math.max(.15,size.y),.25,1.9);
  model.position.y-=Math.max(-.35,Math.min(.25,ground.min.y));holder.scale.setScalar(scale);
  holder.add(model);frame.add(holder);scene.add(frame);
  const mixer=new T.AnimationMixer(model);
  const clips=Object.fromEntries(['Idle','Walk','Run'].map(name=>[name,rig.clip(name,{bakeFace:false})]));
  clips.Jump=gameJumpClip(model,rig,clips.Idle);
  const keys=new Set(),pointers=new Map(),events=new AbortController();
  const {signal}=events;
  const view=planetCameraControls(canvas,signal);let orbit=view.step(0),planetMix=0,lift=0;
  // Some touch browsers still fire a context menu or selection gesture on a long press.
  // Consume those only in Play Test; keep clicks and keyboard activation intact.
  for(const type of ['contextmenu','selectstart'])
    dialog.addEventListener(type,e=>e.preventDefault(),{signal});
  let sprint=false,raf=0,last=0,lastDraw=-Infinity,previous=null,action=null,closed=false,lost=false;
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;status.textContent='Graphics paused · restoring…'},{signal});
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;lastDraw=-Infinity;sizeCanvas();status.dataset.mode='';draw(1,true)},{signal});
  const shadow=new T.Mesh(new T.CircleGeometry(.22,32),new T.MeshBasicMaterial({color:'#335340',transparent:true,opacity:.25,depthWrite:false}));
  scene.add(shadow);
  const shadowUp=new T.Vector3(0,0,1),viewUp=new T.Vector3(),viewNorth=new T.Vector3(),heading=new T.Vector3(),farCamera=new T.Vector3();
  const followTilt=Math.atan2(2.08,4.45),followDistance=Math.hypot(2.08,4.45),overviewTilt=Math.asin(.78);
  function pose(name){
    if(previous===name)return;
    const next=mixer.clipAction(clips[name]);
    next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
    if(name==='Jump'){next.setLoop(T.LoopOnce,1);next.clampWhenFinished=true}
    action?.crossFadeTo(next,name==='Jump'?.044:.13,false);previous=name;action=next;
  }
  function sizeCanvas(){
    const {width:w,height:h}=canvas.getBoundingClientRect();
    if(w<=0||h<=0)return;
    if(context){renderer.setPixelRatio(gameBuffer72(w,h,window.devicePixelRatio||1));renderer.setSize(w,h,false)}
    else{const s=Math.min(1.2,1000/Math.max(w,h),Math.sqrt(620000/(w*h)));renderer.setSize(w*s,h*s,false)}
    camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  function draw(dt,snap=false){
    const p=motion.state;
    frame.position.copy(p.up).multiplyScalar(radius+p.height);
    right.crossVectors(p.up,p.facing).normalize();
    frame.quaternion.setFromRotationMatrix(basis.makeBasis(right,p.up,p.facing));
    shadow.position.copy(p.up).multiplyScalar(radius+.016);
    shadow.quaternion.setFromUnitVectors(shadowUp,p.up);
    shadow.material.opacity=.26/(1+2.5*p.height);
    shadow.scale.setScalar(1+p.height*.43);
    const blend=snap?1:1-Math.exp(-9*dt);
    viewUp.lerp(p.up,blend).normalize();
    viewNorth.lerp(p.north,blend).addScaledVector(viewUp,-viewNorth.dot(viewUp)).normalize();
    lift+=(p.height-lift)*blend;
    planetMix+=((overview?1:0)-planetMix)*blend;
    heading.copy(viewNorth).applyAxisAngle(viewUp,orbit.yaw);
    const zoom=Math.exp(orbit.zoom),tilt=clamp(followTilt+orbit.tilt,.21,1.24),distance=followDistance/zoom;
    target.copy(viewUp).multiplyScalar(radius+.57+lift*.23).addScaledVector(heading,.35);
    desired.copy(target).addScaledVector(viewUp,Math.sin(tilt)*distance+lift*.05)
      .addScaledVector(heading,-Math.cos(tilt)*distance);
    if(planetMix>.0001){
      const halfVertical=T.MathUtils.degToRad(camera.fov*.50);
      const half=Math.min(halfVertical,Math.atan(Math.tan(halfVertical)*camera.aspect));
      const angle=clamp(overviewTilt+orbit.tilt,.28,1.38);
      const distance=clamp((radius+1.4)/Math.sin(half)*1.06/zoom,radius+1,86);
      farCamera.copy(viewUp).multiplyScalar(Math.sin(angle)*distance).addScaledVector(heading,-Math.cos(angle)*distance);
      desired.lerp(farCamera,planetMix);target.multiplyScalar(1-planetMix);
    }
    camera.position.copy(desired);camera.up.copy(viewUp);camera.lookAt(target);
    renderer.angle=24;renderer.render(scene,camera);
  }
  function tick(t){
    if(closed||document.hidden)return;
    if(lost){last=t;raf=requestAnimationFrame(tick);return;}
    const dt=last?Math.min(.055,(t-last)/1000):1/60;last=t;
    const held=(...names)=>names.some(n=>keys.has(n)||[...pointers.values()].includes(n));
    const x=Number(held('keyd','arrowright','right'))-Number(held('keya','arrowleft','left'));
    const z=Number(held('keyw','arrowup','up'))-Number(held('keys','arrowdown','down'));
    const running=sprint||held('shiftleft','shiftright');
    orbit=view.step(dt);
    const [vx,vz]=viewMove(x,z,orbit.yaw);
    const p=motion.step(vx,vz,running,dt);
    const state=p.jumpTime>=0?'Jump':x||z?running?'Run':'Walk':'Idle';
    pose(state);
    if(state==='Jump')action.time=Math.max(0,p.jumpTime-dt);
    mixer.update(dt);
    rig.updateFace({...model.userData.faceWeights,tearClock77:t/1000,talkClock182:t/1000},action?.time||0,action?.getClip().duration||1);
    if(t-lastDraw>=(context?(compact72()?32:15):48)){
      const elapsed=lastDraw===-Infinity?dt:Math.min(.10,(t-lastDraw)/1000);lastDraw=t;draw(elapsed);
    }
    // Readable mode feedback; no announce spam for the fixed-rate frame loop.
    if(status.dataset.mode!==state){status.dataset.mode=state;status.textContent=state==='Jump'?'Jumping':state==='Run'?'Running':state==='Walk'?'Walking':'Ready to explore'}
    raf=requestAnimationFrame(tick);
  }
  const supported=new Set(['keyw','keya','keys','keyd','arrowleft','arrowright','arrowup','arrowdown','shiftleft','shiftright','space']);
  dialog.addEventListener('keydown',e=>{
    const k=e.code.toLowerCase();
    if(!supported.has(k)||k==='space'&&e.target.tagName==='BUTTON')return;
    e.preventDefault();if(k==='space'&&!e.repeat)motion.jump();else keys.add(k);
  },{signal});
  window.addEventListener('keyup',e=>keys.delete(e.code.toLowerCase()),{signal});
  function clear(){keys.clear();pointers.clear();view.clear()}
  window.addEventListener('blur',clear,{signal});
  document.addEventListener('visibilitychange',()=>{
    clear();cancelAnimationFrame(raf);last=0;
    if(!document.hidden&&!closed)raf=requestAnimationFrame(tick);
  },{signal});
  // Use each pointer independently. A second touch while walking may not
  // synthesize a click, even though its pointerdown is delivered.
  function onPress(button,press){
    button.addEventListener('pointerdown',e=>{
      if(e.pointerType==='mouse'&&e.button!==0)return;
      e.preventDefault();
      if(e.pointerType==='mouse')canvas.focus({preventScroll:true});
      press(e);
    },{signal});
  }
  function releasePointer(e){pointers.delete(e.pointerId)}
  for(const type of ['pointerup','pointercancel'])
    window.addEventListener(type,releasePointer,{signal,capture:true});
  for(const button of dialog.querySelectorAll('[data-direction]')){
    onPress(button,e=>{
      pointers.set(e.pointerId,button.dataset.direction);
      button.setPointerCapture(e.pointerId);
    });
    button.addEventListener('lostpointercapture',releasePointer,{signal});
  }
  function gameAction(button,action){
    onPress(button,action);
    // Keyboard and assistive technology still activate the native button.
    button.addEventListener('click',e=>{if(e.detail===0&&!e.pointerType)action()},{signal});
  }
  gameAction(runButton,()=>{sprint=!sprint;runButton.setAttribute('aria-pressed',String(sprint))});
  gameAction(jumpButton,()=>motion.jump());
  resetButton.addEventListener('click',()=>{clear();motion.reset();view.reset();draw(1,true);canvas.focus({preventScroll:true})},{signal});
  zoomButton?.addEventListener('click',()=>{overview=!overview;zoomButton.setAttribute('aria-pressed',String(overview));canvas.focus({preventScroll:true})},{signal});
  finish.addEventListener('click',()=>dialog.close(),{signal});
  dialog.addEventListener('close',()=>{
    if(closed)return;closed=true;events.abort();resize.disconnect();cancelAnimationFrame(raf);
    mixer.stopAllAction();mixer.uncacheRoot(model);holder.remove(model);disposeAvatar(model,rig);
    const seen=new Set();
    scene.traverse(o=>{for(const r of [o.geometry,o.material])if(r&&!seen.has(r)){r.dispose();seen.add(r)}});
    disposeGame72(renderer,context,canvas);scene.clear();onClose?.();
  },{signal});
  const resize=new ResizeObserver(sizeCanvas);resize.observe(canvas);
  dialog.showModal();sizeCanvas();pose('Idle');mixer.update(0);rig.updateFace(model.userData.faceWeights,0,1);draw(1,true);
  canvas.focus({preventScroll:true});raf=requestAnimationFrame(tick);
}
