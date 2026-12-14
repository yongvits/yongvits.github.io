import * as T from 'three';
export function headwear(head,s,mat,sphere,stroke){
 if(!s.hat||s.hat==='none')return;
 const knit=s.hat==='beanie',bucket=s.hat==='bucket',cloth=mat(s.hatTint),trim=mat('#fff0ce');
 // Tuck the crown into the hat in head coordinates. Leave the fringe below the rim.
 for(const m of head.children){
  if(!m.isMesh||m.name!=='Sculpted hair')continue;
  m.updateMatrix();const inv=m.matrix.clone().invert(),p=new T.Vector3(),a=m.geometry.attributes.position;
  for(let i=0;i<a.count;i++){
   p.fromBufferAttribute(a,i).applyMatrix4(m.matrix);
   if(p.y<=1.91)continue;
   const w=T.MathUtils.smoothstep(p.y,1.91,2.1);
   p.y-=Math.max(0,p.y-2.17)*.59;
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
 lathe('Hat crown',bucket?[[0,2.03],[1.09,2.03],[.94,2.56],[.89,2.62],[.78,2.65],[0,2.67]]:
 [[0,2.03],[1.08,2.03],[1.08,2.17],[1.04,2.31],[.94,2.46],[.77,2.59],[.54,2.68],[.25,2.73],[0,2.74]],cloth);
 if(bucket){
  lathe('Sun brim',[[1.04,2.14],[1.32,1.94],[1.32,1.90],[1.28,1.89],[1,2.08]],cloth);
  lathe('Ribbon',[[1.075,2.115],[1.05,2.21]],trim)
 }else if(knit){
  lathe('Folded cuff',[[1,2.02],[1.12,2.01],[1.15,2.06],[1.13,2.24],[1.1,2.27],[1,2.26]],cloth);
  sphere(head,'Pom',trim,0,2.83,0,.175,.205,.13)
 }else{
  sphere(head,'Visor',cloth,0,2.05,.66,.87,.051,.47);
  sphere(head,'Button',cloth,0,2.74,0,.085,.045,.06);
  for(const side of [-1,1])stroke(head,'Cap seam',trim,[[side*.48,2.06,.686],[side*.43,2.32,.671],[side*.29,2.56,.535],[0,2.74,0]],.009)
 }
 sphere(head,'Patch',trim,0,bucket?2.35:knit?2.14:2.31,bucket?.711:knit?.8:.73,.118,.124,.025)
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
 const pack=s.bag==='pack',side=pack?-1:1;
 if(pack)for(const dir of [-1,1]){
  const pts=Array.from({length:17},(_,i)=>surface(dir*(.17+.13*i/16),1.37-.48*i/16));
  stroke(body,'Shoulder strap',cloth,[[dir*.18,y(1.22),-.28],[dir*.18,y(1.39),-.12],[dir*.17,y(1.407),0],...pts,[dir*.34,y(.88),0],[dir*.13,y(.90),-Math.abs(surface(.13,.90)[2])]],.029)
 }else{
  const pts=Array.from({length:30},(_,i)=>surface(-.19+.38*i/29,1.36-.55*i/29,1,.048));
  stroke(body,'Sling',cloth,[[.21,y(.84),-.22],...pts.slice().reverse().map(([x,h,z])=>[x,h,-z]),[-.18,y(1.405),0],...pts],.023)
 }
 const x=pack?0:.14,h=pack?1.035:.815,z=surface(x,h,side,.067)[2],w=pack?.278:.221;
 sphere(body,'Satchel',cloth,x,y(h),z,w,pack?.31:.145,.127);
 sphere(body,'Front pocket',cloth,x,y(h-.037),z+side*.098,w*.81,pack?.154:.095,.070);
 sphere(body,'Zip',trim,x,y(h+.01),z+side*.163,w*.63,.009,.009);
 sphere(body,'Pull',gold,x+w*.42,y(h-.011),z+side*.166,.014,.03,.011)
}
