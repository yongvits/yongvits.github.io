import * as THREE from 'three';
import type {FaceLandmarker} from '@mediapipe/tasks-vision';
type Scores=Record<string,number>;
const clamp=(x:number,min=0,max=1)=>Math.max(min,Math.min(max,x));
const get=(s:Scores,k:string)=>clamp(s[k]||0);
const average=(s:Scores,l:string,r:string)=>(get(s,l)+get(s,r))/2;
export function mirrorScoreSides(s:Scores):Scores{
 return Object.fromEntries(Object.entries(s).map(([k,v])=>[k.endsWith('Left')?k.slice(0,-4)+'Right':k.endsWith('Right')?k.slice(0,-5)+'Left':k,v]));
}
export function mirrorHeadRotation(q:THREE.Quaternion){return new THREE.Quaternion(q.x,-q.y,-q.z,q.w).normalize()}
export function decodeFaceMatrix(a:number[]){
 if(a.length!==16||!a.every(Number.isFinite))return null;
 const m=new THREE.Matrix4().fromArray(a);
 // The SDK affine matrix has last row [0,0,0,1]. Correct row-major
 // producers as well as column-major without assuming a device layout.
 if(Math.abs(a[3])+Math.abs(a[7])+Math.abs(a[11])>1e-4&&Math.abs(a[12])+Math.abs(a[13])+Math.abs(a[14])<1e-4)m.transpose();
 return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(m)).normalize();
}
export function mapTrackingScores(s:Scores,mirror=false):Scores{
 if(mirror)s=mirrorScoreSides(s);
 const w:Scores={};
 for(const name of ['eyeBlinkLeft','eyeBlinkRight','eyeWideLeft','eyeWideRight','eyeSquintLeft','eyeSquintRight','browDownLeft','browDownRight','browOuterUpLeft','browOuterUpRight','jawOpen','mouthPucker','mouthFunnel','mouthClose','mouthLeft','noseSneerLeft','noseSneerRight'])w[name]=get(s,name);
 w.eyeBlinkLeft=clamp(w.eyeBlinkLeft*1.2);w.eyeBlinkRight=clamp(w.eyeBlinkRight*1.2);
 w.eyeWideLeft*=1-w.eyeBlinkLeft;w.eyeWideRight*=1-w.eyeBlinkRight;
 w.browInnerUpLeft=w.browInnerUpRight=get(s,'browInnerUp');
 for(const side of ['Left','Right'])w['browUp'+side]=clamp(w['browOuterUp'+side]*.4+get(s,'browInnerUp')*.4);
 for(const k of ['mouthSmile','mouthFrown','mouthLowerDown','mouthUpperUp','mouthPress','mouthStretch','mouthDimple','mouthRollOut'])w[k]=average(s,k+'Left',k+'Right');
 w.mouthRollOut=average(s,'mouthRollLower','mouthRollUpper');
 w.noseCompress=average(s,'noseSneerLeft','noseSneerRight')*.25;
 w.mouthClose*=1-w.jawOpen*.7;
 w.jawOpen*=.76;w.mouthFunnel*=.65;w.mouthPucker*=.75;w.mouthStretch*=.80;
 return w;
}
export async function loadTracker(){
 const {FilesetResolver,FaceLandmarker}=await import('@mediapipe/tasks-vision');
 const pages=location.hostname.endsWith('.github.io');
 const files=await FilesetResolver.forVisionTasks(pages?'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.1.1/wasm':'./face-tracker/wasm');
 const create=(delegate:'CPU'|'GPU')=>FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:pages?'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task':'./face-tracker/face_landmarker.task',delegate},runningMode:'VIDEO',numFaces:1,minFaceDetectionConfidence:.5,minFacePresenceConfidence:.5,minTrackingConfidence:.5,outputFaceBlendshapes:true,outputFacialTransformationMatrixes:true});
 try{return await create('GPU')}catch{return await create('CPU')}
}
export type TrackingFrame={weights:Scores,rotation:THREE.Quaternion|null,found:boolean};
export class LiveFaceTracker{
 private model:FaceLandmarker|null=null;private media:MediaStream|null=null;private run=0;private raf=0;private last=0;private videoTime=-1;private lastStatus=-1;private neutral:THREE.Quaternion|null=null;private smoothed:Scores={};private rot=new THREE.Quaternion();
 active=false;mirror=true;
 calibrate(){this.neutral=null;this.rot.identity()}
 async start(video:HTMLVideoElement,onFrame:(frame:TrackingFrame)=>void,status:(s:string)=>void){
  this.stop();const session=++this.run;this.active=true;this.smoothed={};this.calibrate();this.last=0;this.videoTime=-1;this.lastStatus=-1;
  if(!navigator.mediaDevices?.getUserMedia){this.stop();throw Error('Camera is not available in this browser. Use Safari or Chrome with HTTPS.')}
  let stream:MediaStream|null=null;
  try{status('Waiting for camera permission…');stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480},frameRate:{ideal:24,max:30}},audio:false});
   if(session!==this.run){stream.getTracks().forEach(t=>t.stop());return}
   this.media=stream;video.srcObject=stream;await video.play();status('Loading local Face Landmarker…');const model=await loadTracker();if(session!==this.run){model.close();return}this.model=model;
   status('Camera ready · look straight for neutral calibration');
   const loop=(now:number)=>{if(session!==this.run||!this.model)return;this.raf=requestAnimationFrame(loop);if(now-this.last<48||video.readyState<2||video.currentTime===this.videoTime)return;
    this.last=now;this.videoTime=video.currentTime;
    try{const r=this.model.detectForVideo(video,now),categories=r.faceBlendshapes[0]?.categories,found=!!categories?.length;
      const incoming=found?mapTrackingScores(Object.fromEntries(categories!.map(c=>[c.categoryName,c.score])),this.mirror):{};
      for(const k of new Set([...Object.keys(this.smoothed),...Object.keys(incoming)])){const target=incoming[k]||0,amount=k.startsWith('eyeBlink')?.72:.48;this.smoothed[k]=(this.smoothed[k]||0)*(1-amount)+target*amount;}
      const matrix=r.facialTransformationMatrixes[0]?.data;let q:THREE.Quaternion|null=null;
      if(found&&matrix?.length===16){
        const world=decodeFaceMatrix(Array.from(matrix));
        if(world&&[world.x,world.y,world.z,world.w].every(Number.isFinite)){
         if(!this.neutral){this.neutral=world.clone();this.rot.identity()}
         const raw=world.clone().multiply(this.neutral.clone().invert()).normalize(),relative=this.mirror?mirrorHeadRotation(raw):raw,e=new THREE.Euler().setFromQuaternion(relative,'YXZ');
         e.set(clamp(e.x,-.45,.45),clamp(e.y,-.65,.65),clamp(e.z,-.38,.38),'YXZ');this.rot.slerp(new THREE.Quaternion().setFromEuler(e),.30);q=this.rot.clone();
        }
      }
      if(!found){this.rot.slerp(new THREE.Quaternion(),.2);q=this.rot.clone()}
      onFrame({weights:{...this.smoothed},rotation:q,found});if(now-this.lastStatus>350){status(found?'Tracking · '+r.faceLandmarks[0]?.length+' landmarks · local only':'No face detected · return to camera');this.lastStatus=now}
    }catch(e){status('Tracking stopped: '+(e as Error).message);this.stop();onFrame({weights:{},rotation:null,found:false})}
   };this.raf=requestAnimationFrame(loop)
  }catch(e){if(session===this.run)this.stop();else stream?.getTracks().forEach(t=>t.stop());throw e}
 }
 stop(){this.run++;this.active=false;cancelAnimationFrame(this.raf);this.raf=0;this.media?.getTracks().forEach(t=>t.stop());this.media=null;this.model?.close();this.model=null}
}
