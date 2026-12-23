// Preview resource budgets. Export is deliberately independent of the mobile budget.
export function compact72(){
 return typeof matchMedia==='function'&&(matchMedia('(any-pointer:coarse)').matches||matchMedia('(max-width:760px)').matches);
}
export function buffer72(width,height,dpr,{compact=false,video=false,photo=false,gpu=true}={}){
 const longest=Math.max(1,width,height),pixels=Math.max(1,width*height);
 if(photo)return gpu?Math.min(2,dpr,1500/longest):Math.min(1,780/longest);
 if(video)return Math.min(gpu?Math.min(dpr,2):1,(gpu?720:540)/longest);
 if(!gpu)return compact?Math.min(1,520/longest):1;
 return compact?Math.min(dpr,1.45,840/longest,Math.sqrt(420000/pixels)):Math.min(dpr,2);
}
export function gameBuffer72(w,h,dpr,compact=compact72()){
 return Math.min(dpr,compact?1.12:1.35,(compact?720:1000)/Math.max(w,h));
}
export function disposeGame72(renderer,context,canvas){
 renderer.dispose?.();
 // The next session gets its own canvas rather than keeping a second GPU
 // context and its back buffers alive while the editor is visible.
 if(context&&compact72()){
  renderer.forceContextLoss?.();
  canvas.replaceWith(canvas.cloneNode(false));
 }
}
