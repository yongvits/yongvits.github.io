import {cleanShoeColors809,migrateShoeColors809} from './shoe-colors809.js';
import {equipChristmas806,isChristmas805} from './christmas805.js?v=80.6';
import {handPoses802} from './hand-style802.js?v=1.81';
import {irisFinishes77,catchlights77} from './iris77.js?v=77.0';
import {hairFinishes77} from './hair-detail752.js?v=1.84';
import {clean76} from './expressions76.js?v=77.2';
import {library} from './hair-studio.js?v=56.0';
import {cleanMix} from './choreo.js?v=53.2';
import {settings} from './personality.js?v=80.3';
import {fabrics} from './fabric.js?v=80.5';
import {bottoms,trouserCuts,pantsAllowed,separates,themes,shirtLetterDefaults805,cleanShirtLetter805} from './wardrobe.js?v=80.6';
import {sample} from './paths.js';
import {eyeNames} from './features.js?v=1.83';
import {presets,applyPreset,reactions} from './blend.js?v=1.82';
import {panels} from './options.js?v=1.84';
import {defaults} from './character33.js?v=1.84';
import {poses,motions} from './rig.js?v=1.82';
const hex=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
const check=ok=>{if(!ok)throw Error('Invalid character')};
const range=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
export function readProject(text){
 const {version,state,pose,motion,light,rig,playing}=JSON.parse(text);
 check(version==='Mushroom-1'&&poses.includes(pose)&&(motion===''||Object.hasOwn(motions,motion))&&range(light,-180,180));
 for(const [key,min] of Object.entries({armClearance:0,armSpread:-35,leftArm:-55,rightArm:-55}))check(range(rig[key],min,85));
 if(['comet','bolt','moth','gear','jade','prism'].includes(state.outfit))state.outfit='tee';
 const clean={...defaults,labBody:state.labBody===true};
 if(state.shirtText805&&typeof state.shirtText805==='object'){clean.shirtText805={};for(const k of Object.keys(shirtLetterDefaults805))if(typeof state.shirtText805[k]==='string')clean.shirtText805[k]=cleanShirtLetter805(state.shirtText805[k],k);}
 for(const k of ['handPoseL','handPoseR'])if(Object.hasOwn(handPoses802,state[k]))clean[k]=state[k];
 if(Object.hasOwn(irisFinishes77,state.irisFinish77))clean.irisFinish77=state.irisFinish77;
 if(catchlights77.includes(state.catchlight77))clean.catchlight77=state.catchlight77;
 if(hex(state.irisAccent77))clean.irisAccent77=state.irisAccent77;
 if(Object.hasOwn(hairFinishes77,state.hairFinish77))clean.hairFinish77=state.hairFinish77;
 if(['classic','matte','soft','satin'].includes(state.fabricFinish77))clean.fabricFinish77=state.fabricFinish77;
 for(const k of ['irisDepth77','irisSize77','irisAccentPower77','irisRing77','hairGroove77','hairShadow807','fabricDetail77','stitch77'])if(range(state[k],0,100))clean[k]=state[k];
 if(typeof state.ao75==='boolean')clean.ao75=state.ao75;
 if(typeof state.softDetails795==='boolean')clean.softDetails795=state.softDetails795;
 if(range(state.aoAmount75,0,100))clean.aoAmount75=state.aoAmount75;
 if(['classic','street','story','anime','vinyl'].includes(state.mode64))clean.mode64=state.mode64;
 if(hex(state.outline64))clean.outline64=state.outline64;
 if([2,3].includes(state.bands64))clean.bands64=state.bands64;
 for(const k of ['sharp64','power64','grain64'])if(range(state[k],0,100))clean[k]=state[k];
 for(const k of ['toon','tall60','skates60','storybook'])if(typeof state[k]==='boolean')clean[k]=state[k];
 if(['mint','berry','citrus','current'].includes(state.look60))clean.look60=state.look60;
 if(range(state.edge60,0,100))clean.edge60=state.edge60;
 for(const k of ['rim60','shadow60'])if(hex(state[k]))clean[k]=state[k];
 for(const [key,min,max] of [['tempo',50,150],['stride',65,115]])if(range(state[key],min,max))clean[key]=state[key];
 for(const id of ['eyeL','eyeR'])if(Object.hasOwn(eyeNames,state[id]))clean[id]=state[id];
 const expr76=clean76(state.expr76);if(expr76)clean.expr76=expr76;
 if(Object.hasOwn(reactions,state.mood))clean.mood=state.mood;
 if(range(state.moodPower,0,100))clean.moodPower=state.moodPower;
 if(typeof state.naturalEyes==='boolean')clean.naturalEyes=state.naturalEyes;
 if(state.hairMix&&Object.keys(library).every(k=>Object.hasOwn(library[k],state.hairMix[k]))){
   clean.hairMix=Object.fromEntries(Object.keys(library).map(k=>[k,state.hairMix[k]]));
 }
 if(range(state.shoeSize808,85,145))clean.shoeSize808=state.shoeSize808;
 if(range(state.hairSway,0,100))clean.hairSway=state.hairSway;
 if(state.mix)clean.mix=cleanMix(state.mix);
 if(state.live)clean.live=settings(state.live);
 if(Object.hasOwn(bottoms,state.bottom))clean.bottom=state.bottom;
 if(hex(state.bottomColor))clean.bottomColor=state.bottomColor;
 if(state.fabric!==undefined){check(Object.hasOwn(fabrics,state.fabric));clean.fabric=state.fabric}
 if(state.fabricSize!==undefined){check(range(state.fabricSize,0,100));clean.fabricSize=state.fabricSize}
 if(state.targets){
   clean.targets={};
   for(const k of ['Hand_L','Hand_R','Foot_L','Foot_R']){
     const v=state.targets[k];if(v===undefined)continue;
     check(Array.isArray(v)&&v.length===3&&v.every(n=>range(n,-1,1)));
     clean.targets[k]=v;
   }
 }
 if(['off','vest','jacket'].includes(state.outer))clean.outer=state.outer;
 if(['off','ankle','crew','high'].includes(state.socks))clean.socks=state.socks;
 for(const key of ['outerColor','sockColor','sockStripe'])if(hex(state[key]))clean[key]=state[key];
 if(typeof state.trouserCut==='string'&&Object.hasOwn(trouserCuts,state.trouserCut))clean.trouserCut=state.trouserCut;
 for(const [,,fields] of panels)for(const {key,values,kind} of fields){
  const v=state[key];
  if(v===undefined)continue;
  check(kind==='range'?range(v,0,100):kind==='color'?hex(v):typeof v==='string'&&Object.hasOwn(values,v));
  clean[key]=v;
 }
 if(['off','flush','oval','marks'].includes(state.blushOverride))clean.blushOverride=state.blushOverride;
 if(Object.hasOwn(presets,state.expression))clean.expression=state.expression;
 else applyPreset(clean,({Happy:'Smile',Laugh:'Smile',Shock:'O',Sleepy:'Blink'})[state.expression]||'Custom');
 for(const key of ['print','backPrint','teeArt']){
   if(!state[key])continue;
   const {w,h,data,size,x,y}=state[key];
   check(Number.isInteger(w)&&Number.isInteger(h)&&range(w,1,384)&&range(h,1,384));
   check(typeof data==='string'&&data.length<=786432&&atob(data).length===w*h*4);
   check(range(size,10,100)&&range(x,0,100)&&range(y,0,100));
   clean[key]={w,h,data,size,x,y};
   if(range(state[key].angle,-180,180))clean[key].angle=state[key].angle;
 }
 clean.faceSymmetry=state.faceSymmetry===true;
 clean.ink={};
 for(const key of ['eyeShape','eyeOther','brows','noseType','mouth','texture']){
  if(key==='eyeOther'&&!Array.isArray(state.ink?.eyeOther))continue;
  const lines=state.ink?.[key]??[];
  check(Array.isArray(lines));
  for(const l of lines){
   check(hex(l.hex));
   if(l.nodes){
    check(!l.spans&&Array.isArray(l.nodes)&&l.nodes.length>0&&l.nodes.every(([x,y])=>range(x,0,720)&&range(y,0,420)));
    l.points=sample(l).points;
   }
   if(l.spans)check(!l.points&&Array.isArray(l.spans)&&l.spans.length&&l.spans.every(([a,b,y])=>range(a,0,719)&&range(b,a+1,720)&&range(y,0,419)));
   else check(range(l.width,3,70)&&Array.isArray(l.points)&&l.points.length>=2&&l.points.every(([x,y])=>range(x,0,721)&&range(y,0,421)));
  }
  clean.ink[key]=lines;
 }
 if(state.bottom===undefined){
   if(!(clean.outfit in themes.Custom))clean.outer="off";
   if(clean.trouserCut && pantsAllowed(clean.outfit) && separates(clean.outfit)){clean.bottom=clean.trouserCut;clean.bottomColor=clean.pants}
 }
 if(state.holidayParts806!==true&&isChristmas805(clean.outfit))equipChristmas806(clean,clean.outfit,{legacy:true});
 clean.holidayParts806=true;
 clean.shoeColors809=cleanShoeColors809(state.shoeColors809);migrateShoeColors809(clean);
 clean.bottom??="auto";
 if(range(state.cut65,-100,100))clean.cut65=state.cut65;
 const modern=range(state.pitch65,-90,90);
 clean.pitch65=modern?state.pitch65:47;
 return {version,state:clean,pose,motion,light:modern?light:light-77,rig,playing:!!playing};
}

