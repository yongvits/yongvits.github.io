import * as T from 'three';

const tau=Math.PI*2;
const trimColor=new T.Color('#ffedd4');
const midnight=new T.Color('#262938');

function surface(name,sections,segments,sample,material,head){
 const vertices=[],colors=[],indices=[];
 for(let j=0;j<=sections;j++)for(let i=0;i<=segments;i++){
  const [x,y,z,color]=sample(i/segments*tau,j/sections);
  vertices.push(x,y,z);
  if(color)colors.push(color.r,color.g,color.b);
  const k=j*(segments+1)+i;
  if(j&&i)indices.push(k-segments-2,k-segments-1,k,k-segments-2,k,k-1);
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geometry.setIndex(indices);
 geometry.computeVertexNormals();
 if(colors.length){
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  material.vertexColors=true;
 }
 const mesh=new T.Mesh(geometry,material);
 mesh.name=name;head.add(mesh);
 return mesh;
}

export function knitHood(head,state,mat,sphere,stroke){
 const aviator=state.hat==='pilot';
 const tint=new T.Color(state.hatTint);
 const edge=tint.clone().lerp(trimColor,aviator?.28:.17);
 const shellMat=mat('#ffffff'),edgeMat=mat(edge),thread=mat(tint.clone().multiplyScalar(.70));
 const mid=1.51,front=.09,opening=aviator?1.02:1.11;
 function point(a,polar,scale=1){
  const side=Math.cos(a),vertical=Math.sin(a);
  const profile=value=>Math.sign(value)*Math.pow(Math.abs(value),.85);
  return [Math.sin(polar)*profile(side)*1.08*scale,
   mid+Math.sin(polar)*profile(vertical)*1.23*scale,
   front+Math.cos(polar)*(polar<Math.PI/2?.66:1.07)*scale];
 }
 // The opening follows the cheek line and reveals more forehead on the pilot hood.
 const openingAt=a=>opening+(aviator?.22:.025)*Math.sin(a);
 surface('Padded fabric hood',26,96,(a,v)=>{
  const angle=-a;
  const polar=openingAt(angle)+(Math.PI-openingAt(angle))*v;
  const grain=.96+.045*Math.cos(a*36)*Math.sin(polar)**2;
  return [...point(angle,polar),tint.clone().multiplyScalar(grain)];
 },shellMat,head);
 const rim=Array.from({length:97},(_,i)=>point(i/96*tau,openingAt(i/96*tau)));
 stroke(head,'Bound hood opening',edgeMat,rim,.058);
 const lining=mat(tint.clone().multiplyScalar(.76));
 surface('Hood lining',4,96,(a,v)=>{
  const angle=-a;
  const [x,y,z]=point(angle,openingAt(angle));
  const inset=1-v*(aviator?.13:.16);
  return [x*inset,mid+(y-mid)*inset,z-.16*v];
 },lining,head);
 for(const angle of [.85,2.29]){
  const seam=Array.from({length:20},(_,i)=>point(angle,openingAt(angle)+.14+i*.088,1.004));
  stroke(head,'Hood panel seam',thread,seam,.013);
 }
 if(aviator){
  const gasket=mat(midnight);
  const glass=mat(tint.clone().lerp(new T.Color('#a5dae3'),.7));
  glass.roughness=.27;
  stroke(head,'Goggle headband',gasket,Array.from({length:65},(_,i)=>{
   const a=tau*i/64;return [.79*Math.sin(a),2.27,.64*Math.cos(a)];
  }),.043);
  for(const dir of [-1,1]){
   sphere(head,'Goggle gasket',gasket,dir*.329,2.32,.556,.295,.175,.105).rotation.y=dir*.26;
   sphere(head,'Tinted lens',glass,dir*.338,2.325,.638,.237,.126,.059).rotation.y=dir*.26;
   stroke(head,'Goggle reflection',mat('#e4f1e8'),[[dir*.33-.07,2.345,.686],[dir*.33-.027,2.397,.686]],.011);
   stroke(head,'Ear flap tie',edgeMat,[[dir*.85,1.43,.42],[dir*.88,1.10,.46],[dir*.83,.81,.48]],.024);
   sphere(head,'Tie tip',gasket,dir*.83,.80,.48,.037,.066,.032);
  }
  sphere(head,'Goggle bridge',gasket,0,2.33,.583,.107,.057,.037);
 }else{
  for(const dir of [-1,1]){
   sphere(head,'Padded antenna',edgeMat,dir*.53,2.72,-.16,.16,.235,.16).rotation.z=-dir*.34;
   sphere(head,'Antenna inset',mat(tint),dir*.554,2.75,-.05,.095,.137,.062);
  }
  stroke(head,'Hood zipper',thread,[[0,.41,.40],[0,.50,.45],[0,.54,.46]],.021);
  sphere(head,'Zipper pull',mat('#e8bb64'),0,.49,.47,.036,.062,.023);
 }
}

export function festivalCrown(head,state,mat,sphere,stroke){
 const tint=new T.Color(state.hatTint).lerp(new T.Color('#ffc367'),.56);
 const lining=mat(tint.clone().multiplyScalar(.64)),edge=mat(tint.clone().lerp(trimColor,.36));
 const peak=a=>1-Math.acos(Math.cos(a*5))/Math.PI;
 surface('Five-point festival crown',6,100,(a,v)=>{
  const radius=.94+v*.12;
  return [Math.sin(a)*radius,2.03+v*(.25+.36*peak(a)),Math.cos(a)*radius*.72,
   tint.clone().multiplyScalar(.76+.24*v+.12*peak(a))];
 },mat('#ffffff'),head);
 for(const high of [false,true]){
  const points=Array.from({length:101},(_,i)=>{
   const a=i/100*tau;const r=high?1.06:.945;
   return [r*Math.sin(a),high?2.28+.36*peak(a):2.042,r*.72*Math.cos(a)];
  });
  stroke(head,high?'Crown piping':'Lower crown band',high?edge:lining,points,high?.023:.046);
 }
 for(const angle of [-.83,0,.83]){
  sphere(head,'Crown enamel',mat(angle?'#e97c6c':'#fff0aa'),Math.sin(angle)*1.024,2.22,Math.cos(angle)*.731,.075,.084,.026).rotation.y=angle;
 }
}

export function dressCap(head,state,profile,cloth,visor,mat,sphere,stroke){
 const cord=state.hat==='cordCap',plaid=state.hat==='plaidCap';
 const tint=new T.Color(state.hatTint),thread=mat(tint.clone().lerp(trimColor,.25));
 function decorate(geometry,sampling){
  const positions=geometry.attributes.position,colors=[];
  for(let i=0;i<positions.count;i++){
   const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
   const [u,v]=sampling(x,y,z);
   const rib=(1+Math.cos(u*44))*.5;
   const color=tint.clone().multiplyScalar(cord?.76+.28*rib:.88);
   if(plaid){
    const grid=Math.max(Math.pow(Math.abs(Math.cos(u*6)),25),Math.pow(Math.abs(Math.cos(v*24)),20));
    color.lerp(trimColor,.64*grid).lerp(midnight,.22*(1-grid)*(.5+.5*Math.sin(u*6)*Math.cos(v*24)));
   }
   colors.push(color.r,color.g,color.b);
   if(cord){
    const ridge=1+.012*rib;positions.setXYZ(i,x*ridge,y,z*ridge);
   }
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
 }
 if(cord||plaid){
  cloth.color.set('#ffffff');cloth.vertexColors=true;
  visor.material.dispose();
  visor.material=cloth;
  decorate(head.getObjectByName('Hat crown').geometry,(x,y,z)=>[Math.atan2(x,z),y]);
  decorate(visor.geometry,(x,y,z)=>[x*2.77,z*3.0]);
 }
 const eyelet=mat(tint.clone().multiplyScalar(.34));
 for(const a of [-1.05,-.51,.51,1.05]){
  const [r,y]=profile[4],x=r*Math.sin(a),z=r*.706*Math.cos(a);
  const rim=sphere(head,'Eyelet stitching',thread,x*1.012,y,z*1.012,.039,.036,.019);
  rim.rotation.y=a;
  sphere(head,'Eyelet recess',eyelet,x*1.023,y,z*1.024,.021,.019,.010).rotation.y=a;
 }
 for(const inset of [0,.072]){
  const points=Array.from({length:25},(_,i)=>{
   const a= -.96+1.92*i/24;
   const x=(.71-inset)*Math.sin(a),z=(.41-inset)*Math.cos(a);
   return [x,2.084-.098*(x/.73)**2-.135*(z/.43)+.027, .85+z];
  });
  if(state.hat!=='lowCap')stroke(head,'Visor stitching',thread,points,.006);
 }
 if(cord||plaid){
  const patch=mat('#fff0ce'),logo=mat(tint.clone().multiplyScalar(.53));
  sphere(head,'Embroidered patch',patch,0,2.374,.689,.113,.094,.024);
  stroke(head,'Mushroom embroidery',logo,[[-.062,2.366,.714],[-.043,2.406,.714],[0,2.421,.714],[.043,2.406,.714],[.062,2.366,.714],[-.062,2.366,.714]],.012);
  stroke(head,'Embroidered stem',logo,[[0,2.363,.715],[0,2.337,.714]],.012);
 }
}
