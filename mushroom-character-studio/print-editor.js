// Store a bounded local RGBA image in the existing character file, including alpha.
export async function importPrint(file){
 const url=URL.createObjectURL(file);
 try{
   const img=new Image();img.src=url;await img.decode();
   const canvas=document.createElement('canvas');
   const scale=Math.min(1,384/Math.max(img.naturalWidth,img.naturalHeight));
   const w=canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));
   const h=canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
   const ctx=canvas.getContext('2d');ctx.imageSmoothingQuality='high';
   ctx.drawImage(img,0,0,w,h);
   const bytes=ctx.getImageData(0,0,w,h).data;
   let binary='';
   for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
   return {w,h,data:btoa(binary),size:78,x:50,y:44};
 }finally{URL.revokeObjectURL(url)}
}

import {badge} from './studio-logo.js?v=56.1';

export function printEditor(parent,state,button,refresh,preview,side,turn,commit){
 const tee=side==='teeArt';
 const box=document.createElement('fieldset');
 box.dataset.field=side;
 box.innerHTML='<legend>Shirt artwork</legend><div class="hair-filters"></div><small></small>';
 parent.append(box);
 const actions=box.querySelector('div'),hint=box.querySelector('small');
 if(!tee){
   const sides=document.createElement('div');sides.className='hair-filters';
   box.insertBefore(sides,actions);
   for(const [key,title] of [['print','Front'],['backPrint','Back']]){
     const b=button(title,sides,()=>turn(key));
     b.setAttribute('aria-pressed',side===key);
   }
 }
 const file=document.createElement('input');
 file.type='file';file.accept='image/png,image/jpeg,image/webp';file.hidden=true;box.append(file);
 const current=state[side]??(tee?badge:null);
 const logo=current?.data===badge.data;
 const choose=button(current?'Replace image':'Upload image',actions,()=>file.click());
 if(!logo)button('Studio logo',actions,()=>{
   if(tee)delete state[side];else state[side]={...badge};
   refresh();
 });
 file.onchange=async()=>{
   const source=file.files[0];if(!source)return;
   choose.disabled=true;hint.textContent='Preparing print…';
   try{
     const print=await importPrint(source);
     if(!box.isConnected)return;
     state[side]=print;refresh();
   }catch{hint.textContent='Could not open the image. Try a PNG or JPG.'}
   finally{choose.disabled=false;file.value=''}
 };
 if(!current){hint.textContent='Choose a studio logo or a PNG, JPG or WebP.';return}
 const edit=()=>state[side]??={...badge};
 button('Center',actions,()=>{Object.assign(edit(),{x:50,y:50});refresh()});
 button('Reset',actions,()=>{Object.assign(edit(),{size:logo?badge.size:78,x:50,y:44,angle:0});refresh()});
 if(!tee)button('Remove',actions,()=>{delete state[side];refresh()});
 hint.textContent=logo?'Mushroom Studio logo':'Custom image';
 for(const [key,title,min,max] of [['size','Print size',10,100],['x','Left / right',0,100],['y','Up / down',0,100],['angle','Rotation',-180,180]]){
   const label=document.createElement('label'),value=document.createElement('output'),input=document.createElement('input');
   label.className='range';input.type='range';input.min=min;input.max=max;
   input.setAttribute('aria-label',title);
   input.value=current[key]??0;
   const show=()=>value.textContent=input.value+(key==='angle'?'°':'%');
   show();
   input.oninput=()=>{edit()[key]=+input.value;show();preview()};
   input.onchange=commit;label.append(title,value,input);box.append(label);
 }
}
