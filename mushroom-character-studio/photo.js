import {portraitStyle} from './photo-style.js?v=studio21';
import {fitPortrait} from './photo-fit.js?v=studio21';
const checks={"vision.mjs": "3252b10e0fd26c4095e4b6ee545c1c898120b3a3813388ecd4876abe6f1399a9", "vision_wasm_nosimd_internal.js": "927def7b465c51b86e4b3060f93646aca4e27121f4b8fc0483786e407ea9cf1f", "vision_wasm_nosimd_internal.wasm": "3821ea9b1f7fb8c549ef2a064ef5c85750bf375c545a49fd6eea0df44a95f1f4", "face.task": "64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff"};
async function resources(){
 const cdn='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/';
 const files={};
 await Promise.all(Object.keys(checks).map(async name=>{
 const url=name==='face.task'?'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task':cdn+(name==='vision.mjs'?'vision_bundle.mjs':'wasm/'+name);
 const response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer'});
 const bytes=await response.arrayBuffer();
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
 if(!response.ok||digest!==checks[name])throw Error('Model download failed');
 files[name]=bytes;
 }));
 const blob=name=>URL.createObjectURL(new Blob([files[name]],{type:name.endsWith('wasm')?'application/wasm':'text/javascript'}));
 const {FaceLandmarker}=await import(blob('vision.mjs'));
 return FaceLandmarker.createFromOptions({wasmLoaderPath:blob('vision_wasm_nosimd_internal.js'),wasmBinaryPath:blob('vision_wasm_nosimd_internal.wasm')},{baseOptions:{modelAssetBuffer:new Uint8Array(files['face.task'])},numFaces:2});
}
let detector;
export async function match(file){
 const image=await createImageBitmap(file);
 const canvas=document.createElement('canvas'),scale=Math.min(1,1024/Math.max(image.width,image.height));
 const w=canvas.width=image.width*scale,h=canvas.height=image.height*scale;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 ctx.drawImage(image,0,0,w,h);image.close();
 detector??=resources().catch(error=>{detector=undefined;throw error});
 const faces=(await detector).detect(canvas).faceLandmarks;
 if(faces.length!==1)throw Error('Choose a clear front photo of one person.');
 const points=faces[0];
 const fit=fitPortrait(points,w,h);
 const pixels=(x,y,r)=>{
   const side=2*r+1;
   const left=Math.max(0,Math.min(w-side,Math.round(x*w)-r));
   const top=Math.max(0,Math.min(h-side,Math.round(y*h)-r));
   return ctx.getImageData(left,top,side,side).data;
 };
 const color=samples=>{
   const rgb=[[],[],[]];
   for(const data of samples)for(let i=0;i<data.length;i+=4){
     for(let channel=0;channel<3;channel++)rgb[channel].push(data[i+channel]);
   }
   return '#'+rgb.map(values=>values.sort((a,b)=>a-b)[Math.floor(values.length/2)].toString(16).padStart(2,'0')).join('');
 };
 const skin=[50,101,280,330,205,425].map(i=>pixels(points[i].x,points[i].y,3));
 const iris=[];
 for(const center of [468,473]){
   for(let i=1;i<=4;i++){
     const a=points[center],b=points[center+i];
     iris.push(pixels(a.x+.68*(b.x-a.x),a.y+.68*(b.y-a.y),0));
   }
 }
 const skinTone=color(skin);
 return {...fit,...portraitStyle(points,w,h,ctx,skinTone),skin:skinTone,iris:color(iris)};
}
