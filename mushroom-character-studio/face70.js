import * as T from 'three';

// Original sculpted lip profiles: width, upper fullness, lower fullness,
// Cupid's bow, opening, corner lift and forward projection.
export const volumeMouths={
 lipSoft:{name:'Soft lips 3D',p:[1,.030,.041,.38,.003,.012,.032]},
 lipFull:{name:'Full lips 3D',p:[1.04,.050,.060,.28,.004,.006,.046]},
 lipCupid:{name:"Cupid bow 3D",p:[1.02,.049,.045,.86,.003,.013,.040]},
 lipPout:{name:'Pout 3D',p:[.73,.048,.065,.43,.003,-.015,.065]},
 lipJoy:{name:'Smile 3D',p:[1.1,.037,.048,.38,.023,.049,.037]},
 lipRound:{name:'Round O 3D',p:[.62,.037,.046,.18,.071,0,.042]},
};
export const mouthNames={jetKick:'Kick',jetDash:'Dash',jetTilt:'Tilt',hillDawn:'Dawn',hillCalm:'Quiet',hillWish:'Wish',smile:'Smile',neutral:'Neutral',pout:'Pout',open:'Open',gasp:'Gasp',cat:'Cat smile',grin:'Toothy grin',wavy:'Wavy',...Object.fromEntries(Object.entries(volumeMouths).map(([k,v])=>[k,v.name]))};
const N=44,R=16;
const clamp=T.MathUtils.clamp;

// Each lip is a closed, rounded mesh with the same ring layout and welded
// corner poles for every expression. The aperture is a separate dark surface.
function positions(profile,depth,width,cy,kind,full,projection){
 const [wide,upper,lower,bow,open,smile,forward]=profile;
 const span=width*wide;
 const get=(u,theta)=>{
  const arc=Math.pow(Math.max(0,1-u*u),.64),x=span*u;
  const center=cy+smile*u*u-open*.15;
  const cupid=1+bow*(.42*Math.exp(-(((Math.abs(u)-.32)/.19)**2))-.27*Math.exp(-((u/.17)**2)));
  const sign=kind==='upper'?1:-1;
  const inside=center+sign*open*arc;
  const thickness=(kind==='upper'?upper*cupid:lower*(1-.14*Math.abs(u)))*arc*full;
  const y=inside+sign*thickness*(.5-.5*Math.cos(theta));
  const z=depth(x,y)+.005+forward*arc*projection*(.22+.78*Math.sin(theta));
  return [x,y,z];
 };
 const xyz=[];
 if(kind==='cavity'){
  for(let i=0;i<=N;i++){
   const u=2*i/N-1,x=span*u,arc=Math.pow(Math.max(0,1-u*u),.64),center=cy+smile*u*u-open*.15;
   for(let j=0;j<3;j++){
    const y=center+Math.max(.001,open)*arc*(j-1);
    xyz.push(x,y,depth(x,y)+.0055);
   }
  }
 }else{
  xyz.push(...get(-1,0));
  for(let i=1;i<N;i++)for(let j=0;j<R;j++)xyz.push(...get(2*i/N-1,j*2*Math.PI/R));
  xyz.push(...get(1,0));
 }
 return xyz;
}
function triangles(kind){
 const idx=[];
 if(kind==='cavity'){
  for(let i=0;i<N;i++)for(let j=0;j<2;j++){const a=3*i+j,b=a+3;idx.push(a,b,a+1,b,b+1,a+1)}
 }else{
  for(let j=0;j<R;j++)idx.push(0,1+(j+1)%R,1+j);
  for(let i=1;i<N-1;i++){
   const a=1+(i-1)*R,b=a+R;
   for(let j=0;j<R;j++){const k=(j+1)%R;idx.push(a+j,a+k,b+j,a+k,b+k,b+j)}
  }
  const end=1+(N-1)*R,last=end-R;
  for(let j=0;j<R;j++)idx.push(last+j,last+(j+1)%R,end);
  // The bottom lip has the opposite cross-section winding.
  if(kind==='upper')for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];
 }
 return idx;
}
export function volumeLipRig(head,state,depth,width,cy,lip,dark){
 const base=volumeMouths[state.mouth].p;
 const full=.48+1.04*clamp((state.lipFullness??50)/100,0,1);
 const projection=.48+1.04*clamp((state.lipDepth??50)/100,0,1);
 const [wide,upper,lower,bow,open,smile,forward]=base;
 const make=(w,o,s,f=1,d=1)=>[w,upper*f,lower*f,bow,o,s,forward*d];
 const targets={
  CameraClosed:make(wide,.001,smile,.88,.93),
  Smile:make(Math.min(1.32,wide*1.12),open*.64,.054,.84,.92),
  Frown:make(wide*.92,open*.32,-.052,1.04,1),
  JawOpen:make(wide*.89,.087,.012,.86,.94),
  A:make(wide*.94,.110,.012,.84,.94),
  E:make(Math.min(1.32,wide*1.18),.050,.044,.76,.88),
  I:make(Math.min(1.32,wide*1.23),.026,.027,.75,.86),
  O:make(wide*.67,.085,0,1.05,1.2),
  U:make(wide*.53,.044,0,1.13,1.35)
 };
 for(const [i,kind] of ['cavity','upper','lower'].entries()){
  const g=new T.BufferGeometry();g.setIndex(triangles(kind));
  g.setAttribute('position',new T.Float32BufferAttribute(positions(base,depth,width,cy,kind,full,projection),3));
  g.morphAttributes.position=Object.entries(targets).map(([name,p])=>{
   const a=new T.Float32BufferAttribute(positions(p,depth,width,cy,kind,full,projection),3);a.name=name;return a;
  });
  g.computeVertexNormals();
  const mesh=new T.Mesh(g,kind==='cavity'?dark:lip);mesh.name='Lip_'+i;mesh.userData.volumeLip=true;head.add(mesh);mesh.updateMorphTargets();
 }
}
export function volumeLipNormals(mesh){
 const g=mesh.geometry,base=g.attributes.position;
 g.computeVertexNormals();
 const fillZero=a=>{for(let i=0;i<a.count;i++)if(Math.hypot(a.getX(i),a.getY(i),a.getZ(i))<1e-8)a.setXYZ(i,0,0,1);return a};
 fillZero(g.attributes.normal);
 // Compute target normals after face fitting. Absolute normal morphs match
 // the absolute position targets and survive GLB export.
 g.morphAttributes.normal=(g.morphAttributes.position||[]).map(p=>{
  const temp=new T.BufferGeometry();temp.setIndex(g.index);temp.setAttribute('position',p);temp.computeVertexNormals();
  const normal=fillZero(temp.attributes.normal.clone());normal.name=p.name;temp.dispose();return normal;
 });
 g.setAttribute('position',base);g.computeBoundingBox();g.computeBoundingSphere();
}
