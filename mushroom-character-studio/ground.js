import {MathUtils,Vector3 as V,Quaternion} from 'three';
const down=new V(0,-1,0);
// Average nearby support samples in slope space to round the switch
// between heel and toe. The convex support envelope stays above the sole.
function soleSupport(sole,pitch,smooth){
 const cosine=Math.cos(pitch),slope=Math.tan(pitch);
 let center=-Infinity,heel=-Infinity,toe=-Infinity;
 const radius=.036;
 for(const point of sole){
  const height=point.z*slope-point.y;
  center=Math.max(center,height);
  if(smooth){
   heel=Math.max(heel,height-point.z*radius);
   toe=Math.max(toe,height+point.z*radius);
  }
 }
 return cosine*(smooth?(2*center+heel+toe)*.25:center);
}
// Solve in root space. Both leg chains share the same pelvis height.
export function ground(legs,hips,rest,g,name,t,sportFeet){
 const s=Math.sin(t),c=Math.cos(t);
 const length0=legs[0].shin.position.length()+legs[0].foot.position.length();
 const cycle=t/(2*Math.PI)%1;
 const ease=x=>.5-.5*Math.cos(Math.PI*x);
 let lift=0,step=0,u=0,travel=0;
 if(name==='Hop'){
  // Bend, extend, tuck in flight, absorb the landing and recover.
  const f=Math.max(0,Math.min(1,(cycle-.30)/.40));
  lift=.26*Math.sin(Math.PI*f)**2;
  const bend=cycle<.16?.21*ease(cycle/.16):cycle<.3?.21*ease((.3-cycle)/.14):
    cycle<.7?.115*Math.sin(Math.PI*f)**2:cycle<.84?.19*ease((cycle-.7)/.14):.19*ease((1-cycle)/.16);
  hips.position.y+=length0*(lift-bend-.008);
  hips.position.z-=length0*bend*.34;
 }else if(name==='Side step'){
  step=Math.floor(cycle*4);u=cycle*4-step;
  travel=Math.min(.32,length0*.36);
  hips.position.x-=travel*.5*c;
  hips.position.y-=length0*(.055+.035*Math.cos(4*t));
 }
 // A smooth minimum keeps the support knee slightly bent as the feet trade load.
 const softMin=(a,b,w)=>Math.min(a,b)-Math.max(0,w-Math.abs(a-b))**2/(4*w);
 const limits=[];
 const pitches=[];
 const targets=legs.map(({side,thigh,shin,foot,sole})=>{
  let pitch=0;
  const length=shin.position.length()+foot.position.length();
  const end=rest.clone().add(thigh.position).add(shin.position).add(foot.position);
  if(g){
   const rear=side*s,air=side*c;
   const roll=MathUtils.smoothstep(air,-.95,.14);
   const push=g.flight?.56+.54*g.lift:.20+.86*g.lift;
   const landing=g.flight?.14:.12+.36*g.reach;
   // Blend toe-off into heel strike across the reversal of the swing.
   const leverage=MathUtils.lerp(push,landing,MathUtils.smoothstep(rear,-.34,.34));
   const lift=MathUtils.smoothstep(air,-.08,.30);
   pitch=roll*(-rear*leverage+lift*.11);
   if(g.flight) pitch=roll*(.11+.34*(1-rear)*push+.08*air);
   const swing=Math.max(0,air);
   // Bring the heel up earlier, then open the knee before heel strike.
   const recovery=swing*swing*(1-(g.flight?.34:.19)*rear);
   end.z+=side*s*g.reach*length;
   end.y+=length*(g.lift*(g.flight?.62:.88)*recovery+g.flight*.78*Math.max(0,1-1.85*c*c)**2);
  }else if(name==='Hop')end.y+=lift*length0;
  else if(name==='Side step'){
   // Out and together, then back and together. Never move the support target.
   const moving=side===[1,-1,-1,1][step];
   const start=step===0?-1:step===1?side:step===2?1:side;
   end.x+=travel*(start*.5+(moving?(step<2?1:-1)*ease(u):0));
   if(moving)end.y+=.105*length*Math.sin(Math.PI*u)**2;
  }
  if(name==='Hop')pitch=.95*lift;
  if(name==='Side step'&&side===[1,-1,-1,1][step])pitch=.12*Math.sin(Math.PI*u)**2;
  if(sportFeet)pitch=sportFeet(side,end);
  pitches.push(pitch);
  if((g||pitch||sportFeet)&&sole.length){
   const height=soleSupport(sole,pitch,Boolean(g||sportFeet));
   const restY=rest.y+thigh.position.y+shin.position.y+foot.position.y;
   end.y+=(g||sportFeet?height:Math.max(0,height))-restY;
  }
  const offset=thigh.position.clone().applyQuaternion(hips.quaternion);
  const delta=end.clone().sub(offset).sub(hips.position);
  const reach=g?.flight?.992:g?.996:1;
  limits.push(end.y-offset.y+Math.sqrt(Math.max(0,(length*reach)**2-delta.x**2-delta.z**2)));
  return end;
 });
 if(g){
  const bound=softMin(limits[0],limits[1],(g.flight?.145:.042)*length0);
  hips.position.y=softMin(hips.position.y,bound,(g.flight?.145:.060)*length0);
 }else if(sportFeet){
  const margin=.025*length0;
  hips.position.y=softMin(hips.position.y,softMin(limits[0],limits[1],margin),margin);
 }else hips.position.y=Math.min(hips.position.y,...limits);
 legs.forEach(({thigh,shin,foot},i)=>{
  const origin=hips.position.clone().add(thigh.position.clone().applyQuaternion(hips.quaternion)),axis=targets[i].clone().sub(origin);
  const d=axis.length(),a=shin.position.length(),b=foot.position.length();
  axis.normalize();
  const along=(a*a-b*b+d*d)/(2*d);
  const pole=new V(0,0,1).addScaledVector(axis,-axis.z).normalize();
  const knee=origin.clone().addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along)));
  thigh.quaternion.setFromUnitVectors(down,knee.clone().sub(origin).normalize());
  const lower=new Quaternion().setFromUnitVectors(down,targets[i].sub(knee).normalize());
  shin.quaternion.copy(thigh.quaternion).invert().multiply(lower);
  thigh.quaternion.premultiply(hips.quaternion.clone().invert());
  foot.quaternion.copy(lower).invert().multiply(new Quaternion().setFromAxisAngle(new V(1,0,0),pitches[i]));
 });
}

