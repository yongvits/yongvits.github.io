// No frame leaves the browser; only the pinned MediaPipe SDK/model are downloaded.
const sdk='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
const model='https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const unit=x=>clamp(x,0,1);
const centerKeys=['pitch','yaw','roll','browL','browR'];
const motionKeys=[...centerKeys,'blinkL','blinkR','jaw','round','smile','wide'];
const freshCenter=()=>({pitch:0,yaw:0,roll:0,browL:0,browR:0});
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
 createVideo=()=>document.createElement('video'),load=loadTracker,update=()=>{}
}={}){
 let job=null,lift=0,last=0;
 const pose={...Object.fromEntries(motionKeys.map(k=>[k,0])),mix:0};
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
  const j=job={next:0,seen:-Infinity,videoTime:-1,center:freshCenter(),count:0,ready:false,target:null};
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
   j.ready=true;set(j,'Look straight at the camera and relax your face.');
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
      for(const k of centerKeys)j.center[k]+=f[k]/5;
      j.count++;
     }
     if(j.count===5){
      j.target={pitch:clamp(f.pitch-j.center.pitch,-.40,.40),yaw:clamp(f.yaw-j.center.yaw,-.64,.64),roll:clamp(f.roll-j.center.roll,-.43,.43),
       browL:clamp((f.browL-j.center.browL)*2.25,-1,1),browR:clamp((f.browR-j.center.browR)*2.25,-1,1),
       blinkL:f.blinkL,blinkR:f.blinkR,jaw:f.jaw,round:f.round,smile:f.smile,wide:f.wide};
      set(j,'Tracking. Try winking, lifting your brows, or moving your mouth.');
     }
    }else if(now-j.seen>220){
     if(j.count<5){j.center=freshCenter();j.count=0}
     set(j,'No face found. Look toward the front camera.');
    }
   }catch{stop('Face tracking stopped. Try starting the camera again.')}
  }
  const found=Boolean(job===j&&j?.target&&now-j.seen<240);
  lift+=((found?1:0)-lift)*(1-Math.exp(-dt*(found?14:11)));
  pose.mix=lift<.001?0:lift;
  for(const k of motionKeys){
   const goal=found?j.target[k]:0;
   pose[k]+=(goal-pose[k])*(1-Math.exp(-dt*(k.startsWith('blink')?50:k==='jaw'||k==='round'?27:17)));
  }
  return pose;
 }
 function recenter(){
  if(!job?.ready)return;
  job.count=0;job.center=freshCenter();job.target=null;
  set(job,'Look straight at the camera and relax your face.');
 }
 return {start,stop,frame,recenter,busy:()=>Boolean(job),active:()=>Boolean(job?.ready)||pose.mix>.002};
}
