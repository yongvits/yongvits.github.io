import * as T from 'three';

// Original seasonal capsule, independent of the existing character's body rig.
export const christmasCatalog805={
 christmasSanta:['Santa Claus','#bc3944','#b12e3c','#fff1d7'],
 christmasReindeer:['Reindeer','#aa6d45','#93603e','#f6d7ad'],
 christmasElf:['Christmas Elf','#347d5c','#a93846','#d74c4b'],
 christmasSnowman:['Snowman','#f1f3eb','#e8ebe7','#bd3947']
};
export const isChristmas805=id=>Object.hasOwn(christmasCatalog805,id);
export function dressState805(s){
 if(!isChristmas805(s.outfit))return s;
 if(s.footwear!=='classic'||s.skates60)return s;
 const shoes={christmasSanta:'#362c2d',christmasReindeer:'#5b3e2d',christmasElf:'#3f704d',christmasSnowman:'#3d4a57'};
 return {...s,footwear:'tallboot',shoeColor:s.shoeColor||shoes[s.outfit]};
}

// Keep the rings, arm attachment and feet intact. Only a soft belly is added.
export function holidaySilhouette805(rings,id){
 if(!isChristmas805(id))return;
 const amount={christmasSanta:.15,christmasSnowman:.23,christmasReindeer:.07,christmasElf:0}[id];
 for(const p of rings){const h=p[1];p[0]*=1+amount*T.MathUtils.smoothstep(h,.74,.91)*(1-T.MathUtils.smoothstep(h,1.06,1.25));}
}

// Cut-and-sewn details drawn on the actual torso's existing wrap texture.
// No extra flat decals, and all details inherit its continuous skin weights.
export function holidayPanels805(s,panel,hem,accent){
 const id=s.outfit,cream='#fff1d7',gold='#e4b768',ink='#382f32';
 const band=(c,lo,hi)=>panel(c,lo,hi,-Math.PI,Math.PI,6);
 const dot=(color,x,h,a,b,layer=10)=>panel(color,h-b,h+b,t=>x-a*Math.sqrt(Math.max(0,4*t*(1-t))),t=>x+a*Math.sqrt(Math.max(0,4*t*(1-t))),layer);
 const buckle=(h,x=0)=>{panel(gold,h-.060,h+.060,x-.22,x+.22,9);panel(ink,h-.039,h+.039,x-.149,x+.149,10);panel(gold,h-.010,h+.010,x-.13,x+.03,11);};
 if(id==='christmasSanta'){
   band(accent,hem+.008,hem+.075);
   panel(accent,hem+.06,1.37,-.11,.11,5);
   // Fur lapels and a broad leather belt with dressed buckle.
   panel(accent,1.245,1.38,t=>-.09-.45*t,t=>-.015-.20*t,6);
   panel(accent,1.245,1.38,t=>.015+.20*t,t=>.09+.45*t,6);
   band(ink,.886,.98);buckle(.933);
   for(const h of [1.085,1.195])dot(gold,0,h,.06,.018);
   for(const x of [-.84,.84]){panel('#a32e3b',1.01,1.095,x-.18,x+.18,5);panel(accent,1.087,1.107,x-.18,x+.18,6);}
 }else if(id==='christmasReindeer'){
   panel(accent,.794,1.313,t=>-.96*Math.sqrt(Math.max(0,4*t*(1-t))),t=>.96*Math.sqrt(Math.max(0,4*t*(1-t))),5);
   panel('#8d5838',.82,1.27,-.026,.026,6);
   band('#b83d45',1.313,1.373);
   for(const side of [-1,1])for(let i=0;i<3;i++)dot(cream,side*(1.12+i*.18),1.17-i*.056,.046,.018,8);
 }else if(id==='christmasElf'){
   // Velvet points, gold bells and waist belt.
   band(accent,hem+.008,hem+.045);
   for(let i=-7;i<=7;i++){
     const theta=i*Math.PI/7;
     panel(accent,hem+.042,hem+.135,t=>theta-.19*(1-t),t=>theta+.19*(1-t),6);
     panel(accent,1.195,1.364,t=>theta-.20*t,t=>theta+.20*t,6);
     dot(gold,theta,1.216,.041,.015);
   }
   band(ink,.884,.968);buckle(.926);
   for(const h of [1.04,1.135])dot(gold,0,h,.063,.019);
 }else if(id==='christmasSnowman'){
   // Chunky striped scarf is worn over the snow-white suit, with coal buttons.
   band(accent,1.267,1.38);
   panel(accent,.936,1.325,.31,.76,7);
   for(const h of [1.027,1.13,1.234])panel(cream,h,h+.026,.31,.76,8);
   for(let j=0;j<7;j++)panel(accent,.907,.951,.31+j*.064,.342+j*.064,8);
   for(const h of [.87,1.048,1.193])dot(ink,-.055,h,.098,.033);
 }
}

// Low-poly garment ornaments. All are ordinary head/body meshes, so the
// existing skeletal animation and both exporters handle them without exceptions.
function ell(parent,name,mat,x,y,z,sx,sy,sz){
 const m=new T.Mesh(new T.SphereGeometry(1,16,12),mat);
 m.name=name;m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;
}
function lathe(parent,name,mat,profile,aspect=.79,offset=0){
 const g=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),40);
 const m=new T.Mesh(g,mat);m.name=name;m.scale.z=aspect;m.position.y=offset;parent.add(m);return m;
}
// Properly outward-oriented, capped loft. Duplicated UV seam vertices share
// their normals; the bottom and tiny end cap are both closed triangle fans.
function curvedHat(parent,name,mat,rings,aspect=.80){
 const p=[],uv=[],idx=[],n=40;
 for(let j=0;j<rings.length;j++){
   const [x,y,z,r]=rings[j];
   for(let i=0;i<=n;i++){const a=2*Math.PI*i/n;p.push(x+r*Math.sin(a),y,z+r*aspect*Math.cos(a));uv.push(i/n,j/(rings.length-1));}
   if(j>0)for(let i=0;i<n;i++){const a=(j-1)*(n+1)+i,b=a+n+1;idx.push(a,a+1,b,b,a+1,b+1);}
 }
 for(const j of [0,rings.length-1]){
   const [x,y,z]=rings[j],c=p.length/3;p.push(x,y,z);uv.push(.5,.5);
   for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1;if(j===0)idx.push(c,b,a);else idx.push(c,a,b);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const norms=g.attributes.normal,a=new T.Vector3(),b=new T.Vector3();for(let j=0;j<rings.length;j++){const i=j*(n+1),last=i+n;a.fromBufferAttribute(norms,i).add(b.fromBufferAttribute(norms,last)).normalize();norms.setXYZ(i,a.x,a.y,a.z);norms.setXYZ(last,a.x,a.y,a.z)}
 const m=new T.Mesh(g,mat);m.name=name;parent.add(m);return m;
}
function roundBranch(parent,name,mat,points,radius){
 const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
 const g=new T.TubeGeometry(path,12,radius,10,false);
 // Taper the outer antler tips, keeping roots softly rounded.
 const a=g.attributes.position,v=new T.Vector3();
 for(let j=0;j<=12;j++)for(let i=0;i<=10;i++){
  const n=j*11+i,t=j/12,c=path.getPointAt(t);
  v.fromBufferAttribute(a,n).sub(c).multiplyScalar(1-.66*t*t).add(c);a.setXYZ(n,v.x,v.y,v.z);
 }
 g.computeVertexNormals();
 const mesh=new T.Mesh(g,mat);mesh.name=name;parent.add(mesh);
 const end=points.at(-1);ell(parent,name+' tip',mat,...end,radius*.34,radius*.37,radius*.34);
}
// Seat cloth hats over the scalp while leaving bangs and long hair in place.
function tuckHair(parent,cut){
 for(const m of parent.children){if(m.name!=='Sculpted hair'||!m.isMesh)continue;
  m.updateMatrix();const inv=m.matrix.clone().invert(),v=new T.Vector3(),a=m.geometry.attributes.position;
  for(let i=0;i<a.count;i++){
   v.fromBufferAttribute(a,i).applyMatrix4(m.matrix);
   const blend=T.MathUtils.smoothstep(v.y,1.91,2.35);
   if(!blend||Math.hypot(v.x,v.z)>1.15)continue;
   v.y-=blend*Math.max(0,v.y-cut)*.70;
   v.x*=1-.075*blend;v.z*=1-.065*blend;
   v.applyMatrix4(inv);a.setXYZ(i,v.x,v.y,v.z);
  }
  m.geometry.computeVertexNormals();m.geometry.computeBoundingSphere();m.geometry.computeBoundingBox();
 }
}
// Separate hat catalog. Colors belong to the selected hat, not the current shirt.
export const holidayHats806={
 christmasSantaHat:['Santa hat','#bc3944'],
 christmasReindeerAntlers:['Reindeer antlers','#aa6d45'],
 christmasElfHat:['Elf hat','#347d5c'],
 christmasSnowmanHat:['Snowman top hat','#343036']
};
export const holidayHatLabels806=Object.fromEntries(Object.entries(holidayHats806).map(([id,v])=>[id,v[0]]));
export const holidayNoses806={christmasReindeerNose:'Reindeer red nose',christmasCarrotNose:'Snowman carrot nose'};
export const holidaySantaBeard806='christmasSantaBeard';
export const isHolidayHat806=id=>Object.hasOwn(holidayHats806,id);
export const isHolidayNose806=id=>Object.hasOwn(holidayNoses806,id);
export const holidayHatScale806=v=>.42+.58*T.MathUtils.clamp(v??85,0,100)/85;
export const holidayDefaults806={
 christmasSanta:{hat:'christmasSantaHat',facialHair:'christmasSantaBeard',beardColor:'#fff2dd'},
 christmasReindeer:{hat:'christmasReindeerAntlers',noseType:'christmasReindeerNose'},
 christmasElf:{hat:'christmasElfHat'},
 christmasSnowman:{hat:'christmasSnowmanHat',noseType:'christmasCarrotNose'}
};
export function equipChristmas806(s,outfit,{legacy=false}={}){
 const kit=holidayDefaults806[outfit];if(!kit)return s;
 if(!legacy||!s.hat||s.hat==='none'){
  s.hat=kit.hat;
  s.hatTint=legacy&&outfit!=='christmasSnowman'&&s.shirt?s.shirt:holidayHats806[kit.hat][1];
  Object.assign(s,{hatSize:85,hatLift:50,hatShift:50,hatDepth:50,hatTilt:50});
 }
 if(kit.facialHair){s.facialHair=kit.facialHair;s.beardColor=kit.beardColor;}
 else if(!legacy&&s.facialHair===holidaySantaBeard806)s.facialHair='off';
 if(kit.noseType){s.noseType=kit.noseType;if(s.ink)delete s.ink.noseType;}
 else if(!legacy&&isHolidayNose806(s.noseType)){s.noseType='bead';if(s.ink)delete s.ink.noseType;}
 s.holidayParts806=true;return s;
}
// A fitted hat has consistent fit controls even on outfits outside Christmas.
export function holidayHat806(head,state,material){
 const id=state.hat;if(!isHolidayHat806(id))return;
 const color=state.hatTint||holidayHats806[id][1],wool=material('#fff2dd'),coat=material(color),trim=material('#bd3947'),ink=material(color),gold=material('#e5b66a');
 const scale=holidayHatScale806(state.hatSize),x=((state.hatShift??50)-50)*.0048,z=((state.hatDepth??50)-50)*.0048;
 const lift=((state.hatLift??50)-50)*.004+Math.max(0,1-scale)*.40;
 const tilt=-((state.hatTilt??50)-50)*.007-x*.55,anchor=new T.Vector3(0,2.12,0),q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),tilt);
 const start=head.children.length;
 if(id==='christmasSantaHat'){
    if(scale>.86&&Math.abs(x)+Math.abs(z)<.30)tuckHair(head,2.40);
    curvedHat(head,'Santa velvet hat',coat,[[0,2.12,0,.79],[0,2.27,0,.85],[.04,2.47,.015,.77],[.16,2.67,.025,.52],[.35,2.83,.045,.28],[.54,2.80,.07,.16],[.68,2.67,.08,.075],[.71,2.63,.08,.002]]);
    lathe(head,'Santa fluffy brim',wool,[[.70,2.09],[.79,2.105],[.835,2.14],[.836,2.25],[.81,2.30],[.72,2.31]],.86);
    ell(head,'Santa pompom',wool,.72,2.63,.09,.139,.14,.14);

 }else if(id==='christmasReindeerAntlers'){
     const antler=material(new T.Color(color).multiplyScalar(.65)),ear=material(color),inner=material('#efb88c');
     // Headband arcs sit on top of the existing hair, leaving the face open.
     roundBranch(head,'Reindeer headband',material(new T.Color(color).multiplyScalar(.82)),[[-.62,2.05,0],[-.57,2.30,0],[-.32,2.49,0],[0,2.53,0],[.32,2.49,0],[.57,2.30,0],[.62,2.05,0]],.055);
     for(const k of [-1,1]){
       const outer=ell(head,'Reindeer ear',ear,k*.68,2.28,-.04,.25,.116,.107);outer.rotation.z=k*.39;
       const pad=ell(head,'Reindeer ear lining',inner,k*.71,2.29,.043,.166,.067,.032);pad.rotation.z=k*.39;
       roundBranch(head,'Reindeer antler stem',antler,[[k*.37,2.39,-.045],[k*.40,2.58,-.05],[k*.55,2.77,-.07],[k*.62,3.02,-.08]],.082);
       roundBranch(head,'Reindeer outer tine',antler,[[k*.49,2.69,-.06],[k*.70,2.78,-.06],[k*.78,2.96,-.06]],.059);
       roundBranch(head,'Reindeer inner tine',antler,[[k*.43,2.62,-.05],[k*.23,2.73,-.02],[k*.20,2.90,0]],.053);
     }

 }else if(id==='christmasElfHat'){
     if(scale>.86&&Math.abs(x)+Math.abs(z)<.30)tuckHair(head,2.37);
     curvedHat(head,'Elf pointed velvet hat',coat,[[0,2.12,0,.78],[0,2.29,0,.77],[-.03,2.52,0,.61],[-.10,2.70,.02,.43],[-.29,2.88,.035,.25],[-.48,2.96,.04,.12],[-.59,2.92,.06,.002]]);
     // Saw-tooth fabric cuff, individual bells on the peaks.
     const p=[],uv=[],idx=[],n=80;
     for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,wave=1-Math.abs((i/10)%1*2-1),x=.825*Math.sin(a),z=.70*Math.cos(a);p.push(x,2.13,z,x*.98,2.26+.15*wave,z*.98);uv.push(i/n,0,i/n,1);if(i){const k=i*2;idx.push(k-2,k,k-1,k,k+1,k-1);}}
     const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
     const m=new T.Mesh(g,trim);m.name='Elf scalloped cuff';head.add(m);
     ell(head,'Elf hat bell',gold,-.61,2.91,.065,.11,.12,.105);
     for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;ell(head,'Elf cuff bell',gold,.807*Math.sin(a),2.425,.686*Math.cos(a),.047,.047,.047);}

 }else if(id==='christmasSnowmanHat'){
     if(scale>.86&&Math.abs(x)+Math.abs(z)<.30)tuckHair(head,2.40);
     lathe(head,'Snowman felt hat brim',ink,[[0,2.22],[.83,2.22],[.88,2.24],[.88,2.28],[.83,2.31],[0,2.31]],.86);
     lathe(head,'Snowman top hat',ink,[[0,2.26],[.61,2.26],[.59,2.40],[.58,2.68],[.60,2.82],[.56,2.85],[0,2.85]],.90);
     lathe(head,'Snowman hat ribbon',trim,[[.615,2.31],[.615,2.43],[.602,2.44]],.91);
     // Holly pinned to the headband.
     const leaf=material('#397853'),berry=material('#ba3a42');
     for(const k of [-1,1]){const m=ell(head,'Holly leaf',leaf,-.36+k*.082,2.425+k*.035,.52,.11,.038,.029);m.rotation.z=k*.60;}
     for(let i=0;i<3;i++)ell(head,'Holly berry',berry,-.34+(i-1)*.052,2.407+(i===1?.04:0),.56,.04,.04,.035);

 }
 // Apply one coherent transform to every component; this preserves joints,
 // hat shape, trim, antler branches, and all material assignments in exports.
 for(const m of head.children.slice(start)){
   m.position.sub(anchor).multiplyScalar(scale).applyQuaternion(q).add(anchor);
   m.position.x+=x;m.position.y+=lift;m.position.z+=z;
   m.quaternion.premultiply(q);m.scale.multiplyScalar(scale);
 }
}
export function holidayBeard806(head,state,material,faceDepth){
 const wool=material(state.beardColor||'#fff2dd');
   // A continuous beard mass, with a few broad soft sculpted waves,
   // sits around the mouth and leaves the smile visible.
   ell(head,'Santa sculpted beard',wool,0,.84,faceDepth(0,.84)+.033,.47,.258,.159);
   for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      const x=side*(.43-i*.105),y=.99-i*.10,z=faceDepth(x,Math.max(.58,y));
      const b=ell(head,'Santa beard curl',wool,x,y,z+.055,.182,.182,.141);
      b.rotation.z=side*.28;
    }
    const x=side*.125,y=1.198;
    const m=ell(head,'Santa moustache',wool,x,y,faceDepth(x,y)+.058,.158,.054,.092);m.rotation.z=-side*.16;
   }
   ell(head,'Santa beard centre',wool,0,.748,faceDepth(0,.75)+.060,.27,.195,.147);

}
export function holidayNose806(head,state,material,faceDepth){
 const id=state.noseType;if(!isHolidayNose806(id))return;
 const ny=1.31+(state.noseY-50)*.0018,scale=(.62+.008*(state.nose??50))/1.02;
 if(id==='christmasReindeerNose'){
   ell(head,'Reindeer ruby nose',material('#d63e42'),0,ny,faceDepth(0,ny)+.071*scale,.104*scale,.074*scale,.090*scale);
   ell(head,'Reindeer nose highlight',material('#f6a296'),-.030*scale,ny+.024*scale,faceDepth(0,ny)+.145*scale,.027*scale,.018*scale,.009*scale);
 }else{
   const g=new T.LatheGeometry([[0,0],[.098,0],[.093,.04],[.064,.11],[.034,.19],[.011,.26],[0,.267]].map(v=>new T.Vector2(...v)),24);
   const m=new T.Mesh(g,material('#ef8f35'));m.name='Carrot nose';m.rotation.x=Math.PI/2;m.position.set(0,ny,faceDepth(0,ny)+.014);m.scale.setScalar(scale);head.add(m);
 }
}

// A handful of true relief accents aligned to the current torso surface.
export function holidayBody805(body,s,rings,y,depth,material){
 if(!isChristmas805(s.outfit))return;
 const id=s.outfit,ink=material('#352f32'),gold=material('#e4b768');
 function radius(h){for(let i=1;i<rings.length;i++)if(rings[i][1]>=h){const [a,x]=rings[i-1],[b,z]=rings[i];return T.MathUtils.lerp(a,b,(h-x)/Math.max(.00001,z-x));}return rings.at(-1)[0];}
 const button=(mat,h,a,scale=.025)=>{
  const r=radius(h),x=r*Math.sin(a),z=r*.72*depth*Math.cos(a);
  ell(body,'Holiday garment button',mat,x,y(h),z+.008,scale,scale,scale*.55);
 };
 if(id==='christmasSanta'||id==='christmasElf'){
  for(const h of id==='christmasSanta'?[1.085,1.195]:[1.04,1.135])button(gold,h,0,.022);
 }else if(id==='christmasReindeer'){
  const band=radius(1.325);
  const bell=ell(body,'Jingle bell',gold,0,y(1.312),band*.72*depth+.025,.069,.064,.055);bell.rotation.z=.12;
  ell(body,'Jingle bell slit',ink,0,y(1.294),band*.72*depth+.070,.026,.008,.007);
 }else{
   for(const h of [.87,1.048,1.193])button(ink,h,-.055,.032);
 }
}
