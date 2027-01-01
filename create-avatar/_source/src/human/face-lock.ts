// Protect anatomical feature vertices from head-outline targets. The original MakeHuman
// feature morphs define the protected regions; a smooth metric falloff blends them into
// the cheeks, forehead and jaw. This mask applies ONLY to head-outline deltas.
import type {HumanPackage} from './runtime';
import {DETAIL_SLIDERS} from './sliders';
const cached=new WeakMap<HumanPackage,Float32Array>();
const smooth=(v:number)=>{const t=Math.max(0,Math.min(1,v));return t*t*(3-2*t)};
export function headOutlineMask(pkg:HumanPackage):Float32Array {
 const prior=cached.get(pkg);if(prior)return prior;
 const b=pkg.base,n=b.length/3,core=new Uint8Array(n);
 for(const slider of DETAIL_SLIDERS.filter(s=>['eyes','nose','mouth'].includes(s.group))){
  for(const name of [...slider.neg,...slider.pos]){
   const m=pkg.morphs.get(name);if(!m)continue;
   for(let j=0;j<m.idx.length;j++){
    const i=m.idx[j],o=i*3,x=Math.abs(b[o]),y=b[o+1],z=b[o+2];
    // Ignore incidental authoring vertices outside the anatomical region.
    const valid=slider.group==='eyes'?x<=.064&&y>=1.525&&y<=1.605&&z>=.086:
       slider.group==='nose'?x<=.035&&y>=1.49&&y<=1.575&&z>=.045:
       x<=.048&&y>=1.453&&y<=1.525&&z>=.060;
    if(valid&&Math.hypot(m.d[j*3],m.d[j*3+1],m.d[j*3+2])*m.scale>.00012)core[i]=1;
   }
  }
 }
 // Radius-limited spatial hash. Feature borders use a C1 smoothstep, not a hard cut.
 const cell=.025,grid=new Map<string,number[]>(),key=(x:number,y:number,z:number)=>x+','+y+','+z;
 for(let i=0;i<n;i++)if(core[i]){const o=i*3,k=key(Math.floor(b[o]/cell),Math.floor(b[o+1]/cell),Math.floor(b[o+2]/cell));let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(i)}
 const mask=new Float32Array(n);
 for(let i=0;i<n;i++){
  const o=i*3,x=b[o],y=b[o+1],z=b[o+2];
  if(core[i]){mask[i]=0;continue}
  // Only the head/neck may receive an outline adjustment.
  const neck=smooth((y-1.35)/.065);
  if(!neck){mask[i]=0;continue}
  const cx=Math.floor(x/cell),cy=Math.floor(y/cell),cz=Math.floor(z/cell);let d2=cell*cell;
  for(let a=-1;a<=1;a++)for(let d=-1;d<=1;d++)for(let c=-1;c<=1;c++){
   for(const j of grid.get(key(cx+a,cy+d,cz+c))||[]){
    const p=j*3,dd=(x-b[p])**2+(y-b[p+1])**2+(z-b[p+2])**2;if(dd<d2)d2=dd;
   }
  }
  mask[i]=neck*smooth(Math.sqrt(d2)/cell);
 }
 cached.set(pkg,mask);return mask;
}
