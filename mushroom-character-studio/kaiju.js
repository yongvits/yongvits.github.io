import * as T from 'three';
import {catalog} from './wardrobe.js?v=studio20';
// Hip, midsection, shoulder, bicep, forearm, thigh, ankle, foot and reach.
const cuts={
 lava:[.43,.46,.51,.164,.205,.189,.135,.20,.88],
 reef:[.48,.424,.36,.127,.114,.20,.134,.195,.76],
 thorn:[.54,.51,.41,.156,.14,.208,.148,.214,.82],
 crab:[.39,.52,.57,.14,.19,.163,.111,.167,.79],
 frost:[.439,.48,.60,.206,.22,.193,.169,.214,1.06],
 bat:[.366,.341,.44,.12,.151,.152,.095,.158,1.03]
};
export function suit(body,s,d,y,turned,sphere,mat){
 const id=s.outfit,crab=id==='crab',frost=id==='frost',wing=id==='bat',lava=id==='lava';
 const base=mat(s.shirt),trim=mat(s.accentColor||catalog[id][3]),legs=mat(s.pants),arms=mat(s.sleeveColor||s.shirt),feet=mat(s.shoeColor||s.pants);
 const [a,b,c,r,w,l,k,p,reach]=cuts[id],bulk=.75+s.monsterBody*.005,arm=.7+s.monsterArms*.006,leg=.74+s.monsterLegs*.0052;
 const hip=a*d.hip*bulk,mid=b*d.waist*bulk,shoulder=c*d.shoulder*bulk,dep=.87*d.depth;
 const profile=[[0,.53],[hip*.56,.56],[hip*.9,.64],[hip,.76],[mid,.99],[shoulder,1.21],[shoulder*.95,1.3],[shoulder*.65,1.37],[.135,1.41],[0,1.41]];
 turned('Torso',base,profile.map(([x,h])=>[x,y(h)]),dep);
 const ball=(name,color,x,h,z,X,Y,Z,bone)=>{
  const m=sphere(body,name,color,x,y(h),z,X,Y,Z);m.userData.joint=bone;return m;
 };
 function spike(color,origin,dir,radius,bone){
  const v=new T.Vector3(...dir),m=new T.Mesh(new T.ConeGeometry(radius,v.length(),12),color);
  m.name='Horn';m.position.set(...origin).addScaledVector(v,.5);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());m.userData.joint=bone;body.add(m);
 }
 ball('Neck',base,0,1.41,0,.15,.09,.15);
 const bands=crab?3:wing?4:6;
 for(let i=0;i<bands;i++){
  const t=i/(bands-1),h=.68+.57*t;
  const j=profile.findIndex(q=>q[1]>=h),[x0,h0]=profile[j-1],[x1,h1]=profile[j];
  const x=x0+(x1-x0)*(h-h0)/(h1-h0);
  ball('Belly shield',frost?legs:trim,0,h,x*dep*.88,x*(crab?.76:.70),(.365/bands+.012)*d.torso,x*dep*.28);
 }
 const {x:sx,y:sy,z:sz}=body.scale;
 const stance=Math.max(hip*.49,l*leg*1.08,p*leg*1.1);
 for(const sign of [-1,1]){
  const side=sign>0?'L':'R',hand='Hand_'+side,foot='Foot_'+side,upper='UpperArm_'+side;
  const x=sign*stance,H=Math.min(.117*leg,y(.25)*sy*.78),P=p*leg;
  const legMesh=turned('Trouser leg',legs,[[0,.08],[k,.08],[k*1.08,.17],[k*1.16,.25],[k,.35],[l*.94,.47],[l,.56],[l*.92,.68],[l*.56,.75],[0,.76]].map(([r,h])=>[r*leg,y(h)]),1.13);
  legMesh.position.x=x;
  sphere(body,'Shoe',feet,x,H/sy,.058,P,H/sy,P*1.36);
  for(const toe of [-1,0,1]){
   const z=P*(1.14-.16*Math.abs(toe)),X=x+toe*P*.55;
   sphere(body,'Toe',feet,X,H*.76/sy,z,P*.40,H*.72/sy,P*.66).userData.joint=foot;
   spike(trim,[X,H*.68/sy,z+P*.34],[toe*.019,-H*.13/sy,P*.82],P*.24,foot);
  }
  const start=new T.Vector3(sign*shoulder*.87,y(1.29),0),dir=new T.Vector3(sign*.643,-.766,0);
  const length=reach*(.6+s.armLength*.008)*(y(1.316)-y(.68))*sy;
  const sleeve=turned('Arm.'+side,arms,[[0,-.085],[r*.83,-.04],[r,.08],[r,.24],[r*.74,.46],[w*.84,.54],[w,.72],[w*.89,.88],[w*.63,1],[0,1]].map(([R,t])=>[R*arm,t*length]),1);
  sleeve.position.copy(start);
  sleeve.geometry.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir)).scale(1/sx,1/sy,1/sz);
  const end=start.clone().add(dir.clone().multiplyScalar(length).divide(body.scale)),R=(crab?.214:frost?.179:.124)*arm;
  sphere(body,'Hand.'+side,arms,...end.toArray(),R/sx,R/sy,R/sz);
  if(crab){
   for(const j of [-1,1])spike(arms,[end.x+j*R*.56/sx,end.y-R*.38/sy,0],[(sign*.6-j*.26)*R/sx,-R*1.45/sy,.065],R*.52,hand);
  }else for(const j of [-1,0,1]){
   spike(trim,[end.x+j*R*.52/sx,end.y-R*.43/sy,.047],[sign*.042,-R*.97/sy,.064],R*.27,hand);
  }
  ball('Shoulder shell',lava||crab?legs:base,start.x,1.29,0,r*1.34*arm,r*.88*arm,r*1.42*arm,upper);
  if(wing){
   for(let i=0;i<5;i++)ball('Wing feather',i%2?base:trim,sign*(shoulder+.13),1.26-i*.099,-.22,.56-i*.066,.095,.078,'Wing_'+side).rotation.z=sign*.41;
  }else if(frost){
   for(let i=0;i<5;i++)spike(base,[start.x+(i-2)*.076*arm,start.y,.13],[sign*.052,-.24+.025*(i%2),.028],.078*arm,upper);
  }else{
   for(let i=0;i<(id==='thorn'?4:2);i++)spike(trim,[start.x+sign*i*.055,start.y+.018,0],[sign*(.105+i*.049),.118-i*.014,0],.067,upper);
  }
  if(lava||crab)ball('Carapace',legs,sign*mid*.38,.98,-mid*dep*.66,mid*.81,.379*d.torso,mid*.57);
 }
 if(['thorn','reef','lava'].includes(id)){
  for(let i=0;i<11;i++){
   const t=i/10,r=(.225-.19*t)*bulk,z=-hip*dep*.52-t*.92,h=.736-.42*Math.sin(t*1.94);
   ball('Tail',base,t*t*.39,h,z,r,r,r*1.3,'Tail_0_'+i);
   if(i%2===0)spike(trim,[t*t*.39,y(h)+r*.67,z],[0,r*.86,-r*.73],r*.45,'Tail_0_'+i);
  }
  for(let i=0;i<4;i++)spike(trim,[0,y(.77+i*.131),-mid*dep*.75],[0,.12,-.32],.105);
 }
}
