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

export function printEditor(parent,state,button,refresh,preview,side,turn,commit=()=>{}){
 const tee=side==="teeArt";
 const box=document.createElement('fieldset');
 box.innerHTML='<legend>Shirt artwork</legend><div class="hair-filters"></div><small>PNG, JPG or WebP · Transparent PNG works best.</small>';
 parent.append(box);
 const actions=box.querySelector('div'),hint=box.querySelector('small');
 const sides=document.createElement('div');sides.className='hair-filters';
 box.dataset.field=side;
 if(tee)box.querySelector("legend").textContent="Mushroom Studio · Tee artwork";
 else box.insertBefore(sides,actions);
 for(const [key,title] of [['print','Front print'],['backPrint','Back print']]){
   const b=button(title,sides,()=>turn(key));
   b.setAttribute('aria-pressed',side===key);
 }
 const file=document.createElement('input');file.type='file';file.accept='image/png,image/jpeg,image/webp';if(tee)file.id='teeUpload56';file.hidden=true;box.append(file);
 const choose=button(state[side]?'Replace image':'Upload image',actions,()=>file.click());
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
 if(!state[side])return;
 button('Center',actions,()=>{state[side].x=state[side].y=50;refresh()});
 button(tee?'Restore studio logo':'Remove',actions,()=>{delete state[side];refresh()});
 for(const [key,title,min] of [['size','Print size',10],['x','Left / right',0],['y','Up / down',0]]){
   const label=document.createElement('label'),value=document.createElement('span'),input=document.createElement('input');
   label.className='range';input.type='range';input.min=min;input.max=100;
   input.value=state[side][key];value.textContent=input.value+'%';
   input.oninput=()=>{state[side][key]=+input.value;value.textContent=input.value+'%';preview()};
   input.onchange=commit;label.append(title,value,input);box.append(label);
 }
}
