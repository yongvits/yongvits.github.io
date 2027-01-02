import * as THREE from 'three';
export type PBRSettings={enabled:boolean,roughness:number,metalness:number,normalStrength:number};
export const DEFAULT_PBR:PBRSettings={enabled:true,roughness:.64,metalness:0,normalStrength:.28};
const clamp=(v:unknown,d:number,lo=0,hi=1)=>typeof v==='number'&&Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):d;
export function cleanPBR(x?:Partial<PBRSettings>):PBRSettings{
 return {enabled:x?.enabled!==false,roughness:clamp(x?.roughness,DEFAULT_PBR.roughness,.15,1),metalness:clamp(x?.metalness,0),normalStrength:clamp(x?.normalStrength,DEFAULT_PBR.normalStrength,0,1.5)};
}
export const pbrPresets=[
 {name:'Natural skin',settings:{...DEFAULT_PBR}},
 {name:'Matte',settings:{enabled:true,roughness:.86,metalness:0,normalStrength:.18}},
 {name:'Soft satin',settings:{enabled:true,roughness:.43,metalness:0,normalStrength:.23}},
 {name:'Dewy',settings:{enabled:true,roughness:.28,metalness:0,normalStrength:.32}},
] as const;
let pending:Promise<{normal:THREE.Texture,rough:THREE.Texture}>|undefined;
export function loadPBRMaps(){
 if(!pending){const loader=new THREE.TextureLoader();const root=new URL('./pbr/',location.href);
 pending=Promise.all([loader.loadAsync(new URL('skin-normal.webp',root).href),loader.loadAsync(new URL('skin-roughness.webp',root).href)]).then(([normal,rough])=>{
  for(const t of [normal,rough]){t.flipY=false;t.colorSpace=THREE.NoColorSpace;t.anisotropy=4;t.needsUpdate=true}
  return {normal,rough};
 }).catch(e=>{pending=undefined;throw e})}
 return pending;
}
export async function applyPBR(mat:THREE.MeshStandardMaterial,p:PBRSettings){
 if(!p.enabled)return;
 const maps=await loadPBRMaps();mat.normalMap=maps.normal;mat.normalScale.setScalar(p.normalStrength);mat.roughnessMap=maps.rough;mat.roughness=p.roughness;mat.metalness=p.metalness;mat.envMapIntensity=1;mat.needsUpdate=true;
}
// Pack one model-wide texture atlas. The upper 1984 rows correspond to the skin
// UVs; the lower strip provides neutral normal and metallic-roughness patches
// for the eye, tooth and tongue vertices, avoiding changes to their material.
export function pbrAtlases(mat:THREE.MeshStandardMaterial){
 if(!mat.normalMap||!mat.roughnessMap)return null;
 const N=2048,H=2048,A=3072;
 const norm=document.createElement('canvas');norm.width=N;norm.height=A;
 const nc=norm.getContext('2d')!;nc.fillStyle='rgb(128,128,255)';nc.fillRect(0,0,N,A);nc.drawImage(mat.normalMap.image,0,0,N,H);
 const packed=document.createElement('canvas');packed.width=N;packed.height=A;
 const pc=packed.getContext('2d',{willReadFrequently:true})!;pc.drawImage(mat.roughnessMap.image,0,0,N,H);
 const d=pc.getImageData(0,0,N,H),p=d.data,m=Math.round(mat.metalness*255);
 for(let i=0;i<p.length;i+=4){p[i]=255;p[i+1]=Math.round(p[i+1]*mat.roughness);p[i+2]=m;p[i+3]=255}pc.putImageData(d,0,0);
 // u .16, .50, .84, all v .985. Eye, teeth and tongue use independent roughness.
 for(const [i,r] of [.3,.45,.58].entries()){pc.fillStyle='rgb(255,'+Math.round(r*255)+',0)';const x=i===0?0:i===1?1024:1536;pc.fillRect(x,H,i===0?1024:512,A-H)}
 const normal=new THREE.CanvasTexture(norm),orm=new THREE.CanvasTexture(packed);
 for(const t of [normal,orm]){t.flipY=false;t.colorSpace=THREE.NoColorSpace;t.needsUpdate=true}
 return {normal,orm,normalScale:mat.normalScale.clone()};
}
