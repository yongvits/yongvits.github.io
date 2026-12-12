import * as T from 'three';
import {catalog} from './wardrobe.js?v=studio20';

export function dressSpirit(body,head,s,d,y,turned,ball,material,stroke){
 const id=s.outfit, robe=['kitsune','neko','snow','tengu'].includes(id);
 const bulk=.75+.005*s.yokaiBody,armScale=.7+.006*s.yokaiArms,legScale=.74+.0052*s.yokaiLegs;
 const ink=material('#2d2431'),ivory=material('#fff1ce'),gold=material('#e9b451'),red=material('#c74431');
 const fabric=material(s.shirt),contrast=material(s.pants),accent=material(s.accentColor||catalog[id][3]);
 const orb=(mat,x,h,z,a,b,c,joint)=>{const m=ball(body,'Spirit detail',mat,x,y(h),z,a,b,c);if(joint)m.userData.joint=joint;return m};
 const cone=(group,mat,x,h,z,r,len,angle)=>{
  const m=new T.Mesh(new T.ConeGeometry(r,len,20),mat);
  m.name='Crest';m.position.set(x,h,z);m.rotation.z=angle;group.add(m);return m;
 };
 const band=(mat,r,h,size)=>turned('Trim',mat,[[r-.03,h-size],[r,h-size],[r+.006,h],[r,h+size],[r-.03,h+size]].map(([x,t])=>[x,y(t)]),.84*d.depth);
 const H=.395*d.hip,W=.35*d.waist,S=.36*d.shoulder;
 const profile= id==='kasa'?[[1.52*H,.52],[1.52*H,.56],[.18,1.38],[0,1.4]]:
 id==='chochin'?[[0,.54],[H*.8,.54],[H,.63],[W*1.4,.81],[W*1.45,1.04],[S*1.27,1.26],[.27,1.375],[0,1.38]]:
 [[0,robe?.44:.58],[H*(robe?1.47:1.09),robe?.44:.58],[H,.74],[W,.93],[S,1.23],[S*.92,1.33],[.15,1.41],[0,1.41]];
 if(robe){profile.shift();profile.splice(1,0,[H*1.39,.56],[H*1.20,.66]);}
 const torso=body.getObjectByName('Torso');body.remove(torso);torso.geometry.dispose();
 if(id==='kasa'||id==='chochin'){
   const i=profile.findIndex(q=>q[1]>.82);
   const [a,b]=profile[i-1],[c,e]=profile[i];
   profile.splice(i,0,[a+(c-a)*(.82-b)/(e-b),.82]);
 }
 body.userData.sleeveRadius=(robe?.17:.117)*armScale;
 turned('Torso',fabric,profile.map(([r,h])=>[r,y(h)]),.84*d.depth);
 if(robe||id==='kasa')fabric.side=T.DoubleSide;
 const radius=h=>{
  const i=profile.findIndex(q=>q[1]>=h);
  if(i<=0)return profile[1][0];
  const [a,b]=profile[i-1],[c,e]=profile[i];
  return a+(c-a)*(h-b)/(e-b);
 };
 const depth=h=>radius(h)*.84*d.depth;
 for(const sign of [-1,1]){
  const part=sign===1?'L':'R',sleeve=body.getObjectByName('Arm.'+part);
  const palm=body.getObjectByName('Hand.'+part);
  const shift=sleeve.position.x*(bulk-1);
  sleeve.position.x+=shift;
  palm.position.x+=shift;
  palm.scale.multiplyScalar(armScale);
  const axis=palm.position.clone().sub(sleeve.position).multiply(body.scale);
  const len=axis.length()/1.04,wide=robe?.17:id==='oni'?.144:.097;
  sleeve.geometry.dispose();
  sleeve.geometry=new T.LatheGeometry([[0,-.048],[.09,-.02],[.117,.09],[.107,.43],[wide,.85],[wide,.91],[.074,.94],[.069,1],[0,1]].map(([r,t])=>new T.Vector2(r*armScale,t*len)),24);
  const {x,y:sy,z}=body.scale;
  sleeve.geometry.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize())).scale(1/x,1/sy,1/z);
  if(robe){
   const pts=Array.from({length:14},(_,i)=>{
    const t=i/13,h=1.365-.38*t,a=sign*(.76-t*1.02);
    return [radius(h)*Math.sin(a),y(h),depth(h)*Math.cos(a)+.012];
   });
   stroke(body,'Kimono collar',ivory,pts,.028);
   orb(contrast,sign*.12,.89,-depth(.89),.19,.095,.117).rotation.z=sign*.43;
  }
  if(['kitsune','neko','tanuki'].includes(id)){
   const round=id==='tanuki',fur=round?contrast:id==='neko'?ink:ivory;
   const earStart=head.children.length;
   if(round){
    ball(head,'Ear',fur,sign*.646,2.28,.04,.231,.24,.14);
    ball(head,'Inner ear',accent,sign*.656,2.29,.166,.14,.155,.07);
   }else{
    const h=id==='neko'?.57:.73;
    cone(head,fur,sign*.636,2.386,.13,.253,h,-sign*.35);
    cone(head,red,sign*.658,2.42,.232,.15,h*.68,-sign*.35);
   }
   for(const m of head.children.slice(earStart))m.userData.joint=sign>0?"Ear_L":"Ear_R";
  }
  
  if(id==='oni')cone(head,gold,sign*.465,2.46,.315,.132,.55,-sign*.32);
  if(id==='tengu'){
   for(let j=0;j<7;j++)orb(j%2?ink:contrast,sign*(.69-j*.045),1.205-j*.077,-.31,.59-j*.039,.087,.065,'Wing_'+part).rotation.z=sign*(.53-.13*j);
  }
  if(id==='snow'){
   for(let j=0;j<4;j++){
    const a=sign*(.24+j*.32),h=.55+.04*(j%2);
    const X=radius(h)*Math.sin(a),Z=depth(h)*Math.cos(a);
    for(let i=0;i<3;i++)orb(ivory,X,h,Z,.012,.046,.012).rotation.z=i*Math.PI/3;
   }
   for(let i=0;i<5;i++)ball(head,'Blossom',accent,.62+.115*Math.sin(i*1.257),1.98+.115*Math.cos(i*1.257),.47,.078,.078,.063);
  }
 }
 if(robe||id==='oni'){
  band(contrast,Math.max(radius(.81),radius(.97))+.016,.89,.083);
  band(accent,Math.max(radius(.81),radius(.97))+.029,.89,.018);
  orb(gold,0,.89,Math.max(depth(.81),depth(.97))+.03,.058,.045,.04);
 }
 if(id==='oni'){
  for(let j=0;j<7;j++){
   const a=(j-3)*.38;
   orb(ink,H*Math.sin(a),.70,H*.86*d.depth*Math.cos(a),.031,.097,.03).rotation.z=.35;
  }
 }
 if(id==='kasa'||id==='chochin'){
  const umbrella=id==='kasa';
  if(umbrella){
   for(let i=0;i<18;i++){
    const a=i*2*Math.PI/18;
    stroke(body,'Umbrella rib',contrast,[.53,.78,1.05,1.37].map(h=>[radius(h)*Math.sin(a),y(h),depth(h)*Math.cos(a)]),.012);
   }
   band(contrast,radius(.54)+.012,.54,.032);
  }else for(let i=0;i<11;i++){
   const h=.61+i*.066;
   band(i===0||i===10?ink:contrast,radius(h)+.013,h,i===0||i===10?.032:.009);
  }
  for(const sign of umbrella?[0]:[-1,1]){
   const x=sign*.158,z=depth(1.05)+.02;
   orb(ink,x,1.05,z,.162,.115,.063);
   orb(ivory,x,1.05,z+.027,.147,.103,.061);
   orb(accent,x,1.05,z+.073,.087,.076,.042);
   orb(ink,x,1.05,z+.099,.049,.048,.028);
   orb(ivory,x-.016,1.07,z+.124,.016,.012,.008);
  }
  const mouth=orb(ink,0,.8,depth(.8)+.016,.174,.055,.056,'Hips');
  mouth.name='Costume mouth';
  // Model the tongue from its root, following the actual garment slope.
  const tongue=orb(red,0,.8,mouth.position.z,1,1,1,'Tongue');
  tongue.name='Costume tongue';
  tongue.geometry.dispose();
  const g=tongue.geometry=new T.SphereGeometry(1,28,24),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const t=(1-p.getY(i))/2,h=.8-.19*t;
   const offset=.038+.057*(1-Math.exp(-7*t))+.025*t*t;
   p.setXYZ(i,.045*t+.078*p.getX(i),y(h)-y(.8),Math.max(0,depth(h)-depth(.8))+offset+.032*p.getZ(i));
  }
  g.computeVertexNormals();
 }
 if(id==='kappa'||id==='tanuki'){
  orb(accent,0,.915,depth(.915)*.81,.287,.283,.154);
  if(id==='kappa'){
   orb(contrast,0,.966,-depth(1),.454,.37,.24);
   ball(head,'Dish rim',fabric,0,2.515,0,.48,.093,.44);
   ball(head,'Water',accent,0,2.573,0,.405,.052,.382);
   for(let i=0;i<10;i++)orb(gold,0,.73+i*.043,depth(.915)*.81+.15-.038*((i-4.5)/4.5)**2,.21,.016,.014);
  }
 }
 if(id==='tengu')ball(head,'Mountain cap',ink,0,2.54,.38,.234,.19,.21);
 if(id==='neko'||id==='tanuki'||id==='kitsune'){
  const count=id==='neko'?2:id==='kitsune'?5:1;
  for(let i=0;i<count;i++){
   const a=count===1?.82:(i/(count-1)-.5)*2;
   for(let j=0;j<=16;j++){
    const t=j/16,fox=id==='kitsune',cat=id==='neko';
    const r=fox?.079+.11*Math.sin(t*Math.PI)-.022*t:cat?.07:.175;
    const x=a*(.16+.83*Math.sin(t*1.74))+(cat?.12*Math.sin(7*t):0);
    const h=.72+(fox?.91-.42*Math.abs(a):cat?.58:.17)*t-.21*Math.sin(t*3);
    const tuft=orb(fox?(j>12?ivory:accent):cat?(j>13?ivory:ink):(j%6<3?contrast:fabric),x,h,-depth(.74)*.71-(fox?.84:.61)*t,r,r,r,'Tail_'+i+'_'+j);
    if(cat)tuft.name='Cat tail';
    tuft.geometry.dispose();tuft.geometry=new T.SphereGeometry(1,14,10);
   }
  }
 }

 // Scale costume pieces about the spine, keeping limb lengths and soles fixed.
 for(const piece of body.children){
  if(/^(Arm\.|Hand\.|Neck$)/.test(piece.name))continue;
  if(piece.name==='Trouser leg'||piece.name==='Shoe'){
   piece.position.x*=Math.max(1,.86*legScale);
   piece.scale.x*=legScale;
   piece.scale.z*=legScale;
   if(piece.name==='Shoe'){
    const height=Math.sqrt(legScale);
    piece.position.y*=height;
    piece.scale.y*=height;
   }
   continue;
  }
  piece.position.x*=bulk;piece.position.z*=bulk;
  piece.scale.x*=bulk;piece.scale.z*=bulk;
 }
}
