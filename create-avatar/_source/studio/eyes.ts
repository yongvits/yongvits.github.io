import type {HumanConfig} from '../src/human/runtime';
import {base,Gender} from './profiles';
import {DETAIL_SLIDERS} from '../src/human/sliders';
const eyeKeys=DETAIL_SLIDERS.filter(s=>s.group==='eyes'&&s.id.startsWith('eye')).map(s=>s.id);
export const eyePresets=[
 {id:'natural',name:'Natural',detail:{}},
 {id:'almond',name:'Almond',detail:{eyeSize:.10,eyeOpening:-.13,eyeTilt:.16,eyeFold:.05}},
 {id:'round',name:'Round',detail:{eyeSize:.21,eyeOpening:.28,eyeTilt:-.035,eyeFold:.08}},
 {id:'hooded',name:'Hooded',detail:{eyeSize:.02,eyeOpening:-.24,eyeFold:-.29}},
 {id:'lifted',name:'Lifted outer corner',detail:{eyeSize:.08,eyeOpening:-.06,eyeTilt:.36}},
 {id:'soft',name:'Soft downturned',detail:{eyeSize:.10,eyeOpening:.04,eyeTilt:-.28,eyeFold:.08}}
] as const;
export function eyeShape(c:HumanConfig,gender:Gender,id:string):HumanConfig{
 const p=eyePresets.find(p=>p.id===id);if(!p)return c;
 const defaults=base(gender).detail,detail={...c.detail};
 for(const k of eyeKeys){if(k==='eyeSpacing'||k==='eyeHeight'||k==='eyeBags')continue;detail[k]=((p.detail as Record<string,number>)[k]??defaults[k]??0)}
 return {...c,detail};
}
// Hair is paused: old project files cannot silently re-enable it.
export function pauseHair(c:HumanConfig):HumanConfig{return {...c,hair:null};}
