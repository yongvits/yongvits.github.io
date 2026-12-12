import {Vector3 as V,Quaternion} from 'three';
const down=new V(0,-1,0);
// Solve in root space. Both leg chains share the same pelvis height.
export function ground(legs,hips,rest,g,name,t){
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
 const targets=legs.map(({side,thigh,shin,foot})=>{
  const length=shin.position.length()+foot.position.length();
  const end=rest.clone().add(thigh.position).add(shin.position).add(foot.position);
  if(g){
   const swing=Math.max(0,side*c);
   end.z+=side*s*g.reach*length;
   end.y+=length*(g.lift*swing*swing+g.flight*.78*Math.max(0,1-1.85*c*c)**2);
  }else if(name==='Hop')end.y+=lift*length0;
  else if(name==='Side step'){
   // Out and together, then back and together. Never move the support target.
   const moving=side===[1,-1,-1,1][step];
   const start=step===0?-1:step===1?side:step===2?1:side;
   end.x+=travel*(start*.5+(moving?(step<2?1:-1)*ease(u):0));
   if(moving)end.y+=.105*length*Math.sin(Math.PI*u)**2;
  }
  const delta=end.clone().sub(thigh.position).sub(hips.position);
  hips.position.y=Math.min(hips.position.y,end.y-thigh.position.y+Math.sqrt(Math.max(0,length**2-delta.x**2-delta.z**2)));
  return end;
 });
 legs.forEach(({thigh,shin,foot},i)=>{
  const origin=hips.position.clone().add(thigh.position),axis=targets[i].clone().sub(origin);
  const d=axis.length(),a=shin.position.length(),b=foot.position.length();
  axis.normalize();
  const along=(a*a-b*b+d*d)/(2*d);
  const pole=new V(0,0,1).addScaledVector(axis,-axis.z).normalize();
  const knee=origin.clone().addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along)));
  thigh.quaternion.setFromUnitVectors(down,knee.clone().sub(origin).normalize());
  const lower=new Quaternion().setFromUnitVectors(down,targets[i].sub(knee).normalize());
  shin.quaternion.copy(thigh.quaternion).invert().multiply(lower);
  foot.quaternion.copy(lower).invert();
 });
}
