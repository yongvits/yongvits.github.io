import * as T from 'three';
export function headwear(head,s,mat,sphere,stroke){
 if(!s.hat||s.hat==='none')return;
 const knit=s.hat==='beanie',bucket=['bucket','wideBucket'].includes(s.hat),beret=s.hat==='beret';
 const low=s.hat==='lowCap',wide=s.hat==='wideBucket';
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
   const f=Math.max(1,Math.hypot(p.x/.99,p.z/.70,(p.y-2.01)/.65));
   p.x*=1-w+w/f;p.z*=1-w+w/f;
   p.applyMatrix4(inv);a.setXYZ(i,p.x,p.y,p.z)
  }
  m.geometry.computeVertexNormals();m.geometry.computeBoundingBox();m.geometry.computeBoundingSphere()
 }
 function lathe(name,profile,color){
  const m=new T.Mesh(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),64),color);
  m.name=name;m.scale.z=.706;head.add(m)
 }
 lathe('Hat crown',beret?[[0,2.04],[.96,2.04],[1.12,2.16],[1.14,2.30],[1.02,2.41],[.76,2.48],[0,2.48]]:low?[[0,2.04],[1.03,2.04],[1.04,2.20],[.96,2.34],[.75,2.48],[.38,2.55],[0,2.56]]:bucket?[[0,2.03],[1.09,2.03],[.94,2.56],[.89,2.62],[.78,2.65],[0,2.67]]:
 [[0,2.03],[1.08,2.03],[1.08,2.17],[1.04,2.31],[.94,2.46],[.77,2.59],[.54,2.68],[.25,2.73],[0,2.74]],cloth);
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
  const visor=sphere(head,'Visor',cloth,0,2.055,.78,.76,.044,low?.42:.49);
  visor.rotation.x=.12;
  const crown=low?2.56:2.74;
  sphere(head,'Button',cloth,0,crown,0,.06,.037,.048);
  for(const side of [-1,1])stroke(head,'Cap seam',cloth,[[side*.41,2.09,.686],[side*.34,(2.1+crown)/2,.59],[side*.18,crown-.045,.32],[0,crown,0]],.010)
 }
 if(!beret)sphere(head,'Patch',trim,0,bucket?2.35:knit?2.14:2.25,bucket?.68:knit?.8:.726,.087,.065,.023)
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
 const side=pack?-1:1,x=pack?0:chest?.025:.18,h=pack?1.07:chest?1.17:.89;
 const depthSize=pack?.102:chest?.067:s.bag==='flat'?.028:.073;
 const z=surface(x,h,side,depthSize*.79)[2],width=pack?.235:chest?.25:s.bag==='flat'?.23:.18;
 const height=pack?.265:chest?.10:.135;
 const strapMat=mat(new T.Color(s.bagTint).multiplyScalar(.72));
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
 panel('Bag shell',cloth,x,y(h),z,width,height,depthSize,box||!pack);
 const pocketZ=z+side*(depthSize*.80);
 panel('Pocket',strapMat,x,y(h-.065),pocketZ,width*.77,height*.48,depthSize*.39,true);
 const zipperZ=pocketZ+side*depthSize*.40;
 panel('Zipper',trim,x,y(h-.024),zipperZ,width*.64,.008,.007,false);
 panel('Zipper pull',gold,x+width*.53,y(h-.049),zipperZ,.012,.022,.008,true);
 if(pack)strap('Grab handle',[[x-.065,y(h+.21),z],[x-.042,y(h+.288),z],[x+.045,y(h+.288),z],[x+.065,y(h+.21),z]],.014);
}
