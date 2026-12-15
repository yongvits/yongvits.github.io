// Local microphone analysis; no output routing, recording, storage or transfer.
export function microphone({
 capture=constraints=>navigator.mediaDevices.getUserMedia(constraints),
 context=()=>new (window.AudioContext||window.webkitAudioContext)(),
 supported=()=>Boolean(navigator.mediaDevices?.getUserMedia&&(window.AudioContext||window.webkitAudioContext)),
 update=()=>{}
}={}){
 let session=null;
 const dispose=job=>{
  if(!job)return;
  for(const track of job.stream?.getTracks()||[])track.stop();
  job.source?.disconnect();
  job.analyser?.disconnect();
  if(job.ctx&&job.ctx.state!=='closed')Promise.resolve(job.ctx.close()).catch(()=>{});
 };
 function stop(message='Microphone off.'){
  const job=session;session=null;current.samples=null;current.rms=0;dispose(job);
  update('off',message);
 }
 async function start(){
  if(session)return;
  if(!supported()){update('off','Microphone access is unavailable in this browser.');return}
  const job=session={};
  update('waiting','Allow microphone access in your browser.');
  try{
   job.ctx=context();
   // Request both from the button gesture, including on iPhone Safari.
   const resumed=job.ctx.resume().then(()=>true,()=>false);
   job.stream=await capture({audio:{echoCancellation:true,noiseSuppression:true},video:false});
   if(session!==job){dispose(job);return}
   job.source=job.ctx.createMediaStreamSource(job.stream);
   job.analyser=job.ctx.createAnalyser();job.analyser.fftSize=job.ctx.sampleRate>64000?4096:2048;
   job.samples=new Float32Array(job.analyser.fftSize);
   job.source.connect(job.analyser);
   for(const track of job.stream.getAudioTracks())track.addEventListener('ended',()=>{
    if(session===job)stop('Microphone disconnected.');
   });
   if(!await resumed)throw new Error('Audio context did not start');
   if(session!==job)return;
   if(!job.stream.getAudioTracks().some(t=>t.readyState==='live')){stop('Microphone disconnected.');return}
   job.ready=true;
   update('on','Listening. Speak to move the mouth.');
  }catch(e){
   if(session!==job){dispose(job);return}
   stop(e?.name==='NotAllowedError'||e?.name==='SecurityError'
    ?'Microphone access was denied. Allow it in site settings, then try again.'
    :e?.name==='NotFoundError'?'No microphone was found.'
    :'Could not start the microphone. Try again.');
  }
 }
 const current={rms:0,samples:null,sampleRate:0};
 function frame(){
  if(!session?.ready)return null;
  const {analyser,samples}=session;
  analyser.getFloatTimeDomainData(samples);
  let energy=0;
  for(const x of samples)energy+=x*x;
  current.rms=Math.sqrt(energy/samples.length);
  current.samples=samples;current.sampleRate=session.ctx.sampleRate;
  return current;
 }
 return {start,stop,busy:()=>Boolean(session),active:()=>Boolean(session?.ready),frame};
}
