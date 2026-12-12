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
 detector??=await resources();
 const faces=detector.detect(canvas).faceLandmarks;
 if(faces.length!==1)throw Error('Choose a clear front photo of one person.');
 const p=faces[0],dist=(a,b)=>Math.hypot((p[a].x-p[b].x)*w,(p[a].y-p[b].y)*h);
 const width=dist(234,454),height=dist(10,152),ratio=width/height;
 const value=x=>Math.round(Math.min(100,Math.max(0,x)));
 const sample=(a,b=a,dy=0,r=2)=>{
 const x=Math.round((p[a].x+p[b].x)*w/2),y=Math.round((p[a].y+p[b].y)*h/2+dy);
 const d=ctx.getImageData(Math.max(0,Math.min(w-2*r,x-r)),Math.max(0,Math.min(h-2*r,y-r)),2*r,2*r).data;
 return [0,1,2].map(k=>d.filter((_,i)=>i%4===k).sort()[2*r*r]);
 };
 const hex=c=>'#'+c.map(x=>x.toString(16).padStart(2,'0')).join('');
 const eyes=dist(33,133),jaw=dist(172,397)/width;
 const hair=sample(10,10,-height*.085,4),skin=sample(50,101,0,4);
 const result={face:ratio>.91?'wide':ratio>.83?'round':ratio<.69?'long':jaw<.71?'heart':'oval',
 jaw:value((jaw-.59)*260),eyeShape:dist(159,145)/eyes>.38?'round':dist(159,145)/eyes<.23?'narrow':'almond',
 eyes:value(50+(eyes/width-.21)*580),spacing:value(50+(dist(133,362)/width-.24)*370),
 eyeY:value(50+((p[10].y+p[152].y)/2-p[33].y)*h/height*250),
 browGap:value(50+(dist(107,336)/width-.2)*300),browY:value(50+(dist(105,159)/height-.1)*500),
 mouthWidth:value(50+(dist(61,291)/width-.37)*300),mouth:dist(13,14)/height>.045?'grin':p[61].y<p[13].y?'smile':'neutral',
 noseType:dist(98,327)/width>.26?'flat':'button',skin:hex(skin),iris:hex(sample(468)),browColor:hex(sample(105,52))};
 if(p[10].y*h>height*.1&&Math.max(...hair)<240)result.hairColor=hex(hair);
 return result;
}
