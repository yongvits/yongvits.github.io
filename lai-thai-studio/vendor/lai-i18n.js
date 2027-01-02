/* Runtime Thai/English localization. Keeps stable Thai state IDs; translates
 * presentation text only, so toggling never resets geometry or imported files. */
(function(root){
 const en=root.LAI_EN||{},key='lai-thai-language',thai=/[\u0e00-\u0e7f]/;
 let language='th',observer;
 try{if(localStorage.getItem(key)==='en')language='en'}catch{}
 const records=new WeakMap(),attrRecords=new WeakMap();
 const attrs=['title','placeholder','aria-label','alt'];
 const excluded='script,style,svg,[data-no-i18n]';
 const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const small=new Set(['ลาย','แล้ว','ชิ้น','ชั้น','หน้า','ข้าง','กลาง','ลึก','คม','ตื้น','รูปทรง','แสง','วัสดุ','นำเข้า','ทั้งหมด','ความสูง','ความกว้าง','ต้นฉบับ','กระหนก','ประจำยาม','ดาว']);
 const keys=Object.keys(en).filter(k=>!small.has(k)&&k.length>3).sort((a,b)=>b.length-a.length);
 const expression=keys.length?new RegExp(keys.map(escape).join('|'),'g'):null;
 function translate(s){
  if(!thai.test(s))return s;
  const core=s.trim();
  if(Object.prototype.hasOwnProperty.call(en,core))return s.replace(core,en[core]);
  if(/^\d[\d,]* ลาย$/.test(core))return s.replace('ลาย',Number(core.split(' ')[0])===1?'pattern':'patterns');
  if(/^\d+ ชั้น$/.test(core))return s.replace('ชั้น',core.startsWith('1 ')?'layer':'layers');
  let result=expression?s.replace(expression,x=>en[x]):s;
  result=result.replace(/(\d+) ชิ้น/g,'$1 parts').replace(/\s+แล้ว$/,'').replace(/\s+ให้สองข้างเท่ากัน/g,' for symmetry');
  return result;
 }
 function skip(el){return !el||!!el.closest?.(excluded)}
 function textNode(node){
  if(skip(node.parentElement))return;
  const current=node.data,record=records.get(node);
  const source=record&&current===record.output?record.source:current;
  if(!thai.test(source)&&!record)return;
  const output=language==='en'?translate(source):source;
  records.set(node,{source,output});
  if(current!==output)node.data=output;
 }
 function elementAttrs(el){
  if(skip(el))return;
  let record=attrRecords.get(el);
  for(const a of attrs){
   const current=el.getAttribute(a);if(current===null)continue;
   const old=record?.[a],source=old&&old.output===current?old.source:current;
   if(!thai.test(source)&&!old)continue;
   const output=language==='en'?translate(source):source;
   if(!record){record={};attrRecords.set(el,record)}
   record[a]={source,output};if(current!==output)el.setAttribute(a,output);
  }
 }
 function walk(node){
  if(node.nodeType===3){textNode(node);return}
  if(node.nodeType!==1||skip(node))return;
  elementAttrs(node);
  // Skip large vector subtrees entirely.
  for(const child of node.childNodes)walk(child);
 }
 function button(){
  const b=document.getElementById('btn-language');if(!b)return;
  b.textContent=language==='en'?'TH':'EN';
  b.title=language==='en'?'Switch to Thai':'Switch to English';
  b.setAttribute('aria-label',language==='en'?'Switch to Thai / ภาษาไทย':'Switch to English / ภาษาอังกฤษ');
  b.setAttribute('aria-pressed',String(language==='en'));
 }
 function setLanguage(next){
  language=next==='en'?'en':'th';document.documentElement.lang=language;
  try{localStorage.setItem(key,language)}catch{}
  walk(document.documentElement);button();
 }
 function start(){
  setLanguage(language);
  observer=new MutationObserver(changes=>{for(const change of changes){
   if(change.type==='characterData')textNode(change.target);
   else if(change.type==='attributes')elementAttrs(change.target);
   else for(const node of change.addedNodes)walk(node);
  }});
  observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs});
  document.getElementById('btn-language').addEventListener('click',()=>setLanguage(language==='en'?'th':'en'));
 }
 root.LaiI18n={start,translate,setLanguage,get language(){return language}};
})(window);
