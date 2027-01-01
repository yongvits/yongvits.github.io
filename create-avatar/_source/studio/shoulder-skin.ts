import * as THREE from 'three';
import type {HumanAvatar} from '../src/human/runtime';
const baseWeights=new WeakMap<THREE.BufferGeometry,{j:Uint16Array,w:Float32Array}>();
const smooth=(a:number,b:number,x:number)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
/** Rebalance the original weights from neck/chest and deltoid into the clavicle.
 * It is a bind-space correction: same topology, 4 normalized weights, valid on
 * both WebGL skinning and standard GLB, with no extra morph targets. */
export function fixShoulderWeights(av:HumanAvatar){
 const mesh=av.group.children.find(o=>o.name==='body') as THREE.SkinnedMesh|undefined;if(!mesh)return;const g=mesh.geometry,p=g.getAttribute('position'),ix=g.getAttribute('skinIndex'),w=g.getAttribute('skinWeight');if(!ix||!w)return;
 let orig=baseWeights.get(g);if(!orig){orig={j:new Uint16Array(ix.array as ArrayLike<number>),w:new Float32Array(w.array as ArrayLike<number>)};baseWeights.set(g,orig)}ix.array.set(orig.j);w.array.set(orig.w);
 const find=(n:string)=>av.bones.findIndex(b=>b.name.endsWith(':'+n)),neck=av.bones[find('Neck')].getWorldPosition(new THREE.Vector3());
 for(const side of ['Left','Right'] as const){const sign=side==='Left'?1:-1,c=find(side+'Shoulder'),a=find(side+'Arm'),clav=av.bones[c].getWorldPosition(new THREE.Vector3()),arm=av.bones[a].getWorldPosition(new THREE.Vector3()),dx=Math.abs(arm.x-clav.x),inner=Math.abs(clav.x),outer=Math.abs(arm.x);
  const eligible=new Set([find('Spine1'),find('Spine2'),find('Neck'),c,a]);
  for(let i=0;i<p.count;i++){const x=p.getX(i)*sign,y=p.getY(i),z=p.getZ(i),t=(x-inner)/dx;
   const mask=smooth(-.12,.45,t)*(1-smooth(1.10,1.78,t))*smooth(arm.y-dx*.27,arm.y+dx*.28,y)*(1-smooth(neck.y+dx*.02,neck.y+dx*.46,y));
   if(mask<.002)continue;const W=new Map<number,number>();for(let k=0;k<4;k++){const q=orig.w[i*4+k];if(q>0)W.set(orig.j[i*4+k],q)}let allowed=0;for(const [j,v] of W)if(eligible.has(j))allowed+=v;
   if(allowed<.75)continue;let transfer=0;for(const [j,v] of W){if(j===c||!eligible.has(j))continue;const rate=mask*(j===a?.48:.82);W.set(j,v*(1-rate));transfer+=v*rate}W.set(c,(W.get(c)||0)+transfer);
   const sorted=[...W].sort((a,b)=>b[1]-a[1]).slice(0,4),total=sorted.reduce((a,b)=>a+b[1],0);for(let k=0;k<4;k++){ix.array[i*4+k]=sorted[k]?.[0]??0;w.array[i*4+k]=sorted[k]?sorted[k][1]/total:0}
  }
 }
 ix.needsUpdate=true;w.needsUpdate=true;
}
