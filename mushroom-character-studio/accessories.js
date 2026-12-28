import * as T from 'three';
import {holidayHat806,isHolidayHat806} from './christmas805.js?v=80.6';
import {knitHood,festivalCrown,dressCap} from './hat-details.js?v=47';
import {retroHats802,retroBags802,retroPack802,retroBagProfile802,makeRetroHat802,makeRetroBag802} from './retro-accessories802.js?v=80.2';
export function headwear(head,s,mat,sphere,stroke){
 if(!s.hat||s.hat==='none')return;
 if(isHolidayHat806(s.hat)){holidayHat806(head,s,mat);return;}
 const bow=s.hat==='bow';
 const hood=['pilot','trailHood','retroAviator'].includes(s.hat),crown=s.hat==='festivalCrown';
 const rawSize=s.hatSize??85;
 const size=hood?.87+.0017*rawSize:.25+.008*rawSize;
 const fit=bow?0:hood?1:T.MathUtils.smoothstep(size,.70,.93);
 const offset=((s.hatShift??50)-50)/50*(1-.84*fit)*.56;
 const tilt=-((s.hatTilt??50)-50)/50*(.55-.39*fit)-offset*.64;
 const start=head.children.length;
 // Head-local +Z points toward the face. A fitted hood has less travel;
 // small decorative hats have more. Neutral retains the previous fit exactly.
 const depth=T.MathUtils.clamp(s.hatDepth??50,0,100);
 const depthTravel=hood?.13:T.MathUtils.lerp(.36,.24,fit);
 const forward=(1-fit)*.22+(depth-50)/50*depthTravel;let seat=1.95;
 for(const part of head.children){
  if(!['Head','Sculpted hair'].includes(part.name))continue;
  part.updateMatrix();
  const pos=part.geometry.attributes.position,v=new T.Vector3();
  for(let i=0;i<pos.count;i++){
   v.fromBufferAttribute(pos,i).applyMatrix4(part.matrix);
   if(Math.abs(v.x-offset)<size*.72&&Math.abs(v.z-forward)<size*.52)
    seat=Math.max(seat,v.y-Math.tan(tilt)*(v.x-offset));
  }
 }
 const knit=s.hat==='beanie',bucket=['bucket','wideBucket','retroBucket','retroExplorer'].includes(s.hat),beret=['beret','retroBeret'].includes(s.hat);
 const low=s.hat==='lowCap',wide=s.hat==='wideBucket';
 const cap=['cap','cordCap','plaidCap'].includes(s.hat)||low;
 const cloth=mat(s.hatTint),trim=mat('#fff0ce');
 // Tuck the crown into the hat in head coordinates. Leave the fringe below the rim.
 for(const m of head.children){
  if(!fit||!m.isMesh||m.name!=='Sculpted hair')continue;
  m.updateMatrix();const inv=m.matrix.clone().invert(),p=new T.Vector3(),a=m.geometry.attributes.position;
  for(let i=0;i<a.count;i++){
   p.fromBufferAttribute(a,i).applyMatrix4(m.matrix);
   if(p.y<=1.78)continue;
   const w=fit*T.MathUtils.smoothstep(p.y,1.78,2.03);
   p.y-=fit*Math.max(0,p.y-2.09)*(low||beret?.78:.67);
   const f=Math.max(1,Math.hypot(p.x/(.84),p.z/(.706),(p.y-2.01)/.65));
   p.x*=1-w+w/f;p.z*=1-w+w/f;
   p.applyMatrix4(inv);a.setXYZ(i,p.x,p.y,p.z)
  }
  m.geometry.computeVertexNormals();m.geometry.computeBoundingBox();m.geometry.computeBoundingSphere()
 }
 function lathe(name,profile,color,segments=64){
  const m=new T.Mesh(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),segments),color);
  m.name=name;m.scale.z=.706;head.add(m);return m
 }
 if(Object.hasOwn(retroHats802,s.hat))makeRetroHat802(head,s,mat);
 else if(hood)knitHood(head,s,mat,sphere,stroke);
 else if(crown)festivalCrown(head,s,mat,sphere,stroke);
 else if(bow){
  const shade=mat(new T.Color(s.hatTint).multiplyScalar(.65));
  for(const dir of [-1,1]){
   const loop=sphere(head,'Ribbon loop',cloth,dir*.253,2.275,0,.274,.237,.138);
   const p=loop.geometry.attributes.position;
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    p.setXYZ(i,x,y*(.88+dir*x*.46),z*(1-.24*Math.exp(-y*y*19)*(1-dir*x)));
   }
   loop.geometry.computeVertexNormals();
   sphere(head,'Ribbon tail',shade,dir*.214,2.11,-.05,.118,.228,.057).rotation.z=dir*.69;
  }
  sphere(head,'Ribbon knot',cloth,0,2.27,.05,.123,.154,.13);
 }else{
 const capProfile=low
  ?[[0,2.005],[.90,2.005],[.95,2.048],[.97,2.16],[.94,2.28],[.82,2.39],[.64,2.48],[.36,2.53],[0,2.545]]
  :[[0,2.005],[.92,2.005],[.98,2.05],[.99,2.18],[.97,2.34],[.87,2.49],[.71,2.60],[.47,2.67],[.24,2.70],[0,2.71]];
 const profile=cap?capProfile:beret
  ?[[0,2.04],[.96,2.04],[1.12,2.16],[1.14,2.30],[1.02,2.41],[.76,2.48],[0,2.48]]
  :bucket
  ?[[0,1.98],[.93,1.98],[1.01,1.90],[wide?1.34:1.19,1.82],[wide?1.37:1.22,1.84],
    [wide?1.36:1.21,1.88],[wide?1.19:1.12,1.97],[.985,2.08],[.97,2.12],[.945,2.28],
    [.89,2.49],[.845,2.56],[.76,2.60],[.53,2.64],[.29,2.65],[0,2.656]]
  :[[0,1.99],[.98,1.99],[1.02,2.05],[1.02,2.16],[.975,2.34],[.863,2.50],
    [.706,2.64],[.48,2.73],[.21,2.77],[0,2.775]];
 const crownMesh=lathe(bucket?'Soft bucket shell':'Hat crown',profile,cloth,cap?264:64);
 if(bucket){
  // Keep the crown and turned hem on the same surface. The soft brim dips
  // toward the front, with smaller waves where the fabric meets the hem.
  const geometry=crownMesh.geometry,positions=geometry.attributes.position;
  for(let i=0;i<positions.count;i++){
   const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
   const angle=Math.atan2(x,z),radius=Math.hypot(x,z);
   const brim=T.MathUtils.smoothstep(radius,.94,1.19)*(1-T.MathUtils.smoothstep(y,1.78,2.032));
   const seam=.003*Math.pow(Math.abs(Math.cos(angle*3)),14)*T.MathUtils.smoothstep(y,1.95,2.17);
   positions.setXYZ(i,x*(1-seam),y+brim*(.041*Math.cos(4*angle)+.046*Math.cos(angle)),z*(1-seam));
  }
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  const band=mat(new T.Color(s.hatTint).multiplyScalar(.52));
  lathe('Cotton band',[[.99,2.068],[.98,2.118],[.963,2.226]],band);
  lathe('Ribbon edge',[[.985,2.108],[.98,2.132]],trim);
  for(const a of [-.62,.62,1.82,-1.82,Math.PI]){
   const points=profile.slice(7,-1).map(([r,h])=>[r*Math.sin(a),h,.706*r*Math.cos(a)]);
   stroke(head,'Panel seam',band,points,.007);
  }
  const cx=-.29,cy=2.19,cz=.652;
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3;
   sphere(head,'Daisy petal',trim,cx+.078*Math.cos(a),cy+.078*Math.sin(a),cz+.017*Math.cos(a)-.012*Math.sin(a),.053,.053,.029);
  }
  sphere(head,'Daisy heart',mat('#ffb22f'),cx,cy,cz+.025,.055,.055,.031);
 }else if(knit){
  // Follow the dome radius around each row of the chevron knit.
  for(const [base,hue] of [[2.28,'#ffb83f'],[2.425,'#69c9d9'],[2.57,'#89b967']]){
   const rows=[],idx=[];
   for(let i=0;i<=96;i++)for(let j=0;j<4;j++){
    const a=i*Math.PI/48,h=base+.027*Math.cos(a*12)+[-.072,-.044,.044,.072][j];
    const k=profile.findIndex(p=>p[1]>=h),[r0,h0]=profile[k-1],[r1,h1]=profile[k];
    const r=r0+(r1-r0)*(h-h0)/(h1-h0)+.015;
    rows.push(r*Math.sin(a),h,.706*r*Math.cos(a));
    const v=i*4+j;
    if(i&&j)idx.push(v-5,v-1,v,v-5,v,v-4);
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(rows,3));g.setIndex(idx);g.computeVertexNormals();
   const colors=[],white=new T.Color('#fff5d8'),stripe=new T.Color(hue);
   for(let i=0;i<idx.length;i++)colors.push(...(i%18>=6&&i%18<12?stripe:white).toArray());
   const flat=g.toNonIndexed();flat.setIndex(idx.map((_,i)=>i));g.dispose();flat.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   const yarn=mat('#ffffff');yarn.vertexColors=true;
   const knitMesh=new T.Mesh(flat,yarn);
   knitMesh.name='Snow zigzag';head.add(knitMesh);
  }
  const tint=new T.Color(s.hatTint);
  const cuffMat=mat(tint.clone().multiplyScalar(.82));
  const cuff=lathe('Rolled knit cuff',[[.96,1.99],[1.025,2.00],[1.05,2.04],[1.05,2.13],
    [1.028,2.18],[.995,2.20]],cuffMat);
  const positions=cuff.geometry.attributes.position;
  for(let i=0;i<positions.count;i++){
   const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
   const rib=1+.012*Math.cos(24*Math.atan2(x,z));
   positions.setXYZ(i,x*rib,y,z*rib);
  }
  cuff.geometry.computeVertexNormals();
  sphere(head,'Knit pom',cuffMat,0,2.845,0,.16,.15,.12);
 }else if(beret){
  lathe('Velvet band',[[.939,2.006],[.986,2.054],[1.035,2.096]],mat(new T.Color(s.hatTint).multiplyScalar(.55)));
  for(let i=-1;i<=1;i++)sphere(head,'Gold stud',mat('#efbd64'),.42+.075*i,2.24,.75-.024*i,.027,.027,.022);
  sphere(head,'Beret stem',cloth,-.21,2.50,-.03,.058,.075,.045);
 }else{
  // Curve the bill across its width and lower the front edge.
  const brimMat=mat(new T.Color(s.hatTint).multiplyScalar(low?.84:.74));
  const visor=sphere(head,'Curved bill',brimMat,0,2.08,low?.81:.85,1,1,1);
  const vertices=visor.geometry.attributes.position;
  for(let i=0;i<vertices.count;i++){
   const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i);
   vertices.setXYZ(i,x*(low?.65:.73),y*.034-.098*x*x-.135*z,z*(low?.35:.43));
  }
  visor.geometry.computeVertexNormals();
  for(const a of [-.66,.66,2.1,-2.1]){
   stroke(head,'Cap seam',brimMat,profile.slice(2).map(([r,h])=>[r*Math.sin(a),h,r*.706*Math.cos(a)]),.009);
  }
  const crown=low?2.545:2.71;
  sphere(head,'Covered button',cloth,0,crown,0,.057,.028,.042);
  dressCap(head,s,profile,cloth,visor,mat,sphere,stroke);
  if(low){
   lathe('Lower band',[[.94,2.08],[.96,2.10],[.969,2.16],[.961,2.19]],brimMat);
   sphere(head,'Woven label',trim,-.22,2.285,.644,.09,.048,.021);
  }else if(s.hat==='cap'){
   const badge=sphere(head,'Cap badge',trim,0,2.385,.637,.112,.109,.028);
   badge.rotation.x=-.20;
   sphere(head,'Badge accent',brimMat,0,2.385,.663,.035,.038,.009);
  }
 }
 }
 // Keep pieces as direct children so the existing head rig and GLB export bind them.
 const height=T.MathUtils.lerp(seat-(bow?.135:bucket?.095:.187)*size,1.995,fit)+((s.hatLift??50)-50)*.004;
 for(const part of head.children.slice(start)){
  part.position.y-=2;part.position.multiplyScalar(size);part.position.z*=1.19;part.scale.z*=1.19;
  part.position.applyAxisAngle(new T.Vector3(0,0,1),tilt);
  part.position.z+=forward;part.position.x+=offset;part.position.y+=height;
  part.rotateOnWorldAxis(new T.Vector3(0,0,1),tilt);part.scale.multiplyScalar(size);
 }
}
export function carry(body,s,rings,y,depth,mat,sphere,stroke){
 const cloth=mat(s.bagTint),trim=mat('#f8dfaf'),gold=mat(s.earTint);
 function radiusAt(h){
  const height=T.MathUtils.clamp(h,rings[0][1]+.0001,rings.at(-1)[1]);
  const i=rings.findIndex(([,level])=>level>=height);
  const [a,b]=rings[i-1],[c,d]=rings[i];
  return T.MathUtils.lerp(a,c,(height-b)/(d-b));
 }
 function surface(x,h,side=1,lift=.022){
  const radius=radiusAt(h);
  return [x,y(h),side*(Math.sqrt(Math.max(0,radius*radius-x*x))*.72*depth+lift)]
 }
 if(s.chain&&s.chain!=='none'){
  const pts=Array.from({length:31},(_,i)=>{const t=i/15-1;return surface(.18*t,1.12+.25*t*t)});
  if(s.chain==='pearl')pts.forEach((p,i)=>{if(!(i%2))sphere(body,'Pearl',trim,...p,.022,.022,.022)});
  else{
   stroke(body,'Chain',gold,pts,.011);
   const p=surface(0,1.072,1,.038);
   sphere(body,'Medallion',gold,...p,.057,.061,.021);
   sphere(body,'Inlay',trim,p[0],p[1],p[2]+.018,.033,.036,.009)
  }
 }
 if(!s.bag||s.bag==='none')return;
 const bagStart=body.children.length;
 const retro=Object.hasOwn(retroBags802,s.bag);
 const pack=['pack','boxPack','cub',...retroPack802].includes(s.bag),box=s.bag==='boxPack',chest=s.bag==='chest';
 const profiles={
  cub:{width:.209,height:.202,depth:.113,x:0,h:1.11,boxy:false},
  blossom:{width:.14,height:.14,depth:.066,x:.187,h:.925,boxy:false},
  pack:{width:.216,height:.235,depth:.095,x:0,h:1.09,boxy:false},
  boxPack:{width:.232,height:.252,depth:.115,x:0,h:1.08,boxy:true},
  chest:{width:.222,height:.092,depth:.058,x:.055,h:1.17,boxy:false},
  sling:{width:.158,height:.155,depth:.072,x:.197,h:.92,boxy:false},
  flat:{width:.192,height:.115,depth:.035,x:.193,h:.925,boxy:true}
 };
 const {width,height,depth:depthSize,x,h,boxy}=retroBagProfile802[s.bag]??profiles[s.bag]??profiles.sling;
 const side=pack?-1:1;
 const layer=s.outer==='jacket'||s.outer==='vest'?.032:0;
 const shoulderWidth=radiusAt(1.29);
 const anchorX=pack?0:x*shoulderWidth/.315;
 const z=surface(anchorX,h,side,depthSize*.86+layer+.01)[2];
 const shoulderX=shoulderWidth*.67;
 // Preserve the bag's proportions under the character's nonuniform body scale.
 const {x:scaleX,y:scaleY,z:scaleZ}=body.scale;
 const uniform=Math.cbrt(scaleX*scaleY*scaleZ);
 const correction=new T.Vector3(uniform/scaleX,uniform/scaleY,uniform/scaleZ);
 const anchor=new T.Vector3(x,y(h),z);
 const tint=new T.Color(s.bagTint);
 const strapMat=mat(({retroSchool:'#a06a42',retroRolltop:'#344e6d',retroDaypack:'#9a4842',retroTote:'#344e6d',retroDuffel:'#a04843'})[s.bag]||tint.clone().multiplyScalar(.69));
 const piping=mat(tint.clone().lerp(new T.Color('#f8dfaf'),.28));
 function panel(name,material,px,py,pz,w,hh,d,square){
  const mesh=sphere(body,name,material,px,py,pz,w,hh,d);
  if(square){
   const attr=mesh.geometry.attributes.position;
   const soften=v=>Math.sign(v)*Math.pow(Math.abs(v),.56);
   for(let i=0;i<attr.count;i++)attr.setXYZ(i,soften(attr.getX(i)),soften(attr.getY(i)),soften(attr.getZ(i)));
   mesh.geometry.computeVertexNormals();mesh.geometry.computeBoundingSphere();
  }
  return mesh;
 }
 const strap=(name,pts,r)=>stroke(body,name,strapMat,pts,r);
 function attachment(px,py,pz){
  return [anchorX+(px-x)*correction.x,y(h)+(py-y(h))*correction.y,z+(pz-z)*correction.z];
 }
 function shoulderPath(dir){
  return [[dir*shoulderWidth*.58,y(1.385),-.066*depth],
          [dir*shoulderX,y(1.407),0],
          [dir*shoulderWidth*.63,y(1.385),.074*depth]];
 }
 const clearance=.043+layer;
 function shoulderStrap(name,dir,points,radius){
  const mesh=strap(name,points,radius);
  mesh.userData.bagShoulder=dir;
  return mesh;
 }
 // Product cards keep the same bag shell and hardware, but arrange the straps
 // as a loose free-standing display instead of conforming to an invisible torso.
 if(retro&&s.retroProduct802){
  if(pack){
   for(const dir of [-1,1])strap('Display shoulder strap',[
    attachment(x+dir*width*.64,y(h)+height*.76,z+depthSize*.56),
    attachment(x+dir*width*.88,y(h)+height*.63,z+depthSize*1.2),
    attachment(x+dir*width*1.02,y(h)+height*.20,z+depthSize*1.45),
    attachment(x+dir*width*.85,y(h)-height*.76,z+depthSize*.50)
   ],.020);
  }else if(!['retroTote','retroDuffel','retroSuitcase'].includes(s.bag)){
   strap('Display carrying strap',[
    attachment(x-width*.83,y(h)+height*.42,z),
    attachment(x-width*.84,y(h)+height*1.15,z-depthSize*.38),
    attachment(x-width*.20,y(h)+height*1.55,z-depthSize*.40),
    attachment(x+width*.70,y(h)+height*1.18,z-depthSize*.42),
    attachment(x+width*.90,y(h)+height*.38,z)
   ],.019);
  }
 }else if(pack)for(const dir of [-1,1]){
  const front=Array.from({length:12},(_,i)=>{
   const t=i/11,level=1.35-.33*t;
   return surface(dir*radiusAt(level)*(.63+.27*t),level,1,clearance);
  });
  const hipRadius=radiusAt(1.015);
  shoulderStrap('Shoulder strap',dir,[
   attachment(dir*.095,y(1.20),z),
   surface(dir*shoulderWidth*.64,1.30,-1,clearance),
   ...shoulderPath(dir),...front,[dir*(hipRadius+clearance*.55),y(1.015),0],
   surface(dir*hipRadius*.88,1.015,-1,clearance),
   attachment(dir*.085,y(1.015),z)
  ],.020);
  const buckle=panel('Adjuster',trim,...front[8],.025,.033,.016,true);
  buckle.userData.bagFixed=true;
 }else{
  const front=Array.from({length:14},(_,i)=>{
   const t=i/13,level=1.35+(h-1.35)*t;
   return surface(T.MathUtils.lerp(-shoulderWidth*.58,anchorX,t),level,1,clearance);
  });
  const bodySide=radiusAt(h);
  shoulderStrap('Crossbody strap',-1,[
   attachment(x+width*.69,y(h)+height*.19,z),
   [bodySide+clearance,y(h),0],
   ...front.slice().reverse().map(([px,py,pz])=>[px,py,-pz]),
   ...shoulderPath(-1),...front,
   attachment(x-width*.57,y(h)+height*.36,z)
  ],.018);
 }
 if(retro)makeRetroBag802(body,s,mat,{width,height,depthSize,x,h,y,z,side});
 else {
 const shell=panel('Bag shell',cloth,x,y(h),z,width,height,depthSize,boxy);
 if(chest)shell.rotation.z=-.18;
 const front=z+side*depthSize;
 if(s.bag==='cub'){
  for(const dir of [-1,1]){
   panel('Cub ear',cloth,dir*.147,y(h)+.155,z,.085,.086,.058);
   panel('Inner ear',piping,dir*.147,y(h)+.155,z-.043,.056,.056,.023);
   panel('Cub eye',mat('#352633'),dir*.078,y(h)+.028,front+.004,.017,.022,.015);
  }
  panel('Muzzle',trim,0,y(h)-.047,front,.086,.063,.024);
  panel('Nose',mat('#352633'),0,y(h)-.026,front-.024,.024,.017,.012);
 }else if(s.bag==='blossom'){
  for(let i=0;i<5;i++){
   const a=i*Math.PI*2/5;
   panel('Petal',cloth,x+.104*Math.sin(a),y(h)+.104*Math.cos(a),z+.03,.076,.097,.054).rotation.z=-a;
  }
  panel('Flower brooch',trim,x,y(h),front+.012,.064,.064,.026);
  panel('Button',gold,x,y(h),front+.035,.039,.039,.011);
 }else if(box||s.bag==='flat'){
  panel('Flap',piping,x,y(h+height*.30),front,width*.89,height*.47,.022,true);
  for(const offset of box?[-.087,.087]:[0]){
   panel('Flap tab',strapMat,x+offset,y(h-.03),front+side*.019,.023,.047,.009,true);
   panel('Snap',gold,x+offset,y(h-.045),front+side*.028,.012,.011,.005,false);
  }
 }else{
  const pocketY=y(h-height*.29);
  if(pack)panel('Patch pocket',piping,x,pocketY,front,width*.77,height*.43,.031,true);
  const zipZ=front+side*(pack?.033:.007);
  const zipY=pack?pocketY+.032:y(h)+height*.22;
  const tilt=chest?-.18:0;
  const zip=panel('Zipper',trim,x,zipY,zipZ,width*.68,.009,.007,false);
  zip.rotation.z=tilt;
  panel('Zipper pull',gold,x+width*.57,zipY+tilt*width*.57-.014,zipZ,.011,.020,.007,true);
 }
 if(pack){
  if(s.bag==='pack'){
   const badge=panel('Leather diamond',trim,x,y(h)+.092,front+.005,.038,.038,.014,true);
   badge.rotation.z=Math.PI/4;
   for(const dir of [-1,1])panel('Lash slot',strapMat,x+dir*.012,y(h)+.092,front-.009,.005,.017,.004,true);
  }else if(box){
   panel('Name plate',trim,x,y(h)+.11,front-.023,.059,.021,.006,true);
   for(const dir of [-1,1])panel('Leather corner',strapMat,x+dir*.15,y(h)-.163,front+.006,.045,.042,.018,true);
  }
  const top=h+height;
  strap('Grab handle',[[x-.061,y(top-.032),z],[x-.041,y(top+.045),z],
    [x+.043,y(top+.045),z],[x+.063,y(top-.032),z]],.014);
 }
 }
 for(const part of body.children.slice(bagStart)){
  part.userData.bagPart=true;
  if(part.userData.bagShoulder||part.userData.bagFixed)continue;
  // Apply correction in torso coordinates, including the rotated bag details.
  part.updateMatrix();
  const transform=new T.Matrix4().makeTranslation(anchorX,y(h),z)
   .scale(correction).multiply(new T.Matrix4().makeTranslation(-anchor.x,-anchor.y,-anchor.z))
   .multiply(part.matrix);
  part.geometry.applyMatrix4(transform);
  part.position.set(0,0,0);
  part.rotation.set(0,0,0);
  part.scale.set(1,1,1);
 }
}
