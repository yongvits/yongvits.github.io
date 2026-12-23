import previewSprite from './expression-cards76.js?v=76.0';
// Expression Studio: authoring data and UI. Numeric values drive the existing
// morph targets; no separate renderer, texture, or preview scene is allocated.
export const extraControls={
 Frown:'Frown',Smirk:'Smirk',Puff:'Puff cheeks',Rosy:'Blush',Tears:'Tears',
 WinkLeft:'Wink left',WinkRight:'Wink right',
 BrowUpLeft:'Left brow up',BrowUpRight:'Right brow up',
 BrowDownLeft:'Left brow down',BrowDownRight:'Right brow down',Furrow:'Furrow brows',Worry:'Worried brows'
};
export const expressions76={
 Neutral:{},'Soft smile':{Smile:55,Rosy:18},Joy:{Smile:90,JawOpen:30,Rosy:35,BrowUpLeft:35,BrowUpRight:35},
 Laugh:{Smile:90,JawOpen:72,Blink:85,Rosy:75},'Big surprise':{O:94,BrowUpLeft:68,BrowUpRight:68},
 'Curious':{BrowUpLeft:85,BrowDownRight:30,Smirk:18,LookRight:35},
 'Cool smirk':{Smirk:95,BrowUpRight:40,Blink:18,LookLeft:16},
 'Playful wink':{Smile:85,WinkLeft:100,Rosy:30},
 'Shy':{Smile:42,Rosy:95,Blink:25,LookLeft:55},
 'Proud':{Smile:64,BrowUpRight:48,Blink:15},
 'Sleepy':{Blink:77,BrowDownLeft:25,BrowDownRight:25,U:12},
 'Worried':{Frown:60,Worry:90,Puff:15},
 'Sad':{Frown:90,Worry:75,Blink:30},
 'Crying':{Frown:95,Tears:100,Worry:90,Blink:55},
 'Pout':{Puff:95,Frown:78,BrowDownLeft:45,BrowDownRight:45},
 'Angry':{Furrow:95,Frown:86,Rosy:25,Blink:20}
};
export const clamp76=(v,max=100)=>Number.isFinite(v)?Math.max(0,Math.min(max,v)):0;
export const default76={primary:'Neutral',secondary:'Neutral',blend:0,intensity:100};
export function clean76(m){
 if(!m||!Object.hasOwn(expressions76,m.primary)||!Object.hasOwn(expressions76,m.secondary))return null;
 return {primary:m.primary,secondary:m.secondary,blend:clamp76(m.blend),intensity:clamp76(m.intensity)};
}
export function vector76(meta,keys){
 const {primary,secondary,blend,intensity}=clean76(meta)||default76;
 const a=expressions76[primary],b=expressions76[secondary],t=blend/100,p=intensity/100;
 return Object.fromEntries(keys.map(k=>[k,Math.round(((a[k]||0)*(1-t)+(b[k]||0)*t)*p)]));
}
export function current76(s,keys){
 if(s.mood&&s.mood!=='Base')return null;
 const meta=clean76(s.expr76);
 if(!meta)return keys.every(k=>!s[k])?{...default76}:null;
 const expected=vector76(meta,keys);
 return keys.every(k=>(s[k]||0)===expected[k])?meta:null;
}
const groups=[
 ['Eyes & gaze',['Blink','WinkLeft','WinkRight','LookLeft','LookRight']],
 ['Brows',['BrowUpLeft','BrowUpRight','BrowDownLeft','BrowDownRight','Furrow','Worry']],
 ['Cheeks',['Puff','Rosy','Tears']],
 ['Mouth & visemes',['Smile','Frown','Smirk','JawOpen','A','E','I','O','U','Talk']]
];
export function expressionPanel76(area,{get,keys,labels,commit,paint,record,button}){
 const box=document.createElement('section');box.className='expr76';area.append(box);
 const title=document.createElement('h3');title.textContent='Expression Studio';box.append(title);
 const note=document.createElement('p');note.className='expr-note';note.textContent='Shape your current face. Blend two moods or fine-tune individual muscles.';box.append(note);
 const grid=document.createElement('div');grid.className='expr-grid76';box.append(grid);
 const names=Object.keys(expressions76),cards=new Map(),sliders=new Map();
 let meta=current76(get(),keys);
 // Static captures of the actual neutral avatar and each 3D expression.
 for(const [index,name] of names.entries()){
  const card=button(name,grid,()=>apply({...default76,primary:name},true));card.dataset.expr76=name;
  const img=document.createElement('span');img.className='expr-icon76';img.setAttribute('aria-hidden','true');
  img.style.backgroundImage='url("'+previewSprite+'")';
  img.style.backgroundPosition=(index%4*100/3)+'% '+(Math.floor(index/4)*100/3)+'%';
  card.prepend(img);cards.set(name,card);
 }
 const mixBox=document.createElement('div');mixBox.className='expr-mix76';box.append(mixBox);
 const stateLabel=document.createElement('strong');mixBox.append(stateLabel);
 const secondary=document.createElement('select'),secondaryLabel=document.createElement('label');
 secondary.setAttribute('aria-label','Blend with');for(const name of names)secondary.add(new Option(name,name));
 secondaryLabel.textContent='Blend with';secondaryLabel.append(secondary);mixBox.append(secondaryLabel);
 const range=(parent,label,val,change,end)=>{
  const row=document.createElement('label'),out=document.createElement('output'),input=document.createElement('input');
  row.className='range';input.type='range';input.min=0;input.max=100;input.value=val;input.setAttribute('aria-label',label);out.textContent=val+'%';
  row.append(label,out,input);parent.append(row);
  input.oninput=()=>{out.textContent=input.value+'%';change(+input.value)};
  input.onchange=end;return {input,out};
 };
 const balance=range(mixBox,'Mix balance',0,v=>apply({...meta,blend:v},false),record);
 const power=range(mixBox,'Intensity',100,v=>apply({...meta,intensity:v},false),record);
 secondary.onchange=()=>apply({...meta,secondary:secondary.value,blend:meta.blend||50},true);
 const tweak=document.createElement('details');tweak.className='expr-fine76';const sum=document.createElement('summary');sum.textContent='Fine tune · '+keys.length+' Blend Shapes';tweak.append(sum);box.append(tweak);
 for(const [name,group] of groups){
  const pane=document.createElement('fieldset'),legend=document.createElement('legend');legend.textContent=name;pane.append(legend);tweak.append(pane);
  for(const k of group)sliders.set(k,range(pane,labels[k],get()[k]||0,v=>{
   meta=null;const s=get();s.expr76=null;s.mood='Base';s.expression='Mix';s[k]=v;sync();paint();
  },record));
 }
 const actions=document.createElement('div');actions.className='hair-filters';box.append(actions);
 button('Reset expression',actions,()=>apply({...default76},true));
 function apply(next,smooth){
  meta=clean76(next)||{...default76};
  commit(vector76(meta,keys),meta,smooth);
  sync();if(smooth)record();
 }
 function sync(){
  for(const [name,b] of cards)b.setAttribute('aria-pressed',String(meta?.primary===name));
  stateLabel.textContent=meta?meta.primary+(meta.blend?' + '+meta.secondary:''):'Custom mix';
  secondary.disabled=balance.input.disabled=power.input.disabled=!meta;
  secondary.value=meta?.secondary||'Neutral';
  balance.input.value=meta?.blend??0;balance.out.textContent=balance.input.value+'%';
  power.input.value=meta?.intensity??100;power.out.textContent=power.input.value+'%';
  for(const [k,{input,out}] of sliders){input.value=get()[k]||0;out.textContent=input.value+'%'}
 }
 sync();
 return box;
}
