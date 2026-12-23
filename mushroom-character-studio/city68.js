import * as T from 'three';
import {bendGeometry78,planetBase78} from './thai-globe78.js?v=78.0';
import {jumpSample,jumpTiming} from './planet-play.js?v=77.3';
const clamp=T.MathUtils.clamp,TAU=2*Math.PI;
export const CITY_LIMIT=17.4;
export const TRICKS=['180 Spin','360 Spin','Safety Grab','Powerslide','Frontside Grind','Soul Grind'];
const airTricks=new Set(TRICKS.slice(0,3)),grindTricks=new Set(TRICKS.slice(4));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
export const buildings=[
 {x:-10,z:-9.2,w:7.2,d:5.7,h:4.8,c:'#f3bd55',name:'ร้านโชห่วย',trim:'#14676e'},
 {x:-10,z:-1.7,w:6.8,d:4.6,h:3.6,c:'#df746a',name:'กาแฟโบราณ',trim:'#324c75'},
 {x:10,z:-9.2,w:7.3,d:5.7,h:5.4,c:'#70c6c2',name:'ร้านแผ่นเสียง',trim:'#283953'},
 {x:10,z:-1.7,w:6.8,d:4.7,h:3.8,c:'#f0d4a0',name:'ก๋วยเตี๋ยว',trim:'#d05552'},
 {x:-10.4,z:9.9,w:7.4,d:6,h:4.0,c:'#9bbde0',name:'ร้านตัดผม',trim:'#2d436d'},
 {x:10.4,z:9.9,w:7.4,d:6,h:4.5,c:'#e8959d',name:'น้ำเต้าหู้',trim:'#514166'},
 {x:-7.0,z:15.3,w:4.5,d:3.3,h:3.1,c:'#ecd46e',name:'สเก็ตช็อป',trim:'#236d77'},
 {x:7.0,z:15.3,w:4.5,d:3.3,h:3.3,c:'#84bdb1',name:'มะชรูม สตูดิโอ',trim:'#2c456b'}
];
export const props78=[{x:-5.65,z:-12.2,w:1.55,d:2.05,h:1.95},{x:5.5,z:-10.9,w:1.45,d:2,h:1.9},{x:5.55,z:4.5,w:1.5,d:1.6,h:1.8},{x:-5.5,z:5.0,w:1.4,d:1.6,h:1.8}];
export const rail={a:-3.1,b:3.1,z:7.0,height:.54};
export const ramp={x:-4.5,z:3,w:2.6,d:4.0,h:.54};
export const spots=[[-3.5,-10.3],[3.5,-7.5],[-4.4,-2.6],[4.6,3.2],[-3.8,10.7],[3.7,14.4]];
export function surfaceHeight(x,z){
 const q=Math.abs(z-ramp.z)/(ramp.d*.5);
 return Math.abs(x-ramp.x)<=ramp.w*.5&&q<=1?ramp.h*(1-q):0;
}
export function collides(x,z,pad=.28){
 return Math.abs(x)>CITY_LIMIT-pad||Math.abs(z)>CITY_LIMIT-pad||
  [...buildings,...props78].some(b=>Math.abs(x-b.x)<b.w/2+pad&&Math.abs(z-b.z)<b.d/2+pad);
}
export function cityMotion(){
 const pos=new T.Vector3(0,0,-13.4),facing=new T.Vector3(0,0,1),velocity=new T.Vector2();
 const state={pos,facing,speed:0,ground:0,jumpTime:-1,jumpPhase:'ground',height:0,grinding:false,skate:false,score:0,picked:new Set(),grinds:0,trick:'',trickYaw:0,trickLean:0,trickAge:0,trickScore:0,trickCount:0,lastTrick:'',stance:0,grindStyle:'Frontside Grind'};
 let railDir=1,railCooldown=0,jumpBase=0,jumpLift=0,jumpBoost=1,slideAge=-1,slideSide=1,spinBase=0,railRequest='Frontside Grind';
 const reset=()=>{pos.set(0,0,-13.4);facing.set(0,0,1);velocity.set(0,0);Object.assign(state,{speed:0,ground:0,jumpTime:-1,jumpPhase:'ground',height:0,grinding:false,score:0,grinds:0,trick:'',trickYaw:0,trickLean:0,trickAge:0,trickScore:0,trickCount:0,lastTrick:'',stance:0,grindStyle:'Frontside Grind'});slideAge=-1;spinBase=0;railRequest='Frontside Grind';state.picked.clear();railCooldown=jumpBase=jumpLift=0;jumpBoost=1};
 function setSkate(on){state.skate=!!on;if(!on){state.trick='';state.trickYaw=state.trickLean=state.stance=0;slideAge=-1;if(state.grinding){state.grinding=false;state.height=0;railCooldown=.4}}}
 function reward(name,points){state.lastTrick=name;state.trickCount++;state.trickScore+=points}
 function clearTrick(){state.trick='';state.trickAge=0;state.trickYaw=state.stance;state.trickLean=0}
 function trick(name){
  if(!state.skate||!TRICKS.includes(name)||state.trick||state.jumpTime>=0||state.grinding)return false;
  if(name==='Powerslide'){
   if(state.speed<.55)return false;
   slideAge=0;slideSide=state.stance===0?1:-1;state.trick=name;return true;
  }
  if(!jump())return false;
  state.trick=name;spinBase=state.stance;state.trickAge=0;
  if(grindTricks.has(name))railRequest=name;
  return true;
 }
 function jump(){
  if(slideAge>=0)return false;
  if(state.grinding){state.grinding=false;clearTrick();railCooldown=.65;jumpLift=rail.height;state.height=jumpLift;jumpBase=0;jumpBoost=1;state.jumpTime=jumpTiming.plant;return true}
  if(state.jumpTime>=0)return false;
  jumpBase=surfaceHeight(pos.x,pos.z);jumpLift=0;jumpBoost=1;railRequest='Frontside Grind';state.jumpTime=0;return true;
 }
 function step(x,z,run,dt){
  dt=clamp(dt,0,.055);railCooldown=Math.max(0,railCooldown-dt);
  const mag=Math.min(1,Math.hypot(x,z)),speed=(state.skate?(run?5.0:3.15):(run?3.45:1.72))*mag;
  const turn=new T.Vector2(-x,z);if(mag)turn.normalize();
  const rate=state.skate?(mag?6.8:3.0):15;
  if(slideAge>=0){
   slideAge+=dt;state.trickAge=slideAge;
   const envelope=smooth(slideAge/.15)*(1-smooth((slideAge-.50)/.25));
   state.trickYaw=state.stance+slideSide*1.25*envelope;state.trickLean=slideSide*.20*envelope;
   velocity.multiplyScalar(Math.exp(-3.2*dt));
   if(slideAge>=.75){slideAge=-1;reward('Powerslide',75);clearTrick()}
  }else velocity.lerp(turn.multiplyScalar(speed),1-Math.exp(-rate*dt));
  if(state.grinding){
   velocity.set(railDir*3.5,0);
   pos.x+=velocity.x*dt;pos.z=rail.z;
   facing.set(railDir,0,0);state.height=rail.height;state.ground=0;state.trickAge+=dt;
   if(pos.x<rail.a||pos.x>rail.b){state.grinding=false;clearTrick();railCooldown=.6;jumpLift=rail.height;jumpBase=0;jumpBoost=.22;state.jumpTime=jumpTiming.plant}
  }else{
   // Axis-by-axis slide prevents clipping through a shop or trapping a diagonal input.
   const nx=pos.x+velocity.x*dt,nz=pos.z+velocity.y*dt;
   if(!collides(nx,pos.z))pos.x=nx;else velocity.x=0;
   if(!collides(pos.x,nz))pos.z=nz;else velocity.y=0;
   if(velocity.length()>.035){
    const goal=Math.atan2(velocity.x,velocity.y),angle=Math.atan2(facing.x,facing.z);
    const delta=Math.atan2(Math.sin(goal-angle),Math.cos(goal-angle));
    const a=angle+delta*(1-Math.exp(-(state.skate?10:17)*dt));
    facing.set(Math.sin(a),0,Math.cos(a));
   }
   state.ground=surfaceHeight(pos.x,pos.z);
   if(state.jumpTime>=0){
    state.jumpTime+=dt;
    const sample=jumpSample(state.jumpTime),f=clamp((state.jumpTime-jumpTiming.plant)/jumpTiming.flight,0,1);
    state.jumpPhase=sample.phase;
    if(state.trick&&airTricks.has(state.trick)){
     state.trickAge=state.jumpTime;
     if(state.trick==='180 Spin'||state.trick==='360 Spin'){
      const angle=state.trick==='180 Spin'?Math.PI:TAU;
      state.trickYaw=spinBase+angle*smooth(f);state.trickLean=.12*Math.sin(Math.PI*f);
     }
    }
    state.height=Math.max(0,jumpBase-state.ground)*(1-f)+sample.height*(state.skate?1.52:1)*jumpBoost+jumpLift*(1-f);
    const actual=state.ground+state.height;
    // A short forgiving landing window makes grinding intentional and playable.
    if(state.skate&&!airTricks.has(state.trick)&&railCooldown===0&&f>.44&&f<.90&&Math.abs(pos.z-rail.z)<.55&&pos.x>rail.a+.16&&pos.x<rail.b-.16&&actual>rail.height-.13&&actual<rail.height+.25&&velocity.length()>.30){
     railDir=Math.abs(velocity.x)>.17?Math.sign(velocity.x):(pos.x<0?1:-1);
     state.grinding=true;state.jumpTime=-1;state.jumpPhase='ground';state.height=rail.height;state.ground=0;state.grinds++;pos.z=rail.z;state.grindStyle=railRequest;state.trick=railRequest;state.trickAge=0;state.stance=0;state.trickYaw=0;reward(railRequest,railRequest==='Soul Grind'?150:100);
    }else if(sample.phase==='ground'){
     state.jumpTime=-1;state.height=0;
     if(airTricks.has(state.trick)){
      if(state.trick==='180 Spin')state.stance=state.stance===0?Math.PI:0;
      reward(state.trick,state.trick==='360 Spin'?150:state.trick==='Safety Grab'?100:80);
     }
     clearTrick();
    }
   }else{state.height=0;state.jumpPhase='ground'}
  }
  state.speed=velocity.length();pos.y=state.ground+state.height;
  spots.forEach(([sx,sz],i)=>{if(!state.picked.has(i)&&Math.hypot(pos.x-sx,pos.z-sz)<.64){state.picked.add(i);state.score++}});
  return state;
 }
 return {state,reset,setSkate,jump,trick,step};
}
// Compact static geometry batches: dozens of facade pieces share one draw call.
export function makeCity(scene){
 const city=new T.Group();city.name='Mushroom Thai Town';scene.add(city);planetBase78(scene);
 const batches=new Map(),palette=new Map(),matrix=new T.Matrix4(),q=new T.Quaternion();let buildingScale78=1;
 function mat(color){if(!palette.has(color))palette.set(color,new T.MeshStandardMaterial({color,roughness:.93}));return palette.get(color)}
 function add(g,color,x,y,z,rot=0){
  q.setFromAxisAngle(new T.Vector3(0,1,0),rot);matrix.compose(new T.Vector3(x,y*buildingScale78,z),q,new T.Vector3(1,buildingScale78,1));
  g.applyMatrix4(matrix);if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()]);bendGeometry78(g);
  if(!batches.has(color))batches.set(color,[]);batches.get(color).push(g);
 }
 const box=(w,h,d,c,x,y,z,rot=0)=>add(new T.BoxGeometry(w,h,d,Math.max(1,Math.ceil(w/1.7)),Math.max(1,Math.ceil(h/2)),Math.max(1,Math.ceil(d/1.7))),c,x,y,z,rot);
 const tube=(r1,r2,h,c,x,y,z)=>add(new T.CylinderGeometry(r1,r2,h,10),c,x,y,z);
 const ink='#29394e',ivory='#fff1ce',asphalt='#65747a',sidewalk='#d3c3a0',glow='#ffe35f',rasp='#e36b79',mint='#66d4ca';
 // Tile large horizontal surfaces so the CPU fallback can clip individual
 // cells at the near plane rather than dropping the whole street triangle.
 function tiles(w,d,c,x,y,z){
  const nx=Math.ceil(w/2.4),nz=Math.ceil(d/2.4);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
   box(w/nx,.022,d/nz,c,x-w/2+(i+.5)*w/nx,y,z-d/2+(j+.5)*d/nz);
 }
 tiles(36,36,'#a2bf8e',0,-.035,0);
 // Main cross street and public plaza, with broad contrasting paint strips.
 tiles(7.2,35.6,asphalt,0,-.009,0);tiles(35.6,5.8,asphalt,0,-.006,3.0);
 for(const x of [-4.05,4.05]){
  for(let z=-16.5;z<17;z+=1.5){box(.7,.035,1.5,sidewalk,x,.006,z);box(.11,.041,1.5,'#f2d7a2',x+Math.sign(x)*.29,.012,z);}
 }
 tiles(31,1.6,'#b6c2aa',0,.006,-16.35);tiles(31,1.6,'#b6c2aa',0,.006,16.35);
 for(let z=-15;z<=15;z+=3.2) if(Math.abs(z-3)>3.1)box(.12,.015,1.27,'#ffe390',0,.013,z);
 for(let x=-15;x<=15;x+=3.2) if(Math.abs(x)>4)box(1.27,.015,.12,'#ffe390',x,.014,3);
 for(const z of [.15,5.85])for(let i=-3;i<=3;i++)box(.48,.018,.88,ivory,i*.89,.015,z);
 for(const x of [-3.1,3.1])for(let i=-2;i<=2;i++)box(.82,.018,.4,ivory,x,.015,3+i*.86);
 // Plaza markings, giant graphic arrow and circles evoke a cel-shaded skating game.
 tiles(7.2,4.7,'#526e79',0,.006,10.7);
 for(const [x,z,c,r] of [[-2.1,11.5,mint,.91],[2.04,10.4,rasp,1.04],[1.6,-11.2,glow,.73]]){
  tube(r,r,.014,c,x,.018,z);tube(r*.72,r*.72,.015,asphalt,x,.025,z);
 }
 const signMeshes=[];
 function sign(label,w,h,b,x,y,z,rot){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
  const ctx=canvas.getContext('2d');ctx.fillStyle=b.trim;ctx.fillRect(0,0,512,128);
  ctx.fillStyle='#fff1ce';ctx.fillRect(9,9,494,11);ctx.fillRect(9,109,494,10);
  ctx.font='700 58px "Noto Sans Thai", "Thonburi", sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,256,65,464);
  const image=ctx.getImageData(0,0,512,128),pixels=new Uint8Array(image.data.length);
  // Pack bottom row first for both GPU and CPU UV sampling.
  for(let y=0;y<128;y++)pixels.set(image.data.subarray(y*2048,(y+1)*2048),(127-y)*2048);
  const tex=new T.DataTexture(pixels,512,128);
  tex.colorSpace=T.SRGBColorSpace;tex.flipY=false;tex.needsUpdate=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;
  const geo=new T.PlaneGeometry(w,h,Math.max(1,Math.ceil(w/1.0)),1);geo.rotateY(rot);geo.scale(1,buildingScale78,1);geo.translate(x,y*buildingScale78,z);bendGeometry78(geo);const m=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));city.add(m);signMeshes.push(m);
 }
 // Two overhead arcade gates frame the road and make the district readable.
 for(const [z,label,c] of [[-.6,'มะชรูม • เมืองไทย','#2c6263'],[14.7,'ลานสเก็ต','#53466e']]){
  for(const x of [-4.35,4.35]){box(.35,3.75,.42,ink,x,1.875,z);box(.48,.2,.55,glow,x,3.69,z)}
  for(let x=-4;x<=4;x++){box(1.025,.66,.36,c,x,3.70,z);box(1.025,.09,.41,glow,x,4.05,z);}
  sign(label,8.2,.57,{trim:c},0,3.70,z-.19,Math.PI);
 }
 // A compact distant skyline gives the street a readable horizon.
 for(let i=0;i<8;i++){
  const h=2.8+(i*7%5)*.68,x=-15.5+i*4.4;if(Math.abs(x)<3.5)continue;
  box(3.9,h,2.5,['#7d94b4','#91aeb6','#b1adc2','#789baf'][i%4],x,h*.5,19.0);
  box(4.0,.16,2.6,ink,x,h+.08,19);
  if(i%2===0)box(.075,.68,.075,ink,x,h+.4,19);
 }
 buildingScale78=.68;
 for(const b of buildings){
  const {x,z,w,d,h,c,trim}=b,dir=x<0?1:-1,face=x+dir*(w*.5);
  // Split each block into three individual shophouses rather than one huge slab.
  for(let j=-1;j<=1;j++){
   const zz=z+j*d/3,deep=d/3-.035;
   const tint=new T.Color(c).lerp(new T.Color(j===-1?'#fff2d6':j===1?'#cc9f84':c),j===0?0:.23);
   box(w,h,deep,'#'+tint.getHexString(),x,h*.5,zz);
   box(w+.10,.13,deep+.07,'#75665e',x,h+.065,zz);
   // Raised roof parapet, shaded Thai terracotta gable and a light water tank.
   const span=w*.52,roofD=deep*.86,high=.62;
   const roofGeo=new T.BufferGeometry(),v=new Float32Array([-span/2,0,-roofD/2,0,high,-roofD/2,span/2,0,-roofD/2,-span/2,0,roofD/2,0,high,roofD/2,span/2,0,roofD/2]);
   roofGeo.setAttribute('position',new T.BufferAttribute(v,3));roofGeo.setIndex([0,1,2,3,5,4,0,3,4,0,4,1,1,4,5,1,5,2,0,2,5,0,5,3]);roofGeo.computeVertexNormals();
   add(roofGeo,j%2?'#a96b54':'#b78563',x,h+.14,zz);
   box(.07,.06,roofD+.07,'#d8be8d',x,h+.14+high,zz);
   if(j!==0){tube(.21,.21,.48,'#93adb2',x+w*.34,h+.37,zz);tube(.22,.22,.07,ivory,x+w*.34,h+.65,zz);}
   // Side columns and trim between independent storefronts.
   box(.13,h,.085,ivory,face+dir*.07,h*.5,zz+deep*.49);
  }
  box(w+.10,.24,d+.10,trim,x,h-.21,z);box(w+.12,.16,d+.12,trim,x,.16,z);
  // Street-facing shopfront: large colored glass, canopy and lit sign.
  box(.12,1.43,d*.75,trim,face+dir*.04,.83,z);
  for(let i=-1;i<=1;i++){box(.15,1.08,d*.208,'#9dd9d7',face+dir*.10,.88,z+i*d*.245);box(.16,.055,d*.208,ivory,face+dir*.14,1.14,z+i*d*.245)}
  box(.93,.14,d*.92,trim,face+dir*.45,1.84,z);box(.96,.10,d*.92,c,face+dir*.45,1.94,z);
  sign(b.name,d*.88,.56,b,face+dir*.08,2.38,z,dir*Math.PI/2);
  for(let row=0;row<Math.floor((h-2.7)/.76);row++)for(let col=-1;col<=1;col++){
   const yy=3.03+row*.76,zz=z+col*d*.26;
   box(.11,.55,d*.18,ink,face+dir*.045,yy,zz);box(.13,.43,d*.15,'#b1dcd3',face+dir*.08,yy,zz);
  }
  // Cross-street facade windows and a chunky colored roof sign.
  for(let k=-1;k<=1;k++)for(const side of [-1,1]){
   box(w*.2,.64,.07,ink,x+k*w*.27,1.20,z+side*(d/2+.02));
   box(w*.16,.48,.09,'#acdae0',x+k*w*.27,1.20,z+side*(d/2+.05));
  }
  box(w*.41,.19,.35,trim,x,h+.20,z);
  // Narrow painted bays, concrete balcony lips and rolling shop shutters.
  for(let k=-1;k<=1;k++){
   const zz=z+k*d*.27;
   box(.18,.07,d*.22,ivory,face+dir*.33,2.70,zz);
   box(.16,.37,d*.19,trim,face+dir*.37,2.87,zz);
   for(let j=0;j<3;j++)box(.17,.047,d*.18,ivory,face+dir*.47,2.78+j*.11,zz);
   if(k!==0){box(.22,.32,.42,'#e4dfcf',face+dir*.22,1.43,zz);box(.24,.18,.24,'#7b9290',face+dir*.35,1.43,zz);}
  }
  for(let k=-2;k<=2;k++)box(.18,.024,d*.74,ivory,face+dir*.16,.54+k*.13,z);

 }
 buildingScale78=1;
 // Lamp posts and street decorations are set clear of the movement lane.
 for(const [x,z] of [[-5,-12],[5,-9],[-5,-5],[5,-1],[-5,6],[5,9],[-4.8,14],[4.8,14]]){
  tube(.075,.095,2.3,ink,x,1.16,z);box(.18,.15,.62,ink,x,2.30,z);box(.18,.08,.48,glow,x,2.22,z);
  box(.58,.23,.58,trimColor(x),x,.13,z);
 }
 function trimColor(x){return x<0?'#284b61':'#2c6263'}
 // Shrubs and small benches make a cozy corner without gameplay collisions.
 for(const [x,z] of [[-6.1,-13.6],[6.2,-13.4],[-6.6,6.7],[6.4,6.5]]){
  box(.86,.35,.86,ivory,x,.18,z);tube(.28,.34,.44,'#44816d',x,.55,z);
  add(new T.SphereGeometry(.48,10,7),'#79ad75',x,.99,z);
 }

 // Thai market objects, all batched with the same material palette.
 function wheel(x,y,z,r=.24){
  const g=new T.CylinderGeometry(r,r,.12,12);g.rotateZ(Math.PI/2);add(g,ink,x,y,z);
  const hub=new T.CylinderGeometry(r*.46,r*.46,.13,12);hub.rotateZ(Math.PI/2);add(hub,ivory,x,y,z);
 }
 function tuk(x,z,c){
  for(const dx of [-.53,.53])wheel(x+dx,.24,z+.48,.25);wheel(x,.24,z-.76,.23);
  box(1.19,.29,1.30,c,x,.46,z+.26);box(.80,.32,.68,c,x,.58,z-.64);
  box(.94,.18,.39,'#5d5147',x,.73,z+.38);box(.99,.32,.09,'#5d5147',x,.89,z+.58);
  for(const dx of [-.54,.54])for(const dz of [-.42,.72])tube(.025,.025,.82,ink,x+dx,1.06,z+dz);
  box(1.28,.13,1.51,ink,x,1.52,z+.13);box(1.20,.13,1.43,'#f3c660',x,1.62,z+.13);
  box(.78,.46,.045,'#b4d8d7',x,1.09,z-.38);box(.52,.09,.07,ivory,x,.75,z-.98);
  box(.29,.14,.06,'#f4d77c',x,.45,z+.95);
 }
 tuk(-5.65,-12.2,'#39969b');tuk(5.55,4.5,'#d9665a');
 function stall(x,z,c){
  box(1.25,.68,.72,'#eacfa1',x,.54,z);box(1.32,.08,.83,'#f7eed8',x,.92,z);
  wheel(x-.63,.23,z-.04,.21);wheel(x+.63,.23,z-.04,.21);
  for(const dx of [-.57,.57])for(const dz of [-.35,.35])tube(.025,.025,.78,ink,x+dx,1.27,z+dz);
  for(let i=0;i<6;i++)box(.23,.075,1.0,i%2?ivory:c,x-.57+i*.23,1.70,z);
  tube(.15,.19,.18,'#b7beb8',x-.29,1.05,z);tube(.12,.14,.16,'#b7beb8',x+.17,1.05,z);
  sign('อาหารตามสั่ง',1.15,.24,{trim:c},x,1.48,z-.46,Math.PI);
 }
 stall(5.5,-10.9,'#d86e60');stall(-5.5,5.0,'#398c83');
 // Telecom cables run between utility poles, hanging naturally in short segments.
 function segment(a,b,r,c){const g=new T.CylinderGeometry(r,r,a.distanceTo(b),6);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize()));const mid=a.clone().lerp(b,.5);add(g,c,mid.x,mid.y,mid.z)}
 for(const x of [-5.05,5.05]){
  for(const z of [-13,-7,-1,5,11,16]){
   tube(.06,.10,3.25,'#818b83',x,1.625,z);box(.69,.07,.085,ink,x,3.13,z);
  }
  for(let z=-13;z<12;z+=6)for(const dx of [-.20,.20])for(let i=0;i<6;i++){
   const a=i/6,b=(i+1)/6,end=Math.min(z+6,16),point=t=>new T.Vector3(x+dx,3.1-.27*Math.sin(Math.PI*t),z+(end-z)*t);
   segment(point(a),point(b),.009,ink);
  }
 }
 // Canal and small Thai pavilion at the far end of the island.
 for(let z=-14;z<17;z+=1.4)box(1.72,.022,1.40,'#71aab0',-16.0,.027,z);
 for(const z of [-12,-4,4,12]){box(1.86,.10,.88,'#d9b58a',-16,.102,z);}
 for(const x of [-1.0,1.0])for(const z of [18.5,20.3])tube(.075,.10,1.65,'#bb6846',x,.83,z);
 box(2.70,.15,2.58,'#e6bb70',0,.075,19.4);
 const roof=new T.ConeGeometry(2.0,1.0,4);roof.rotateY(Math.PI/4);add(roof,'#b25544',0,2.03,19.4);
 const roof2=new T.ConeGeometry(1.25,.80,4);roof2.rotateY(Math.PI/4);add(roof2,'#dc9149',0,2.72,19.4);
 tube(.025,.13,.44,'#e4be63',0,3.30,19.4);
 // Tropical trees near the paths; no high-poly foliage or texture downloads.
 for(const [x,z] of [[-5,-15],[5,-15],[-14,3],[14,4],[-5,12],[5,15],[0,17.3],[-13,-15],[13,-15],[-13,16],[13,16],[-17,-9],[17,9]]){
  tube(.055,.12,1.45,'#826c51',x,.72,z);
  for(let i=0;i<7;i++){
   const a=i*Math.PI*2/7,g=new T.SphereGeometry(1,9,5);g.scale(.57,.095,.17);g.rotateY(a);add(g,i%2?'#6ea36b':'#8db878',x+.36*Math.cos(a),1.45,z-.36*Math.sin(a));
  }
 }
 // Small landscaped pockets and Thai market parasols frame the streets.
 for(const [x,z,c] of [[-5.8,-8,'#e6aa65'],[5.8,-6,'#c47775'],[-5.6,9,'#76a5a0'],[5.7,12.4,'#e6bb71']]){
  tube(.018,.03,1.2,'#6e7770',x,.60,z);
  add(new T.ConeGeometry(.55,.25,12),c,x,1.26,z);
  tube(.12,.12,.045,'#e9dabc',x,.045,z);
 }
 // A distinct graffiti wall in the plaza, outside the playable lane.
 for(let i=0;i<6;i++){
  const x=-13+i*1.2;box(1.16,.48,.14,[rasp,mint,glow,'#b7a2d3'][i%4],x,.25,16.9);
 }
 // Rideable ramp (mathematical collision surface matches the triangles).
 const rr=ramp;const a=rr.w/2,d=rr.d/2,h=rr.h;
 const p=new Float32Array([-a,0,-d,a,0,-d,-a,h,0,a,h,0,-a,0,d,a,0,d,-a,0,0,a,0,0]);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex([0,3,1,0,2,3,2,5,3,2,4,5,0,6,2,6,4,2,1,3,7,3,5,7]);g.computeVertexNormals();add(g,'#edc469',rr.x,.01,rr.z);
 box(rr.w,.045,.09,ink,rr.x,rr.h+.027,rr.z);
 box(rr.w,.02,.12,ivory,rr.x,.025,rr.z-rr.d*.5);box(rr.w,.02,.12,ivory,rr.x,.025,rr.z+rr.d*.5);
 // Accessible grind rail, supports on both sides.
 box(rail.b-rail.a,.11,.16,'#e6edf1',0,rail.height-.055,rail.z);
 for(const x of [rail.a+.2,0,rail.b-.2]){tube(.052,.075,rail.height-.11,ink,x,(rail.height-.11)*.5,rail.z);box(.24,.085,.32,ink,x,.042,rail.z)}
 // Merge all static meshes per material so mobile WebGL isn't flooded with calls.
 for(const [color,geos] of batches){
  const p=[],n=[],idx=[];let off=0;
  for(const g of geos){
   p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);
   for(const i of g.index.array)idx.push(i+off);
   off+=g.attributes.position.count;g.dispose();
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('normal',new T.Float32BufferAttribute(n,3));geo.setIndex(idx);city.add(new T.Mesh(geo,mat(color)));
 }
 const tokens=spots.map(([x,z])=>{
  const group=new T.Group();group.position.set(x,.55,z);
  const ring=new T.Mesh(new T.TorusGeometry(.21,.065,7,16),mat(glow));group.add(ring);
  const core=new T.Mesh(new T.OctahedronGeometry(.12),mat('#fff4ce'));if(!core.geometry.index)core.geometry.setIndex([...Array(core.geometry.attributes.position.count).keys()]);group.add(core);
  city.add(group);return group;
 });
 scene.add(new T.HemisphereLight('#fff9df','#8794b3',2.0));const sun=new T.DirectionalLight('#fff1ce',2.5);sun.position.set(-6,11,7);scene.add(sun);
 const rim=new T.DirectionalLight('#d8edff',.55);rim.position.set(6,4,-8);scene.add(rim);
 return {city,tokens,signMeshes};
}

