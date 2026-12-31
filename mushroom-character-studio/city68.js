import * as T from 'three';
import {bendGeometry78,planetBase78,globePoint78,globeFrame78,globeChart78,globeTerrain78,globeRadius78,parkBlocked78,tangent78} from './thai-globe78.js?v=1.83';
import {streetGraphic781,townToon781} from './thai-street-art781.js?v=79.2';
import {jumpSample,jumpTiming} from './planet-play.js?v=1.82';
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
 {x:-7.65,z:15.3,w:4.5,d:3.3,h:3.1,c:'#ecd46e',name:'สเก็ตช็อป',trim:'#236d77'},
 {x:7.65,z:15.3,w:4.5,d:3.3,h:3.3,c:'#84bdb1',name:'มัชรูม สตูดิโอ',trim:'#2c456b'}
];
export const props78=[{x:-5.05,z:-12.65,w:1.55,d:2.05,h:1.95},{x:5.55,z:4.5,w:1.5,d:1.6,h:1.8},];
export const market781=[{x:4.40,z:-10.9,w:.95,d:1.65,h:1.7,name:'ก๋วยเตี๋ยว',c:'#477d75',vendor:'udon'},{x:4.55,z:-7.65,w:.95,d:1.65,h:1.7,name:'หมูปิ้ง',c:'#bc7254',vendor:'takoyaki'},{x:-4.55,z:-8.15,w:.95,d:1.65,h:1.7,name:'น้ำเต้าหู้',c:'#ae9060',vendor:'ramen'}];
export const smallHomes781=[
 {x:-11.8,z:-14.45,w:2.8,d:1.8,h:1.6,c:'#c1c4ae',trim:'#687c73',name:'ซอย ๑'},{x:-8.4,z:-14.55,w:2.8,d:1.7,h:1.9,c:'#dec19a',trim:'#856e5c',name:'ร้านของชำ'},
 {x:9.0,z:-14.65,w:2.7,d:1.8,h:1.6,c:'#c7d1b5',trim:'#6f8981',name:'บ้านสวน'},{x:12.5,z:-14.55,w:2.5,d:1.8,h:2.1,c:'#c29d8b',trim:'#745c54',name:'ซอย ๒'},
 {x:12.8,z:15.2,w:2.35,d:1.8,h:1.8,c:'#b6c7b6',trim:'#5f777c',name:'ร้านดอกไม้'},{x:-12.8,z:15.25,w:2.55,d:1.9,h:1.8,c:'#d3ba90',trim:'#816c55',name:'บ้านริมน้ำ'}
];
// Use one chart-space layout for the world meshes and their clearances.
export const gates793=[[-.6,'มัชรูม • เมืองไทย','#2c6263'],[13.15,'ลานสเก็ต','#53466e']];
export const lamps793=[[-5.48,-11.20],[5.55,-11.1],[-5.4,-3.45],[5.05,-1.5],[-5.8,6.3],[5.75,8.8],[-5.6,13.25],[5.7,12.2]];
export const shrubs793=[[-6.15,-14.15],[6.2,-13.4],[-6.5,6.25],[6.40,6.20]];
export const trees793=[[-4.55,-15.25],[4.55,-15.25],[-14,3.9],[14,4.3],[-5,11.8],[5,11.25],[0,17.3],[-13,-16.1],[13,-16.1],[-15.2,15.8],[15.2,15.8],[-17,-9],[17,9],[-3.2,17.35],[3.2,17.35]];
export const umbrellas793=[[-5.45,-7.55,'#e6aa65'],[5.20,-2.85,'#c47775'],[-5.75,9,'#76a5a0'],[5.7,10.1,'#e6bb71']];
export const wayfinding793=[[-3.95,-11.65,'ตลาด'],[4.1,-3.8,'ซอย ๒'],[-6.15,3.8,'คลอง'],[4.1,11.8,'สวน']];
export const poles793=[-1,1].map(side=>[[-5,-14],[-5.2,-6.25],[-5.1,-.85],[-5.2,5.8],[-5.15,10.5],[-3.85,16.95]].map(([x,z])=>[-side*x,z]));
export const trainPiers793=[-14,-9,-4.25,4.25,9,14];
export function stallLayout793(item){
 const side=Math.sign(item.x);
 return {workX:item.x+side*.13,workZ:item.z+1.10,workHeight:.21,tableX:item.x+side*.98,tableZ:item.z-1.18};
}
const footprint=(x,z,w,d,h=1.5)=>({x,z,w,d,h});
export const streetObstacles793=[
 ...gates793.flatMap(([z])=>[-4.35,4.35].map(x=>footprint(x,z,.30,.34,3.6))),
 ...lamps793.map(([x,z])=>footprint(x,z,.43,.43,2.3)),
 ...shrubs793.map(([x,z])=>footprint(x,z,.86,.86,1.4)),
 ...trees793.map(([x,z])=>footprint(x,z,.30,.30,1.45)),
 ...umbrellas793.map(([x,z])=>footprint(x,z,.24,.24,1.5)),
 ...wayfinding793.map(([x,z])=>footprint(x,z,.24,.24,1.55)),
 ...poles793.flat().map(([x,z])=>footprint(x,z,.22,.22,3.25)),
 ...trainPiers793.map(x=>footprint(x,2.25,.42,.46,3)),
 ...market781.flatMap(item=>{const l=stallLayout793(item);return [
   footprint(l.workX,l.workZ,.64,.48,.24),
   footprint(l.tableX,l.tableZ,.64,.64,.65),
   ...[-.51,.51].map(dz=>footprint(l.tableX,l.tableZ+dz,.30,.28,.33))
 ]})
];
export const allObstacles793=[...buildings.map(b=>({...b,x:b.x-Math.sign(b.x)*.24,w:b.w+.48})),...props78,...smallHomes781,...market781,...streetObstacles793];
export const bridge781={z:-5.15,outer:6.65,inner:3.38,half:.72,height:1.95};
export function bridgeLevel781(x){const b=bridge781;return b.height*clamp((b.outer-Math.abs(x))/(b.outer-b.inner),0,1)}
export const rail={a:-3.1,b:3.1,z:7.0,height:.54};
export const ramp={x:-4.5,z:3,w:2.6,d:4.0,h:.54};
export const spots=[[-3.5,-10.3],[3.5,-7.5],[-4.4,-2.6],[4.6,3.2],[-3.8,10.7],[3.7,14.4]];
export function surfaceHeight(x,z){
 const q=Math.abs(z-ramp.z)/(ramp.d*.5);
 return Math.abs(x-ramp.x)<=ramp.w*.5&&q<=1?ramp.h*(1-q):globeTerrain78(x,z);
}
export function collides(x,z,pad=.28){
 // No rectangular boundary: only actual buildings and terrain objects block movement.
 if(Math.max(Math.abs(x),Math.abs(z))>22)return parkBlocked78(x,z,pad);
 return allObstacles793.some(b=>Math.abs(x-b.x)<b.w/2+pad&&Math.abs(z-b.z)<b.d/2+pad)||
  (Math.abs(z-19)<1.25+pad&&Array.from({length:8},(_,i)=>-15.5+i*4.4).some(bx=>Math.abs(bx)>3.5&&Math.abs(x-bx)<1.95+pad))||
  (Math.abs(x)<1.35+pad&&Math.abs(z-19.4)<1.29+pad)||parkBlocked78(x,z,pad);
}
export function cityMotion(){
 const pos=new T.Vector3(1.70,0,-13.0),facing=new T.Vector3(.31,0,.951),velocity=new T.Vector2();
 const travel=globeFrame78(pos.x,pos.z);
 const state={pos,facing,travel,distance:0,speed:0,ground:0,jumpTime:-1,jumpPhase:'ground',height:0,grinding:false,skate:false,score:0,picked:new Set(),grinds:0,trick:'',trickYaw:0,trickLean:0,trickAge:0,trickScore:0,trickCount:0,lastTrick:'',stance:0,bridge:false,grindStyle:'Frontside Grind'};
 let railDir=1,railCooldown=0,jumpBase=0,jumpLift=0,jumpBoost=1,slideAge=-1,slideSide=1,spinBase=0,railRequest='Frontside Grind';
 // Integrate on the sphere, not the chart. Parallel transport keeps the player
 // and follow camera continuous even where the original chart has a pole seam.
 const axis=new T.Vector3(),goal=new T.Vector3(),nextUp=new T.Vector3(),rotation=new T.Quaternion();
 let lastX=pos.x,lastZ=pos.z;
 function syncChart(x,z,reorient=false){
  const f=globeFrame78(x,z);
  if(reorient){travel.up.copy(f.up);travel.east.copy(f.east);travel.north.copy(f.north);}
  else{
   rotation.setFromUnitVectors(travel.up,f.up);
   travel.up.copy(f.up);travel.east.applyQuaternion(rotation).normalize();travel.north.crossVectors(travel.east,travel.up).normalize();
  }
  pos.x=lastX=x;pos.z=lastZ=z;
 }
 function teleport(x,z){syncChart(x,z,true);pos.y=state.ground=surfaceHeight(x,z);velocity.set(0,0);}
 function walk(amount,side,actorBlocked){
  if(Math.abs(amount)<1e-10)return true;
  goal.copy(side?travel.east:travel.north);
  axis.crossVectors(travel.up,goal).normalize();
  rotation.setFromAxisAngle(axis,amount/globeRadius78);
  nextUp.copy(travel.up).applyQuaternion(rotation).normalize();
  const {x,z}=globeChart78(nextUp);
  const b=bridge781,railBlocks=state.bridge&&bridgeLevel781(pos.x)>.25&&Math.abs(z-b.z)>b.half-.14;
  if(collides(x,z)||railBlocks||actorBlocked(x,z,pos.x,pos.z))return false;
  travel.up.copy(nextUp);travel.east.applyQuaternion(rotation).normalize();travel.north.crossVectors(travel.east,travel.up).normalize();
  pos.x=lastX=x;pos.z=lastZ=z;state.distance+=Math.abs(amount);return true;
 }
 const reset=()=>{teleport(1.70,-13.0);state.distance=0;facing.set(.31,0,.951);velocity.set(0,0);Object.assign(state,{speed:0,ground:0,jumpTime:-1,jumpPhase:'ground',height:0,grinding:false,score:0,grinds:0,trick:'',trickYaw:0,trickLean:0,trickAge:0,trickScore:0,trickCount:0,lastTrick:'',stance:0,bridge:false,grindStyle:'Frontside Grind'});slideAge=-1;spinBase=0;railRequest='Frontside Grind';state.picked.clear();railCooldown=jumpBase=jumpLift=0;jumpBoost=1};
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
  jumpBase=state.ground;jumpLift=0;jumpBoost=1;railRequest='Frontside Grind';state.jumpTime=0;return true;
 }
 function step(x,z,run,dt,actorBlocked=()=>false){
  if(Math.abs(lastX-pos.x)>1e-8||Math.abs(lastZ-pos.z)>1e-8)syncChart(pos.x,pos.z,true);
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
   syncChart(pos.x+velocity.x*dt,rail.z);
   const f=tangent78(pos.x,pos.z,railDir,0,travel.up);
   facing.set(f.dot(travel.east),0,f.dot(travel.north));state.height=rail.height;state.ground=0;state.trickAge+=dt;
   if(pos.x<rail.a||pos.x>rail.b){state.grinding=false;clearTrick();railCooldown=.6;jumpLift=rail.height;jumpBase=0;jumpBoost=.22;state.jumpTime=jumpTiming.plant}
  }else{
   // Axis-by-axis slide prevents clipping through a shop or trapping a diagonal input.
   const beforeX=pos.x;
   if(!walk(velocity.x*dt,true,actorBlocked))velocity.x=0;
   if(!walk(velocity.y*dt,false,actorBlocked))velocity.y=0;
   const b=bridge781;
   if(velocity.length()>.035){
    const goal=Math.atan2(velocity.x,velocity.y),angle=Math.atan2(facing.x,facing.z);
    const delta=Math.atan2(Math.sin(goal-angle),Math.cos(goal-angle));
    const a=angle+delta*(1-Math.exp(-(state.skate?10:17)*dt));
    facing.set(Math.sin(a),0,Math.cos(a));
   }
   const inBridge=Math.abs(pos.z-b.z)<b.half-.08&&Math.abs(pos.x)<b.outer+.15;
   if(!inBridge)state.bridge=false;
   else if(Math.abs(pos.x)>b.outer-.45)state.bridge=true;
   state.ground=state.bridge?Math.max(surfaceHeight(pos.x,pos.z),bridgeLevel781(pos.x)):surfaceHeight(pos.x,pos.z);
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
     railDir=Math.abs(pos.x-beforeX)>.005?Math.sign(pos.x-beforeX):(pos.x<0?1:-1);
     state.grinding=true;state.jumpTime=-1;state.jumpPhase='ground';state.height=rail.height;state.ground=0;state.grinds++;syncChart(pos.x,rail.z);state.grindStyle=railRequest;state.trick=railRequest;state.trickAge=0;state.stance=0;state.trickYaw=0;reward(railRequest,railRequest==='Soul Grind'?150:100);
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
 return {state,reset,setSkate,jump,trick,step,teleport};
}
// Compact static geometry batches: dozens of facade pieces share one draw call.
export function makeCity(scene){
 const city=new T.Group();city.name='Mushroom Thai Town';scene.add(city);planetBase78(scene);
 const batches=new Map(),palette=new Map(),matrix=new T.Matrix4(),q=new T.Quaternion(),inkPositions=[],toonMap=townToon781();let buildingScale78=1;
 function mat(color){if(!palette.has(color))palette.set(color,new T.MeshToonMaterial({color,gradientMap:toonMap,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}));return palette.get(color)}
 function add(g,color,x,y,z,rot=0){
  q.setFromAxisAngle(new T.Vector3(0,1,0),rot);matrix.compose(new T.Vector3(x,y*buildingScale78,z),q,new T.Vector3(1,buildingScale78,1));
  g.applyMatrix4(matrix);if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()]);bendGeometry78(g);
  // Only accent substantial geometry; skip ground tessellation and tiny parts.
  if(y>.11&&g.attributes.position.count>=8&&g.type!=='SphereGeometry'&&g.type!=='CylinderGeometry'){
   const e=new T.EdgesGeometry(g,39),a=e.attributes.position.array;for(let k=0;k<a.length;k++)inkPositions.push(a[k]);e.dispose();
  }
  if(!batches.has(color))batches.set(color,[]);batches.get(color).push(g);
 }
 const box=(w,h,d,c,x,y,z,rot=0)=>add(new T.BoxGeometry(w,h,d,Math.max(1,Math.ceil(w/1.7)),Math.max(1,Math.ceil(h/2)),Math.max(1,Math.ceil(d/1.7))),c,x,y,z,rot);
 const tube=(r1,r2,h,c,x,y,z)=>add(new T.CylinderGeometry(r1,r2,h,10),c,x,y,z);
 const ink='#354a4c',ivory='#ece2c8',asphalt='#738b8d',sidewalk='#d6d6c1',glow='#e6bb65',rasp='#b77b79',mint='#86bba9';
 // Tile large horizontal surfaces so the CPU fallback can clip individual
 // cells at the near plane rather than dropping the whole street triangle.
 function tiles(w,d,c,x,y,z){
  const nx=Math.ceil(w/2.4),nz=Math.ceil(d/2.4);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
   box(w/nx,.022,d/nz,c,x-w/2+(i+.5)*w/nx,y,z-d/2+(j+.5)*d/nz);
 }
 tiles(36,36,'#81a77c',0,-.035,0);
 // Main cross street and public plaza, with broad contrasting paint strips.
 tiles(7.2,35.6,asphalt,0,-.009,0);tiles(35.6,5.8,asphalt,0,-.006,3.0);
 for(const side of [-1,1]){
  tiles(12.2,1.55,'#b8bdb1',side*9.7,.008,-5.15);
  tiles(1.12,30.4,'#c6cabb',side*14.75,.009,.1);
  tiles(10.3,1.5,'#b8bdb1',side*9.15,.009,13.65);
 }
 // Broken lane markings and small patches add graphic rhythm, not geometry-heavy detail.
 for(let i=0;i<16;i++){const z=-15.2+i*1.85;box(.11,.018,.82,'#e1e2ce',-3.25,.028,z);box(.11,.018,.82,'#e1e2ce',3.25,.028,z);}
 for(let i=0;i<10;i++){const x=-7+i*1.48;box(.22,.021,.34,'#526d70',x,.028,-16.0);}

 for(const x of [-3.68,3.68]){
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
 function sign(label,w,h,b,x,y,z,rot,kind='sign'){
  const scale=buildingScale78;w=Math.min(w,kind==='sign'?3.25:1.4);h*=scale;
  // Offset slightly toward the readable face, not radially across the large board.
  const margin=scale<1&&kind==='sign'?.39:.095;return streetGraphic781(city,signMeshes,label,w,h,b,x+Math.sin(rot)*margin,y*scale,z+Math.cos(rot)*margin,rot,kind);
 }
 // Two overhead arcade gates frame the road and make the district readable.
 for(const [z,label,c] of gates793){
  for(const x of [-4.35,4.35]){box(.26,3.56,.30,ink,x,1.78,z);box(.35,.15,.39,glow,x,3.47,z)}
  for(let x=-4;x<=4;x++){box(1.025,.46,.25,c,x,3.55,z);box(1.025,.07,.31,glow,x,3.82,z);}
  sign(label,3.25,.40,{trim:c},0,3.55,z-.13,Math.PI);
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
  box(.76,.12,d*.86,trim,face+dir*.36,1.84,z);box(.79,.075,d*.86,c,face+dir*.36,1.93,z);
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
  for(let i=-1;i<=1;i++){
   const zz=z+i*d*.27;
   box(.18,.80,.06,ink,face+dir*.19,.76,zz-.21);
   box(.19,.05,.39,ivory,face+dir*.21,1.0,zz);
   box(.08,.43,.06,'#8c9e93',face+dir*.31,1.42,zz+.16);
  }
  sign('เปิดทุกวัน',.45,.63,b,face+dir*.56,1.15,z-d*.29,dir*Math.PI/2,'poster');
  sign('เมนู',.47,.75,b,face+dir*.56,1.16,z+d*.31,dir*Math.PI/2,'menu');


 }
 buildingScale78=1;
 for(const b of smallHomes781){
  const {x,z,w,d,h,c,trim}=b;
  box(w,h,d,c,x,h*.5,z);box(w+.16,.13,d+.18,trim,x,h+.05,z);
  const roof=new T.CylinderGeometry(0,w*.62,.65,4);roof.rotateY(Math.PI/4);add(roof,'#846d60',x,h+.35,z);
  for(const dx of [-w*.25,w*.25]){box(.58,.55,.065,'#526b6c',x+dx,h*.64,z-d*.51);box(.46,.43,.08,'#a6c3b9',x+dx,h*.64,z-d*.52);}
  box(.51,.93,.08,trim,x,.53,z-d*.52);sign(b.name,1.08,.25,{trim},x,1.26,z-d*.56,Math.PI);
  box(.82,.24,.45,'#b3ad92',x+w*.43,.13,z-d*.65);
 }
 // Lamp posts and street decorations are set clear of the movement lane.
 for(const [x,z] of lamps793){
  tube(.075,.095,2.3,ink,x,1.16,z);box(.18,.15,.62,ink,x,2.30,z);box(.18,.08,.48,glow,x,2.22,z);
  box(.43,.18,.43,trimColor(x),x,.10,z);
 }
 function trimColor(x){return x<0?'#284b61':'#2c6263'}
 // Shrubs and small benches make a cozy corner without gameplay collisions.
 for(const [x,z] of shrubs793){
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
 tuk(-5.05,-12.65,'#39969b');tuk(5.55,4.5,'#d9665a');
 function stall(item){
  const {x,z,c,name}=item,dir=x>0?-1:1,l=stallLayout793(item);
  box(.78,.68,1.52,'#c4b69b',x,.54,z);box(.89,.09,1.58,'#e3e0c9',x,.92,z);
  for(const dz of [-.62,.62]){const g=new T.CylinderGeometry(.21,.21,.115,12);g.rotateZ(Math.PI/2);add(g,ink,x+dir*.43,.22,z+dz);}
  for(const dx of [-.36,.36])for(const dz of [-.66,.66])tube(.024,.024,.8,ink,x+dx,1.28,z+dz);
  for(let i=0;i<7;i++)box(1.05,.075,.23,i%2?ivory:c,x,1.72,z-.69+i*.23);
  sign(name,1.32,.27,{trim:c},x+dir*.55,1.47,z,dir*Math.PI/2);
  sign(name,.83,.61,{trim:c,food:name},x+dir*.46,.61,z,dir*Math.PI/2,'poster');
  sign('เมนู',.38,.48,{trim:c,food:name},x+dir*.52,1.08,z+.63,dir*Math.PI/2,'menu');
  if(name==='หมูปิ้ง'){
   box(.33,.09,.69,ink,x,1.01,z+.19);
   for(let i=0;i<6;i++){box(.09,.05,.37,'#b47b50',x-.13+i*.048,1.09,z+.19);box(.035,.035,.52,'#dbc39a',x-.13+i*.048,1.06,z+.19);}
  }else if(name==='น้ำเต้าหู้'){
   for(let j=0;j<3;j++){tube(.085,.10,.24,'#ece2bf',x+dir*.08,1.08,z-.36+j*.24);tube(.09,.09,.025,'#b8c8ba',x+dir*.08,1.215,z-.36+j*.24);}
   tube(.16,.18,.27,'#b1bdba',x-dir*.12,1.10,z+.52);
  }else{
   for(let j=0;j<2;j++){tube(.16,.18,.24,'#aabcb7',x,1.08,z-.31+j*.37);tube(.17,.17,.04,ivory,x,1.22,z-.31+j*.37);}
   for(let j=0;j<3;j++)tube(.078,.05,.10,'#e4d1af',x+dir*.10,1.01,z+.34+j*.10);
  }
  // Low work step gives the chibi-size vendor access to the countertop.
  box(.64,.19,.48,'#a99c84',l.workX,.095,l.workZ);
  box(.62,.02,.46,'#bdb39c',l.workX,.20,l.workZ);
  const {tableX,tableZ}=l;
  tube(.31,.31,.055,'#ac9275',tableX,.61,tableZ);
  tube(.04,.07,.58,ink,tableX,.29,tableZ);
  for(const offset of [-.51,.51]){box(.28,.06,.26,c,tableX,.30,tableZ+offset);for(const dx of [-.105,.105])box(.035,.28,.035,ink,tableX+dx,.14,tableZ+offset);}
 }
 for(const item of market781)stall(item);
 // Night market bunting strung across the outside of the shopfronts.
 for(const side of [-1,1])for(let i=0;i<12;i++){
  const z=-13+i*.56,x=side*5.6,y=2.02-.19*Math.sin(i/11*Math.PI);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,-.12,0,0,.12,0,-.26,0],3));g.setIndex([0,1,2,2,1,0]);g.computeVertexNormals();add(g,['#bb7d70','#d7b36b','#7ba79d','#d2d2b3'][i%4],x,y,z);
 }
 // Telecom cables run between utility poles, hanging naturally in short segments.
 function segment(a,b,r,c){const g=new T.CylinderGeometry(r,r,a.distanceTo(b),6);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize()));const mid=a.clone().lerp(b,.5);add(g,c,mid.x,mid.y,mid.z)}
 for(const poles of poles793){
  for(const [x,z] of poles){tube(.055,.09,3.25,'#818b83',x,1.625,z);box(.58,.065,.08,ink,x,3.13,z);}
  for(let k=1;k<poles.length;k++)for(const dx of [-.18,.18])for(let i=0;i<7;i++){
   const [x0,z0]=poles[k-1],[x1,z1]=poles[k],point=t=>new T.Vector3(x0+(x1-x0)*t+dx,3.1-.27*Math.sin(Math.PI*t),z0+(z1-z0)*t);
   segment(point(i/7),point((i+1)/7),.009,ink);
  }
 }
 // Walkable Thai pedestrian overpass: continuous deck, 12 actual steps on each side.
 const bridge=bridge781,steps=12,stepW=(bridge.outer-bridge.inner)/steps;
 for(const side of [-1,1]){
  for(let i=0;i<steps;i++){
   const xx=side*(bridge.outer-(i+.5)*stepW),top=(i+1)*bridge.height/steps;
   box(stepW+.012,.12,bridge.half*2,'#98b5ac',xx,top-.06,bridge.z);
   box(stepW+.013,.035,bridge.half*2,'#dce3cc',xx,top+.018,bridge.z);
   if(i%3===0)for(const zz of [bridge.z-bridge.half,bridge.z+bridge.half])tube(.025,.025,.62,ink,xx,top+.30,zz);
  }
  for(const zz of [bridge.z-bridge.half,bridge.z+bridge.half]){
   segment(new T.Vector3(side*bridge.outer,.62,zz),new T.Vector3(side*bridge.inner,bridge.height+.62,zz),.035,ink);
   segment(new T.Vector3(side*bridge.outer,.33,zz),new T.Vector3(side*bridge.inner,bridge.height+.33,zz),.022,ink);
  }
  for(const zz of [bridge.z-.55,bridge.z+.55])box(.15,bridge.height-.11,.18,'#8eaaa3',side*bridge.inner,(bridge.height-.11)*.5,zz);
 }
 for(let x=-bridge.inner+.27;x<bridge.inner;x+=.54){
  box(.555,.16,bridge.half*2,'#9ebbb3',x,bridge.height-.08,bridge.z);
  for(const zz of [bridge.z-bridge.half,bridge.z+bridge.half]){
   box(.555,.065,.065,ink,x,bridge.height+.63,zz);
   box(.555,.046,.046,ink,x,bridge.height+.33,zz);
   tube(.022,.022,.64,ink,x,bridge.height+.32,zz);
  }
 }
 sign('สะพานลอย',1.6,.25,{trim:'#467b73'},0,bridge.height+.29,bridge.z-.78,Math.PI);
 // Elevated rail line with curved track; pylons outside the center crossing.
 const trainZ=2.25,trainY=3.25;
 for(let x=-16;x<=16;x+=.65){
  box(.665,.25,1.38,'#a2aaa0',x,trainY-.15,trainZ);
  for(const dz of [-.43,.43])box(.667,.055,.075,'#454d4c',x,trainY+.022,trainZ+dz);
 }
 for(const x of trainPiers793){
  box(.42,trainY-.26,.46,'#9ba79d',x,(trainY-.26)*.5,trainZ);
  box(.85,.21,.91,'#778c85',x,trainY-.38,trainZ);
 }
 // A handful of graphic wayfinding markers at street entrances.
 for(const [x,z,label] of wayfinding793){
  tube(.035,.06,1.3,'#8d9a90',x,.65,z);sign(label,.62,.31,{trim:'#497d74'},x,1.42,z,Math.PI);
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
 for(const [x,z] of trees793){
  tube(.055,.12,1.45,'#826c51',x,.72,z);
  for(let i=0;i<7;i++){
   const a=i*Math.PI*2/7,g=new T.SphereGeometry(1,9,5);g.scale(.57,.095,.17);g.rotateY(a);add(g,i%2?'#6ea36b':'#8db878',x+.36*Math.cos(a),1.45,z-.36*Math.sin(a));
  }
 }
 // Small landscaped pockets and Thai market parasols frame the streets.
 for(const [x,z,c] of umbrellas793){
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
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('normal',new T.Float32BufferAttribute(n,3));geo.setIndex(idx);const mesh=new T.Mesh(geo,mat(color));mesh.receiveShadow=true;mesh.castShadow=true;city.add(mesh);
 }
 if(inkPositions.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(inkPositions,3));const line=new T.LineSegments(g,new T.LineBasicMaterial({color:'#35474b',transparent:true,opacity:.63,depthWrite:false}));line.renderOrder=2;line.name='Illustration outline';city.add(line);}
 const trainCars=[];
 for(let i=0;i<3;i++){
  const car=new T.Group();scene.add(car);
  const put=(w,h,d,c,x,y,z)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;car.add(o)};
  put(2.15,.68,.88,'#eee6ce',0,.40,0);put(2.18,.12,.90,'#718989',0,.75,0);put(2.16,.11,.895,'#b66963',0,.18,0);
  for(const side of [-1,1])for(let j=-1;j<=1;j++)put(.43,.26,.035,'#577779',j*.62,.47,side*.455);
  put(.04,.32,.65,'#577779',1.09,.47,0);put(.04,.32,.65,'#577779',-1.09,.47,0);
  car.userData.offset=i*2.25;trainCars.push(car);
 }
 const tokens=spots.map(([x,z])=>{
  const group=new T.Group();group.position.set(x,.55,z);
  const ring=new T.Mesh(new T.TorusGeometry(.21,.065,7,16),mat(glow));group.add(ring);
  const core=new T.Mesh(new T.OctahedronGeometry(.12),mat('#fff4ce'));if(!core.geometry.index)core.geometry.setIndex([...Array(core.geometry.attributes.position.count).keys()]);group.add(core);
  city.add(group);return group;
 });
 scene.add(new T.HemisphereLight('#ecf9e2','#7c9c9a',1.15));const sun=new T.DirectionalLight('#fff2d6',1.8);sun.position.set(-6,11,7);scene.add(sun,sun.target);
 const rim=new T.DirectionalLight('#d8edff',.55);rim.position.set(6,4,-8);scene.add(rim);
 return {city,tokens,signMeshes,sun,trainCars,trainZ,trainY,market:market781};
}

