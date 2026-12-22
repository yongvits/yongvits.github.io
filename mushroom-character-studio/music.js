import {styles,mixName,cleanMix} from './choreo.js?v=53.2';
// Low-frequency energy onsets, 100 Hz. Estimate pulse and first beat separately.
export function detect(audio){
 const x=audio.getChannelData(0),step=audio.sampleRate/100;
 const count=Math.min(12000,Math.floor(x.length/step)),on=new Float32Array(count);
 let f=0,prev=0,avg=0,total=0;
 for(let i=0;i<count;i++){
  let e=0;
  for(let j=Math.round(i*step);j<Math.round((i+1)*step);j++){f+=.035*(x[j]-f);e+=f*f}
  e=Math.sqrt(e/step);avg=.92*avg+.08*e;
  on[i]=Math.max(0,e-prev-.12*avg);prev=e;total+=on[i]*on[i]
 }
 if(total<.0001||count<350)return null;
 const corr=lag=>{
   let sum=0;for(let i=lag;i<count;i++)sum+=on[i]*on[i-lag];
   return sum/total
 };
 let score=0,best;
 for(let k=32;k<=90;k++){
   const s=(corr(k)+.55*corr(2*k)+.25*corr(3*k))*(1-.003*Math.abs(50-k));
   if(s>score){score=s;best=k}
 }
 if(score<.055)return null;
 let match=0,bpm,offset;
 for(let b=Math.round(6000/best)-3;b<=Math.round(6000/best)+3;b++){
  const bins=new Float32Array(100);
  for(let j=0;j<count;j++)bins[Math.round(j*b/60)%100]+=on[j];
  for(let i=0;i<100;i++){
   let s=0;for(let d=-4;d<=4;d++)s+=bins[(i+d+100)%100]*(5-Math.abs(d));
   if(s>match){match=s;bpm=b;offset=Math.round(i*600/b)}
  }
 }
 // Resolve half-tempo only when off-beat energy consistently matches the downbeat.
 if(bpm<=100){
   const pulses=new Float32Array(Math.ceil(count*bpm/3000)+2);
   for(let j=0;j<count;j++){
     const phase=(j-offset/10)*bpm/3000,idx=Math.round(phase);
     if(idx>=0&&Math.abs(phase-idx)<.1)pulses[idx]+=on[j]
   }
   let pairs=0,even=0;
   for(let j=0;j+1<pulses.length;j+=2)if(pulses[j]>0){
     pairs++;if(pulses[j+1]>.62*pulses[j])even++
   }
   if(pairs>=3&&even/pairs>.78){bpm*=2;offset=Math.round(offset%(60000/bpm))}
 }
 // Centre the plateau on the strongest onset near this grid, with zero
 // delay if the first attack straddles the start of the file.
 let sx=0,sy=0;
 for(let j=0;j<count;j++){
   const a=j*bpm*Math.PI/3000;
   sx+=Math.cos(a)*on[j];sy+=Math.sin(a)*on[j]
 }
 if(Math.hypot(sx,sy)>.0001){
   const period=60000/bpm;
   offset=Math.round(((Math.atan2(sy,sx)/(Math.PI*2)+1)%1)*period);
   if(offset>period-24||offset<12)offset=0
 }
 return {bpm,offset}
}
export function musicPanel($,get,commit,select,pause,seek){
 const audio=$('song53'),list=$('order53'),label=$('note53'),bpm=$('bpm53'),offset=$('offset53');
 const buttons=$('moves53');let url,ticket=0,active=false,old=-1;
 const config=()=>cleanMix(get().mix);
 const set=(data)=>{get().mix=cleanMix({...config(),...data});commit()};
 const btn=(parent,title,fn,alt=title)=>{
   const b=document.createElement('button');b.type='button';b.textContent=title;b.onclick=fn;
   b.setAttribute('aria-label',alt);parent.append(b);return b
 };
 for(const name of styles)btn(buttons,'+ '+name,()=>{
   const steps=config().steps;if(steps.length>=16){label.textContent='Maximum 16 parts';return}
   steps.push(name);set({steps})
 },'Append '+name);
 $('solo53').onclick=()=>set({steps:[$('pick53').value]});
 for(const s of styles)$('pick53').add(new Option(s,s));
 $('auto53').onclick=()=>set({steps:styles.concat(['Shuffle','Spin'])});
 $('play53').onclick=()=>select(mixName);
 bpm.onchange=()=>set({bpm:+bpm.value});
 $('spring53').onchange=e=>set({spring:+e.target.value});
 $('spring53').oninput=e=>$('bounce53').textContent=e.target.value+'%';
 $('file53').onchange=async e=>{
   const file=e.target.files[0];if(!file)return;
   const id=++ticket;pause();audio.pause();if(url)URL.revokeObjectURL(url);
   audio.src=url=URL.createObjectURL(file);audio.load();offset.value=0;
   label.textContent='Finding beat…';$('remove53').hidden=false;
   let ctx;
   try{
    ctx=new (window.AudioContext||window.webkitAudioContext)({sampleRate:22050});
    const result=detect(await ctx.decodeAudioData(await file.arrayBuffer()));
    if(id!==ticket)return;
    if(!result)throw Error();
    offset.value=result.offset;
    get().mix={...config(),bpm:result.bpm};
    label.textContent=file.name+' · '+result.bpm+' BPM · Tap Play mix';
   }catch{if(id!==ticket)return;label.textContent='Set BPM manually or choose another MP3.'}
   finally{ctx?.close().catch(()=>{})}
   commit();pause()
 };
 $('remove53').onclick=()=>{
   ticket++;pause();audio.pause();audio.removeAttribute('src');audio.load();URL.revokeObjectURL(url);url=null;
   $('file53').value='';offset.value=0;label.textContent='Audio stays on this device.';$('remove53').hidden=true
 };
 function render(name){
   active=name===mixName;
   const data=config();bpm.value=data.bpm;$('spring53').value=data.spring;$('spring53').oninput({target:$('spring53')});
   const steps=data.steps;const top=list.scrollTop;list.replaceChildren();old=-1;
   $('duration53').textContent=steps.length+' × 8 beats · '+(steps.length*480/data.bpm).toFixed(1)+' s';
   steps.forEach((s,i)=>{
     const row=document.createElement('div');list.append(row);
     const control=document.createElement('select');control.setAttribute('aria-label','Part '+(i+1));
     for(const id of styles)control.add(new Option(id,id));
     control.value=s;control.onchange=()=>{steps[i]=control.value;set({steps})};
     btn(row,String(i+1).padStart(2,'0'),()=>{if(!active)select(mixName);seek(i/steps.length)},'Go to part '+(i+1));
     row.append(control);
     for(const d of [-1,1])btn(row,d===1?'↓':'↑',()=>{
       [steps[i],steps[i+d]]=[steps[i+d],steps[i]];set({steps})
     },(d===1?'Move down ':'Move up ')+(i+1)).disabled=!steps[i+d];
     btn(row,'×',()=>{steps.splice(i,1);set({steps})},'Remove part '+(i+1)).disabled=steps.length===1
   });list.scrollTop=top
 }
 function mark(t,d){
   if(!active)return;
   const i=Math.min(list.children.length-1,Math.floor(t/d*list.children.length));
   if(old!==i){list.children[old]?.removeAttribute('data-now');list.children[i]?.setAttribute('data-now','');old=i}
   $('bar53').value=t/d;
 }
 $('bar53').oninput=e=>{const p=+e.target.value;pause();seek(p)};
 const delay=()=>Math.max(-1,Math.min(2,+offset.value/1000||0));
 function locate(t){
   if(url&&active&&audio.readyState>=1&&Number.isFinite(audio.duration))
     audio.currentTime=Math.max(0,Math.min(audio.duration-.01,t+(t?delay():0)));
 }
 function play(on){
   if(!active||!url||!on){audio.pause();return}
   audio.play().catch(()=>{if(active&&url)label.textContent='Audio paused. Tap Play mix or choose another MP3.'})
 }
 return {render,play,mark,locate,clock:()=>active&&url&&!audio.paused?Math.max(0,audio.currentTime-delay()):null}
}
