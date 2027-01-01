import type {HumanConfig} from '../src/human/runtime';
import {DEFAULT_HUMAN} from '../src/human/runtime';
import {DETAIL_SLIDERS} from '../src/human/sliders';
export type Gender='female'|'male';
export function base(gender:Gender):HumanConfig {
 const female=gender==='female';
 const c={...DEFAULT_HUMAN,gender:female?0:1,age:.10,weight:female?.39:.46,muscle:female?.30:.52,height:female?.46:.57,proportions:.65,
 asian:.82,african:0,caucasian:.18,skin:female?'young_asian_female':'young_asian_male',skinTint:'#ffffff',eyes:'brown',hair:null,eyebrows:null,eyelashes:null,clothes:[],
 detail:female?{headOval:.35,headWidth:-.15,jaw:-.34,chinWidth:-.28,chinHeight:-.18,cheekVolume:.26,eyeSize:.16,eyeOpening:.10,browDepth:-.25,noseLength:-.12,noseWidth:-.10,upperLip:.15,lowerLip:.15}:{headSquare:.24,jaw:.24,chinWidth:.15,chinHeight:.12,cheekVolume:.02,browDepth:.18,noseDepth:.10}} as HumanConfig;
 return {...c,faceShapeReference:headDetail(c.detail)};
}
const entries:Record<Gender,[string,string,Record<string,number>][]>={
 female:[
 ['classic','Classic',{}],['round','Soft Round',{headRound:.65,headOval:.12,jaw:-.46,chinHeight:-.50,cheekVolume:.52,faceFat:.22,noseDepth:-.18}],
 ['oval','Oval',{headOval:.75,headRound:0,chinHeight:.22,headWidth:-.35,jaw:-.45,cheekVolume:.06,noseWidth:-.32}],
 ['heart','Heart',{headHeart:.73,headOval:.12,jaw:-.62,chinWidth:-.55,cheekBones:.45,cheekVolume:.37,foreheadHeight:.15}],
 ['delicate','Delicate',{headWidth:-.28,chinWidth:-.5,eyeSize:.28,browDepth:-.37,noseLength:-.36,noseWidth:-.35,noseDepth:-.28,upperLip:.02,lowerLip:.03}],
 ['defined','Defined',{headOval:.2,jaw:-.15,cheekBones:.58,cheekVolume:-.15,browDepth:-.10,noseDepth:.22,chinProminence:.14,noseBridge:-.18}],
 ['open-eyes','Open Eyes',{eyeSize:.32,eyeOpening:.2,eyeSpacing:.17,eyeTilt:.12,browHeight:.19,browDepth:-.35,cheekVolume:.18}],
 ['full-lips','Full Lips',{headRound:.32,cheekVolume:.27,upperLip:.55,lowerLip:.52,mouthWidth:.16,cupidsBow:.25,jaw:-.25}],
 ['soft-square','Soft Square',{headOval:.1,headSquare:.48,jaw:.05,chinHeight:-.31,cheekVolume:.31,noseBridge:.1}],
 ['long-profile','Long Profile',{headHeight:.38,headOval:.38,headWidth:-.36,chinHeight:.48,chinWidth:-.2,noseLength:.28,noseDepth:.26,eyeSize:.11}]
 ],
 male:[
 ['classic','Classic',{}],['square','Square',{headSquare:.67,jaw:.58,chinWidth:.35,chinHeight:.10,browDepth:.32,noseWidth:.18}],
 ['long','Long Face',{headHeight:.45,jaw:.12,chinHeight:.48,faceFat:-.28,cheekVolume:-.20,noseLength:.25}],
 ['soft','Soft Face',{headRound:.49,headSquare:.05,jaw:-.16,chinHeight:-.22,cheekVolume:.40,browDepth:-.16,eyeSize:.12}],
 ['broad','Broad',{headWidth:.35,jaw:.5,chinWidth:.35,cheekVolume:.25,noseWidth:.38,chinHeight:-.15}],
 ['chiseled','Chiseled',{headSquare:.48,jaw:.42,cheekBones:.56,cheekVolume:-.40,browDepth:.36,noseDepth:.32,chinProminence:.28}],
 ['slender','Slender',{headWidth:-.4,jaw:-.38,chinWidth:-.3,faceFat:-.24,noseWidth:-.35,chinHeight:.24}],
 ['open-eyes','Open Eyes',{eyeSize:.20,eyeOpening:.18,eyeSpacing:.18,browHeight:.15,browDepth:-.08,cheekVolume:.06}],
 ['full-lips','Full Lips',{upperLip:.5,lowerLip:.52,mouthWidth:.15,cheekVolume:.24,jaw:.10,noseWidth:.1}],
 ['compact','Compact',{headRound:.2,headHeight:-.35,chinHeight:-.53,jaw:.35,noseLength:-.43,noseWidth:.26,browDepth:.26}]
 ]};
export const headDetail=(detail:Record<string,number>)=>Object.fromEntries(DETAIL_SLIDERS.filter(d=>d.group==='head').map(d=>[d.id,detail[d.id]??0]));
export function withOutline(c:HumanConfig,detail:Record<string,number>):HumanConfig {return {...c,detail:{...c.detail,...headDetail(detail)}}}
export const profiles=Object.entries(entries).flatMap(([g,list])=>list.map(([id,name,face])=>{const c=base(g as Gender);return {id:g+'-'+id,gender:g as Gender,name,detail:{...c.detail,...face},config:{...c,detail:{...c.detail,...face},faceShapeReference:headDetail({...c.detail,...face})}}}));

// Shape cards use the same classic features for each gender. They show the actual
// isolated outline, not a full portrait that also alters the nose/eyes/mouth.
export const shapeProfiles=profiles.map(p=>{const detail=headDetail(p.detail);let name=p.name;
 if(p.id.endsWith('open-eyes')){name='Wide Oval';Object.assign(detail,{headWidth:.38,headOval:.58,cheekVolume:.2})}
 if(p.id.endsWith('full-lips')){name='Soft Diamond';Object.assign(detail,{headHeart:.28,cheekBones:.54,jaw:-.3,chinWidth:-.22})}
 return {...p,name,detail,config:withOutline(base(p.gender as Gender),detail)};});
