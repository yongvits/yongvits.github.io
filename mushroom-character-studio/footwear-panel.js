import skateCards from './skateCards61.js?v=61.0';
import cards58 from './outfits58.js?v=58.0';
import {shoeCardOrder} from './shoe-card-order.js';
const cardIndex=new Map(shoeCardOrder.map((id,index)=>[id,index]));

export function footwearPanel(host,{names,groups,groupFor,colors,button,onMode,onSelect,onColor}){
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
  if(id==='classic')thumb.style.background='center / contain no-repeat url('+cards58.classic+') #edf1e9';
  else if(index!==undefined)thumb.style.backgroundPosition=(index%6)*20+'% '+Math.floor(index/6)*(100/3)+'%';
  const label=document.createElement('span');
  label.className='shoe-card-label';label.textContent=name;
  card.append(thumb,label);cards.set(id,card);
 }
 filter('All');
 const options=document.createElement('details');
 options.className='shoe-options';
 const summary=document.createElement('summary');
 summary.textContent='Colors & styling';
 const label=document.createElement('label');
 label.className='shoe-color-control';
 const picker=document.createElement('input');
 picker.type='color';
 label.append('Shoe color',picker);
 picker.onchange=()=>onColor(picker.value);
 const swatches=document.createElement('div');
 swatches.className='choices shoe-colors';
 const colorButtons=new Map();
 for(const [color,name] of Object.entries(colors)){
  const swatch=button('',swatches,()=>onColor(color));
  swatch.className='swatch';swatch.style.background=color;
  swatch.setAttribute('aria-label','Shoe color '+name);swatch.title=name;
  colorButtons.set(color,swatch);
 }
 button('Reset color',swatches,()=>onColor(undefined)).className='reset shoe-reset';
 const styling=document.createElement('div');styling.id='grove-options';
 options.append(summary,label,swatches,styling);
 const modes=document.createElement('div');modes.className='shoeModes61';
 const shoes=button('Shoes',modes,()=>onMode(false)),skates=button('Inline Skates',modes,()=>onMode(true));
 const normal=new Map([...cards].map(([id,c])=>[id,c.firstElementChild.style.cssText]));
 let shown;
 root.append(header,modes,options,filters,mobile,grid);
 host.append(root);
 return {
  root,
  sync(id,color,rolling=false){
   if(shown!==rolling){
    shown=rolling;shoes.setAttribute('aria-pressed',!rolling);skates.setAttribute('aria-pressed',rolling);
    for(const [key,c] of cards){
     c.firstElementChild.style.cssText=rolling?'background:#edf1e9 center / contain no-repeat url('+skateCards[key]+')':normal.get(key);
     c.setAttribute('aria-label',names[key]+(rolling?' inline skates':''));
    }
   }
   if(selected.textContent!==names[id])selected.textContent=names[id]??'';
   for(const [value,card] of cards)card.setAttribute('aria-pressed',value===id);
   picker.value=color||'#423a48';
   for(const [value,swatch] of colorButtons)swatch.setAttribute('aria-pressed',value===color);
  }
 };
}
