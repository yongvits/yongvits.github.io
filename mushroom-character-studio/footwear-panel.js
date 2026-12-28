import {shoeParts809,shoePartNames809} from './shoe-colors809.js';
import {shoeCardOrder} from './shoe-card-order.js';
const cardIndex=new Map(shoeCardOrder.map((id,index)=>[id,index]));

export function footwearPanel(host,{names,groups,groupFor,colors,button,onMode,onSelect,onColor,onSize}){
 const root=document.createElement('section');
 root.className='footwear-panel';
 root.setAttribute('aria-label','Footwear options');
 const header=document.createElement('div');
 header.className='shoe-heading';
 const heading=document.createElement('div');
 const title=document.createElement('h3');
 title.textContent='Footwear';
 const selected=document.createElement('p');
 selected.className='shoe-selected';
 selected.setAttribute('aria-live','polite');
 heading.append(title,selected);header.append(heading);
 const filters=document.createElement('div');
 filters.className='shoe-filters';
 filters.setAttribute('aria-label','Footwear collections');
 const mobile=document.createElement('label');
 mobile.className='phone-picker shoe-picker';
 const select=document.createElement('select');select.setAttribute('aria-label','Shoe collection');
 for(const group of groups)select.add(new Option(group,group));
 select.onchange=()=>filter(select.value);
 mobile.append('Shoe collection',select);
 const grid=document.createElement('div');
 grid.className='shoe-grid';
 const cards=new Map(),chips=new Map();
 function filter(group){
  select.value=group;
  for(const [id,card] of cards)card.hidden=group!=='All'&&groupFor(id)!==group;
  for(const [id,chip] of chips)chip.setAttribute('aria-pressed',id===group);
 }
 for(const group of groups)chips.set(group,button(group,filters,()=>filter(group)));
 for(const [id,name] of Object.entries(names)){
  const card=button('',grid,()=>onSelect(id));
  card.dataset.key='footwear';card.dataset.value=id;
  const thumb=document.createElement('span');
  thumb.className='shoe-card-image';
  thumb.setAttribute('aria-hidden','true');
  const index=cardIndex.get(id);
  if(index!==undefined){thumb.style.backgroundImage="url('./shoe-cards-v808.webp')";thumb.style.backgroundPosition=(index%6)*20+'% '+Math.floor(index/6)*(100/3)+'%';}
  const label=document.createElement('span');
  label.className='shoe-card-label';label.textContent=name;
  const changed=document.createElement('span');changed.className='shoe-card-custom809';changed.hidden=true;changed.textContent='Custom colors';
  card.append(thumb,label,changed);cards.set(id,card);
 }
 filter('All');
 const options=document.createElement('details');
 options.className='shoe-options';
 const summary=document.createElement('summary');
 summary.textContent='Colors & styling';options.open=true;
 const tabs=document.createElement('div');tabs.className='shoe-part-tabs809 choices';tabs.setAttribute('aria-label','Shoe color parts');
 const partButtons=new Map();
 let activePart='upper',view,delay=0,pendingColor=null;
 const label=document.createElement('label');label.className='shoe-color-control';
 const pickerLabel=document.createElement('span');
 const picker=document.createElement('input');picker.type='color';
 label.append(pickerLabel,picker);
 const colorInfo=document.createElement('p');colorInfo.className='shoe-color-info809';
 for(const part of shoeParts809){
  const b=button(shoePartNames809[part],tabs,()=>{commitPending();activePart=part;syncColorUI()});b.dataset.shoePart=part;
  partButtons.set(part,b);
 }
 function commitPending(){
  clearTimeout(delay);
  if(!pendingColor)return;
  const {id,part,color}=pendingColor;pendingColor=null;onColor(id,part,color,true);
 }
 picker.oninput=()=>{
  pendingColor={id:view?.id,part:activePart,color:picker.value};
  clearTimeout(delay);delay=setTimeout(()=>{if(pendingColor){const {id,part,color}=pendingColor;onColor(id,part,color,false)}},160);
 };
 picker.onchange=()=>{
  if(view)pendingColor={id:view.id,part:activePart,color:picker.value};
  commitPending();
 };
 picker.onblur=commitPending;
 const swatches=document.createElement('div');
 swatches.className='choices shoe-colors';
 const colorButtons=new Map();
 for(const [color,name] of Object.entries(colors)){
  const swatch=button('',swatches,()=>{if(view)onColor(view.id,activePart,color,true)});
  swatch.className='swatch';swatch.style.background=color;swatch.dataset.shoeColor=color;
  swatch.setAttribute('aria-label','Shoe color '+name);swatch.title=name;
  colorButtons.set(color,swatch);
 }
 const resets=document.createElement('div');resets.className='shoe-color-resets809 choices';
 button('Reset this part',resets,()=>{if(view)onColor(view.id,activePart,undefined,true)}).className='reset shoe-reset';
 button('Reset original colors',resets,()=>{if(view)onColor(view.id,'all',undefined,true)}).className='reset shoe-reset';
 const styling=document.createElement('div');styling.id='grove-options';
 options.append(summary,tabs,label,swatches,resets,colorInfo,styling);
 function syncColorUI(){
  if(!view)return;
  if(!view.parts.includes(activePart))activePart='upper';
  for(const [part,b] of partButtons){b.hidden=!view.parts.includes(part);b.setAttribute('aria-pressed',part===activePart)}
  pickerLabel.textContent=shoePartNames809[activePart]+' color';picker.setAttribute('aria-label',shoePartNames809[activePart]+' color');
  const color=view.colors[activePart];
  if(color&&picker.value!==color)picker.value=color;
  for(const [value,swatch] of colorButtons)swatch.setAttribute('aria-pressed',value.toLowerCase()===color?.toLowerCase());
  colorInfo.textContent=Object.keys(view.modified).length?'Custom colors shown on the 3D model. Cards show original colorways.':'Choose any palette color or use the color picker.';
 }
 const modes=document.createElement('div');modes.className='shoeModes61';
 const shoes=button('Shoes',modes,()=>onMode(false)),skates=button('Inline Skates',modes,()=>onMode(true));
 const sizeRow=document.createElement('label');sizeRow.className='range';
 const sizeRange=document.createElement('input');sizeRange.type='range';sizeRange.min='85';sizeRange.max='145';sizeRange.step='5';sizeRange.value='100';sizeRange.setAttribute('aria-label','Shoe size');
 const sizeDisplay=document.createElement('output');sizeDisplay.textContent='100%';
 sizeRow.append('Shoe size',sizeDisplay,sizeRange);
 sizeRange.oninput=()=>{sizeDisplay.textContent=sizeRange.value+'%'};
 sizeRange.onchange=()=>onSize(+sizeRange.value);
 const sizeReset=button('Reset size',sizeRow,()=>{sizeRange.value='100';sizeDisplay.textContent='100%';onSize(100)});
 sizeReset.className='reset shoe-reset';
 const normal=new Map([...cards].map(([id,c])=>[id,c.firstElementChild.style.cssText]));
 let shown;
 root.append(header,modes,sizeRow,options,filters,mobile,grid);
 host.append(root);
 return {
  root,
  sync(next,rolling=false,size=100){
   if(view?.id!==next.id){activePart='upper';clearTimeout(delay);pendingColor=null;}
   view=next;const id=view.id;
   if(document.activeElement!==sizeRange)sizeRange.value=String(size);sizeDisplay.textContent=sizeRange.value+'%';
   if(shown!==rolling){
    shown=rolling;shoes.setAttribute('aria-pressed',!rolling);skates.setAttribute('aria-pressed',rolling);
    for(const [key,c] of cards){
     c.firstElementChild.style.cssText=rolling?normal.get(key).replace('shoe-cards-v808.webp','skate-cards-v808.webp'):normal.get(key);
     c.setAttribute('aria-label',names[key]+(rolling?' inline skates':''));
    }
   }
   const title=(names[id]??'')+(view.automatic?' · Outfit boots':'');
   if(selected.textContent!==title)selected.textContent=title;
   for(const [value,card] of cards){
    card.setAttribute('aria-pressed',value===id);
    const marker=card.lastElementChild,custom=view.all[value];
    marker.hidden=!custom||!Object.keys(custom).length;
   }
   syncColorUI();
  }
 };
}
