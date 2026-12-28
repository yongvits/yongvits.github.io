import {tearStageWeight772} from './tears772.js?v=77.2';
import {lipStroke} from './lips55.js?v=55.0';
import * as T from 'three';
import {extraControls} from './expressions76.js?v=77.2';
export const vowels=['A','E','I','O','U'];
export const controls={Blink:'Close eyes',LookLeft:'Look left',LookRight:'Look right',Smile:'Smile',JawOpen:'Open mouth',Talk:'Talk',...Object.fromEntries(vowels.map(v=>[v,v])),...extraControls};
export const presets={Custom:'Base Face',...controls,Mix:'Custom mix'};
export function applyPreset(s,name){
 if(name==='Mix')return;
 for(const k in controls)s[k]=k===name?100:0;
 s.expression=name;
}
const cameraKeys=['CameraClosed','CameraBrowUpMinus','CameraBrowUpPlus','CameraBrowDownMinus','CameraBrowDownPlus'];
export const reactions={
 Base:{},Happy:{Smile:.92,Rosy:.45},Laugh:{Smile:.95,JawOpen:.75,Blink:.94,Rosy:.72},
 Shy:{Smile:.42,Rosy:1,Blink:.25,LookLeft:.54},Surprise:{O:.98,Raise:.96},
 Sulk:{Frown:.91,Lower:.83,Puff:.44},Puff:{Frown:.53,Puff:1,Lower:.4},
 Teary:{Frown:.8,Tears:1,Raise:.55},Squint:{Blink:.88,Smile:.52,Lower:.22},
 Blush:{Rosy:1},Delight:{Smile:.72,Raise:.76,JawOpen:.4,Rosy:.55}
};
export function faceWeights(s,t,duration){
 const w={};w.tearPhase77=Number.isFinite(s.tearClock77)?s.tearClock77/1.45:t/(duration||1)*Math.max(1,Math.round((duration||1)/1.45));for(const k in controls)w[k]=(s[k]||0)/100;
 for(const k of cameraKeys)w[k]=s.livePreview?(s[k]||0)/100:0;
 for(const k of ['CameraBlinkMinus','CameraBlinkPlus'])if(s.livePreview&&Number.isFinite(s[k]))w[k]=s[k]/100;
 const mix=(s.moodPower??85)/100;
 const emotion=reactions[s.mood]||reactions.Base;
 for(const [key,value] of Object.entries(emotion)){
   if(key==='Raise'||key==='Lower'){
     for(const side of ['Minus','Plus']){
       const id='CameraBrow'+(key==='Raise'?'Up':'Down')+side;
       w[id]=Math.max(w[id],value*mix);
     }
   }else w[key]=Math.max(w[key]||0,value*mix);
 }
 for(const [label,side] of [['Left','Plus'],['Right','Minus']]){
   for(const dir of ['Up','Down']){
     const key='CameraBrow'+dir+side;
     w[key]=Math.max(w[key]||0,w['Brow'+dir+label]||0);
   }
   const up='CameraBrowUp'+side,down='CameraBrowDown'+side,diff=w[up]-w[down];
   w[up]=Math.max(0,diff);w[down]=Math.max(0,-diff);
 }
 if(w.Frown)w.Smile*=1-w.Frown;
 if(w.Smirk)w.Smile*=1-w.Smirk;
 if(s.naturalEyes&&!s.live?.track&&!w.LookLeft&&!w.LookRight&&w.CameraBlinkMinus===undefined){
   const a=2*Math.PI*t/duration*Math.max(1,Math.round(duration/4));
   const shift=.32*Math.tanh(3*Math.sin(a)*Math.cos(2*a))*(.5-.5*Math.cos(a));
   w.LookLeft=Math.max(0,shift);w.LookRight=Math.max(0,-shift);
 }
 const period=(duration||1)/Math.max(1,duration>12?Math.round(duration/3.7):1);
 const blink=s.livePreview||s.live?.blink===false?0:Math.min(1,Math.max(0,(.103-Math.abs(t%period-period*.54))/.08));
 w.Blink+=blink*(1-w.Blink);
 for(const [label,side] of [['Left','Plus'],['Right','Minus']]){
   const key='CameraBlink'+side,manual=w['Wink'+label]||0;
   if(w[key]===undefined&&manual>0)w[key]=Math.max(w.Blink,manual);
 }
 const gaze=(w.LookLeft-w.LookRight)*(w.CameraBlinkMinus===undefined?1-w.Blink:1);
 w.LookLeft=Math.max(0,gaze);w.LookRight=Math.max(0,-gaze);
 // The editor can keep talking while the selected body clip is paused.
 // Exports omit the preview clock so that speech is still baked to their own timeline.
 const f=Number.isFinite(s.talkClock182)?s.talkClock182*(5/1.65):t/(duration||1)*5*Math.max(1,Math.round((duration||1)/1.65));
 const syllable=Math.floor(f)%5;
 w[vowels[syllable]]+=w.Talk*Math.sin(Math.PI*f)**2;
 const sum=Math.max(1,vowels.reduce((n,v)=>n+w[v],w.JawOpen+w.CameraClosed));
 for(const k of [...vowels,'JawOpen','CameraClosed'])w[k]/=sum;
 return w;
}
// Use precisely the same per-eye values in the viewport and baked GLB tracks.
export function meshWeight(mesh,key,w){
 if(mesh.userData.tearFall77&&key.startsWith('TearStage'))return tearStageWeight772(mesh,key,w);
 const eye=mesh.userData.liveEyeSide;
 const wink=eye===-1?w.CameraBlinkMinus:eye===1?w.CameraBlinkPlus:undefined;
 return key==='Blink'&&wink!==undefined?wink:
  wink!==undefined&&(key==='LookLeft'||key==='LookRight')?(w[key]||0)*(1-wink):w[key]||0;
}
export function setFace(meshes,w){
 for(const m of meshes)for(const [key,i] of Object.entries(m.morphTargetDictionary))
  m.morphTargetInfluences[i]=meshWeight(m,key,w);
}
function morph(mesh,key,fn){
 const g=mesh.geometry,p=g.attributes.position.clone();
 for(let i=0;i<p.count;i++)p.setXYZ(i,...fn(p.getX(i),p.getY(i),p.getZ(i),i));
 p.name=key;(g.morphAttributes.position??=[]).push(p);
}
export function browRig(meshes,side,depth){
 const label=side<0?'Minus':'Plus';
 for(const [i,m] of meshes.entries()){
  m.name='Brow_'+label+'_'+i;
  for(const [name,dy] of [['Up',.114],['Down',-.038]])morph(m,'CameraBrow'+name+label,(x,y,z)=>{
   const inner=Math.max(0,1-Math.abs(x)/.65),Y=y+dy*(.92+.25*inner);
   return [x,Y,z+depth(x,Y)-depth(x,y)];
  });
  morph(m,'Worry',(x,y,z)=>{
   const inner=1-T.MathUtils.smoothstep(Math.abs(x),.16,.48);
   const Y=y+.052*inner-.025*(1-inner);
   return [x,Y,z+depth(x,Y)-depth(x,y)];
  });
  morph(m,'Furrow',(x,y,z)=>{
   const inner=1-T.MathUtils.smoothstep(Math.abs(x),.16,.48);
   const Y=y-.065*inner+.022*(1-inner),X=x-side*.012*inner;
   return [X,Y,z+depth(X,Y)-depth(x,y)];
  });
  m.updateMorphTargets();
 }
}
export function gazeInk(mesh,depth){
 for(const sign of [-1,1])morph(mesh,sign<0?'LookRight':'LookLeft',(x,y,z)=>{
  const X=x+sign*.038;return [X,y,z+depth(X,y)-depth(x,y)];
 });
 mesh.updateMorphTargets();
}
export function mouthRig(head,first,depth,width,cy,dark){
 const parts=head.children.slice(first);
 const solid=parts[0].name==='Mouth cavity';
 const size=solid?parts[0].scale.x:width;
 const height=solid?parts[0].scale.y:.074;
 // Bake the existing local offsets into the neutral vertices once.
 for(const m of parts){
  m.updateMatrix();m.geometry.applyMatrix4(m.matrix);
  m.position.set(0,0,0);m.rotation.set(0,0,0);m.scale.setScalar(1);
 }
 let sheet;
 if(!solid){
  const g=new T.SphereGeometry(1,48,24),p=g.attributes.position;
  const unit=p.clone();
  for(let i=0;i<p.count;i++){
   const x=p.getX(i)*width;
   const y=cy+unit.getY(i)*.002;
   p.setXYZ(i,x,y,depth(x,y)-.007+.002*unit.getZ(i));
  }
  sheet=new T.Mesh(g,dark);sheet.unit=unit;head.add(sheet);parts.push(sheet);
 }
 const shapes={JawOpen:[.86,.095,.012],A:[.91,.111,.018],E:[1.12,.058,.042],I:[1.21,.029,.025],O:[.60,.092,0],U:[.43,.052,0]};
 for(const [index,m] of parts.entries()){
  m.name='Lip_'+index;
  if(solid)morph(m,'CameraClosed',(x,y,z)=>{
   const X=x*.98,Y=cy+(y-cy)*(index===0?.075:.02);
   return [X,Y,depth(X,Y)+(index===0?.012:-.025)];
  });
  const span=Math.min(.26,Math.max(.105,width));
  morph(m,'Frown',(x,y,z)=>{
   const Y=cy+(y-cy)*.44-.058*Math.min(1,(x/size)**2);
   return [x,Y,z+depth(x,Y)-depth(x,y)];
  });
  morph(m,'Smile',(x,y,z)=>{
   const X=x*1.09,Y=y+.056*Math.min(1,(x/size)**2);
   return [X,Y,z+depth(X,Y)-depth(x,y)];
  });
  morph(m,'Smirk',(x,y,z)=>{
   const side=T.MathUtils.clamp(x/size,-1,1),Y=y+.052*Math.max(0,side)**2-.018*Math.max(0,-side)**2;
   return [x,Y,z+depth(x,Y)-depth(x,y)];
  });
  for(const [name,[wide,h,bend]] of Object.entries(shapes)){
   if(m.userData.roundLip){
     const path=Array.from({length:25},(_,j)=>{
       const a=(j/24-.5)*Math.PI,u=Math.sin(a);
       const X=u*span*wide,Y=cy-.24*h+bend*u*u+h*Math.cos(a);
       return new T.Vector3(X,Y,depth(X,Y)+.011);
     });
     const g=lipStroke(new T.CatmullRomCurve3(path),.013);
     const attr=g.attributes.position;attr.name=name;
     m.geometry.morphAttributes.position.push(attr);g.dispose();
     continue;
   }
   morph(m,name,(x,y,z,i)=>{
    const u=T.MathUtils.clamp(x/size,-1,1),arc=Math.sqrt(1-u*u);
    const X=x/size*span*wide,mid=cy-.24*h+bend*u*u;
    if(m===sheet){
     const Y=mid+sheet.unit.getY(i)*h;
     return [X,Y,depth(X,Y)+.007+.012*sheet.unit.getZ(i)];
    }
    if(solid){
     const Y=mid+(y-cy)*h/height;
     return [X,Y,depth(X,Y)+z-depth(0,cy)];
    }
    const Y=mid+h*arc+(y-cy)*.18;
    return [X,Y,depth(X,Y)+z-depth(x,y)+.006];
   });
  }
  if(m===sheet)delete m.unit;
  m.updateMorphTargets();
 }
}
