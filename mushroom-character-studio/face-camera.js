// No frame leaves the browser; only the pinned MediaPipe SDK/model are downloaded.
const sdk='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
const model='https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
let engineChain=Promise.resolve();
async function loadTracker(){
 const {FaceLandmarker,FilesetResolver}=await import(sdk+'/vision_bundle.mjs');
 const vision=await FilesetResolver.forVisionTasks(sdk+'/wasm');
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
 return {pitch,yaw:-yaw,roll:-roll,blink:clamp(((score('eyeBlinkLeft')+score('eyeBlinkRight'))*.5-.13)/.53,0,1)};
}
export function faceCamera({
 capture=constraints=>navigator.mediaDevices.getUserMedia(constraints),
 supported=()=>Boolean(navigator.mediaDevices?.getUserMedia),
 createVideo=()=>document.createElement('video'),load=loadTracker,update=()=>{}
}={}){
 let job=null,lift=0,last=0;
 const pose={pitch:0,yaw:0,roll:0,blink:0,mix:0};
 const stopTracks=s=>{for(const track of s?.getTracks()||[])track.stop()};
 const set=(j,message)=>{if(job===j&&j.message!==message){j.message=message;update(j.ready?'on':'waiting',message)}};
 function stop(message='Camera off.'){
  const j=job;job=null;
  if(j){
   stopTracks(j.stream);
   if(j.video){j.video.pause();j.video.srcObject=null}
   try{j.tracker?.close()}catch{}
  }
  update('off',message);
 }
 async function start(){
  if(job)return;
  if(!supported()){update('off','Camera access is unavailable. Try opening this page directly in Safari or Chrome.');return}
  const j=job={next:0,seen:-Infinity,videoTime:-1,center:{pitch:0,yaw:0,roll:0},count:0,ready:false,target:null};
  set(j,'Allow access to your front camera.');
  let stage='camera';
  try{
   const s=await capture({audio:false,video:{facingMode:{ideal:'user'},width:{ideal:480},height:{ideal:360},frameRate:{ideal:24,max:30}}});
   if(job!==j){stopTracks(s);return}
   j.stream=s;
   for(const track of s.getVideoTracks())track.addEventListener('ended',()=>{if(job===j)stop('Camera disconnected.')});
   if(!s.getVideoTracks().some(t=>t.readyState==='live')){stop('Camera disconnected.');return}
   const video=j.video=createVideo();video.muted=true;video.playsInline=true;video.autoplay=true;video.srcObject=s;
   await video.play();
   if(job!==j)return;
   stage='tracker';
   set(j,'Loading face tracking. First use may take a moment.');
   const task=engineChain.then(async()=>{
    if(job!==j)return;
    const tracker=await load();
    if(job!==j){tracker.close();return}
    j.tracker=tracker;
   });
   engineChain=task.catch(()=>{});
   await task;
   if(job!==j)return;
   j.ready=true;set(j,'Look straight at the camera to center.');
  }catch(e){
   if(job!==j)return;
   stop(stage==='tracker'?'Could not load face tracking. Check your connection and try again.':
    ['NotAllowedError','SecurityError'].includes(e?.name)?'Camera access was denied. Allow it in your browser and try again.':
    e?.name==='NotFoundError'?'No camera was found.':'Could not start the camera. Try again.');
  }
 }
 function frame(now){
  const dt=last?clamp((now-last)/1000,0,.09):1/60;last=now;
  const j=job;
  if(j?.ready&&now>=j.next&&j.video.readyState>=2&&j.video.currentTime!==j.videoTime){
   j.videoTime=j.video.currentTime;
   try{
    const t=performance.now();
    const f=faceMotion(j.tracker.detectForVideo(j.video,now));
    // Do not run inference on every draw. Slow devices give rendering more time.
    j.next=now+Math.max(55,(performance.now()-t)*3);
    if(f){
     j.seen=now;
     if(j.count<5){
      for(const k of ['pitch','yaw','roll'])j.center[k]+=f[k]/5;
      j.count++;
     }
     if(j.count===5){
      j.target={pitch:clamp(f.pitch-j.center.pitch,-.40,.40),yaw:clamp(f.yaw-j.center.yaw,-.64,.64),roll:clamp(f.roll-j.center.roll,-.43,.43),blink:f.blink};
      set(j,'Tracking. Turn or tilt your head, or blink.');
     }
    }else if(now-j.seen>220){
     if(j.count<5){j.center={pitch:0,yaw:0,roll:0};j.count=0}
     set(j,'No face found. Look toward the front camera.');
    }
   }catch{stop('Face tracking stopped. Try starting the camera again.')}
  }
  const found=Boolean(job===j&&j?.target&&now-j.seen<240);
  lift+=((found?1:0)-lift)*(1-Math.exp(-dt*(found?14:11)));
  pose.mix=lift<.001?0:lift;
  for(const k of ['pitch','yaw','roll','blink']){
   const goal=found?j.target[k]:0;
   pose[k]+=(goal-pose[k])*(1-Math.exp(-dt*(k==='blink'?42:17)));
  }
  return pose;
 }
 function recenter(){
  if(!job?.ready)return;
  job.count=0;job.center={pitch:0,yaw:0,roll:0};job.target=null;
  set(job,'Look straight at the camera to center.');
 }
 return {start,stop,frame,recenter,busy:()=>Boolean(job),active:()=>Boolean(job?.ready)||pose.mix>.002};
}
