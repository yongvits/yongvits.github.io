import {gestureNames,drawGestureHands,demoGestureBody} from './gesture-hands.js?v=51.12gestures';
import {faceCamera,applyCameraMouth} from './face-camera.js?v=51.12gestures';
import {applyUpperBody} from './upper-camera.js?v=51.11motion';
import {microphone} from './microphone.js?v=51.8vowels';
import {vowelTracker,vowels} from './visemes.js?v=51.8vowels';
// smile, eyelid, head roll, pitch, tempo, blink interval
const moods={Neutral:[0,0,0,0,1,4],Shy:[24,10,.09,.08,.84,3],Cheerful:[82,0,-.065,-.04,1.28,3.7],Playful:[58,6,.12,-.03,1.44,2.9],Calm:[15,12,0,0,.7,5],Sleepy:[5,48,-.06,.12,.6,5.6]};
const base={mood:'Neutral',strength:75,blink:true,track:false,breath:false,idle:false};
export function settings(src){
 const o={...base};
 if(src&&Object.hasOwn(moods,src.mood))o.mood=src.mood;
 if(Number.isFinite(src?.strength))o.strength=Math.max(0,Math.min(100,src.strength));
 for(const k of ['blink','track','breath','idle'])if(typeof src?.[k]==='boolean')o[k]=src[k];
 return o
}
export function personality(canvas){
 let target=0,gaze=0,last=0,next=0,level=0,ctx,analyser,samples,micPaint=false;
 const audio=document.createElement('audio'),file=document.createElement('input'),status=document.createElement('p');
 const micButton=document.createElement('button'),micStatus=document.createElement('p');
 micButton.type='button';micStatus.setAttribute('role','status');
 function micUI(phase,message){
  micPaint=true;
  micButton.textContent=phase==='waiting'?'Cancel mic':phase==='on'?'Stop mic':'Start mic';
  micButton.setAttribute('aria-pressed',phase==='on');
  micStatus.textContent=message;
 }
 micUI('off','Microphone off.');
 const speech=vowelTracker();
 const mic=microphone({update:micUI});
 const cameraButton=document.createElement('button'),centerButton=document.createElement('button');
 const cameraStatus=document.createElement('p'),bodyStatus=document.createElement('p'),gestureStatus=document.createElement('p');
 const cameraOptions={head:true,eyes:'independent',brows:true,mouth:true,arms:false,hands:false,fingers:false};
 const faceSelected=()=>cameraOptions.head||cameraOptions.eyes!=='off'||cameraOptions.brows||cameraOptions.mouth;
 const bodySelected=()=>cameraOptions.arms||cameraOptions.hands||cameraOptions.fingers;
 let cameraPhase='off',frameBody=()=>{},demo='',demoSelect=null,demoUntil=0;
 cameraButton.type=centerButton.type='button';centerButton.textContent='Recenter face';
 for(const status of [cameraStatus,bodyStatus,gestureStatus])status.setAttribute('role','status');
 function cameraButtons(){
  cameraButton.disabled=cameraPhase==='off'&&!faceSelected()&&!bodySelected();
  centerButton.hidden=cameraPhase!=='on'||!faceSelected();
 }
 function cameraUI(phase,message,upper='',gesture=''){
  micPaint=true;cameraPhase=phase;
  cameraButton.textContent=phase==='waiting'?'Cancel camera':phase==='on'?'Stop camera':'Start camera';
  cameraButton.setAttribute('aria-pressed',phase==='on');
  cameraButtons();
  const msg=message||(phase==='on'?'Camera on.':'Camera off.');
  if(cameraStatus.textContent!==msg)cameraStatus.textContent=msg;
  if(bodyStatus.textContent!==upper)bodyStatus.textContent=upper;
  bodyStatus.hidden=!upper;
  if(gestureStatus.textContent!==gesture)gestureStatus.textContent=gesture;
  gestureStatus.hidden=!gesture;
 }
 cameraUI('off','Camera off.');
 const camera=faceCamera({update:cameraUI});
 function stopCamera(){if(camera.busy())camera.stop();demo='';if(demoSelect)demoSelect.value='';}
 function syncCamera(){
  camera.configure({face:faceSelected(),arms:cameraOptions.arms,hands:cameraOptions.hands,fingers:cameraOptions.fingers});
  if(!faceSelected()&&!bodySelected())stopCamera();
  cameraButtons();micPaint=true;
 }
 cameraButton.onclick=()=>{
  if(camera.busy()){stopCamera();return}
  demo='';if(demoSelect)demoSelect.value='';
  if(bodySelected())frameBody();
  void camera.start();
 };
 centerButton.onclick=()=>camera.recenter();

 function stopMic(){if(mic.busy())mic.stop()}
 micButton.onclick=()=>{
  if(mic.busy()){stopMic();return}
  audio.pause();level=0;speech.reset();void mic.start();
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stopMic();stopCamera()}});
 window.addEventListener('pagehide',()=>{stopMic();stopCamera()});
 audio.controls=true;audio.style.width='100%';file.type='file';file.accept='audio/*';file.style.maxWidth='100%';
 file.onchange=()=>{
  const f=file.files[0];if(!f)return;
  stopMic();audio.pause();if(audio.src)URL.revokeObjectURL(audio.src);
  audio.src=URL.createObjectURL(f);status.textContent='Press play to preview.'
 };
 audio.onplay=async()=>{
  stopMic();level=0;
  try{
   if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    analyser=ctx.createAnalyser();analyser.fftSize=1024;samples=new Float32Array(1024);
    ctx.createMediaElementSource(audio).connect(analyser);analyser.connect(ctx.destination)
   }
   await ctx.resume();status.textContent=''
  }catch{audio.pause();status.textContent='Audio analysis unavailable in this browser.'}
 };
 audio.onerror=()=>{if(audio.hasAttribute('src'))status.textContent='Cannot play this file. Try MP3 or WAV.'};
 function clear(){
  stopMic();stopCamera();clearFile();
 }
 function clearFile(){
  audio.pause();if(audio.src)URL.revokeObjectURL(audio.src);
  audio.removeAttribute('src');audio.load();file.value='';status.textContent='';level=0
 }
 const pointers=new Set();
 const look=e=>{
  const r=canvas.getBoundingClientRect();
  target=pointers.size>1?0:Math.max(-1,Math.min(1,2*(e.clientX-r.left)/r.width-1))
 };
 canvas.addEventListener('pointerdown',e=>{pointers.add(e.pointerId);look(e)});
 canvas.addEventListener('pointermove',look);
 for(const event of ['pointerleave','pointerup','pointercancel'])canvas.addEventListener(event,e=>{pointers.delete(e.pointerId);target=0});
 function panel(area,s,change,showBody=()=>{},recorder){
  frameBody=showBody;
  const o=settings(s.live);
  const box=document.createElement('fieldset');area.append(box);
  function el(tag,label,parent=box){const a=document.createElement(tag);a.textContent=label;parent.append(a);return a}
  el('legend','Personality · Live preview');
  const sel=el('select','',el('label','Personality '));
  for(const k in moods)sel.add(new Option(k,k));sel.value=o.mood;
  function commit(){s.live={...o};change()}
  sel.onchange=()=>{o.mood=sel.value;commit()};
  const row=el('label','Intensity');row.className='range';
  const out=el('output',o.strength+'%',row),slider=el('input','',row);
  slider.type='range';slider.value=o.strength;
  slider.oninput=()=>{o.strength=+slider.value;out.value=o.strength+'%';s.live={...o};change(false)};
  slider.onchange=commit;
  const grid=el('div','');grid.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0';
  for(const [k,label] of Object.entries({blink:'Auto blink',track:'Eye tracking',breath:'Breathing',idle:'Idle sway'})){
   const l=el('label','',grid),a=el('input','',l);a.type='checkbox';a.checked=o[k];a.style.cssText='width:18px;height:18px;vertical-align:middle;accent-color:#186865';
   l.append(' '+label);a.onchange=()=>{o[k]=a.checked;commit()}
  }
  el('p','Move across the character to look left or right. Idle sway pauses during motion.');
  const cam=el('fieldset','',area);el('legend','Motion capture · Camera (beta)',cam);
  el('p','Choose what the camera controls. For arms and hands, step back until shoulders, elbows and hands fit in view.',cam);
  const modes=el('div','',cam);modes.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.65rem;margin:.65rem 0';
  for(const [key,label] of [['head','Head'],['brows','Brows'],['mouth','Mouth'],['arms','Arms'],['hands','Hands / wrists'],['fingers','Finger gestures']]){
   const l=el('label','',modes),input=el('input','',l);
   input.type='checkbox';input.checked=cameraOptions[key];l.append(' '+label);
   input.style.cssText='width:18px;height:18px;vertical-align:middle;accent-color:#186865';
   input.onchange=()=>{cameraOptions[key]=input.checked;syncCamera();if(input.checked&&(key==='arms'||key==='hands'||key==='fingers'))frameBody()};
  }
  const eyes=el('select','',el('label','Camera eyes ',cam));
  for(const [v,label] of [['off','Off'],['together','Blink together'],['independent','Track each eye']])eyes.add(new Option(label,v));
  eyes.value=cameraOptions.eyes;eyes.onchange=()=>{cameraOptions.eyes=eyes.value;syncCamera()};
  el('p','When Mouth is on, the camera controls opening and closing; the mic can add vowel detail. Hands / wrists tracks wrist motion. Finger gestures supports open palm, fist, peace sign and thumbs up. Video stays on this device.',cam);
  cam.append(cameraButton,centerButton,cameraStatus,bodyStatus,gestureStatus);cameraButtons();
  if(recorder)cam.append(recorder);
  const preview=el('select','',el('label','Preview hand pose ',cam));demoSelect=preview;
  preview.add(new Option('Off',''));
  for(const [value,name] of Object.entries(gestureNames))preview.add(new Option(name,value));
  preview.value=demo;preview.onchange=()=>{demo=preview.value;demoUntil=performance.now()+310;if(demo)frameBody();micPaint=true;change(false)};
  const b=el('fieldset','',area);el('legend','Lip sync · Live vowels (beta)',b);
  el('p','Try saying ah, eh, ee, oh, oo into the microphone. Shapes are estimated from sound. Nothing is recorded or uploaded.',b);
  b.append(micButton,micStatus);
  el('p','Or play a local audio file. Record Motion can save mouth movement while camera tracking is active; it never saves sound.',b);
  b.append(file,audio,status);const reset=el('button','Remove audio',b);reset.type='button';reset.onclick=()=>{clearFile();change(false)}

 }
 function render(s,rig,still,paint){
  micPaint=false;
  const now=performance.now()/1000,dt=Math.min(.12,now-last);last=now;
  const o=s.live||base,[smile,lid,roll,pitch,speed,interval]=moods[o.mood],k=o.strength/100,t=now*speed;
  if(now>next+.22)next=now+interval*(.65+.7*Math.random());
  const blink=o.blink?Math.max(0,1-Math.abs(now-next)/.14):0;
  gaze+=(target-gaze)*(1-Math.exp(-dt*12));
  const listening=mic.active();
  let volume=0;
  const frame=listening?mic.frame():null;
  if(frame)volume=Math.min(1,Math.max(0,(frame.rms-.014)*12));
  else if(analyser&&!audio.paused){
   analyser.getFloatTimeDomainData(samples);let power=0;
   for(const x of samples)power+=x*x;
   volume=Math.min(1,Math.max(0,(Math.sqrt(power/samples.length)-.009)*7))
  }
  level+=(volume-level)*(1-Math.exp(-dt*(volume>level?35:14)));
  const face=camera.frame(now*1000);
  const f={...s,livePreview:true};
  const idleBlink=Math.max(s.Blink||0,blink*100,lid*k);
  f.Blink=idleBlink;
  if(face.mix&&cameraOptions.eyes!=='off'){
   const both=Math.max(face.blinkL,face.blinkR),sync=cameraOptions.eyes==='together';
   f.CameraBlinkMinus=idleBlink*(1-face.mix)+100*(sync?both:face.blinkL)*face.mix;
   f.CameraBlinkPlus=idleBlink*(1-face.mix)+100*(sync?both:face.blinkR)*face.mix;
  }
  if(face.mix&&cameraOptions.brows){
   for(const [side,value] of [['Minus',face.browL],['Plus',face.browR]]){
    f['CameraBrowUp'+side]=Math.max(0,value)*100*face.mix;
    f['CameraBrowDown'+side]=Math.max(0,-value)*100*face.mix;
   }
  }
  f.Smile=Math.max(s.Smile||0,smile*k);
  if(o.track){f.LookLeft=Math.max(0,gaze)*100;f.LookRight=Math.max(0,-gaze)*100}
  if(listening){
   for(const key of ['Talk','A','E','I','O','U'])f[key]=0;
   const weights=speech.update(frame?.samples,frame?.sampleRate,volume,dt);
   const drive=volume>.02?Math.min(1,level*1.65):Math.min(1,level*1.25);
   let shaped=0;
   for(let i=0;i<vowels.length;i++){shaped+=weights[i];f[vowels[i]]=drive*weights[i]*100}
   f.JawOpen=level*(1-.95*shaped)*100;
  }else if(level>.001)f.JawOpen=Math.max(s.JawOpen||0,level*100);
  if(cameraOptions.mouth)applyCameraMouth(f,face,listening);
  const spine=rig.skeleton.getBoneByName('Spine'),head=rig.skeleton.getBoneByName('HeadBone');
  const q=head.quaternion.clone(),r=spine.quaternion.clone(),y=spine.position.y;
  const sway=still&&o.idle?k:0;
  let restoreBody,restoreHands;
  try{
   if(o.breath)spine.position.y+=.009*k*Math.sin(t*1.86);
   spine.rotateZ(.026*sway*Math.sin(t*1.37));
   const blend=cameraOptions.head?face.mix:0;
   head.rotateX((pitch*k+.025*sway*Math.sin(t*1.9))*(1-blend));
   head.rotateZ(roll*k*(1-blend));
   head.rotateY(.095*sway*Math.sin(t*.93)*(1-blend));
   if(blend){head.rotateY(face.yaw*blend);head.rotateX(face.pitch*blend);head.rotateZ(face.roll*blend)}
   restoreBody=demo?applyUpperBody(rig,demoGestureBody,{arms:true,hands:true}):applyUpperBody(rig,face.body,cameraOptions);
   restoreHands=drawGestureHands(rig,demo?[null,demo]:cameraOptions.fingers?face.gestures:null,dt);
   const tracked=!demo&&((faceSelected()&&face.mix>.55)||face.body.some(p=>
     (cameraOptions.arms&&Math.max(p.upper.weight,p.fore.weight)>.55)||(cameraOptions.hands&&p.hand.weight>.55)));
   paint(f,tracked)
  }finally{restoreHands?.();restoreBody?.();head.quaternion.copy(q);spine.quaternion.copy(r);spine.position.y=y}
 }
 return {panel,render,clear,stopMic,stopCamera,motionReady:()=>cameraPhase==='on'&&(faceSelected()||cameraOptions.arms||cameraOptions.hands),active:(ms,o=base)=>micPaint||Boolean(demo)&&ms<demoUntil||camera.active()||mic.active()||!audio.paused||level>.001||o.breath||o.idle||o.track&&Math.abs(gaze-target)>.001||o.blink&&ms/1000>=next-.16}
}
