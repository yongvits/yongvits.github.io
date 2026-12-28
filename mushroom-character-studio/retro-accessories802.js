import * as T from 'three';
// Color defaults are tied to each design; all primary materials use the editable tint.
export const retroHats802={
 retroBeret:['Forest beret','#345d53'],retroNewsboy:['Navy newsboy','#2d405d'],retroLeatherCap:['Leather cap','#946540'],retroBoater:['Straw boater','#cba16a'],
 retroBucket:['Canvas bucket','#dbc6a4'],retroAviator:['Aviator hood','#825136'],retroPom:['Pom beanie','#a44447'],retroBaseball:['Two-tone baseball','#dfd8c7'],
 retroSailor:['Sailor hat','#eee5d4'],retroFlatCap:['Tweed flat cap','#77766f'],retroExplorer:['Explorer hat','#ccaf80'],retroCat:['Cat-ear beanie','#394963']
};
export const retroBags802={
 retroSchool:['School satchel','#345c52'],retroRolltop:['Roll-top backpack','#b78f62'],retroDaypack:['Contrast daypack','#e1ceb1'],retroMessenger:['Messenger bag','#355e85'],
 retroSling:['Zip sling','#365c7f'],retroRound:['Round crossbody','#345478'],retroTote:['Canvas tote','#e5d3ae'],retroDuffel:['Weekender duffel','#e6d0ad'],
 retroDrawstring:['Drawstring pouch','#3f587b'],retroSuitcase:['Travel case','#b08a60'],retroGuitar:['Guitar case','#564638'],retroCamera:['Camera bag','#805d46']
};
export const retroPack802=['retroSchool','retroRolltop','retroDaypack'];
export const retroBagProfile802={
 retroSchool:{width:.255,height:.252,depth:.105,x:0,h:1.085,boxy:true},
 retroRolltop:{width:.236,height:.267,depth:.115,x:0,h:1.075,boxy:true},
 retroDaypack:{width:.224,height:.245,depth:.107,x:0,h:1.09,boxy:true},
 retroMessenger:{width:.226,height:.145,depth:.082,x:.15,h:.925,boxy:true},
 retroSling:{width:.123,height:.193,depth:.068,x:.055,h:1.15,boxy:false},
 retroRound:{width:.158,height:.161,depth:.072,x:.18,h:.945,boxy:false},
 retroTote:{width:.204,height:.211,depth:.081,x:.172,h:.87,boxy:true},
 retroDuffel:{width:.242,height:.124,depth:.097,x:.145,h:.875,boxy:false},
 retroDrawstring:{width:.18,height:.207,depth:.075,x:.155,h:.945,boxy:false},
 retroSuitcase:{width:.225,height:.166,depth:.081,x:.135,h:.925,boxy:true},
 retroGuitar:{width:.146,height:.32,depth:.068,x:.16,h:1.03,boxy:false},
 retroCamera:{width:.205,height:.129,depth:.087,x:.135,h:.93,boxy:true}
};
export const retroLabels802=map=>Object.fromEntries(Object.entries(map).map(([k,v])=>[k,v[0]]));
export const retroPalette802={
 '#26384e':'Midnight','#42464a':'Charcoal','#e1d4b8':'Oat','#9b3d43':'Berry','#315b51':'Forest','#c69b40':'Honey','#4c7fae':'Denim','#886645':'Chestnut',
 '#879875':'Sage','#dcac91':'Peach','#427a80':'Teal','#a8b1b8':'Fog','#5a75b6':'Blue','#589d93':'Mint','#ca756d':'Coral','#bda14e':'Ochre',
 '#8f6ca7':'Lilac','#57596b':'Slate','#a47d5e':'Caramel','#677e69':'Moss','#af8295':'Rose','#ad8b7f':'Taupe'
};
const dark=c=>new T.Color(c).multiplyScalar(.64);
const bright=c=>new T.Color(c).lerp(new T.Color('#fff2d4'),.33);
const indexed802=g=>{if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));return g;};
function maker(parent,mat){
 const marble=(name,m,x,y,z,sx,sy,sz,box=false)=>{
  const g=new T.SphereGeometry(1,20,12);
  if(box){const p=g.attributes.position;const f=v=>Math.sign(v)*Math.pow(Math.abs(v),.45);for(let i=0;i<p.count;i++)p.setXYZ(i,f(p.getX(i)),f(p.getY(i)),f(p.getZ(i)));g.computeVertexNormals()}
  const a=new T.Mesh(g,m);a.name=name;a.position.set(x,y,z);a.scale.set(sx,sy,sz);parent.add(a);return a
 };
 const curve=(name,m,xyz,r=.009,segments=24,closed=false)=>{
  const c=new T.CatmullRomCurve3(xyz.map(v=>new T.Vector3(...v)),closed);
  const a=new T.Mesh(new T.TubeGeometry(c,segments,r,6,closed),m);a.name=name;parent.add(a);return a;
 };
 const lathe=(name,m,points,{aspect=.706,segments=64,rib=0}={})=>{
  const a=new T.Mesh(new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),segments),m);
  if(rib){const p=a.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),f=1+rib*Math.cos(24*Math.atan2(x,z));p.setXYZ(i,x*f,p.getY(i),z*f)}a.geometry.computeVertexNormals()}
  a.name=name;a.scale.z=aspect;parent.add(a);return a
 };
 const hoop=(name,m,x,y,z,rx,ry,th=.026)=>{
  const p=Array.from({length:32},(_,i)=>[x+rx*Math.cos(i*Math.PI/16),y+ry*Math.sin(i*Math.PI/16),z]);
  return curve(name,m,p,th,32,true)
 };
 return {marble,curve,lathe,hoop};
}
export function makeRetroHat802(head,s,mat){
 const id=s.hat, tint=s.hatTint||retroHats802[id][1], cloth=mat(tint),shade=mat(dark(tint)),lit=mat(bright(tint));
 const creme=()=>mat('#f3e4c6'),leather=()=>mat('#946743'),gold=()=>mat('#dba96e'),navy=()=>mat('#283f60'),glass=()=>mat('#384b60');
 const {marble,curve,lathe,hoop}=maker(head,mat);
 const ring=(name,material,r,y,r2=r,y2=y+.018)=>lathe(name,material,[[r,y],[r2,y2]]);
 function panelSeams(points,material,n=6){
  for(let i=0;i<n;i++){const a=i*Math.PI*2/n;curve('Tailored panel seam',material,points.map(([r,y])=>[(r+.005)*Math.sin(a),y,.706*(r+.006)*Math.cos(a)]),.008,16)}
 }
 function bill(w,d,z= .87,y=2.055,m=shade){
  const a=marble('Curved sewn visor',m,0,y,z,w,.036,d),p=a.geometry.attributes.position;
  for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i);p.setY(i,p.getY(i)-.95*x*x-.5*z)}a.geometry.computeVertexNormals();return a
 }
 function goggles(y,z,side=.34,r=.19){
  const edge=gold(),lens=glass(),strap=leather();
  for(const k of [-1,1]){
   marble('Aviator lens frame',strap,k*side,y,z,r+.045,r*.9+.041,.061);
   marble('Goggle lens',lens,k*side,y,z+.047,r*.86,r*.72,.03);
   hoop('Goggle brass rim',edge,k*side,y,z+.058,r+.004,r*.80,.024);
   curve('Lens glint',creme(),[[k*side-r*.45,y+r*.25,z+.082],[k*side-r*.15,y+r*.43,z+.087]],.009,5);
  }
  curve('Leather goggle bridge',strap,[[-side+r,y,z+.02],[0,y+.023,z+.035],[side-r,y,z+.02]],.042,12)
 }
 if(id==='retroBeret'){
  const p=[[0,2.015],[.93,2.015],[1.045,2.056],[1.13,2.14],[1.14,2.28],[1.09,2.44],[.96,2.55],[.72,2.61],[.36,2.64],[0,2.645]];
  lathe('Soft French beret',cloth,p);ring('Velvet welt',shade,.989,2.045,1.045,2.085);panelSeams(p.slice(2,-1),mat(new T.Color(tint).multiplyScalar(.86)),4);
  marble('Cream pom',creme(),-.08,2.67,0,.116,.115,.105);marble('Cream button',creme(),.49,2.23,.705,.075,.075,.035);
 }else if(['retroNewsboy','retroLeatherCap','retroBaseball','retroFlatCap'].includes(id)){
  const flat=id==='retroFlatCap',baseball=id==='retroBaseball';
  const p=flat?[[0,2.025],[.96,2.025],[1.02,2.085],[1.055,2.19],[1.03,2.29],[.91,2.37],[.62,2.43],[.28,2.445],[0,2.445]]:
    [[0,2.018],[.92,2.018],[1.01,2.07],[1.055,2.18],[1.03,2.34],[.95,2.49],[.78,2.60],[.50,2.66],[.22,2.695],[0,2.7]];
  const crown=lathe(flat?'Tweed crown':baseball?'Two-tone baseball crown':'Eight panel crown',cloth,p);
  if(baseball){
   // Separate curved front panel follows the same crown rather than a flat sticker.
   const front=new T.Mesh(new T.LatheGeometry(p.slice(1).map(v=>new T.Vector2(v[0]+.006,v[1])),32,-Math.PI*.39,Math.PI*.78),cloth);
   crown.material=navy();front.name='Contrast front panel';front.scale.z=.706;head.add(front);
   const rmat=mat('#9c4a45');
   curve('Letter R vertical',rmat,[[ -.043,2.40,.681],[-.043,2.54,.651],[.015,2.54,.651],[.057,2.51,.668],[.027,2.475,.680],[-.043,2.474,.683]],.012,18);
   curve('Letter R leg',rmat,[[.01,2.476,.681],[.056,2.402,.685]],.012,5);
  }
  panelSeams(p.slice(2,-1),baseball?navy():shade,8);bill(flat?.79:.73,flat?.33:.42,.88,2.055,baseball?navy():shade);
  if(!flat)marble('Covered top button',baseball?navy():cloth,0,2.715,0,.069,.044,.05);
  if(flat){for(let j=0;j<3;j++)ring('Tweed stitch band',lit,.97+j*.005,2.06+j*.032,.98+j*.004,2.066+j*.032)}
 }else if(id==='retroBoater'){
  const p=[[0,2.045],[1.31,2.045],[1.34,2.068],[1.34,2.12],[1.31,2.141],[.94,2.141],[.94,2.43],[.92,2.47],[.77,2.493],[.3,2.5],[0,2.5]];
  lathe('Woven straw shell',cloth,p);for(let j=0;j<7;j++)ring('Woven straw crown row',lit,.944,2.16+j*.044,.945,2.176+j*.044);
  for(let j=0;j<6;j++)ring('Woven straw brim ring',shade,1.01+j*.055,2.147,1.022+j*.055,2.15);
  lathe('Navy grosgrain ribbon',navy(),[[.953,2.145],[.953,2.275]]);
  marble('Burgundy bow',mat('#a04a45'),.80,2.21,.37,.11,.065,.045,true);
 }else if(id==='retroBucket'||id==='retroExplorer'){
  const explorer=id==='retroExplorer',r=explorer?1.31:1.23;
  const p=[[0,1.985],[.93,1.985],[1.02,1.91],[r,1.85],[r+.025,1.87],[r+.02,1.91],[1.01,2.075],[.96,2.115],[.935,2.34],[.875,2.49],[.72,2.57],[.32,2.61],[0,2.615]];
  lathe(explorer?'Safari dome':'Cotton bucket shell',cloth,p);
  for(let i=0;i<4;i++){const f=i/4;ring('Topstitched brim',lit,1.05+(r-1.05)*f,2.05-.13*f,1.06+(r-1.05)*f,2.046-.13*f)}
  panelSeams(p.slice(7,-1),shade,6);lathe('Crown band',shade,[[1.012,2.064],[.977,2.132]]);
  for(const k of [-1,1])curve('Cotton chin cord',shade,[[k*.77,1.92,.13],[k*.79,1.75,.17],[k*.76,1.59,.20]],.013,14);
  if(explorer)goggles(2.20,.707,.31,.154);
 }else if(id==='retroAviator'){
  const p=[[0,2.02],[.92,2.02],[.98,2.09],[1.01,2.25],[.92,2.43],[.76,2.54],[.44,2.62],[0,2.645]];
  lathe('Leather flight cap',cloth,p);panelSeams(p.slice(2,-1),shade,4);
  for(const k of [-1,1]){
   const ear=marble('Pilot ear flap',cloth,k*.805,1.84,-.02,.25,.35,.38,true);ear.rotation.z=k*.12;
   marble('Warm inner lining',creme(),k*.803,1.82,.27,.152,.253,.063,true);
   marble('Leather ear panel',shade,k*.988,1.84,-.05,.052,.135,.156,true);curve('Hanging pilot chin strap',shade,[[k*.87,1.65,.1],[k*.87,1.51,.15],[k*.83,1.40,.18]],.021,10);
  }
  goggles(2.30,.686,.34,.183);
 }else if(id==='retroPom'||id==='retroCat'){
  const p=[[0,1.976],[.98,1.976],[1.03,2.03],[1.03,2.17],[.99,2.31],[.91,2.47],[.72,2.62],[.46,2.72],[.2,2.75],[0,2.755]];
  lathe('Fine rib knit crown',cloth,p,{segments:96,rib:.014});
  lathe('Fold-up rib knit cuff',shade,[[.99,1.973],[1.045,2.005],[1.062,2.06],[1.062,2.16],[1.035,2.205],[1.01,2.21]],{segments:96,rib:.018});
  if(id==='retroPom')marble('Wool pom',cloth,0,2.79,0,.18,.18,.14);
  else for(const k of [-1,1]){
   const pts=[new T.Vector2(k*.42,2.52),new T.Vector2(k*.83,2.95),new T.Vector2(k*.96,2.51)];
   const sh=new T.Shape(pts);const mesh=new T.Mesh(indexed802(new T.ExtrudeGeometry(sh,{depth:.15,bevelEnabled:true,bevelThickness:.055,bevelSize:.065,bevelSegments:3,steps:1})),cloth);mesh.name='Knitted cat ear';mesh.position.z=.01;head.add(mesh);
   const inner=new T.Mesh(indexed802(new T.ExtrudeGeometry(new T.Shape([new T.Vector2(k*.59,2.61),new T.Vector2(k*.81,2.82),new T.Vector2(k*.86,2.59)]),{depth:.033,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2})),shade);inner.name='Inset knit ear';inner.position.z=.195;head.add(inner);
  }
 }else if(id==='retroSailor'){
  const p=[[0,2.028],[.94,2.028],[1.045,2.06],[1.06,2.14],[1.03,2.23],[.96,2.39],[.86,2.48],[.65,2.54],[.35,2.565],[0,2.565]];
  lathe('Marine crown',cloth,p);
  lathe('Turned sailor hem',cloth,[[.955,2.02],[1.08,2.09],[1.09,2.20],[1.028,2.31]]);
  ring('Marine stripe one',navy(),1.101,2.155,1.102,2.185);ring('Marine stripe two',navy(),1.098,2.213,1.081,2.245);
  const m=navy(),z=.79;curve('Anchor shaft',m,[[0,2.06,z],[0,2.22,z]],.012,9);curve('Anchor hook',m,[[-.077,2.115,z],[-.052,2.075,z],[0,2.064,z],[.052,2.075,z],[.077,2.115,z]],.012,16);
  curve('Anchor crossbar',m,[[-.042,2.177,z],[.042,2.177,z]],.011,6);hoop('Anchor ring',m,0,2.228,z,.026,.026,.009);
 }
}
export function makeRetroBag802(body,s,mat,{width:w,height:hh,depthSize:d,x,h,y,z,side}){
 const id=s.bag,tint=s.bagTint||retroBags802[id][1],cloth=mat(tint),shade=mat(dark(tint)),light=mat(bright(tint)),leather=mat('#9a6740'),cream=mat('#eddcbd'),blue=mat('#344e6d'),red=mat('#a04843'),metal=mat('#dba467'),ink=mat('#31313a');
 const {marble,curve,hoop}=maker(body,mat),cy=y(h),f=z+side*d;
 const shell=(name,m=cloth,wx=w,hy=hh,zd=d,box=true)=>marble(name,m,x,cy,z,wx,hy,zd,box);
 const plate=(name,m,dx,dy,dz,wx,hy,zd,box=true)=>marble(name,m,x+dx,cy+dy,f+side*dz,wx,hy,zd,box);
 const path=(name,m,points,r=.009,n=24,closed=false)=>curve(name,m,points.map(([dx,dy,dz])=>[x+dx,cy+dy,f+side*dz]),r,n,closed);
 function rim(m,rx=w*.92,ry=hh*.91,zoff=.012){
  const points=Array.from({length:32},(_,i)=>{const a=i*Math.PI/16;const p=v=>Math.sign(v)*Math.pow(Math.abs(v),.64);return [rx*p(Math.cos(a)),ry*p(Math.sin(a)),zoff]});
  path('Raised piping',m,points,.010,32,true)
 }
 function handle(dx,dy,rx=.065,ry=.06,zoff=-d*.5,m=leather){
  path('Rounded carry handle',m,[[dx-rx,dy,zoff],[dx-rx*.75,dy+ry*.83,zoff],[dx+rx*.75,dy+ry*.83,zoff],[dx+rx,dy,zoff]],.018,18);
 }
 function tab(dx,dy,hy=.062,m=leather){
  plate('Leather strap tab',m,dx,dy,.033,.019,hy,.012);
  const zt=f+side*.051;
  const pts=[[-.022,-.022],[.022,-.022],[.022,.022],[-.022,.022]];
  curve('Metal buckle',metal,pts.map(([a,b])=>[x+dx+a,cy+dy-hy*.4+b,zt]),.006,16,true);
  plate('Buckle pin',metal,dx,dy-hy*.4,.058,.005,.018,.005,false);
 }
 function zip(dx,dy,rx,tilt=0,zoff=.031){
  const a=plate('Zip teeth',metal,dx,dy,zoff,rx,.008,.008,false);a.rotation.z=tilt;
  const sign=side>0?1:-1;plate('Zip slider',metal,dx+sign*rx*.74,dy+sign*rx*.74*tilt,zoff+.01,.015,.018,.009,true);
  plate('Zip pull',leather,dx+sign*rx*.75,dy+sign*rx*.74*tilt-.024,zoff+.015,.009,.022,.008,true);
 }
 if(id==='retroSchool'){
  shell('Structured schoolbag');rim(leather,w*.90,hh*.90,.005);
  plate('Top flap',cloth,0,hh*.36,.029,w*.94,hh*.54,.036);
  path('Contrast flap welt',metal,[[-w*.87,hh*.45,.050],[-w*.82,hh*.03,.055],[0,-hh*.04,.061],[w*.82,hh*.03,.055],[w*.87,hh*.45,.05]],.010);
  tab(-w*.43,-hh*.06,.10);tab(w*.43,-hh*.06,.10);handle(0,hh*.93,.08,.086,-.08,shade);
 }else if(id==='retroRolltop'){
  shell('Rolltop canvas backpack');rim(leather,w*.9,hh*.84,.004);
  plate('Lower canvas panel',blue,0,-hh*.53,.022,w*.92,hh*.41,.031);
  const roll=marble('Rolled fabric top',cloth,x,cy+hh*.85,z,w*1.07,.061,d*.69,true);roll.rotation.z=0;
  for(const k of [-1,1])marble('Roll end',shade,x+k*w*.94,cy+hh*.85,z,.030,.064,d*.63,false);
  for(const k of [-1,1]){plate('Compression strap',blue,k*w*.49,0,.034,.024,hh*.76,.012);tab(k*w*.49,-hh*.22,.063,blue)}
  handle(0,hh*.99,.065,.06,-.075);
 }else if(id==='retroDaypack'){
  shell('Round daypack',red,w,hh,d,false);
  plate('Canvas contrast face',cloth,0,.01,.027,w*.91,hh*.91,.032,false);
  path('Zip arch',metal,[[-w*.9,-hh*.50,.009],[-w*.88,hh*.26,.016],[-w*.56,hh*.77,.025],[0,hh*.9,.029],[w*.56,hh*.77,.025],[w*.88,hh*.26,.016],[w*.9,-hh*.5,.009]],.009);
  plate('Front zip pocket',red,0,-hh*.43,.051,w*.74,hh*.36,.040,true);zip(0,-hh*.29,w*.66,0,.091);
  plate('Leather badge',leather,0,hh*.38,.056,.045,.024,.012,true);handle(0,hh*.95,.061,.075,-.06,red);
 }else if(id==='retroMessenger'){
  shell('Messenger satchel');rim(leather,w*.94,hh*.86,.015);
  plate('Soft rounded envelope flap',cloth,0,hh*.30,.036,w*.94,hh*.60,.042);
  path('Envelope trim',leather,[[-w*.94,hh*.48,.054],[-w*.90,-hh*.07,.059],[-w*.64,-hh*.23,.069],[w*.64,-hh*.23,.069],[w*.90,-hh*.07,.059],[w*.94,hh*.48,.054]],.010);
  tab(0,-hh*.10,.069);
 }else if(id==='retroSling'){
  shell('Slim crescent sling',cloth,w,hh,d,false);
  path('Rounded sling piping',light,[[0,hh*.96,.005],[-w*.75,hh*.55,.011],[-w*.95,-hh*.16,.014],[-w*.56,-hh*.77,.009],[0,-hh*.96,.005],[w*.56,-hh*.77,.009],[w*.95,-hh*.16,.014],[w*.75,hh*.55,.011]],.010,28,true);
  zip(0,hh*.2,w*.69,.13,.017);zip(0,-hh*.42,w*.53,-.08,.016);
 }else if(id==='retroRound'){
  shell('Circle shell',red,w,hh,d,false);
  plate('Round contrasting face',cloth,0,0,.027,w*.86,hh*.86,.028,false);
  const pts=Array.from({length:32},(_,i)=>[w*.91*Math.cos(i*Math.PI/16),hh*.91*Math.sin(i*Math.PI/16),.028]);
  path('Round bag piping',metal,pts,.009,32,true);
  const patch=plate('Small fabric label',cream,.035,-.036,.055,.047,.023,.008,true);patch.rotation.z=.25;
  zip(0,hh*.70,w*.55,0,.013);
 }else if(id==='retroTote'){
  shell('Square canvas tote');plate('Contrasting canvas base',blue,0,-hh*.75,.009,w*.99,hh*.24,.022,true);
  for(const k of [-1,1]){plate('Blue ribbon handle anchor',blue,k*w*.57,hh*.14,.02,.021,hh*.59,.01,true);plate('Leather reinforcement',leather,k*w*.57,hh*.49,.032,.029,.041,.012,true)}
  handle(0,hh*.86,w*.58,.122,-.028,blue);handle(0,hh*.86,w*.58,.107,-.13,blue);
  path('Tote topstitched rim',light,[[-w*.89,hh*.86,.012],[0,hh*.89,.02],[w*.89,hh*.86,.012]],.008);
 }else if(id==='retroDuffel'){
  const g=new T.CylinderGeometry(hh,hh,w*1.65,40,1);g.rotateZ(Math.PI/2);g.scale(1,1,d/hh);
  const a=new T.Mesh(g,cloth);a.name='Canvas cylinder';a.position.set(x,cy,z);body.add(a);
  for(const k of [-1,1]){
   marble('Round padded end',cloth,x+k*w*.82,cy,z,.037,hh,d,true);
   const pts=Array.from({length:28},(_,i)=>[x+k*w*.55,cy+hh*1.035*Math.cos(i*Math.PI/14),z+d*1.035*Math.sin(i*Math.PI/14)]);
   curve('Duffel wrap strap',red,pts,.022,28,true);
  }
  handle(-w*.35,hh*.87,.061,.083,-.035,red);handle(w*.35,hh*.87,.061,.083,-.10,red);zip(0,hh*.64,w*.64,0,.015);
 }else if(id==='retroDrawstring'){
  const bag=shell('Soft drawstring pouch',cloth,w,hh,d,false),p=bag.geometry.attributes.position;
  for(let i=0;i<p.count;i++){const yy=p.getY(i),factor=yy>.35?1-.5*(yy-.35)/.65:1;p.setXYZ(i,p.getX(i)*factor,yy,p.getZ(i)*factor)}bag.geometry.computeVertexNormals();
  plate('Gathered top',shade,0,hh*.79,.010,w*.52,.037,.05,true);
  for(const k of [-1,1])path('Looped drawstring',shade,[[k*w*.49,hh*.82,.016],[k*w*.74,hh*.28,.009],[k*w*1.06,-hh*.55,.006],[k*w*.77,-hh*.77,.010],[k*w*.58,-hh*.44,.018]],.014,24);
  const pts=Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,r=i%2?.038:.071;return new T.Vector2(r*Math.cos(a),r*Math.sin(a))});
  const sh=new T.Shape(pts),m=new T.Mesh(indexed802(new T.ExtrudeGeometry(sh,{depth:.009,bevelEnabled:true,bevelThickness:.006,bevelSize:.005,bevelSegments:2})),cream);m.name='Appliqué star patch';m.position.set(x,cy-.035,f+side*.012);if(side<0)m.rotation.y=Math.PI;body.add(m);
 }else if(id==='retroSuitcase'){
  shell('Rounded travel case');rim(blue,w*.94,hh*.92,.014);rim(leather,w*.86,hh*.83,.025);
  handle(0,hh*.91,.08,.060,-.075,shade);
  for(const k of [-1,1])for(const j of [-1,1])plate('Leather corner protector',shade,k*w*.86,j*hh*.83,.027,.037,.036,.018,true);
  const colors=[red,blue,metal];
  for(const [i,dx,dy,tilt] of [[0,-.066,.046,.22],[1,.057,.062,-.18],[2,.024,-.058,.31]]){
   const b=plate('Travel sticker',cream,dx,dy,.04,.043,.03,.008,true);b.rotation.z=tilt;
   const c=plate('Travel sticker mark',colors[i],dx,dy,.051,.026,.017,.005,true);c.rotation.z=tilt;
  }
 }else if(id==='retroGuitar'){
  // Distinct pear-shaped instrument case, narrow neck and wider rounded body.
  marble('Guitar case body',cloth,x,cy-hh*.42,z,w,hh*.52,d,true);
  marble('Narrow guitar neck case',cloth,x,cy+hh*.39,z,w*.43,hh*.61,d*.65,true);
  path('Instrument case piping',metal,[[-w*.27,hh*.94,-.008],[-w*.45,hh*.40,.009],[-w*.78,-hh*.06,.013],[-w*.98,-hh*.69,.009],[0,-hh*.97,.01],[w*.98,-hh*.69,.009],[w*.78,-hh*.06,.013],[w*.45,hh*.40,.009],[w*.27,hh*.94,-.008]],.011,32,true);
  plate('Lower case pocket',shade,0,-hh*.46,.021,w*.82,hh*.24,.024,true);zip(0,-hh*.34,w*.65,0,.054);
 }else if(id==='retroCamera'){
  shell('Vintage camera shoulder bag');rim(leather,w*.91,hh*.85,.017);
  plate('Camera flap',cloth,0,hh*.48,.030,w*.94,hh*.40,.026,true);
  for(const k of [-1,1])tab(k*w*.74,hh*.17,.034);
  plate('Lens recess',ink,0,-.015,.037,.073,.073,.027,false);
  plate('Silver lens barrel',metal,0,-.015,.065,.062,.062,.024,false);
  plate('Lens glass',ink,0,-.015,.086,.048,.048,.018,false);
  plate('Lens reflection',blue,-.012,.004,.10,.018,.013,.006,false);
  handle(0,hh*.94,.085,.062,-.055,shade);
 }
}
