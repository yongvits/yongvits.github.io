import * as THREE from 'three';
export type LightingSettings={azimuth:number,elevation:number,key:number,fill:number,rim:number,ambient:number,environment:number,exposure:number,keyColor:string};
export const DEFAULT_LIGHTING:LightingSettings={azimuth:38,elevation:40,key:1.65,fill:.55,rim:.6,ambient:.55,environment:.45,exposure:1,keyColor:'#fff5e9'};
export const lightingPresets=[
 {name:'Studio',settings:{...DEFAULT_LIGHTING}},
 {name:'Side light',settings:{...DEFAULT_LIGHTING,azimuth:82,elevation:26,key:2.35,fill:.10,rim:.18,ambient:.12,environment:.1}},
 {name:'Soft daylight',settings:{...DEFAULT_LIGHTING,azimuth:-24,elevation:55,key:1.4,fill:.85,rim:.25,ambient:.75,environment:.65,keyColor:'#e8f2ff'}},
 {name:'Dramatic rim',settings:{...DEFAULT_LIGHTING,azimuth:138,elevation:35,key:2.65,fill:.15,rim:1.4,ambient:.16,environment:.16}},
] as const;
export const lightRanges={azimuth:[-180,180],elevation:[-20,90],key:[0,4],fill:[0,2],rim:[0,3],ambient:[0,1.5],environment:[0,2],exposure:[.25,2]} as const;
export type LightNumber=keyof typeof lightRanges;
export function cleanLighting(l?:Partial<LightingSettings>):LightingSettings{
 const out={...DEFAULT_LIGHTING};for(const k of Object.keys(lightRanges) as LightNumber[]){const v=l?.[k];if(typeof v==='number'&&Number.isFinite(v))out[k]=Math.max(lightRanges[k][0],Math.min(lightRanges[k][1],v))}
 if(typeof l?.keyColor==='string'&&/^#[0-9a-f]{6}$/i.test(l.keyColor))out.keyColor=l.keyColor;
 return out;
}
export function lightDirection(l:LightingSettings){
 const a=l.azimuth*Math.PI/180,e=l.elevation*Math.PI/180;
 return new THREE.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)).normalize()
}
const unlitMaterials=new WeakMap<THREE.Material,THREE.MeshBasicMaterial>();
// Temporary preview-only material substitution. Source materials and all rig/
// morph data remain intact for reshaping and writing the selected GLB.
export function renderSurface<T>(root:THREE.Object3D,unlit:boolean,draw:()=>T):T{
 if(!unlit)return draw();
 const saved:[THREE.Mesh,THREE.Material][]=[];
 root.traverse(o=>{const m=o as THREE.Mesh;if(!m.isMesh||!m.visible||Array.isArray(m.material))return;
  const s=m.material as THREE.MeshStandardMaterial;let basic=unlitMaterials.get(s);
  if(!basic){basic=new THREE.MeshBasicMaterial({toneMapped:false,vertexColors:true});unlitMaterials.set(s,basic)}
  if(basic.map!==s.map||basic.vertexColors!==s.vertexColors){basic.map=s.map;basic.vertexColors=s.vertexColors;basic.needsUpdate=true}
  basic.color.copy(s.color);basic.side=s.side;basic.transparent=s.transparent;basic.depthWrite=s.depthWrite;if(basic.alphaTest!==s.alphaTest){basic.alphaTest=s.alphaTest;basic.needsUpdate=true}basic.alphaToCoverage=s.alphaToCoverage;
  saved.push([m,s]);m.material=basic;
 });
 try{return draw()}finally{for(const [m,s] of saved)m.material=s}
}
