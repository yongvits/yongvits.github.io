import * as T from 'three';

export function partAt({object:m,face,uv},s){
 const {split,editKey}=m.userData;
 if(split)return split[face.a%split.length];
 if(editKey)return editKey;
 const n=m.name;
 if(n==='Torso'){
   if(s.outfit==='fieldTee')return 'teeArt';
   if(['printTee','printLong'].includes(s.outfit))return uv&&Math.abs(uv.x-.5)>.25?'backPrint':'print';
 }
 if(/Freckle/i.test(n))return 'freckles';
 if(/Mole|Beauty mark/i.test(n))return 'mole';
 if(/Blush|Rosy|cheek/i.test(n))return 'blush';
 if(/Tear/.test(n))return 'Tears';
 if(/Hand|Thumb/.test(n))return 'handSize';
 if(/Neck/.test(n))return 'torso';
 if(/Sock/.test(n))return 'socks';
 if(/Shorts|Trouser|Skirt/i.test(n))return 'bottom';
 if(n==='Head'||m.parent?.name==='Head assembly')return 'face';
 return 'outfit';
}

export function listen(canvas,context,open){
 let start;
 const opts={capture:true,passive:true};
 canvas.addEventListener('pointerdown',e=>{
   start=e.isPrimary&&e.button===0&&context()?{id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp}:null;
 },opts);
 canvas.addEventListener('pointercancel',()=>start=null,opts);
 const moved=e=>e.pointerId!==start.id||Math.hypot(start.x-e.clientX,start.y-e.clientY)>7;
 canvas.addEventListener('pointermove',e=>{if(start&&moved(e))start=null},opts);
 canvas.addEventListener('pointerup',e=>{
   const tap=start&&!moved(e)&&e.timeStamp-start.t<550;
   start=null;
   const ctx=tap&&context();if(!ctx)return;
   const {model,camera,state}=ctx,rect=canvas.getBoundingClientRect();
   model.updateMatrixWorld(true);camera.updateMatrixWorld(true);
   const meshes=[],fine=[];
   model.traverseVisible(m=>{
     if(!m.isMesh||!m.material.visible||m.material.opacity===0)return;
     if(m.isSkinnedMesh){m.boundingSphere=null;m.boundingBox=null}
     meshes.push(m);
     if(['mouth','noseType','eyeShape','brows','frames','facialHair'].includes(m.userData.editKey))fine.push(m);
   });
   const ray=new T.Raycaster();
   function cast(dx,dy,list){
     ray.setFromCamera(new T.Vector2(2*(e.clientX+dx-rect.left)/rect.width-1,1-2*(e.clientY+dy-rect.top)/rect.height),camera);
     return ray.intersectObjects(list,false)[0];
   }
   let hit=cast(0,0,meshes);
   if(!hit)return;
   // Allow a small margin for thin strokes, rejecting features behind the head.
   if(hit.object.name==='Head')outer:for(const r of [2,4,6]){
     for(const [x,y] of [[0,r],[0,-r],[r,0],[-r,0]]){
       const near=cast(x,y,fine);
       if(near&&near.distance<hit.distance+.045&&cast(x,y,[hit.object,near.object])?.object===near.object){hit=near;break outer}
     }
   }
   open(partAt(hit,state));
 },opts);
}
