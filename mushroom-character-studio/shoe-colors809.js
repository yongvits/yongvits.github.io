import {shoeCatalog} from './footwear-catalog.js?v=49';
import {dressState805,isChristmas805} from './christmas805.js?v=80.6';
import {themes} from './wardrobe.js?v=80.6';
import {collection} from './fabric.js?v=80.5';

export const shoeParts809=['upper','accent','sole','laces'];
export const shoePartNames809={upper:'Upper',accent:'Accent',sole:'Sole',laces:'Laces'};
export const validShoeColor809=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
const ids=['classic','jordan','samba',...Object.keys(shoeCatalog),'tallboot'];
export const partsForShoe809=id=>id==='classic'?['upper','sole']:id==='tallboot'||shoeCatalog[id]?.[10]==='none'?['upper','accent','sole']:shoeParts809;
export function cleanShoeColors809(value){
 const clean={};
 if(!value||typeof value!=='object')return clean;
 for(const id of ids){
  if(!Object.hasOwn(value,id)||!value[id]||typeof value[id]!=='object')continue;
  const colors={};
  for(const part of partsForShoe809(id))if(validShoeColor809(value[id][part]))colors[part]=value[id][part].toLowerCase();
  if(Object.keys(colors).length)clean[id]=colors;
 }
 return clean;
}
export function baseShoePalette809(id,state={}){
 const spec=shoeCatalog[id];
 if(id==='classic'){
  const id=state.outfit,light=id in (themes['Street ’90s']||{})||id in collection||id in (themes['PE & sports']||{});
  return {upper:light?'#f3e6d2':'#423a48',sole:light?'#f3e6d2':'#423a48'};
 }
 if(id==='jordan')return {upper:'#282429',accent:'#d6273d',sole:'#eeede4',laces:'#353035'};
 if(id==='samba')return {upper:'#221f22',accent:'#f3f0e8',sole:'#78513e',laces:'#434046'};
 if(id==='tallboot')return {upper:'#372827',accent:'#20191c',sole:'#231e22'};
 if(!spec)return {};
 const pattern=spec[6],laces=pattern==='grove'?'#252735':pattern==='knit'?'#9b8e7f':pattern==='patent'?'#252333':pattern==='jazz'||pattern==='canvas'?'#eeeae5':(/^#(?:e|f){1}/i.test(spec[7])?'#dcd7d2':spec[7]);
 const specialAccent={knit:'#87786a',patent:'#a32238',canvas:'#f0e8d8'};
 return {upper:spec[7],accent:specialAccent[pattern]||spec[8],sole:spec[9],...(spec[10]!=='none'?{laces}:{})};
}
export function shoeOverrides809(state,id=state.footwear){
 const stored=state.shoeColors809?.[id]||{};
 // Backwards compatible with old saves and automatic Christmas boot colors.
 // Explicit per-model choices take precedence over the derived upper.
 const legacy=state.footwear===id&&validShoeColor809(state.shoeColor)?{upper:state.shoeColor.toLowerCase()}:{};
 return {...legacy,...stored};
}
export function activeShoe809(state){
 const effective=dressState805(state),id=effective.footwear,base=baseShoePalette809(id,effective);
 const automatic=id!==state.footwear;
 // The auto boots' original color belongs to the outfit, not to the user's
 // persistent edit for the Tall leather boots catalog item.
 if(automatic){const original=dressState805({...state,shoeColor:undefined});base.upper=original.shoeColor;}
 const edited=shoeOverrides809(effective,id),stored=state.shoeColors809?.[id]||{};
 const modified={...stored};
 if(!automatic&&validShoeColor809(state.shoeColor)&&!Object.hasOwn(stored,'upper'))modified.upper=state.shoeColor;
 return {id,parts:partsForShoe809(id),base,colors:{...base,...edited},modified,all:state.shoeColors809||{},automatic};
}
export function migrateShoeColors809(state){
 const clean=cleanShoeColors809(state.shoeColors809);
 if(validShoeColor809(state.shoeColor)&&!(state.outfit in (themes.Kaiju||{}))){
  const id=dressState805(state).footwear;
  if(ids.includes(id))clean[id]={upper:state.shoeColor.toLowerCase(),...clean[id]};
  delete state.shoeColor;
 }
 state.shoeColors809=clean;return state;
}
export function updateShoeColor809(state,id,part,color){
 migrateShoeColors809(state);
 if(!ids.includes(id))return;
 const all={...state.shoeColors809},edited={...all[id]};
 if(part==='all')delete all[id];
 else if(partsForShoe809(id).includes(part)){
  if(validShoeColor809(color))edited[part]=color.toLowerCase();else delete edited[part];
  if(Object.keys(edited).length)all[id]=edited;else delete all[id];
 }
 state.shoeColors809=all;
}
// Transfer a tonal variation to the selected hue but retain the original
// material's light/dark differences. The unmodified map is always preserved.
const rgb=v=>[parseInt(v.slice(1,3),16),parseInt(v.slice(3,5),16),parseInt(v.slice(5,7),16)];
const luma=v=>.2126*v[0]+.7152*v[1]+.0722*v[2];
export function tintShoe809(original,reference,color){
 if(!color||!validShoeColor809(color))return original;
 if(original===reference)return color.toLowerCase();
 const source=luma(rgb(original)),anchor=luma(rgb(reference)),target=rgb(color);
 // Additive shade transfer lets black uppers become white without flattening
 // the visible suede/leather contrast; it also preserves dark perforations.
 const delta=(source-anchor)*.72;
 return '#'+target.map(v=>Math.round(Math.max(0,Math.min(255,v+delta))).toString(16).padStart(2,'0')).join('');
}
