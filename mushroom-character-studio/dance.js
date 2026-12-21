import {setArmSwing} from './gait.js?v=52.15';
export const danceName='Dance · Neon Steps';
export const sections=['Groove in','Side hits','Heel taps','Shoulder pops','Glide','High kicks','Double time','Final freeze'];
// Each count describes a landing. Keep the opposite shoe fixed throughout.
const steps=[
 [0,0,.08,0],[.24,0,.12,0],[.06,.28,.12,-.18],[0,0,.06,0],
 [.25,.07,.045,0],[.07,.36,.26,-.21],[.15,.12,.15,0],[.22,0,.1,0]
];
// Shoulder spread, forward swing and elbow flexion, in radians.
const poses=[
 [.36,-.06,.46],[.6,-.34,1.17],[1.49,-.30,.16],[.35,-1.45,.13],
 [2.19,-.36,.34],[.79,.40,.40],[1.09,-.65,1.25],[.26,.12,.17],
 [1.74,-.62,.85],[.42,-.72,.89],[.95,-.16,.14],[.53,-1.05,.52]
];
// Lead and answering arm, torso turn, lateral tilt, forward lean.
const hits=[
 [0,0,0,0,.03],[1,5,.23,.09,.07],[2,1,-.32,-.13,.05],[3,5,.41,.08,.12],
 [4,7,-.24,-.17,-.06],[6,6,0,0,.13],[2,2,0,0,-.04],[9,7,.36,.16,.09],
 [8,1,-.2,-.11,-.05],[10,5,.12,-.19,.11],[11,11,0,0,.06],[4,2,-.25,-.12,-.09]
];
const bars=[
 [0,1,0,1,5,1,7,0],[2,1,2,5,3,3,6,0],[7,3,1,5,9,4,9,0],[5,7,5,7,10,5,6,0],
 [9,9,8,1,6,7,5,0],[4,1,3,7,11,5,10,0],[3,2,5,8,1,4,6,0],[11,3,2,5,8,4,6,0]
];
const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;
function key(n){
 const part=n>>4,bar=bars[part],i=n%8;
 const lead=(n%2?1:-1)*(n%16>=8?-1:1);
 const index=n>=124?11:n%16===15?0:(n%16>=8&&i<7?bar[6-i]:bar[i]);
 const [a,b,y,z,x]=hits[index],dir=n>=124?1:lead;
 return [...poses[dir>0?a:b],...poses[dir>0?b:a],dir*y,dir*z,x];
}
export function danceFrame(phase,arms,hips,spine,head,L,stride){
 const beat=phase/Math.PI*64%128,n=Math.floor(beat),part=n>>4,u=beat-n;
 const a=key(n),b=key((n+1)%128);
 const sharp=[3,6,7].includes(part);
 const t=ease((u-(sharp?.50:.14))/(sharp?.44:.82));
 const v=a.map((x,i)=>mix(x,b[i],t));
 const drive=n>=124&&n<127?0:n===123?1-ease(u):n===127?ease(u):1;
 const pulse=Math.sin(Math.PI*u)**2*drive;
 const pop=Math.sin(2*Math.PI*u)*pulse;
 if(part===6){
   const extra=Math.sin(Math.PI*u)**4;
   const hit=key(96+(n+3)%8);
   for(let j=0;j<9;j++)v[j]=mix(v[j],hit[j],extra*.75);
 }
 const side=n%2?1:-1;
 const lateral=part===1||part===4;
 const first=n%8<4?1:-1,k=n%4;
 const moving=lateral?first*(n%2?-1:1):-side;
 const travel=(part===4?.24:.20)*stride/100;
 const shift=leg=>{
   const local=k+u-(leg===first?0:1);
   return first*travel*(ease(local)-ease(local-2));
 };
 const sway=-moving*Math.sin(Math.PI*u)*drive;
 if(lateral)hips.position.x+=L*(shift(1)+shift(-1))*.5;
 for(const limb of arms){
   const i=limb.side>0?0:3;
   setArmSwing(limb.arm,limb.elbow,limb.side,v[i]+.06*pulse,v[i+1]-.11*pop,v[i+2]+.10*pulse);
   limb.palm.rotation.z=limb.side*(.13*pop+.09*v[i]);
 }
 hips.position.x+=L*.115*sway;
 hips.position.y-=L*(.045+.065*drive-(part===3?.09:.055)*pulse+.022*pop);
 hips.rotation.y=-.27*v[6]-.07*sway;
 spine.rotation.set(v[8]+(part===3?.17:.055)*pop,v[6],v[7]+.05*sway);
 head.rotation.set(.075*pop-.38*v[8],-.66*v[6]+.07*sway,-.58*v[7]);
 return (leg,end)=>{
   if(lateral){
     // Step out on one count, plant for the other foot, then step home.
     end.x+=L*shift(leg);
     end.y+=leg===moving?pulse*L*(part===4?.025:.11):0;
     return 0;
   }
   if(leg!==-side||!drive)return 0;
   const [x,z,lift,pitch]=steps[part];
   const scale=L*stride/100;
   const tap=pulse*(n%4<2?1:.55);
   end.x+=leg*x*tap*scale;
   end.z+=z*tap*scale;
   end.y+=lift*pulse*L;
   return pitch*tap;
 };
}
