import {setArmSwing} from './gait.js?v=52.15';
export const mixName='Dance · My timeline';
export const styles=['Hip-Hop','K-Pop','Disco','Shuffle','Moonwalk','Spin','Robot','Funk Lock','Salsa','Twist','Ribbon Wave','Charleston'];
export const routines=Object.fromEntries(styles.map(x=>['Dance · '+x,x]));
export const initial=['Hip-Hop','K-Pop','Disco','Shuffle','Moonwalk','Spin','Disco','Hip-Hop'];
export function sequence(name,s){
 if(name===mixName)return s?.steps?.length?s.steps:initial;
 if(Object.hasOwn(routines,name))return [routines[name]];
 return null
}
export function cleanMix(s={}){
 const steps=Array.isArray(s.steps)?s.steps.filter(x=>styles.includes(x)).slice(0,16):[];
 return {steps:steps.length?steps:[...initial],bpm:Math.min(210,Math.max(50,+s.bpm||120)),spring:Math.min(100,Math.max(0,Number.isFinite(s.spring)?s.spring:65))};
}
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const tau=2*Math.PI;
// All phrases share a double-support rest pose. Foot contacts are
// solved in world space before a turn is applied around the vertical axis.
export function perform(list,phase,arms,hips,spine,head,L,stride){
 const beat=phase/tau*list.length*8%(list.length*8),style=list[Math.floor(beat/8)];
 const t=beat%8,n=Math.floor(t),u=t-n,k=n%2?1:-1;
 const w=ease(t/.60)*ease((8-t)/.60),a=Math.PI*t,p=Math.sin(a),q=Math.cos(a);
 const swing=Math.sin(a-.45),lift=Math.sin(Math.PI*u)**2,hit=ease((u-.09)/.29)-ease((u-.63)/.36);
 const hip=style==='Hip-Hop',pop=style==='K-Pop',disco=style==='Disco',glide=style==='Moonwalk',fast=style==='Shuffle',turn=style==='Spin';
 const sway=glide?.12*q:fast?.115*Math.cos(2*a):.16*p;
 hips.position.x+=L*w*sway;
 hips.position.y-=L*(.065+w*(hip?.115:fast?.065:.05)*(.5+.5*Math.cos(2*a)));
 hips.rotation.y=w*(glide?.64:.16*swing);
 spine.rotation.set(w*(hip?.16+.14*hit:glide?-.08:.05+.065*lift),w*(pop?.38*k*hit:-.24*swing),w*(disco?.20:pop?.14:.09)*p);
 head.rotation.set(w*(hip?.18:.08)*Math.sin(2*a-.35),-w*(glide?.42:.23*p),-.10*w*swing);
 // Quantized stops for the robot, continuous weight transfer for partner steps.
 const robot=style==='Robot',lock=style==='Funk Lock',latin=style==='Salsa',
   twist=style==='Twist',wave=style==='Ribbon Wave',jazz=style==='Charleston';
 const stop=Math.tanh(5*p),roll=Math.sin(a/2);
 if(robot){hips.rotation.y=.31*w*stop;spine.rotation.set(.12*w,0,-.11*w*stop);head.rotation.y=-.36*w*Math.tanh(6*q)}
 if(lock){hips.position.y-=L*.095*w*hit;spine.rotation.set(.24*w*hit,.35*w*k*hit,0)}
 if(latin){hips.rotation.y=.36*w*p;hips.rotation.z=.09*w*q;spine.rotation.y=-.49*w*p}
 if(twist){hips.rotation.y=.49*w*p;spine.rotation.y=-.78*w*p;hips.position.y-=L*.08*w*lift}
 if(wave){spine.rotation.z=.19*w*roll;head.rotation.z=-.17*w*roll}
 if(jazz){spine.rotation.x=w*(.12+.14*lift);hips.position.y-=L*.06*w*(1-lift)}
 for(const {side,arm,elbow,palm} of arms){
   const lead=side===k,accent=lead?hit:0;
   let spread=.35,pump=-.15,bend=.5;
   if(hip){spread=.50+.45*hit;pump=-.40-1.08*accent+.3*side*p;bend=1.13-.92*accent}
   if(pop){spread=.50+hit*(lead?(n%4<2?1.8:1.04):.28);pump=-.47-.44*hit;bend=.66+hit*(lead?-.52:.84)}
   if(disco){spread=.35+(side===(n<4?1:-1)?1.96*(.5-.5*q):.19);pump=-.32-.23*p;bend=.22+.67*(.5+.5*q)}
   if(fast){spread=.54+.22*lift;pump=-.15+side*.77*Math.sin(2*a);bend=1.08-.26*side*q}
   if(glide){spread=.34;pump=side*.74*swing;bend=.58-.34*side*swing}
   if(turn){spread=1.46-1.12*Math.sin(Math.PI*t/4)**2;pump=-.43;bend=.24+1.05*Math.sin(Math.PI*t/4)**2}
   if(robot){spread=.89+side*.57*stop;pump=-.66-.52*side*Math.tanh(5*q);bend=1.47}
   if(lock){spread=.42+accent*1.29;pump=-.52-.63*accent;bend=1.47-1.36*accent}
   if(latin){spread=.84+.46*side*p;pump=-.56+.43*side*q;bend=.86+.59*side*p}
   if(twist){spread=.50+.24*side*q;pump=-.55+.64*side*p;bend=1.12+.31*side*q}
   if(wave){spread=1.53+.86*side*roll;pump=-.25+.22*q;bend=.55+.44*side*Math.sin(a/2-.95)}
   if(jazz){spread=.47+.19*lift;pump=-.13+side*.94*p;bend=.39+.29*q}
   setArmSwing(arm,elbow,side,.35+w*(spread-.35),-.15+w*(pump+.15),.5+w*(bend-.5));
   palm.rotation.z=side*w*.26*Math.sin(2*a-.3)
 }
 const feet=(side,end)=>{
   const amount=L*stride/100*w;
   if(glide){
     const back=side===k;
     end.z+=amount*.235*(back?1:-1)*(1-2*ease(u));
     return back?0:.51*lift*w
   }
   if(twist){end.x+=side*amount*.095;end.z+=side*amount*.095*p;return .27*w*(.5+.5*side*q)}
   if(wave){end.x+=side*amount*.14;return 0}
   const step=fast?2*t:t,active=Math.floor(step)%2?1:-1;
   if(side!==active)return 0;
   const arc=Math.sin(Math.PI*(step%1))**2*w;
   if(jazz||latin||robot||lock){
     end.y+=L*arc*(jazz?.205:robot?.15:.09);
     end.x+=side*amount*arc*(latin?.24:lock?.27:.07);
     end.z+=amount*arc*(jazz?(n%4<2?.49:-.32):latin?.25*k:.10);
     return arc*(jazz?(n%4<2?-.32:.47):.16)
   }
   end.y+=L*arc*(turn?.065:fast?.19:hip?.13:.10);
   end.x+=side*amount*arc*(disco?.23:turn?.02:.105);
   end.z+=amount*arc*(fast?(n%2?.34:-.24):pop?.24:hip?.16:.045);
   return arc*(fast?.28:pop?-.17:.12)
 };
 return {feet,yaw:turn?tau*(ease((t-.75)/2.5)-ease((t-4.75)/2.5)):0}
}
// Periodic damped response to acceleration. Warm up on the previous
// cycle so the first and last samples coincide, including in GLB.
export function follow(values,dt,stiffness){
 const out=[],n=values.length-1;let x=0,v=0;
 const steps=Math.ceil(dt*140),h=dt/steps;
 for(let i=-n;i<n;i++){
  const j=(i+n)%n;
  const accel=(values[(j+1)%n]-2*values[j]+values[(j+n-1)%n])/(dt*dt);
  for(let k=0;k<steps;k++){
   v+=(-accel-1.42*stiffness*v-stiffness*stiffness*x)*h;x+=h*v
  }
  if(i>=0)out.push(.32*Math.tanh(x/.32))
 }
 out.push(out[0]);return out
}
