import {AnimationClip,NumberKeyframeTrack,QuaternionKeyframeTrack,VectorKeyframeTrack} from 'three';
const step=1000/24, maxTime=20;

function channels(rig){
  const head=rig.skeleton.getBoneByName('HeadBone')?.getObjectByName('Head assembly');
  const indexed=[...rig.skeleton.bones.map(n=>['rotation/'+n.name,n,'quaternion',4]),
    ...rig.skeleton.bones.map(n=>['translation/'+n.name,n,'position',3]),
    ...(head?.children??[]).filter(n=>n.isGroup||n.isMesh).flatMap((n,i)=>
      (n.morphTargetInfluences?.length??0)>0
      ?[['face/'+i+'/'+n.name+'/'+Object.keys(n.morphTargetDictionary).join(','),n,'morphTargetInfluences',n.morphTargetInfluences.length]]:[])];
  return indexed.map(([id,node,property,size])=>({id,node,property,size}));
}
export function motionTake(rig){
  const entries=channels(rig);
  const times=[],values=entries.map(()=>[]);
  let startAt=null,deadline=0,trackedCount=0;
  return {
    get frameCount(){return times.length},
    get duration(){return times.at(-1)||0},
    get trackedCount(){return trackedCount},
    frame(now,tracked){
      if(startAt===null){
        if(!tracked)return false;
        startAt=now;deadline=now;
      }
      if(now+1<deadline||now<=startAt+(times.at(-1)??-1)*1000||now-startAt>maxTime*1000)return false;
      deadline+=step*(1+Math.max(0,Math.floor((now+1-deadline)/step)));
      times.push((now-startAt)/1000);
      if(tracked)trackedCount++;
      for(let i=0;i<entries.length;i++){
        const {node,property,size}=entries[i], out=values[i], n=out.length;
        if(property==='morphTargetInfluences')for(let j=0;j<size;j++)out.push(node[property][j]||0);
        else{
          node[property].toArray(out,n);
          if(size===4&&n){
            let dot=0;for(let j=0;j<4;j++)dot+=out[n+j]*out[n-4+j];
            if(dot<0)for(let j=0;j<4;j++)out[n+j]*=-1;
          }
        }
      }
      return true;
    },
    clip(targetRig,label='Camera Motion'){
      if(times.length<2||!trackedCount)throw Error('No tracked motion in this take.');
      const targets=new Map(channels(targetRig).map(e=>[e.id,e]));
      const tracks=[];
      entries.forEach((e,i)=>{
        const target=targets.get(e.id);
        if(!target||target.size!==e.size)throw Error('Avatar rig changed during capture.');
        const {node,property,size}=target,out=values[i],first=out.slice(0,size);
        const type=size===4&&property==='quaternion'?QuaternionKeyframeTrack:property==='position'?VectorKeyframeTrack:NumberKeyframeTrack;
        if(property==='morphTargetInfluences')first.forEach((v,j)=>node[property][j]=v);
        else node[property].fromArray(first);
        // Keep extra keys only on moving channels. Static channels still describe
        // the initial pose in the exported nodes, including legs and facial shape.
        if(out.some((v,j)=>Math.abs(v-first[j%size])>.0001))
          tracks.push(new type(node.uuid+'.'+property,times,out));
      });
      if(!tracks.length)throw Error('No movement found. Try turning your head or raising a hand.');
      return new AnimationClip(label,times.at(-1),tracks);
    }
  };
}

export function recordMotion({current,ready,videoBusy,snapshot,exportTake}){
  const view=document.createElement('div');
  view.className='motion-recorder';
  view.innerHTML='<strong>Save motion as keyframes</strong><p>Use Start camera, then record up to 20 seconds. Exports the avatar and its motion, not video or audio. Finger poses are preview only.</p><div class="actions"><button type="button" data-start>Record Motion</button><a data-save download hidden>Download Motion GLB</a></div><p data-status role="status"></p>';
  const button=view.querySelector('[data-start]'),save=view.querySelector('[data-save]'),status=view.querySelector('[data-status]');
  let take=null,busy=false,url=null,timer=0;
  async function stop(){
    if(!take)return;
    const last=take;take=null;
    clearTimeout(timer);
    button.textContent='Record Motion';
    if(last.data.trackedCount<3||last.data.duration<.25){
      status.textContent='No usable take yet. Wait until tracking responds, then record again.';
      return;
    }
    busy=true;button.disabled=true;status.textContent='Building Motion GLB…';
    try{
      const data=await exportTake(last.data,last.snapshot);
      const next=URL.createObjectURL(new Blob([data],{type:'model/gltf-binary'}));
      if(url)URL.revokeObjectURL(url);
      url=next;save.href=url;
      save.download='mushroom-motion-'+new Date().toISOString().slice(0,19).replace(/:/g,'-')+'.glb';
      save.hidden=false;
      status.textContent='Motion GLB ready · '+last.data.duration.toFixed(1)+' s';
    }catch(e){
      status.textContent=e.message.startsWith('No movement')?e.message:'Could not build the Motion GLB. Please try again.';
      console.error(e);
    }finally{busy=false;button.disabled=false}
  }
  button.onclick=()=>{
    if(take){void stop();return}
    if(busy)return;
    if(videoBusy()){status.textContent='Stop recording video first.';return}
    if(!ready()){status.textContent='Start camera and enable head, face, arms or wrists first.';return}
    const rig=current();
    if(!rig)return;
    take={rig,data:motionTake(rig),snapshot:snapshot(),lastReport:-1};
    button.textContent='Stop Motion';
    status.textContent='Waiting for camera tracking…';
    timer=setTimeout(stop,maxTime*1000);
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)void stop()});
  return {
    view, stop, busy:()=>Boolean(take||busy), active:()=>Boolean(take),
    frame(rig,tracked){
      if(!take||take.rig!==rig)return;
      if(take.data.frame(performance.now(),tracked)){
        const sec=Math.floor(take.data.duration);
        if(sec!==take.lastReport){take.lastReport=sec;status.textContent='Recording motion · '+sec+' / '+maxTime+' s'}
      }
    }
  };
}
