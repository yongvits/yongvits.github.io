// Arm-local chibi hands with four rounded digits. The palm retains the exact
// legacy Hand bone pivot. Digits are separate watertight smooth tubes, buried
// at their roots inside the palm, and carry normalized longitudinal weights.
import * as T from 'three';
const Y=new T.Vector3(0,1,0), Z=new T.Vector3(0,0,1);
export const handPoses802={Auto:'Auto · follow motion',Open:'Open palm',Fist:'Closed fist',Peace:'Peace · 2 fingers',Point:'Point',Thumb:'Thumbs up'};
export const handClips802={'Hand · Open & close':2.4,'Hand · Peace sign':2.6,'Hand · Point':2.4,'Hand · Thumbs up':2.6};
function merge(geometries) {
 const fields={position:[],normal:[],uv:[]}; const indices=[];let offset=0;
 for(const g of geometries){
  for(const key of Object.keys(fields))fields[key].push(...g.attributes[key].array);
  if(g.index)for(const i of g.index.array)indices.push(i+offset);else for(let i=0;i<g.attributes.position.count;i++)indices.push(i+offset);
  offset+=g.attributes.position.count;g.dispose();
 }
 const g=new T.BufferGeometry();
 for(const [key,values] of Object.entries(fields))g.setAttribute(key,new T.Float32BufferAttribute(values,key==='uv'?2:3));
 g.setIndex(indices);g.computeBoundingSphere();return g;
}
function rounded(centre,radii,angle=0,n=16,rings=10){
 const g=new T.SphereGeometry(1,n,rings);g.scale(...radii).rotateZ(angle).translate(...centre);return g;
}
function groove(path,radius=.019){
 return new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p))),12,radius,6,false);
}
// Dense uniform articulation rings and hemispherical fingertip cap. The
// palms/fingers overlap beneath the visible silhouette, even when fully curled.
function digitGeometry(start,end,radius){
 const a=new T.Vector3(...start),b=new T.Vector3(...end),d=b.clone().sub(a),length=d.length(),axis=d.clone().normalize();
 const front=Z.clone().addScaledVector(axis,-axis.dot(Z)).normalize(),cross=axis.clone().cross(front);
 const n=32,sides=18,pos=[],uv=[],idx=[];
 for(let j=0;j<=n;j++){
  const t=j/n,center=a.clone().addScaledVector(d,t);
  // No knuckle bulges: one continuous soft silhouette from base to tip.
  const capLength=Math.min(.29,radius*.89/length);
  const cap=t>1-capLength?Math.sqrt(Math.max(.00008,1-((t-1+capLength)/capLength)**2)):1;
  const r=radius*(1-.09*t)*cap;
  for(let i=0;i<sides;i++){
   const q=i/sides*2*Math.PI;
   const p=center.clone().addScaledVector(cross,r*Math.cos(q)).addScaledVector(front,r*.92*Math.sin(q));
   pos.push(...p.toArray());uv.push(i/sides,t);
  }
 }
 for(let j=0;j<n;j++)for(let i=0;i<sides;i++){
  const k=j*sides+i,m=j*sides+(i+1)%sides;idx.push(k,m+sides,m,k,k+sides,m+sides);
 }
 const startIndex=pos.length/3;pos.push(...a.toArray(),...b.toArray());uv.push(.5,0,.5,1);
 for(let i=0;i<sides;i++){const next=(i+1)%sides;idx.push(startIndex,i,next,startIndex+1,n*sides+next,n*sides+i);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
// Single watertight sculpted cuff-to-palm surface. No stacked rings or
// intersecting spherical wrist pieces. Radius varies continuously in X/Z.
function seamlessGlove806(opening,w){
 const cuff=Math.max(.78,opening*1.12),entry=Math.min(cuff*.96,opening*1.015);
 const px=.90*w,pz=.68*w;
 // Round the rolled lip with a small-radius fillet, then gradually blend
 // its outer dome into the palm. The old squared corner is inside the arm.
 const knots=[
  [-1.16,entry*.90,entry*.90],
  [-1.15,entry*.98,entry*.98],
  [-1.13,entry+(cuff-entry)*.36,entry+(cuff-entry)*.36],
  [-1.095,cuff*.94,cuff*.94],[-1.045,cuff*.985,cuff*.983],
  [-.97,cuff,cuff*.985],[-.88,cuff*.985,cuff*.963],
  [-.76,Math.max(px*.86,cuff*.946),Math.max(pz*.98,cuff*.90)],
  [-.62,Math.max(px*.855,cuff*.88),Math.max(pz*.96,cuff*.82)],
  [-.47,Math.max(px*.89,cuff*.79),Math.max(pz*.92,cuff*.72)],
  [-.28,Math.max(px*.957,cuff*.67),Math.max(pz*.951,cuff*.64)],
  [-.14,px*.991,pz*.991],[-.02,px,pz],
  [.23,px*.963,pz*.963],[.43,px*.87,pz*.87],[.64,px*.69,pz*.69],
  [.775,px*.49,pz*.49],[.85,px*.30,pz*.30],[.883,px*.12,pz*.12]
 ];
 return palmLoft181(knots);
}
// Continuous bare wrist and palm. Its buried proximal opening fits the actual
// distal forearm and gradually broadens into the softly rounded palm.
function seamlessPalm181(opening,join){
 const px=.90,pz=.68;
 return palmLoft181([[-1.31,join*.968,join*.968],[-1.29,join*.985,join*.985],[-1.24,join*.998,join*.998],[-1.15,join,join],[-1.05,join*.986,join*.986],[-.96,Math.max(opening,join*.968),Math.max(opening,join*.968)],[-.82,Math.max(opening*.95,join*.938),Math.max(opening*.95,join*.938)],[-.67,opening*.94,opening*.93],[-.48,Math.max(opening*.95,px*.80),Math.max(opening*.90,pz*.85)],[-.28,Math.max(opening*.95,px*.95),Math.max(opening*.88,pz*.96)],[-.02,Math.max(opening*.96,px),Math.max(opening*.85,pz)],[.23,px*.963,pz*.963],[.43,px*.87,pz*.87],[.64,px*.69,pz*.69],[.775,px*.49,pz*.49],[.85,px*.30,pz*.30],[.883,px*.12,pz*.12]]);
}
function palmLoft181(knots){
 // Shape-preserving C1 cubic interpolation of the two radii.
 function slope(i,k){
  const prev=knots[i-1],p=knots[i],next=knots[i+1];
  if(!prev)return (next[k]-p[k])/(next[0]-p[0]);
  if(!next)return (p[k]-prev[k])/(p[0]-prev[0]);
  const a=(p[k]-prev[k])/(p[0]-prev[0]),b=(next[k]-p[k])/(next[0]-p[0]);
  return a*b<=0?0:2*a*b/(a+b);
 }
 const rings=[];
 for(let i=0;i<knots.length-1;i++){
  const a=knots[i],b=knots[i+1],dy=b[0]-a[0],count=Math.max(2,Math.ceil(dy/.039));
  for(let j=0;j<count;j++){
   const t=j/count,t2=t*t,t3=t2*t;
   const r=k=>(2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*dy*slope(i,k)+(-2*t3+3*t2)*b[k]+(t3-t2)*dy*slope(i+1,k);
   rings.push([a[0]+dy*t,Math.max(.001,r(1)),Math.max(.001,r(2))]);
  }
 }
 rings.push(knots.at(-1));
 const n=32,pos=[],uv=[],idx=[];
 for(let j=0;j<rings.length;j++){
  const [y,rx,rz]=rings[j];
  for(let i=0;i<n;i++){
   const a=2*Math.PI*i/n;pos.push(rx*Math.cos(a),y,rz*Math.sin(a));uv.push(i/n,(y-knots[0][0])/(.89-knots[0][0]));
   if(j){const low=(j-1)*n+i,ln=(j-1)*n+(i+1)%n,high=j*n+i,hn=j*n+(i+1)%n;idx.push(low,high,hn,low,hn,ln);}
  }
 }
 const bottom=pos.length/3,top=bottom+1;pos.push(0,knots[0][0],0,0,.89,0);uv.push(.5,0,.5,1);
 for(let i=0;i<n;i++){const k=(i+1)%n,last=(rings.length-1)*n;idx.push(bottom,i,k,top,last+k,last+i);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
export function handStyles802(root,body,state){
 const style=state.handStyle||'round';root.userData.handStyle802=style;
 root.userData.handPose802={L:state.handPoseL||'Auto',R:state.handPoseR||'Auto'};
 if(style==='round')return;
 const glove=style==='glove';
 for(const side of ['L','R']){
  const hand=body.getObjectByName('Hand.'+side),arm=body.getObjectByName('Arm.'+side);
  if(!hand||!arm)continue;const sign=side==='L'?1:-1;
  for(const thumb of [...body.children])if(thumb.name==='Thumb'&&thumb.userData.joint==='Hand_'+side){
   body.remove(thumb);thumb.geometry.dispose();
  }
  const dim=hand.scale.clone().multiply(body.scale),requestedRadius=(dim.x+dim.y+dim.z)/3;
  const along=hand.position.clone().sub(arm.position).multiply(body.scale).normalize();
  // Anatomically mirror the two hands. Turn gently from the old edge-on
  // neutral toward a readable dorsal three-quarter presentation: thumbs
  // naturally point forward and toward the torso instead of outside.
  const roll=.88;
  const across=Z.clone().addScaledVector(along,-Z.dot(along)).normalize().multiplyScalar(sign).applyAxisAngle(along,sign*roll);
  const front=across.clone().cross(along).normalize();
  const basis=new T.Matrix4().makeBasis(across,along,front);
  // Locate the actual end of the arm, independent of hand size and body shape.
  const pos=arm.geometry.attributes.position,v=new T.Vector3(),armScale=arm.scale.clone().multiply(body.scale);
  let tip=-Infinity;
  for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).multiply(armScale);tip=Math.max(tip,v.dot(along));}
  const wrist=arm.position.clone().multiply(body.scale).addScaledVector(along,tip);
  let wristRad=0;
  for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).multiply(armScale);const t=v.dot(along);if(tip-t<.048){v.addScaledVector(along,-t);wristRad=Math.max(wristRad,v.length())}}
  // Respect the hand-size slider while guaranteeing enough palm volume
  // for thicker forearms. Blend the minimum softly so there is no abrupt
  // size snap when the limb slider crosses its fitting threshold.
  const minimum=wristRad/.84;
  const radius=Math.max(requestedRadius,minimum);
  // Width cannot be narrower than the wrist, while the hand-length slider
  // remains continuously responsive even at the minimum fitted width.
  const lengthRadius=T.MathUtils.lerp(requestedRadius,radius,.32);
  const opening=T.MathUtils.clamp(wristRad/radius,.36,.84);
  // Match the bare palm shoulder directly to a real forearm section.
  // Start the circular blend within the sleeve profile; the two nearly
  // tangent surfaces meet once instead of a rounded cap cutting across it.
  const proximal=tip-lengthRadius*.53;
  let lower=null,upper=null;
  for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).multiply(armScale);const t=v.dot(along);const r=v.addScaledVector(along,-t).length();if(t<=proximal&&(!lower||t>lower.t+.00001))lower={t,r};else if(lower&&Math.abs(t-lower.t)<.00001)lower.r=Math.max(lower.r,r);if(t>=proximal&&(!upper||t<upper.t-.00001))upper={t,r};else if(upper&&Math.abs(t-upper.t)<.00001)upper.r=Math.max(upper.r,r);}
  const joinRadius=lower&&upper&&upper.t-lower.t>1e-6?T.MathUtils.lerp(lower.r,upper.r,(proximal-lower.t)/(upper.t-lower.t)):lower?.r??upper?.r??wristRad;
  const join=T.MathUtils.clamp(joinRadius/radius,.38,.92);
  const convert=new T.Matrix4().makeScale(1/body.scale.x,1/body.scale.y,1/body.scale.z).multiply(basis).multiply(new T.Matrix4().makeScale(radius,lengthRadius,radius));
  hand.userData.handWrist805=wrist.clone().divide(body.scale).toArray();
  hand.userData.handAlong805=along.toArray();
  hand.userData.handNeutralRoll181=roll;
  hand.userData.handFit181={radius,lengthRadius,requestedRadius,wristRad,opening};
  const palmOffset=glove?.94:.74;
  hand.position.copy(wrist.addScaledVector(along,lengthRadius*palmOffset).divide(body.scale));
  const w=glove?1.08:1;
  if(glove)hand.material=new T.MeshStandardMaterial({color:state.gloveTint||'#f3e6d2',roughness:.74,side:T.DoubleSide});
  hand.geometry.dispose();hand.geometry=glove?seamlessGlove806(opening,w):seamlessPalm181(opening,join);
  hand.geometry.applyMatrix4(convert);hand.scale.set(1,1,1);
  const digits=[
   ['Index',[sign*.49*w,.52,.01],[sign*.56*w,1.70,-.045],.265*w],
   ['Middle',[0,.56,.0],[0,1.87,-.045],.275*w],
   ['Ring',[-sign*.49*w,.49,.01],[-sign*.57*w,1.65,-.045],.255*w],
   ['Thumb',[sign*.47,-.23,-.08],[sign*1.10,.68,-.19],.28*w]
  ];
  for(const [digit,start,end,r] of digits){
   const a=new T.Vector3(...start),b=new T.Vector3(...end),d=b.clone().sub(a);
   const g=digitGeometry(start,end,r);g.applyMatrix4(convert);
   const m=new T.Mesh(g,hand.material);m.name='Finger_'+digit+'.'+side;m.position.copy(hand.position);body.add(m);
   const chain=[.07,.39,.69].map(t=>a.clone().addScaledVector(d,t).applyMatrix4(convert).add(hand.position).toArray());
   const tangent=d.clone().multiply(new T.Vector3(radius,lengthRadius,radius)).applyMatrix4(basis).normalize(),flex=tangent.clone().cross(front).normalize().negate();
   m.userData.finger802={digit,side,chain,axis:flex.toArray(),spread:front.toArray(),sign};
  }
  if(glove){
   const color=new T.Color(state.gloveTint||'#f3e6d2').multiplyScalar(.61),seamMat=new T.MeshStandardMaterial({color,roughness:.9});
   const seamPoint=(x,y,fac)=>[x,y,.68*w*fac*Math.sqrt(1-(x/(.90*w*fac))**2)+.002];
   const seams=[];for(const x of [-.36,0,.36])seams.push(groove([seamPoint(x,.34,.92),seamPoint(x*.97,.15,.98),seamPoint(x*.91,-.09,.996)],.016));
   // No seam across the wrist; only the three signature dorsal glove marks.
   const m=new T.Mesh(merge(seams),seamMat);m.name='Hand detail.'+side;m.geometry.applyMatrix4(convert);m.position.copy(hand.position);m.userData.joint='Hand_'+side;body.add(m);
  }
 }
}
// Smoothly bind every tube vertex to neighboring joints. The root is pinned
// into the palm until well inside the finger socket. There is never a split
// mesh at the knuckles or a rigid segment substitution.
export function bindFinger802(t,chain,indices,weights,i){
 // Overlapping transitions: a continuous C1 weight field instead of
 // isolated rigid phalanges. All four influences sum to one.
 const root=T.MathUtils.smoothstep(t,0,.32);
 const mid=T.MathUtils.smoothstep(t,.13,.66);
 const tip=T.MathUtils.smoothstep(t,.42,.94);
 const w=[1-root,root-mid,mid-tip,tip];
 for(let j=0;j<4;j++){indices[i*4+j]=chain[j];weights[i*4+j]=w[j];}
}
function target(digit,pose){
 const folded=pose==='Fist'||pose==='Peace'&&digit==='Ring'||pose==='Point'&&digit!=='Index'||pose==='Thumb'&&digit!=='Thumb';
 if(digit==='Thumb'){
  if(pose==='Thumb')return [0,.12,.08,-.22];
  if(pose==='Fist'||pose==='Peace'||pose==='Point')return [.36,.51,.36,.58];
  return [.03,.12,.08,0];
 }
 return folded?[.78,.84,.78,0]:[.035,.04,.02,pose==='Peace'?(digit==='Index'?.19:digit==='Middle'?-.12:0):0];
}
export function poseFinger802(f,pose,amount=1,rest='Open'){
 const a=target(f.digit,rest),b=target(f.digit,pose),angles=a.map((v,i)=>T.MathUtils.lerp(v,b[i],amount));
 for(let i=0;i<f.bones.length;i++){
  const bone=f.bones[i];bone.quaternion.setFromAxisAngle(f.axis,angles[i]);
  if(i===0&&angles[3])bone.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(f.spread,angles[3]*f.sign*(f.digit==="Thumb"?1:-1)));
 }
}
export function animateFingers802(fingers,name,phase,manual={}){
 for(const f of fingers){
  const explicit=manual[f.side];
  let pose='Open',rest='Open',amount=1;
  if(Object.hasOwn(handClips802,name)){
   pose=name.includes('close')?'Fist':name.includes('Peace')?'Peace':name.includes('Point')?'Point':'Thumb';
   // 0→1→0 with a hold at each endpoint for a readable demo.
   amount=T.MathUtils.smoothstep((1-Math.cos(phase))*.5,.12,.88);
  }else if(explicit&&explicit!=='Auto')pose=explicit;
  else if(name==='Victory'){pose='Peace';amount=.94+.06*Math.sin(phase);}
  else if(/fist|punch|boxing|lift|sprint|run/i.test(name)){
   pose='Fist';amount=.82+.16*Math.sin(phase+(f.side==='L'?0:Math.PI));
  }else if(name==='Wave'){
   pose='Fist';amount=f.side==='L'?.12+.09*Math.sin(phase*2):.28;
  }else if(/walk|idle|hop|dance/i.test(name)){
   pose='Fist';amount=.20+.12*Math.sin(phase+(f.side==='L'?0:Math.PI)+['Index','Middle','Ring','Thumb'].indexOf(f.digit)*.23);
  }
  poseFinger802(f,pose,amount,rest);
 }
}
