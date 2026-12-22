// Capture across surfaces, including pointers captured by the drawing pad and OrbitControls.
export function historyTaps(step,root=document){
 const touches=new Map();
 let start=0,peak=0,rejected=false,ended=false,blockUntil=-1,range=false;
 const on=(name,fn)=>root.addEventListener(name,fn,{capture:true,passive:false});
 const multi=()=>peak>=2&&touches.size>0;
 function motion(e){
   const p=touches.get(e.pointerId);
   if(p&&Math.hypot(e.clientX-p.x,e.clientY-p.y)>10)rejected=true;
 }
 on('pointerdown',e=>{
   if(e.pointerType!=='touch'){blockUntil=-1;return}
   if(!touches.size){
     start=e.timeStamp;peak=0;ended=rejected=false;blockUntil=-1;
     range=e.target.type==='range';
   }
   if(ended||e.timeStamp-start>220)rejected=true;
   touches.set(e.pointerId,{x:e.clientX,y:e.clientY,target:e.target});
   peak=Math.max(peak,touches.size);
   if(!multi())return;
   for(const p of touches.values())p.target.cancelInk?.();
   if(e.target.tagName!=='CANVAS'||e.target.cancelInk){
     e.preventDefault();e.stopPropagation();
   }
 });
 on('pointermove',motion);
 function finish(e){
   if(!touches.has(e.pointerId))return;
   motion(e);ended=true;
   if(e.type==='pointercancel')rejected=true;
   if(multi()){
     blockUntil=e.timeStamp+450;
     if(e.cancelable)e.preventDefault();
   }
   touches.delete(e.pointerId);
   if(touches.size||peak<2)return;
   const valid=!rejected&&e.timeStamp-start<=420&&peak<=3;
   const restore=range,delta=peak===2?-1:1;
   setTimeout(()=>{if(valid)step(delta,restore);else if(restore)step(0,true)},0);
 }
 on('pointerup',finish);on('pointercancel',finish);
 on('click',e=>{
   if(e.detail&&e.timeStamp<=blockUntil){e.preventDefault();e.stopImmediatePropagation()}
 });
 on('touchend',e=>{if(e.cancelable&&e.timeStamp<=blockUntil)e.preventDefault()});
 on('visibilitychange',()=>{if(root.hidden){touches.clear();peak=0}});
 return ()=>multi()||performance.now()<blockUntil;
}
