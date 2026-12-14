import * as T from 'three';
export function headwear(head,s,mat,sphere,stroke){
 if(!s.hat||s.hat==='none')return;
 const knit=s.hat==='beanie',bucket=['bucket','wideBucket'].includes(s.hat),beret=s.hat==='beret';
 const low=s.hat==='lowCap',wide=s.hat==='wideBucket';
 const cap=s.hat==='cap'||low;
 const cloth=mat(s.hatTint),trim=mat('#fff0ce');
 // Tuck the crown into the hat in head coordinates. Leave the fringe below the rim.
 for(const m of head.children){
  if(!m.isMesh||m.name!=='Sculpted hair')continue;
  m.updateMatrix();const inv=m.matrix.clone().invert(),p=new T.Vector3(),a=m.geometry.attributes.position;
  for(let i=0;i<a.count;i++){
   p.fromBufferAttribute(a,i).applyMatrix4(m.matrix);
   if(p.y<=1.91)continue;
   const w=T.MathUtils.smoothstep(p.y,1.91,2.1);
   p.y-=Math.max(0,p.y-2.09)*(low||beret?.78:.67);
   const f=Math.max(1,Math.hypot(p.x/(cap?.89:.99),p.z/(cap?.66:.70),(p.y-2.01)/.65));
   p.x*=1-w+w/f;p.z*=1-w+w/f;
   p.applyMatrix4(inv);a.setXYZ(i,p.x,p.y,p.z)
  }
  m.geometry.computeVertexNormals();m.geometry.computeBoundingBox();m.geometry.computeBoundingSphere()
 }
 function lathe(name,profile,color){
  const m=new T.Mesh(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),64),color);
  m.name=name;m.scale.z=.706;head.add(m)
 }
 const capProfile=low
  ?[[0,2.005],[.90,2.005],[.95,2.048],[.97,2.16],[.94,2.28],[.82,2.39],[.64,2.48],[.36,2.53],[0,2.545]]
  :[[0,2.005],[.92,2.005],[.98,2.05],[.99,2.18],[.97,2.34],[.87,2.49],[.71,2.60],[.47,2.67],[.24,2.70],[0,2.71]];
 const profile=cap?capProfile:beret
  ?[[0,2.04],[.96,2.04],[1.12,2.16],[1.14,2.30],[1.02,2.41],[.76,2.48],[0,2.48]]
  :bucket?[[0,2.03],[1.09,2.03],[.94,2.56],[.89,2.62],[.78,2.65],[0,2.67]]
  :[[0,2.03],[1.08,2.03],[1.08,2.17],[1.04,2.31],[.94,2.46],[.77,2.59],[.54,2.68],[.25,2.73],[0,2.74]];
 lathe('Hat crown',profile,cloth);
 if(bucket){
  const brim=wide?1.51:1.26;
  lathe('Sun brim',[[1.04,2.14],[brim,1.91],[brim,1.87],[brim-.04,1.87],[1,2.08]],cloth);
  lathe('Ribbon',[[1.075,2.115],[1.05,2.21]],trim)
 }else if(knit){
  lathe('Folded cuff',[[1,2.02],[1.12,2.01],[1.15,2.06],[1.13,2.24],[1.1,2.27],[1,2.26]],cloth);
  sphere(head,'Pom',trim,0,2.83,0,.175,.205,.13)
 }else if(beret){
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
  const crown=low?2.545:2.71;
  sphere(head,'Covered button',cloth,0,crown,0,.057,.028,.042);
  if(low){
   lathe('Lower band',[[.94,2.08],[.96,2.10],[.969,2.16],[.961,2.19]],brimMat);
   sphere(head,'Woven label',trim,-.22,2.285,.644,.09,.048,.021);
  }else{
   const badge=sphere(head,'Cap badge',trim,0,2.385,.637,.112,.109,.028);
   badge.rotation.x=-.20;
   sphere(head,'Badge accent',brimMat,0,2.385,.663,.035,.038,.009);
  }
 }
 if(bucket||knit)sphere(head,'Patch',trim,0,bucket?2.35:2.14,bucket?.68:.8,.087,.065,.023)
}
export function carry(body,s,rings,y,depth,mat,sphere,stroke){
 const cloth=mat(s.bagTint),trim=mat('#f8dfaf'),gold=mat(s.earTint);
 function surface(x,h,side=1,lift=.022){
  const i=rings.findIndex(([r,v])=>v>=h),[a,b]=rings[i-1],[c,d]=rings[i];
  const r=a+(c-a)*(h-b)/(d-b);
  return [x,y(h),side*(Math.sqrt(Math.max(0,r*r-x*x))*.72*depth+lift)]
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
 const pack=['pack','boxPack'].includes(s.bag),box=s.bag==='boxPack',chest=s.bag==='chest';
 const profiles={
  pack:{width:.216,height:.235,depth:.095,x:0,h:1.09,boxy:false},
  boxPack:{width:.232,height:.252,depth:.115,x:0,h:1.08,boxy:true},
  chest:{width:.222,height:.092,depth:.058,x:.055,h:1.17,boxy:false},
  sling:{width:.158,height:.155,depth:.072,x:.197,h:.92,boxy:false},
  flat:{width:.192,height:.115,depth:.035,x:.193,h:.925,boxy:true}
 };
 const {width,height,depth:depthSize,x,h,boxy}=profiles[s.bag]??profiles.sling;
 const side=pack?-1:1;
 const z=surface(x,h,side,depthSize*.68)[2];
 const tint=new T.Color(s.bagTint);
 const strapMat=mat(tint.clone().multiplyScalar(.69));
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
 if(pack)for(const dir of [-1,1]){
  const front=Array.from({length:14},(_,i)=>surface(dir*(.17+.063*i/13),1.36-.40*i/13,1,.027));
  strap('Shoulder strap',[[dir*.15,y(1.27),z],[dir*.16,y(1.37),-.116],[dir*.17,y(1.402),0],
    ...front,[dir*.26,y(.94),0],[dir*.16,y(.94),z]],.025);
  panel('Adjuster',trim,...surface(dir*.224,1.02,1,.053),.026,.040,.011,true);
 }else{
  const front=Array.from({length:20},(_,i)=>{
    const t=i/19;
    return surface(-.176+(x+.176)*t,1.36+(h-1.36)*t,1,.031)
  });
  strap('Crossbody strap',[[x,y(h),z],[.285,y(h-.035),0],[.24,y(h+.015),-.13],
    ...front.slice().reverse().map(([x,y,z])=>[x,y,-z]),[-.174,y(1.399),0],...front],.021);
 }
 const shell=panel('Bag shell',cloth,x,y(h),z,width,height,depthSize,boxy);
 if(chest)shell.rotation.z=-.18;
 const front=z+side*depthSize;
 if(box||s.bag==='flat'){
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
  const top=h+height;
  strap('Grab handle',[[x-.061,y(top-.032),z],[x-.041,y(top+.045),z],
    [x+.043,y(top+.045),z],[x+.063,y(top-.032),z]],.014);
 }
}
