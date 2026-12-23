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
 // Game canvas can use a larger bounded buffer than the editor. Keep one
 // 30fps active renderer, cap total pixels as well as the longest edge.
 const tablet=compact&&Math.min(w,h)>=650;
 const edge=compact?(tablet?1440:1120):1800;
 const pixels=compact?(tablet?1320000:760000):1800000;
 return Math.min(dpr,compact?1.5:1.75,edge/Math.max(w,h),Math.sqrt(pixels/Math.max(1,w*h)));
}
export function disposeGame72(renderer,context,canvas){
 renderer.dispose?.();
 // The next session gets its own canvas rather than keeping a second GPU
 // context and its back buffers alive while the editor is visible.
 if(context)renderer.forceContextLoss?.();
 canvas.replaceWith(canvas.cloneNode(false));
}
