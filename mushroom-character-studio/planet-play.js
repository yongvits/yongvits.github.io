import * as T from 'three';

export const radius=4.8;
const top=new T.Vector3(0,1,0),north0=new T.Vector3(0,0,1);
const clamp=T.MathUtils.clamp;
const speedWalk=1.72,speedRun=3.55,gravity=11.6;
export function planetMotion(){
  const up=top.clone(),north=north0.clone(),facing=north.clone();
  const right=new T.Vector3(),goal=new T.Vector3(),axis=new T.Vector3();
  const rotation=new T.Quaternion();
  const values={up,north,facing,height:0,speed:0,distance:0};
  let vy=0;
  function reset(){
    up.copy(top);north.copy(north0);facing.copy(north0);
    values.height=values.speed=values.distance=vy=0;
  }
  function jump(){if(values.height<=.001&&vy<=0){vy=3.85;return true}return false}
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
    if(vy||values.height>0){
      vy-=gravity*dt;
      values.height=Math.max(0,values.height+vy*dt);
      if(values.height===0&&vy<0)vy=0;
    }
    return values;
  }
  return {state:values,step,jump,reset};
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
  const planet=mesh(new T.SphereGeometry(radius,40,24),land);scene.add(planet);
  const cone=new T.ConeGeometry(.38,.75,8),treeTop=new T.IcosahedronGeometry(.37,0);
  const trunk=new T.CylinderGeometry(.075,.13,.57,7),stem=new T.CylinderGeometry(.07,.105,.24,8);
  const cap=new T.SphereGeometry(.225,10,6,0,Math.PI*2,0,Math.PI*.55);
  const dot=new T.IcosahedronGeometry(.035,0),rock=new T.IcosahedronGeometry(.23,0);
  const norm=(x,y,z)=>new T.Vector3(x,y,z).normalize();
  function site(n){
    const g=new T.Group();g.position.copy(n).multiplyScalar(radius-.015);
    g.quaternion.setFromUnitVectors(top,n);scene.add(g);return g;
  }
  function trail(n,w,m,raise=.025){
    const pos=[...n.clone().multiplyScalar(radius+raise)],idx=[],u=new T.Vector3().crossVectors(n,Math.abs(n.y)<.94?top:north0).normalize(),v=new T.Vector3().crossVectors(n,u);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      const q=n.clone().addScaledVector(u,w*Math.cos(a)).addScaledVector(v,w*.77*Math.sin(a)).normalize().multiplyScalar(radius+raise);
      pos.push(q.x,q.y,q.z);idx.push(0,i+1,(i+1)%12+1);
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

export function openPlanet(dialog,{makeAvatar,SoftwareRenderer,disposeAvatar,onClose}){
  const canvas=dialog.querySelector('canvas'),status=dialog.querySelector('[data-play-status]');
  const runButton=dialog.querySelector('[data-play-run]'),jumpButton=dialog.querySelector('[data-play-jump]');
  const finish=dialog.querySelector('[data-play-close]'),resetButton=dialog.querySelector('[data-play-reset]'),zoomButton=dialog.querySelector('[data-play-zoom]');
  let overview=false;zoomButton?.setAttribute('aria-pressed','false');runButton.setAttribute('aria-pressed','false');
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true});
  const renderer=context?new T.WebGLRenderer({context,canvas,alpha:true}):new SoftwareRenderer(canvas);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1,.025,100),motion=planetMotion();
  makeWorld(scene);
  const {model,rig}=makeAvatar();
  const frame=new T.Group(),holder=new T.Group(),basis=new T.Matrix4(),right=new T.Vector3(),desired=new T.Vector3(),target=new T.Vector3();
  const ground=new T.Box3().setFromObject(model);
  const size=ground.getSize(new T.Vector3()),scale=clamp(1.30/Math.max(.15,size.y),.25,1.9);
  model.position.y-=Math.max(-.35,Math.min(.25,ground.min.y));holder.scale.setScalar(scale);
  holder.add(model);frame.add(holder);scene.add(frame);
  const mixer=new T.AnimationMixer(model);
  const clips=Object.fromEntries(['Idle','Walk','Run','Hop'].map(name=>[name,rig.clip(name,{bakeFace:false})]));
  clips.Hop.tracks=clips.Hop.tracks.filter(t=>t.name!=='Hips.position');
  const keys=new Set(),pointers=new Map(),events=new AbortController();
  const {signal}=events;
  // Some touch browsers still fire a context menu or selection gesture on a long press.
  // Consume those only in Play Test; keep clicks and keyboard activation intact.
  for(const type of ['contextmenu','selectstart'])
    dialog.addEventListener(type,e=>e.preventDefault(),{signal});
  let sprint=false,raf=0,last=0,lastDraw=-Infinity,previous=null,action=null,closed=false;
  const shadow=new T.Mesh(new T.CircleGeometry(.22,16),new T.MeshBasicMaterial({color:'#335340',transparent:true,opacity:.25,depthWrite:false}));
  scene.add(shadow);
  const shadowUp=new T.Vector3(0,0,1),cameraAim=new T.Vector3();
  function pose(name){
    if(previous===name)return;
    const next=mixer.clipAction(clips[name]);
    next.reset().setEffectiveTimeScale(name==='Hop'?1.8:1).setEffectiveWeight(1).play();
    if(name==='Hop'){next.setLoop(T.LoopOnce,1);next.clampWhenFinished=true}
    action?.crossFadeTo(next,.14,false);previous=name;action=next;
  }
  function sizeCanvas(){
    const {width:w,height:h}=canvas.getBoundingClientRect();
    if(w<=0||h<=0)return;
    if(context){renderer.setPixelRatio(Math.min(1.35,devicePixelRatio,1000/Math.max(w,h)));renderer.setSize(w,h,false)}
    else{const s=Math.min(1,680/Math.max(w,h));renderer.setSize(w*s,h*s,false)}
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
    desired.copy(p.up).multiplyScalar(radius+2.65+p.height*.50).addScaledVector(p.north,-4.1);
    target.copy(p.up).multiplyScalar(radius+.57+p.height*.42).addScaledVector(p.north,.35);
    if(overview){
      const halfVertical=T.MathUtils.degToRad(camera.fov*.50);
      const half=Math.min(halfVertical,Math.atan(Math.tan(halfVertical)*camera.aspect));
      desired.copy(p.up).multiplyScalar(.78).addScaledVector(p.north,-.626).normalize().multiplyScalar((radius+1.4)/Math.sin(half)*1.06);
      target.set(0,0,0);
    }
    const blend=snap?1:1-Math.exp(-9*dt);
    camera.position.lerp(desired,blend);cameraAim.lerp(target,blend);
    camera.up.copy(p.up);camera.lookAt(cameraAim);
    renderer.angle=24;renderer.render(scene,camera);
  }
  function tick(t){
    if(closed||document.hidden)return;
    const dt=last?Math.min(.055,(t-last)/1000):1/60;last=t;
    const held=(...names)=>names.some(n=>keys.has(n)||[...pointers.values()].includes(n));
    const x=Number(held('keyd','arrowright','right'))-Number(held('keya','arrowleft','left'));
    const z=Number(held('keyw','arrowup','up'))-Number(held('keys','arrowdown','down'));
    const running=sprint||held('shiftleft','shiftright');
    const p=motion.step(x,z,running,dt);
    const state=p.height>.005?'Hop':x||z?running?'Run':'Walk':'Idle';
    pose(state);mixer.update(dt);
    if(t-lastDraw>=(context?15:28)){
      lastDraw=t;draw(dt);
    }
    // Readable mode feedback; no announce spam for the fixed-rate frame loop.
    if(status.dataset.mode!==state){status.dataset.mode=state;status.textContent=state==='Hop'?'Jumping':state==='Run'?'Running':state==='Walk'?'Walking':'Ready to explore'}
    raf=requestAnimationFrame(tick);
  }
  const supported=new Set(['keyw','keya','keys','keyd','arrowleft','arrowright','arrowup','arrowdown','shiftleft','shiftright','space']);
  dialog.addEventListener('keydown',e=>{
    const k=e.code.toLowerCase();
    if(!supported.has(k)||k==='space'&&e.target.tagName==='BUTTON')return;
    e.preventDefault();if(k==='space'&&!e.repeat)motion.jump();else keys.add(k);
  },{signal});
  window.addEventListener('keyup',e=>keys.delete(e.code.toLowerCase()),{signal});
  function clear(){keys.clear();pointers.clear()}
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
  resetButton.addEventListener('click',()=>{clear();motion.reset();draw(1,true);canvas.focus({preventScroll:true})},{signal});
  zoomButton?.addEventListener('click',()=>{overview=!overview;zoomButton.setAttribute('aria-pressed',String(overview));canvas.focus({preventScroll:true})},{signal});
  finish.addEventListener('click',()=>dialog.close(),{signal});
  dialog.addEventListener('close',()=>{
    if(closed)return;closed=true;events.abort();resize.disconnect();cancelAnimationFrame(raf);
    mixer.stopAllAction();mixer.uncacheRoot(model);holder.remove(model);disposeAvatar(model,rig);
    const seen=new Set();
    scene.traverse(o=>{for(const r of [o.geometry,o.material])if(r&&!seen.has(r)){r.dispose();seen.add(r)}});
    renderer.dispose?.();scene.clear();onClose?.();
  },{signal});
  const resize=new ResizeObserver(sizeCanvas);resize.observe(canvas);
  dialog.showModal();sizeCanvas();pose('Idle');mixer.update(0);draw(1,true);
  canvas.focus({preventScroll:true});raf=requestAnimationFrame(tick);
}
