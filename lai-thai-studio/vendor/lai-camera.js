// Single input pipeline for mouse, pen and touch. Pinch uses a distance ratio
// and the midpoint is anchored to the camera's target plane.
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.LaiCamera=factory();
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  function install(T,canvas,camera,ctrl,options={}){
    const update=options.update||(()=>{}),manual=options.manual||(()=>{});
    const points=new Map();
    const min=options.minRadius??.32,max=options.maxRadius??75;
    let baseline=null;
    const right=new T.Vector3(),up=new T.Vector3(),back=new T.Vector3();
    function rect(){const b=canvas.getBoundingClientRect();return {x:b.left,y:b.top,w:Math.max(1,b.width),h:Math.max(1,b.height)}}
    function localPoint(e){return {x:e.clientX,y:e.clientY}}
    function measure(){
      const p=[...points.values()];
      if(p.length>=2){const a=p[0],b=p[1];return {mode:'two',x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,d:Math.max(12,Math.hypot(a.x-b.x,a.y-b.y))}}
      if(p.length===1)return {mode:p[0].pan?'pan':'orbit',x:p[0].x,y:p[0].y};
      return null;
    }
    function rebase(){baseline=measure();ctrl.isDragging=points.size>0}
    function planeScale(radius,r){return 2*radius*Math.tan(camera.fov*Math.PI/360)/r.h}
    function anchor(from,to,nextRadius){
      const r=rect();
      camera.updateMatrixWorld(true);
      camera.matrix.extractBasis(right,up,back);
      const a=planeScale(ctrl.radius,r),b=planeScale(nextRadius,r);
      const cx=r.x+r.w*.5,cy=r.y+r.h*.5;
      ctrl.target.addScaledVector(right,(from.x-cx)*a-(to.x-cx)*b);
      ctrl.target.addScaledVector(up,(cy-from.y)*a-(cy-to.y)*b);
      ctrl.radius=nextRadius;
    }
    function zoomAt(factor,point){
      if(!Number.isFinite(factor)||factor<=0)return;
      const r=rect(),p=point||{x:r.x+r.w*.5,y:r.y+r.h*.5};
      manual();anchor(p,p,clamp(ctrl.radius*factor,min,max));update();rebase();
    }
    function apply(){
      const now=measure(),prev=baseline;baseline=now;
      if(!now||!prev||now.mode!==prev.mode)return;
      if(now.mode==='two'){
        // Simultaneous translation and distance-ratio pinch; changing the
        // angle between fingers has no effect on orbit.
        anchor(prev,now,clamp(ctrl.radius*prev.d/now.d,min,max));
      }else if(now.mode==='pan'){
        anchor(prev,now,ctrl.radius);
      }else{
        const r=rect(),speed=Math.PI/Math.max(240,Math.min(r.w,r.h));
        ctrl.theta-=(now.x-prev.x)*speed;
        ctrl.phi=clamp(ctrl.phi-(now.y-prev.y)*speed,.08,Math.PI-.08);
      }
      update();
    }
    function down(e){
      if(e.pointerType==='mouse'&&e.button!==0&&e.button!==1&&e.button!==2)return;
      if(points.has(e.pointerId))return;
      if(e.cancelable)e.preventDefault();
      points.set(e.pointerId,{...localPoint(e),pan:e.pointerType!=='touch'&&(e.button===1||e.button===2||e.shiftKey)});
      try{canvas.setPointerCapture(e.pointerId)}catch(_){}
      manual();rebase();
    }
    function move(e){
      const old=points.get(e.pointerId);if(!old)return;
      if(e.cancelable)e.preventDefault();
      points.set(e.pointerId,{...localPoint(e),pan:old.pan});
      apply();
    }
    function end(e){
      if(!points.delete(e.pointerId))return;
      rebase();
      try{if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId)}catch(_){}
    }
    function clear(){points.clear();rebase()}
    const noPassive={passive:false};
    if(typeof PointerEvent!=='undefined'){
      canvas.addEventListener('pointerdown',down,noPassive);
      canvas.addEventListener('pointermove',move,noPassive);
      canvas.addEventListener('pointerup',end);
      canvas.addEventListener('pointercancel',end);
      canvas.addEventListener('lostpointercapture',end);
      // Safari gesture events sometimes coexist with Pointer Events. Block
      // browser zoom only on the canvas; the inspector remains scrollable.
      for(const type of ['gesturestart','gesturechange','gestureend'])canvas.addEventListener(type,e=>{if(e.cancelable)e.preventDefault()},noPassive);
    }else{
      // Older WebKit without PointerEvent: touch-only fallback, never dual
      // updates for the same gesture. Touches are updated atomically per event.
      const touch=e=>{
        if(e.cancelable)e.preventDefault();
        const old=points.size;points.clear();
        for(const p of e.targetTouches||e.touches)points.set(p.identifier,{...localPoint(p),pan:false});
        if(e.type==='touchstart')manual();
        if(e.type==='touchmove'&&old===points.size)apply();else rebase();
      };
      for(const type of ['touchstart','touchmove','touchend','touchcancel'])canvas.addEventListener(type,touch,noPassive);
      canvas.addEventListener('mousedown',e=>down({...e,clientX:e.clientX,clientY:e.clientY,button:e.button,shiftKey:e.shiftKey,pointerType:'mouse',pointerId:'mouse',preventDefault:()=>e.preventDefault(),cancelable:true}));
      window.addEventListener('mousemove',e=>move({clientX:e.clientX,clientY:e.clientY,pointerId:'mouse'}));
      window.addEventListener('mouseup',()=>end({pointerId:'mouse'}));
    }
    canvas.addEventListener('contextmenu',e=>e.preventDefault());
    canvas.addEventListener('wheel',e=>{
      e.preventDefault();
      const r=rect(),pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?r.h:1);
      zoomAt(Math.exp(clamp(pixels*.0017,-1.3,1.3)),localPoint(e));
    },noPassive);
    if(typeof window!=='undefined')window.addEventListener('blur',clear);
    return {zoomIn:()=>zoomAt(.8),zoomOut:()=>zoomAt(1.25),clear,rebase};
  }
  return {install};
});
