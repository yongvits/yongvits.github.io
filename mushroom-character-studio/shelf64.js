import {compact72} from './perf72.js?v=72.0';
// Keep recent edits and favorites local. The Project collection is separate.
export function shelf64(capture,restore){
 const $=id=>document.getElementById(id),grid=$('grid64'),note=$('note64');
 let db,kind='recent',items=[],timer;
 function show(){
  grid.replaceChildren();
  const list=items.filter(x=>x.kind===kind);
  note.textContent=list.length?'Saved on this device':'No '+kind+' looks yet';
  for(const entry of list){
   const card=document.createElement('div'),open=document.createElement('button'),img=new Image(96,96),remove=document.createElement('button');
   img.src=entry.thumb;img.alt='';open.append(img,entry.label);
   open.onclick=()=>{try{restore(entry.data)}catch{note.textContent='Cannot open this look'}};
   remove.textContent='×';remove.setAttribute('aria-label','Remove '+entry.label);
   remove.onclick=()=>{items=items.filter(i=>i!==entry);save()};
   card.append(open,remove);grid.append(card);
  }
 }
 function save(){
  show();if(!db)return;
  const req=db.transaction('looks','readwrite').objectStore('looks').put(items,'list');
  req.onerror=()=>{note.textContent='Storage full · session only'};
 }
 function add(group){
  const entry=capture();if(!entry)return;
  if(group==='favorite'&&items.filter(i=>i.kind===group).length>=24){note.textContent='Remove a favorite first';return}
  let count=0;
  items=[{...entry,kind:group},...items.filter(i=>i.kind!==group||i.data!==entry.data)].filter(i=>i.kind!=='recent'||++count<=8);
  save();
 }
 function tab(next){
  kind=next;for(const b of document.querySelectorAll('[data-shelf64]'))b.setAttribute('aria-pressed',b.dataset.shelf64===kind);show();
 }
 for(const b of document.querySelectorAll('[data-shelf64]'))b.onclick=()=>tab(b.dataset.shelf64);
 $('save64').onclick=()=>{tab('favorite');add('favorite')};
 try{
  const req=indexedDB.open('mushroom.looks64',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('looks');
  req.onsuccess=()=>{
   db=req.result;const read=db.transaction('looks').objectStore('looks').get('list');
   read.onsuccess=()=>{items=[...items,...(read.result||[])];show()};
  };
 }catch{note.textContent='Session only'}
 tab(kind);
 return ()=>{clearTimeout(timer);timer=setTimeout(()=>add('recent'),compact72()?2200:1100)};
}
