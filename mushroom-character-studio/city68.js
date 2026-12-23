import * as T from 'three';
import {jumpSample,jumpTiming} from './planet-play.js?v=77.3';
const clamp=T.MathUtils.clamp,TAU=2*Math.PI;
export const CITY_LIMIT=17.4;
export const TRICKS=['180 Spin','360 Spin','Safety Grab','Powerslide','Frontside Grind','Soul Grind'];
const airTricks=new Set(TRICKS.slice(0,3)),grindTricks=new Set(TRICKS.slice(4));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
export const buildings=[
 {x:-10,z:-9.2,w:7.2,d:5.7,h:4.8,c:'#f3bd55',name:'MUSHROOM MART',trim:'#14676e'},
 {x:-10,z:-1.7,w:6.8,d:4.6,h:3.6,c:'#df746a',name:'BEAT CAFE',trim:'#324c75'},
 {x:10,z:-9.2,w:7.3,d:5.7,h:5.4,c:'#70c6c2',name:'NEON RECORDS',trim:'#283953'},
 {x:10,z:-1.7,w:6.8,d:4.7,h:3.8,c:'#f0d4a0',name:'NOODLE CLUB',trim:'#d05552'},
 {x:-10.4,z:9.9,w:7.4,d:6,h:4.0,c:'#9bbde0',name:'STREET LAB',trim:'#2d436d'},
 {x:10.4,z:9.9,w:7.4,d:6,h:4.5,c:'#e8959d',name:'SOUND STATION',trim:'#514166'},
 {x:-7.0,z:15.3,w:4.5,d:3.3,h:3.1,c:'#ecd46e',name:'SKATE SHOP',trim:'#236d77'},
 {x:7.0,z:15.3,w:4.5,d:3.3,h:3.3,c:'#84bdb1',name:'MUSHROOM STUDIO',trim:'#2c456b'}
];
export const rail={a:-3.1,b:3.1,z:7.0,height:.54};
export const ramp={x:-4.5,z:3,w:2.6,d:4.0,h:.54};
export const spots=[[-3.5,-10.3],[3.5,-7.5],[-4.4,-2.6],[4.6,3.2],[-3.8,10.7],[3.7,14.4]];
export function surfaceHeight(x,z){
 const q=Math.abs(z-ramp.z)/(ramp.d*.5);
 return Math.abs(x-ramp.x)<=ramp.w*.5&&q<=1?ramp.h*(1-q):0;
}
export function collides(x,z,pad=.28){
 return Math.abs(x)>CITY_LIMIT-pad||Math.abs(z)>CITY_LIMIT-pad||
  buildings.some(b=>Math.abs(x-b.x)<b.w/2+pad&&Math.abs(z-b.z)<b.d/2+pad);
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
 const city=new T.Group();city.name='Street Toon City';scene.add(city);
 const batches=new Map(),palette=new Map(),matrix=new T.Matrix4(),q=new T.Quaternion();
 function mat(color){if(!palette.has(color))palette.set(color,new T.MeshStandardMaterial({color,roughness:.93}));return palette.get(color)}
 function add(g,color,x,y,z,rot=0){
  q.setFromAxisAngle(new T.Vector3(0,1,0),rot);matrix.compose(new T.Vector3(x,y,z),q,new T.Vector3(1,1,1));
  g.applyMatrix4(matrix);if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()]);
  if(!batches.has(color))batches.set(color,[]);batches.get(color).push(g);
 }
 const box=(w,h,d,c,x,y,z,rot=0)=>add(new T.BoxGeometry(w,h,d),c,x,y,z,rot);
 const tube=(r1,r2,h,c,x,y,z)=>add(new T.CylinderGeometry(r1,r2,h,10),c,x,y,z);
 const ink='#29394e',ivory='#fff1ce',asphalt='#485b6e',sidewalk='#c2d8c9',glow='#ffe35f',rasp='#e36b79',mint='#66d4ca';
 // Tile large horizontal surfaces so the CPU fallback can clip individual
 // cells at the near plane rather than dropping the whole street triangle.
 function tiles(w,d,c,x,y,z){
  const nx=Math.ceil(w/2.4),nz=Math.ceil(d/2.4);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
   box(w/nx,.022,d/nz,c,x-w/2+(i+.5)*w/nx,y,z-d/2+(j+.5)*d/nz);
 }
 tiles(36,36,'#a0c0ac',0,-.035,0);
 // Main cross street and public plaza, with broad contrasting paint strips.
 tiles(7.2,35.6,asphalt,0,-.009,0);tiles(35.6,5.8,asphalt,0,-.006,3.0);
 for(const x of [-4.05,4.05]){
  box(.7,.035,34.6,sidewalk,x,.006,0);box(.11,.041,34.6,'#edc469',x+Math.sign(x)*.29,.012,0);
 }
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
  ctx.font='900 62px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,256,65,464);
  const image=ctx.getImageData(0,0,512,128),pixels=new Uint8Array(image.data.length);
  // Pack bottom row first for both GPU and CPU UV sampling.
  for(let y=0;y<128;y++)pixels.set(image.data.subarray(y*2048,(y+1)*2048),(127-y)*2048);
  const tex=new T.DataTexture(pixels,512,128);
  tex.colorSpace=T.SRGBColorSpace;tex.flipY=false;tex.needsUpdate=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.y=rot;city.add(m);signMeshes.push(m);
 }
 // Two overhead arcade gates frame the road and make the district readable.
 for(const [z,label,c] of [[-.6,'STREET TOON CITY','#2c6263'],[14.7,'SKATE DISTRICT','#53466e']]){
  for(const x of [-4.35,4.35]){box(.35,3.75,.42,ink,x,1.875,z);box(.48,.2,.55,glow,x,3.69,z)}
  box(9.1,.66,.36,c,0,3.70,z);box(9.1,.09,.41,glow,0,4.05,z);
  sign(label,8.2,.57,{trim:c},0,3.70,z-.19,Math.PI);
 }
 // A compact distant skyline gives the street a readable horizon.
 for(let i=0;i<8;i++){
  const h=3.2+(i*7%5)*.9,x=-15.5+i*4.4;
  box(3.9,h,2.5,['#7d94b4','#91aeb6','#b1adc2','#789baf'][i%4],x,h*.5,19.0);
  box(4.0,.16,2.6,ink,x,h+.08,19);
  if(i%2===0)box(.075,.68,.075,ink,x,h+.4,19);
 }
 for(const b of buildings){
  const {x,z,w,d,h,c,trim}=b,dir=x<0?1:-1,face=x+dir*(w*.5);
  box(w,h,d,c,x,h*.5,z);box(w+.16,.16,d+.16,ink,x,h+.08,z);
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
  box(w*.43,.46,d*.6,trim,x,h+.30,z);box(w*.38,.07,d*.55,ivory,x,h+.57,z);
 }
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

