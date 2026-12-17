import {headGate,settleAxis} from './camera-filter.js?v=52.4steady';
import {gestureHold,readGestures,gestureNames} from './gesture-hands.js?v=51.12gestures';
import {upperMeasurements,upperSmoother} from './upper-camera.js?v=52.4steady';
// No frame leaves the browser; only the pinned MediaPipe SDK/model are downloaded.
const sdk='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
const model='https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const unit=x=>clamp(x,0,1);
const headKeys=['pitch','yaw','roll'];
const centerKeys=[...headKeys,'browL','browR'];
const motionKeys=[...centerKeys,'blinkL','blinkR','jaw','round','smile','wide'];
const freshCenter=()=>({pitch:0,yaw:0,roll:0,browL:0,browR:0});
let engineChain=Promise.resolve(),assetsPromise;
function assets(){
 if(!assetsPromise)assetsPromise=import(sdk+'/vision_bundle.mjs').then(async kit=>({
  ...kit,vision:await kit.FilesetResolver.forVisionTasks(sdk+'/wasm')
 })).catch(e=>{assetsPromise=null;throw e});
 return assetsPromise;
}
async function loadPose(){
 const {PoseLandmarker,vision}=await assets();
 return PoseLandmarker.createFromOptions(vision,{
  baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',delegate:'CPU'},
  runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:.55,minPosePresenceConfidence:.55,
  minTrackingConfidence:.55,outputSegmentationMasks:false
 });
}
async function loadGesture(){
 const {GestureRecognizer,vision}=await assets();
 return GestureRecognizer.createFromOptions(vision,{
  baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task',delegate:'CPU'},
  runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.56,minHandPresenceConfidence:.56,
  minTrackingConfidence:.54,cannedGesturesClassifierOptions:{categoryAllowlist:Object.keys(gestureNames),scoreThreshold:.57}
 });
}
async function loadTracker(){
 const {FaceLandmarker,vision}=await assets();
 return FaceLandmarker.createFromOptions(vision,{
  baseOptions:{modelAssetPath:model,delegate:'CPU'},
  runningMode:'VIDEO',numFaces:1,minFaceDetectionConfidence:.57,
  minFacePresenceConfidence:.55,minTrackingConfidence:.55,
  outputFaceBlendshapes:true,outputFacialTransformationMatrixes:true
 });
}
export function faceMotion(result){
 const matrix=result?.facialTransformationMatrixes?.[0],m=matrix?.data;
 if(matrix?.rows!==4||matrix.columns!==4||m?.length!==16)return null;
 // MediaPipe packs the Eigen matrix in column-major order. Normalize the columns to remove scale, then decompose Y-X-Z.
 const x=Math.hypot(m[0],m[1],m[2]),y=Math.hypot(m[4],m[5],m[6]),z=Math.hypot(m[8],m[9],m[10]);
 if(!(x>.001&&y>.001&&z>.001))return null;
 const pitch=Math.asin(clamp(-m[9]/z,-1,1)),yaw=Math.atan2(m[8]/z,m[10]/z),roll=Math.atan2(m[1]/x,m[5]/y);
 if(![pitch,yaw,roll].every(Number.isFinite))return null;
 const channels=result.faceBlendshapes?.[0]?.categories;
 const score=k=>Number(channels?.find(v=>v.categoryName===k)?.score)||0;
 const brow=side=>.56*score('browInnerUp')+.70*score('browOuterUp'+side)-.83*score('browDown'+side);
 const two=key=>(score(key+'Left')+score(key+'Right'))*.5;
 const jaw=unit((score('jawOpen')-.03-.12*score('mouthClose'))/.61);
 return {pitch,yaw:-yaw,roll:-roll,browL:brow('Left'),browR:brow('Right'),
  blinkL:unit((score('eyeBlinkLeft')-.12)/.54),blinkR:unit((score('eyeBlinkRight')-.12)/.54),jaw,
  round:unit((Math.max(score('mouthPucker'),.90*score('mouthFunnel'))-.12)/.58),
  smile:unit((two('mouthSmile')-.12)/.64),wide:unit((two('mouthStretch')-.12)/.50)};
}
// Camera owns the visible jaw closure; optional mic contributes vowel shape, never forces the jaw open.
export function applyCameraMouth(f,face,mic){
 const mix=face.mix;
 if(!mix)return f;
 const {jaw,round,smile,wide}=face;
 const opening=jaw*(1-.50*round),purse=round*(.68-.28*jaw);
 const spread=opening*(1-round)*Math.max(.34*wide,.27*smile);
 const visemes={JawOpen:opening-spread,A:0,E:spread,I:0,O:purse*jaw,U:purse*(1-jaw)};
 const vowelKeys=['A','E','I','O','U'];
 const audioSum=vowelKeys.reduce((sum,k)=>sum+Math.max(0,f[k]||0),0);
 if(mic&&audioSum>.01){
  const hint=Math.min(opening-spread,.27*opening,.004*audioSum);
  visemes.JawOpen-=hint;
  for(const k of vowelKeys)visemes[k]+=hint*Math.max(0,f[k]||0)/audioSum;
 }
 for(const k of Object.keys(visemes))f[k]=(f[k]||0)*(1-mix)+100*visemes[k]*mix;
 const used=Object.values(visemes).reduce((sum,w)=>sum+w,0);
 f.CameraClosed=100*mix*(1-unit(used));
 f.Talk=(f.Talk||0)*(1-mix);
 f.Smile=(f.Smile||0)*(1-mix)+100*smile*(1-.45*round)*mix;
 return f;
}
export function faceCamera({
 capture=constraints=>navigator.mediaDevices.getUserMedia(constraints),
 supported=()=>Boolean(navigator.mediaDevices?.getUserMedia),
 createVideo=()=>document.createElement('video'),load=loadTracker,loadBody=loadPose,loadHands=loadGesture,update=()=>{}
}={}){
 let job=null,lift=0,last=0,wanted={face:true,arms:false,hands:false,fingers:false};
 const smooth=upperSmoother(),handHold=gestureHold(),models=['face','body','gesture'];
 const pose={...Object.fromEntries(motionKeys.map(k=>[k,0])),mix:0,body:smooth.body,gestures:[null,null]};
 const stopTracks=s=>{for(const track of s?.getTracks()||[])track.stop()};
 const isWanted=k=>k==='face'?wanted.face:k==='body'?wanted.arms||wanted.hands:wanted.fingers;
 const states=j=>models.map(k=>j[k+'Message']||'');
 const emit=j=>{if(job===j)update(j.ready?'on':'waiting',...states(j))};
 function set(j,key,message){
  const name=key+'Message';if(job===j&&j[name]!==message){j[name]=message;emit(j)}
 }
 function stop(message='Camera off.'){
  const j=job;job=null;smooth.clear();handHold.clear();
  if(j){
   stopTracks(j.stream);
   if(j.video){j.video.pause();j.video.srcObject=null}
   for(const k of models)try{j[k].tracker?.close()}catch{}
  }
  update('off',message,'','');
 }
 function ensure(j,key){
  const slot=j[key];
  if(!j.ready||!isWanted(key)||slot.tracker||slot.loading||slot.failed)return Promise.resolve();
  slot.loading=true;
  set(j,key,key==='face'?'Loading face tracking…':key==='body'?'Loading arm and hand tracking…':'Loading finger gestures…');
  const task=engineChain.then(async()=>{
   if(job!==j||!isWanted(key))return;
   const tracker=await (key==='face'?load():key==='body'?loadBody():loadHands());
   if(job!==j){tracker.close();return}
   slot.tracker=tracker;
   if(isWanted(key))set(j,key,key==='face'?'Look straight at the camera and relax your face.':key==='body'?'Step back so the camera sees your shoulders, elbows and hands.':'Show one of the four hand gestures to the camera.');
  });
  engineChain=task.catch(()=>{});
  return task.catch(()=>{
   if(job===j){slot.failed=true;set(j,key,key==='face'?'Face tracking could not load. Turn it off and on to retry.':key==='body'?'Arm and hand tracking could not load. Turn both off, then on to retry.':'Finger gestures could not load. Turn the option off and on to retry.')}
  }).finally(()=>{
   slot.loading=false;
   if(job===j&&isWanted(key)&&!slot.tracker&&!slot.failed)void ensure(j,key);
  });
 }
 function configure(options){
  const before=wanted;wanted={...wanted,...options};
  const j=job;
  if(!wanted.arms&&!wanted.hands)smooth.clear();
  if(!wanted.fingers)handHold.clear();
  if(!j?.ready)return;
  for(const [key,was] of [['face',before.face],['body',before.arms||before.hands],['gesture',before.fingers]]){
   if(!isWanted(key)){
    if(was){j[key].failed=false;set(j,key,'');if(key==='face'){j.face.target=null;j.face.gate.reset();j.face.seen=-Infinity}}
   }else if(!was){
    if(j[key].tracker){
     if(key==='face')recenter();
     else set(j,key,key==='body'?'Step back so the camera sees your shoulders, elbows and hands.':'Show one of the four hand gestures to the camera.');
    }
    void ensure(j,key);
   }
  }
 }
 const slot=()=>({next:0,seen:-Infinity,videoTime:-1,center:freshCenter(),count:0,target:null,tracker:null,gate:headGate()});
 async function start(){
  if(job)return;
  if(!supported()){update('off','Camera access is unavailable. Open the page directly in Safari or Chrome.','');return}
  const j=job={ready:false,face:slot(),body:slot(),gesture:slot(),lastModel:'gesture',readyAt:0};
  set(j,'face','Allow access to your front camera.');
  try{
   const s=await capture({audio:false,video:{facingMode:{ideal:'user'},width:{ideal:480},height:{ideal:360},frameRate:{ideal:24,max:30}}});
   if(job!==j){stopTracks(s);return}
   j.stream=s;
   for(const track of s.getVideoTracks())track.addEventListener('ended',()=>{if(job===j)stop('Camera disconnected.')});
   if(!s.getVideoTracks().some(t=>t.readyState==='live')){stop('Camera disconnected.');return}
   const video=j.video=createVideo();video.muted=true;video.playsInline=true;video.autoplay=true;video.srcObject=s;
   await video.play();
   if(job!==j)return;
   j.ready=true;j.faceMessage='';emit(j);
   // Start face first so enabling arm controls does not interrupt the known face mode.
   void ensure(j,'face');void ensure(j,'body');void ensure(j,'gesture');
  }catch(e){
   if(job!==j)return;
   stop(['NotAllowedError','SecurityError'].includes(e?.name)?'Camera access was denied. Allow it in your browser and try again.':
    e?.name==='NotFoundError'?'No camera was found.':'Could not start the camera. Try again.');
  }
 }
 function faceFrame(j,result,now){
  const f=faceMotion(result),s=j.face;
  if(f){
   s.seen=now;
   if(s.count<5){for(const k of centerKeys)s.center[k]+=f[k]/5;s.count++}
   if(s.count===5){
    s.target={...f,pitch:clamp(f.pitch-s.center.pitch,-.40,.40),
     yaw:clamp(f.yaw-s.center.yaw,-.64,.64),roll:clamp(f.roll-s.center.roll,-.43,.43),
     browL:clamp((f.browL-s.center.browL)*2.25,-1,1),browR:clamp((f.browR-s.center.browR)*2.25,-1,1)};
    const angles=s.gate.update(headKeys.map(k=>s.target[k]),now);
    headKeys.forEach((k,i)=>{s.target[k]=angles[i]});
    set(j,'face','Face tracking active.');
   }
  }else if(now-s.seen>260){
   if(s.count<5){s.center=freshCenter();s.count=0}
   set(j,'face','No face found. Look toward the front camera.');
  }
 }
 function frame(now){
  const dt=last?clamp((now-last)/1000,0,.09):1/60;last=now;
  const j=job;
  if(j?.ready&&now>=j.readyAt&&j.video.readyState>=2){
   const pivot=models.indexOf(j.lastModel)+1;
   const candidates=models.slice(pivot).concat(models.slice(0,pivot));
   const key=candidates.find(k=>isWanted(k)&&j[k].tracker&&now>=j[k].next&&j.video.currentTime!==j[k].videoTime);
   if(key){
    const s=j[key];s.videoTime=j.video.currentTime;j.lastModel=key;
    try{
     const t=performance.now();
     const result=key==='gesture'?s.tracker.recognizeForVideo(j.video,now):s.tracker.detectForVideo(j.video,now),cost=performance.now()-t;
     s.next=now+Math.max(key==='face'?53:key==='body'?83:100,cost*2.6);
     j.readyAt=now+Math.max(12,cost*2.2);
     if(key==='face')faceFrame(j,result,now);
     else if(key==='gesture'){
      const refs=now-(j.poseWristAt??-Infinity)<320?j.poseWrist:null;
      handHold.ingest(readGestures(result,refs),now);
      const active=handHold.read(now).filter(Boolean);
      set(j,'gesture',active.length?'Gesture: '+active.map(k=>gestureNames[k]).join(' / '):'Show one of the four hand gestures to the camera.');
     }else{
      j.poseWristAt=now;j.poseWrist=[result.landmarks?.[0]?.[15],result.landmarks?.[0]?.[16]];
      const resultPose=upperMeasurements(result);
      const visible=resultPose.some(p=>wanted.arms&&(p.upper||p.fore)||wanted.hands&&p.hand);
      if(visible){smooth.ingest(resultPose,now);s.seen=now;set(j,'body','Arm and hand tracking active.')}
      else if(now-s.seen>280)set(j,'body','Keep shoulders, elbows and hands in view.');
     }
    }catch{
     try{s.tracker.close()}catch{}
     s.tracker=null;s.failed=true;
     if(key==='body')smooth.clear();else if(key==='gesture')handHold.clear();else s.target=null;
     set(j,key,key==='face'?'Face tracking stopped. Turn it off and on to retry.':key==='body'?'Arm and hand tracking stopped. Turn both off, then on to retry.':'Finger gestures stopped. Turn the option off and on to retry.');
    }
   }
  }
  const face=j?.face,found=Boolean(wanted.face&&face?.target&&now-face.seen<360);
  lift+=((found?1:0)-lift)*(1-Math.exp(-dt*(found?14:11)));
  pose.mix=lift<.001?0:lift;
  for(const k of motionKeys){
   if(!found||k.startsWith('blink')){
    const goal=found?face.target[k]:0;
    pose[k]+=(goal-pose[k])*(1-Math.exp(-dt*(k.startsWith('blink')?50:12)));
   }else{
    pose[k]=settleAxis(pose[k],face.target[k],dt,headKeys.includes(k)?'head':k.startsWith('brow')?'brow':'mouth');
   }
  }
  smooth.step(now,dt,k=>Boolean(j?.ready&&j.body.tracker&&(k==='hand'?wanted.hands:wanted.arms)));
  pose.gestures=j?.gesture.tracker&&wanted.fingers?handHold.read(now):[null,null];
  return pose;
 }
 function recenter(){
  if(!job?.ready||!wanted.face)return;
  job.face.gate.reset();
  Object.assign(job.face,{count:0,center:freshCenter(),target:null,seen:-Infinity});
  set(job,'face','Look straight at the camera and relax your face.');
 }
 return {start,stop,frame,recenter,configure,busy:()=>Boolean(job),active:()=>Boolean(job?.ready)||pose.mix>.002||
  pose.body.some(p=>p.upper.weight>.002||p.fore.weight>.002||p.hand.weight>.002)};
}
