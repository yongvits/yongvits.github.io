import {hairOffsets791} from './hair-adjust791.js?v=79.1';
import * as T from 'three';
import {crossSection} from './faces.js?v=53.0';
const tau=Math.PI*2,smooth=T.MathUtils.smoothstep,lerp=T.MathUtils.lerp;
function random(x,y,seed=0){let n=Math.imul(x+seed*131,374761393)+Math.imul(y+seed*59,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
// A base-color UV texture, not a second scalp mesh. Hair color fades into
// the character's own skin. Front forehead and cheeks stay skin-colored.
const textures75=new Map();
export function scalpTexture75(head,state,spec,hairColor){
 const mesh=head.getObjectByName('Head');if(!mesh)return;
 const w=state.previewLite?384:768,h=w/2,skin=new T.Color(state.skin),root=new T.Color(hairColor);
 const {dy,dz,thickness}=hairOffsets791(state);
 const key=[w,state.skin,hairColor,state.blush,state.face,state.jaw,state.forehead,state.templeWidth,state.cheekWidth,state.chinWidth,!!spec.buzz,!!spec.fade,dy,dz,spec.buzz?thickness:0].join('/');
 const apply=map=>{const old=mesh.material,material=old.clone();if(old.vertexColors)old.dispose();material.color.set(0xffffff);material.vertexColors=false;material.map=map;material.roughness=.84;mesh.material=material;mesh.userData.scalpTexture=true};
 if(textures75.has(key)){apply(textures75.get(key));return;}
 const data=new Uint8Array(w*h*4),baseSkin=new T.Color(),cheek=new T.Color('#e57779');
 const isBuzz=!!spec.buzz,isFade=!!spec.fade;
 const follicle=root.clone().multiplyScalar(.50),shadow=isBuzz?root.clone().multiplyScalar(.86):skin.clone().lerp(root,.80).multiplyScalar(.88),color=new T.Color();
 for(let iy=0;iy<h;iy++){
  const v=(iy+.5)/h,theta=(1-v)*Math.PI;
  const y=1.43+Math.cos(theta);
  for(let ix=0;ix<w;ix++){
   const u=(ix+.5)/w,phi=u*tau;
   const x=-Math.cos(phi)*Math.sin(theta),z=Math.sin(phi)*Math.sin(theta);
   const az=Math.atan2(x,z-dz/.70),side=Math.abs(az),front=Math.cos(az);
   // Natural sideburn falls just in front of the ear and tapers down.
   const temple=Math.exp(-(((side-1.30)/.19)**2));
   const edge=lerp(isFade||isBuzz?1.24:1.34,2.02,smooth(front,.06,.83))-.22*temple;
   const density=smooth(y-dy,edge,edge+(isBuzz?lerp(.27,.105,smooth(front,.30,.90)):isFade?.32:.19));
   const fade=isBuzz?1:1-smooth(front,.83,.995)*.16;
   const cover=T.MathUtils.clamp(density*fade*(isBuzz?1+thickness*.28:1),0,1);
   // Irregular little follicles and short down-growing dashes. The fade
   // is lower-density at edges and solid near the main hair root.
   const gx=u*240,gy=v*128,cx=Math.floor(gx),cy=Math.floor(gy);
   const rx=gx-cx-.30-.40*random(cx,cy,1),ry=gy-cy-.30-.40*random(cx,cy,2);
   const r=Math.hypot((rx+.13*ry)/.22,ry/(isBuzz?.44:.38));
   const mark=(1-smooth(r,.42,1.07))*(random(cx,cy,3)<.15+.85*cover?1:0);
   const grain=(random(ix,iy,4)-.5)*.035*cover;
   baseSkin.copy(skin);
   if(state.blush==='flush'||state.blush==='oval'){
     const soft=state.blush==='flush',px=Math.abs(x*.79*crossSection(state.face,y-1.43,state.jaw,state))-.416,py=(y-1.43)+.228;
     const rr=(px/(soft?.127:.096))**2+(py/(soft?.086:.05))**2;
     const weight=soft?.44*Math.exp(-2*rr):.55*(1-smooth(rr,.48,1.30));
     baseSkin.lerp(cheek,weight*smooth(z,.18,.5));
   }
   color.copy(baseSkin).lerp(shadow,cover*(isBuzz?.98:isFade?.73:.66));
   color.lerp(follicle,mark*cover*(isBuzz?.92:.67));
   color.multiplyScalar(1+grain);
   color.convertLinearToSRGB();
   const j=(iy*w+ix)*4;data[j]=Math.round(T.MathUtils.clamp(color.r,0,1)*255);data[j+1]=Math.round(T.MathUtils.clamp(color.g,0,1)*255);data[j+2]=Math.round(T.MathUtils.clamp(color.b,0,1)*255);data[j+3]=255;
  }
 }
 const map=new T.DataTexture(data,w,h,T.RGBAFormat);map.colorSpace=T.SRGBColorSpace;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;
 if(textures75.size>=6){const first=textures75.keys().next().value;textures75.get(first).dispose();textures75.delete(first)}textures75.set(key,map);apply(map);
}

export function legacyScalp75(state){
 if(state.hair==='bald'&&!state.hairMix)return null;
 if(state.hairMix)return ['crop','pony','twins'].includes(state.hairMix.back)?{fade:false}:null;
 if(state.hair==='buzz')return {buzz:true,fade:true};
 if(/crop|pixie|taper|buzz|crew|slick|french|undercut|hawk|spikes|shortFringe|flat|thaiJuk|thaiKlae|thaiMahat/i.test(state.hair))return {fade:true};
 if(/sweep|business|sidePart|quiff|pomp|brushUp|twoBlock|ivy|topknot|bun|pony|braid|afro|curls|coilCloud|feather/i.test(state.hair))return {fade:false};
 return null;
}
