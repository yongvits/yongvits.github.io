import * as T from 'three';
import {crossSection} from './faces.js?v=53.0';
export const hairAdjustKeys791=['hairOffsetY791','hairOffsetZ791','hairThickness791'];
export const hairAdjustDefaults791=Object.fromEntries(hairAdjustKeys791.map(k=>[k,50]));
export const hairAdjustValue791=(s,k)=>T.MathUtils.clamp(Number.isFinite(s[k])?s[k]:50,0,100);
export const hairOffsets791=s=>({dy:(hairAdjustValue791(s,'hairOffsetY791')-50)*.0036,dz:(hairAdjustValue791(s,'hairOffsetZ791')-50)*.0034,thickness:(hairAdjustValue791(s,'hairThickness791')-50)/50});
export function hairAdjustDisplay791(k,v){return k==='hairThickness791'?Math.round(100+(v-50)*1.2)+'%':(v>50?'+':'')+(v-50)}
const center=1.43,clamp=T.MathUtils.clamp,smooth=T.MathUtils.smoothstep;
export function adjustHair791(head,first,s){
 const {dy,dz,thickness}=hairOffsets791(s);if(!dy&&!dz&&!thickness)return;
 const width=y=>Math.max(.35,.79*crossSection(s.face,clamp(y-center,-1,1),s.jaw,s));
 const p=new T.Vector3(),u=new T.Vector3(),n=new T.Vector3(),raw=new T.Vector3(),projected=new T.Vector3();
 function deform(point,normal,ornament=false){
   const oldY=point.y,oldZ=point.z,w=width(oldY);
   u.set(point.x/w,oldY-center,oldZ/.70);
   const r=u.length();
   raw.copy(point);raw.y+=dy;raw.z+=dz;
   // Roots travel tangentially along the skull. Interior and hairline stay at
   // their original radial clearance while the outer locks may follow the shift.
   const free=smooth(r,1.035,1.24),loose=1-smooth(oldY,1.10,1.46);
   projected.set(raw.x/width(raw.y),raw.y-center,raw.z/.70);
   if(projected.lengthSq()>1e-9){
     projected.normalize().multiplyScalar(r);
     projected.set(projected.x*width(projected.y+center),projected.y+center,projected.z*.70);
     point.copy(projected).lerp(raw,Math.max(free,loose*.82));
   }else point.copy(raw);
   if(!ornament&&thickness){
     // Expand only material above the fitted roots. Near the scalp this
     // scales shell thickness; lower locks use a small normal offset rather
     // than changing their length.
     const extra=Math.max(0,r-1.018);
     const capWeight=1-loose;
     const delta=clamp(extra*.58*thickness,-.115,.115)*capWeight;
     if(r>.001){
       point.x+=u.x/r*w*delta;point.y+=u.y/r*delta;point.z+=u.z/r*.70*delta;
     }
     if(normal&&loose){const amount=.055*thickness*loose*free;point.x+=normal.x*amount;point.z+=normal.z*amount;}
   }
   // Clamp root vertices back to their previous side of the scalp. This
   // stops thickening or a positional shift from opening a floating cap.
   if(!ornament&&r>.35&&r<1.035&&!loose){
     const q=Math.hypot(point.x/width(point.y),point.y-center,point.z/.70);
     if(q>r+.012&&Math.abs(point.y-center)<r+.012){
       const radial=Math.hypot(point.x/width(point.y),point.z/.70);
       if(radial>1e-5){const f=Math.sqrt(Math.max(0,(r+.012)**2-(point.y-center)**2))/radial;point.x*=Math.min(1,f);point.z*=Math.min(1,f);}
     }
   }
 }
 for(const m of head.children.slice(first)){
   if(!m.isMesh)continue;
   if(m.userData.ornament||/hair tie|hair ribbon/i.test(m.name)){p.copy(m.position);deform(p,null,true);m.position.copy(p);continue;}
   const g=m.geometry,pa=g.attributes.position,na=g.attributes.normal;if(!pa)continue;
   m.updateMatrix();const matrix=m.matrix.clone(),inverse=matrix.clone().invert(),normalMatrix=new T.Matrix3().getNormalMatrix(matrix);
   for(let i=0;i<pa.count;i++){
     p.fromBufferAttribute(pa,i).applyMatrix4(matrix);if(na)n.fromBufferAttribute(na,i).applyNormalMatrix(normalMatrix);
     deform(p,na?n:null);p.applyMatrix4(inverse);pa.setXYZ(i,p.x,p.y,p.z);
   }
   pa.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 }
}
