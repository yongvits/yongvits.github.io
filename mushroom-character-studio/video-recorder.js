const formats=['video/mp4;codecs=avc1.42001f','video/mp4','video/webm;codecs=vp8','video/webm'];
const maxMs=30000;
const fps=24;

export function avatarRecorder(source,draw){
  const get=id=>document.getElementById(id);
  const start=get('recordAvatar'),review=get('reviewAvatar'),status=get('avatarVideoStatus');
  const dialog=get('avatarVideoDialog'),preview=get('avatarVideoPreview');
  const save=get('avatarVideoSave'),share=get('avatarVideoShare'),info=get('avatarVideoInfo');
  let take=null,file=null,url=null;
  const output=document.createElement('canvas');
  let ctx;
  const supported=typeof MediaRecorder==='function'&&typeof output.captureStream==='function';
  if(!supported){
    start.onclick=()=>{status.textContent='Video recording is unavailable in this browser.'};
    return {active:()=>false,frame:()=>{}};
  }
  const stopTracks=t=>t.stream?.getTracks().forEach(track=>track.stop());
  function open(){
    info.textContent='';
    if(file&&!dialog.open)dialog.showModal();
  }
  review.onclick=open;
  dialog.addEventListener('close',()=>preview.pause());
  share.onclick=async()=>{
    try{await navigator.share({files:[file]})}
    catch(error){if(error.name!=='AbortError')info.textContent='Sharing unavailable. Use Download instead.'}
  };
  function frame(now=performance.now()){
    if(!take||take.stopping||now-take.last<1000/fps-1)return;
    take.last=now;
    const {width:w,height:h}=output;
    const sw=source.width,sh=source.height;
    if(!sw||!sh)return;
    const scale=Math.min(w/sw,h/sh);
    ctx.fillStyle='#f1efdf';
    ctx.fillRect(0,0,w,h);
    ctx.drawImage(source,(w-sw*scale)/2,(h-sh*scale)/2,sw*scale,sh*scale);
  }
  function finish(t,message,blob){
    if(take!==t)return;
    take=null;
    clearTimeout(t.limit);
    clearTimeout(t.finishLimit);
    stopTracks(t);
    start.disabled=false;
    start.textContent='● Record';
    start.setAttribute('aria-pressed','false');
    if(!blob?.size){status.textContent=message||'No video saved. Try a longer take.';return}
    const type=blob.type;
    const ext=type.startsWith('video/mp4')?'mp4':'webm';
    const name='mushroom-character-'+new Date().toISOString().slice(0,19).replace(/:/g,'-')+'.'+ext;
    if(url)URL.revokeObjectURL(url);
    file=new File([blob],name,{type});
    url=URL.createObjectURL(file);
    preview.src=url;
    save.href=url;
    save.download=name;
    try{share.hidden=!(navigator.share&&navigator.canShare?.({files:[file]}))}catch{share.hidden=true}
    review.hidden=false;
    status.textContent='Clip ready.';
    if(!document.hidden)open();
  }
  function stop(){
    const t=take;
    if(!t||t.stopping)return;
    t.stopping=true;
    start.textContent='Saving…';
    start.disabled=true;
    status.textContent='Preparing video…';
    t.finishLimit=setTimeout(()=>finish(t,'Could not finish recording. Please try again.'),5000);
    try{t.recorder.stop()}catch{finish(t,'Could not finish recording. Please try again.')}
  }
  start.onclick=()=>{
    if(take){stop();return}
    if(!source.width||!source.height){status.textContent='Wait for the character to load.';return}
    const t={last:-Infinity,stopping:false};
    take=t;
    try{
      const factor=Math.min(1,720/Math.max(source.width,source.height));
      const even=n=>Math.max(2,2*Math.floor(n*factor/2));
      output.width=even(source.width);
      output.height=even(source.height);
      ctx=output.getContext('2d',{alpha:false});
      if(!ctx)throw Error('No canvas context');
      draw();
      t.stream=output.captureStream(fps);
      const options=typeof MediaRecorder.isTypeSupported==='function'
        ? formats.filter(type=>MediaRecorder.isTypeSupported(type)) : [];
      for(const mimeType of [...options,'']){
        try{t.recorder=new MediaRecorder(t.stream,mimeType?{mimeType,videoBitsPerSecond:2200000}:undefined);break}catch{}
      }
      if(!t.recorder)throw Error('No recording format');
      const chunks=[];
      t.recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
      t.recorder.onerror=()=>finish(t,'Recording failed in this browser. Please try again.');
      t.recorder.onstop=()=>{
        const mime=chunks.find(c=>c.type)?.type||t.recorder.mimeType;
        finish(t,null,mime?new Blob(chunks,{type:mime}):null);
      };
      t.recorder.start();
      t.last=-Infinity;
      draw();
      start.disabled=false;
      start.textContent='■ Stop';
      start.setAttribute('aria-pressed','true');
      status.textContent='Recording video · 30s max';
      t.limit=setTimeout(stop,maxMs);
    }catch{finish(t,'Could not start recording in this browser.')}
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  return {active:()=>Boolean(take&&!take.stopping&&performance.now()-take.last>=1000/fps-1),frame};
}
