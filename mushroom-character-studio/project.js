import {sample} from './paths.js';
import {presets,applyPreset} from './blend.js';
import {panels} from './options.js?v=secondary14';
import {defaults} from './character.js?v=secondary14';
import {poses,motions} from './rig.js?v=secondary14';
const hex=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
const check=ok=>{if(!ok)throw Error('Invalid character')};
const range=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
export function readProject(text){
 const {version,state,pose,motion,light,rig,playing}=JSON.parse(text);
 check(version==='Mushroom-1'&&poses.includes(pose)&&(motion===''||Object.hasOwn(motions,motion))&&range(light,-85,85));
 for(const [key,min] of Object.entries({armClearance:0,armSpread:-35,leftArm:-55,rightArm:-55}))check(range(rig[key],min,85));
 if(['comet','bolt','moth','gear','jade','prism'].includes(state.outfit))state.outfit='tee';
 const clean={...defaults};
 for(const [,,fields] of panels)for(const {key,values,kind} of fields){
  const v=state[key];
  if(v===undefined)continue;
  check(kind==='range'?range(v,0,100):kind==='color'?hex(v):typeof v==='string'&&Object.hasOwn(values,v));
  clean[key]=v;
 }
 if(['off','flush','oval','marks'].includes(state.blushOverride))clean.blushOverride=state.blushOverride;
 if(Object.hasOwn(presets,state.expression))clean.expression=state.expression;
 else applyPreset(clean,({Happy:'Smile',Laugh:'Smile',Shock:'O',Sleepy:'Blink'})[state.expression]||'Custom');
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
 return {version,state:clean,pose,motion,light,rig,playing:!!playing};
}
