import {fuseSoft} from './hair-union75.js?v=75.0'
import {hairLOD75} from './lod75.js?v=75.0';
import {softSpecs75} from './hair-specs75.js?v=75.0';
import * as T from 'three';
import {crossSection} from './faces.js?v=53.0';
import {fitHairMesh,closeHairline} from './hair-fit.js?v=53.0';
export const featherCuts={feather74:'Feathered fringe',featherPony74:'Feathered ponytail'};
const tau=Math.PI*2,lerp=T.MathUtils.lerp,smooth=T.MathUtils.smoothstep;
let normalTexture,albedoTexture;
function fibers(){
 if(normalTexture)return normalTexture;
 const w=128,h=128,p=new Uint8Array(w*h*4),albedo=new Uint8Array(w*h*4);
 // A tiny tile of combed grooves runs along each lock, not across it.
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=x/w,v=y/h,phase=tau*(u*19+.046*Math.sin(tau*v));
   const dx=.16*Math.sin(phase)+.055*Math.sin(phase*2.0+.4),dy=.015*Math.cos(tau*v);
   const n=new T.Vector3(dx,dy,1).normalize(),i=(y*w+x)*4;
   p[i]=Math.round(127.5*(n.x+1));p[i+1]=Math.round(127.5*(n.y+1));p[i+2]=Math.round(127.5*(n.z+1));p[i+3]=255;
   const strand=.58*Math.cos(phase)+.27*Math.sin(tau*(u*21+.09*Math.sin(tau*v)))+.15*Math.cos(tau*(u*5-.04*Math.sin(tau*v)));
   const value=Math.round(239+13*strand);albedo[i]=albedo[i+1]=albedo[i+2]=value;albedo[i+3]=255;
 }
 normalTexture=new T.DataTexture(p,w,h,T.RGBAFormat);
 normalTexture.wrapS=normalTexture.wrapT=T.RepeatWrapping;
 normalTexture.magFilter=T.LinearFilter;normalTexture.minFilter=T.LinearMipmapLinearFilter;
 normalTexture.generateMipmaps=true;normalTexture.needsUpdate=true;
 albedoTexture=new T.DataTexture(albedo,w,h,T.RGBAFormat);albedoTexture.colorSpace=T.SRGBColorSpace;
 albedoTexture.wrapS=albedoTexture.wrapT=T.RepeatWrapping;albedoTexture.magFilter=T.LinearFilter;albedoTexture.minFilter=T.LinearMipmapLinearFilter;
 albedoTexture.generateMipmaps=true;albedoTexture.needsUpdate=true;
 return normalTexture;
}
function pack(meshes,material,name,loose=false){
 const pos=[],norm=[],uv=[],color=[],idx=[];
 let base=0;
 for(const m of meshes){
   const g=m.geometry,a=g.attributes;
   for(const n of a.position.array)pos.push(n);
   for(const n of a.normal.array)norm.push(n);
   for(const n of a.uv.array)uv.push(n);
   for(const n of a.color.array)color.push(n);
   for(const n of g.index.array)idx.push(base+n);
   base+=a.position.count;g.dispose();
 }
 const g=new T.BufferGeometry();
 for(const [key,data,n] of [['position',pos,3],['normal',norm,3],['uv',uv,2],['color',color,3]])g.setAttribute(key,new T.Float32BufferAttribute(data,n));
 g.setIndex(idx);g.computeBoundingBox();g.computeBoundingSphere();
 const m=new T.Mesh(g,material);m.name=name;m.userData.hairPart=loose;m.userData.lowPolyHair74=true;return m;
}
function buildSoft75(head,state,source,spec){
 const pieces=[],tail=[],base=source.color.clone(),tip=new T.Color(state.hairTip||'#e1a34f'),amount=(state.ombre??0)/100,detail=(state.strandDetail??50)/50;
 const mat=source.clone();mat.color.set(0xffffff);mat.vertexColors=true;mat.roughness=.65;mat.normalMap=fibers();mat.normalScale.setScalar(.25+.45*detail);mat.map=albedoTexture;mat.userData.hair74=true;
 const pony=Boolean(spec.tie),volume=((state.hairVolume??50)-50)/50,lift=((state.crownHeight??50)-50)/50,length=((state.hairLength??50)-50)/50;
 function adjust(g,freeLength=false){
   const a=g.attributes.position;
   for(let i=0;i<a.count;i++){
     const x=a.getX(i),y=a.getY(i),z=a.getZ(i),h=y-1.43;
     const w=.79*crossSection(state.face,T.MathUtils.clamp(h,-1,1),state.jaw,state);
     const r=Math.hypot(x/w,z/.70,h);
     const free=smooth(r,1.03,1.32),top=smooth(y,1.9,2.57);
     let X=x*(1+.12*volume*free),Y=y+.18*lift*free*top,Z=z*(1+.12*volume*free);
     if(freeLength)Y-=length*.38*Math.max(0,2.27-y)*free;
     a.setXYZ(i,X,Y,Z);
   }
   g.computeVertexNormals();g.computeBoundingSphere();
 }
 function tint(m,cap=false,offset=0){
   const {geometry:g}=m,a=g.attributes.position,uv=g.attributes.uv,c=[],col=new T.Color();
   for(let i=0;i<a.count;i++){
     const u=uv.getX(i),v=uv.getY(i),t=cap?T.MathUtils.clamp((2.48-a.getY(i))/.98,0,1):v;
     const fade=smooth(t,.12+.62*(state.blendStart??50)/100-.17,.12+.62*(state.blendStart??50)/100+.2);
     // Broad pigment shading remains readable even in the CPU preview.
     const body=cap?(spec.buzz?.92:.69):.82+.19*Math.cos(tau*(u-.25))+.17*Math.sin(Math.PI*t);
     const shine=.15*Math.exp(-((t-.36)**2)/.027)*detail;
     col.copy(base).lerp(tip,fade*amount).multiplyScalar(body+shine+offset);
     if(cap&&spec.fade&&!state.neutral75){const skin=new T.Color(state.skin);col.lerp(skin,(1-smooth(a.getY(i),1.52,2.04))*.78);}
     col.toArray(c,c.length);
   }
   g.setAttribute('color',new T.Float32BufferAttribute(c,3));
 }
 // A fitted opaque base keeps the head covered even between moving locks.
 const g=new T.SphereGeometry(1,state.previewLite?24:32,state.previewLite?10:12,0,tau,0,Math.PI-.01),a=g.attributes.position;
 for(let i=0;i<a.count;i++){
   const az=Math.atan2(a.getX(i),a.getZ(i)),front=Math.cos(az);
   const edge=lerp(spec.hem??1.32, spec.front??2.05,smooth(front,.01,.84))+(spec.buzz?.006:.025)*Math.sin(az*5);
   const hs=spec.buzz?1.014:1.045;
   const angle=Math.acos(T.MathUtils.clamp(a.getY(i),-1,1))/(Math.PI-.01)*Math.acos((edge-1.43)/hs);
   const y=1.43+hs*Math.cos(angle)+(spec.lift??0)*smooth(Math.cos(angle),.2,1),r=Math.sin(angle),w=(spec.buzz?.795:.81)*crossSection(state.face,T.MathUtils.clamp(y-1.43,-1,1),state.jaw,state);
   a.setXYZ(i,Math.sin(az)*r*w,y,front*r*(spec.buzz?.706:.733));
 }
 const cap=new T.Mesh(g,mat);cap.name='Hair cap';g.computeVertexNormals();fitHairMesh(cap,state,spec.buzz?.012:.035);closeHairline(cap,state);adjust(g);tint(cap,true);pieces.push(cap);
 if(spec.buzz){mat.map=null;mat.normalMap=null;head.add(pack(pieces,mat,'Sculpted hair'));return;}
 // Each lock has a curved elliptical section and a fine pointed end.
 // The centerline follows the skull; normals are smoothed along its length.
 function lock(points,width,thick,{steps=11,sides=8,offset=0,loose=false,blunt=0}={}){
   if(state.previewLite)steps=Math.max(7,Math.round(steps*.74));
   const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
   const softness=spec.roundness??(spec.gender==='women'?.92:.66);
   const capLength=T.MathUtils.clamp(width*.82/Math.max(.1,curve.getLength()),.06,.25),capStart=1-capLength;
   // Extra cross-sections are concentrated in a rounded terminal cap instead of tapering to a long needle.
   const samples=Array.from({length:steps+1},(_,j)=>capStart*j/steps).concat([capStart+capLength*.36,capStart+capLength*.68,capStart+capLength*.90,1]);steps=samples.length-1;

   const p=[],uv=[],idx=[],c=new T.Vector3(),tan=new T.Vector3(),out=new T.Vector3(),wide=new T.Vector3(),v=new T.Vector3();
   for(let j=0;j<=steps;j++){
     const t=samples[j];curve.getPointAt(t,c);curve.getTangentAt(t,tan);
     out.set(c.x/.79,(c.y-1.43),c.z/.70);out.addScaledVector(tan,-out.dot(tan));
     if(out.lengthSq()<1e-5){out.set(0,0,1);out.addScaledVector(tan,-out.dot(tan));}
     out.normalize();wide.crossVectors(tan,out).normalize();
     const pointed=.008+.22*(1-t)*smooth(t,0,.22)+.91*Math.pow(Math.sin(Math.PI*t),.72)*(1-.22*t)+blunt*.42*smooth(t,.45,.86)*(1-smooth(t,.88,1));
     const dome=t<capStart?1:Math.sqrt(Math.max(0,1-((t-capStart)/capLength)**2));
     const rounded=.010+smooth(t,0,.17)*(.73+.29*Math.sin(Math.PI*t))*(1-.28*t)*dome;
     const profile=lerp(pointed,rounded,softness);

     for(let i=0;i<=sides;i++){
       const u=i/sides,A=tau*u;
       v.copy(c).addScaledVector(wide,width*profile*Math.cos(A)).addScaledVector(out,thick*profile*Math.sin(A));
       p.push(v.x,v.y,v.z);uv.push(u,t);
       if(j&&i){const k=j*(sides+1)+i,l=k-sides-1;idx.push(l-1,k,l,l-1,k-1,k);}
     }
   }
   for(let i=1;i<sides-1;i++){idx.push(0,i,i+1);const end=steps*(sides+1);idx.push(end,end+i+1,end+i);}
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
   // Merge the duplicated UV seam normals for a smooth cross-section.
   function seam(){
     const a=geo.attributes.normal,n=new T.Vector3(),m=new T.Vector3();
     for(let j=0;j<=steps;j++){const k=j*(sides+1);n.fromBufferAttribute(a,k).add(m.fromBufferAttribute(a,k+sides)).normalize();a.setXYZ(k,n.x,n.y,n.z);a.setXYZ(k+sides,n.x,n.y,n.z);}
   }
   const m=new T.Mesh(geo,mat);fitHairMesh(m,state,.038);adjust(geo,loose||spec.lengths&&points.at(-1)[1]<1.48);seam();tint(m,false,offset);
   (loose?tail:pieces).push(m);
 }
 // Main silhouette built with separate locks. Each design describes crown, fringe,
 // lengths and styling independently; no remesh used, all prototypes share the same head.
 const S=spec, end=S.end??1.26, wave=S.wave??0,crown=2.51+(S.lift??0),backCount=S.backCount??8;
 const W=S.width??.20, thick=S.thick??.125, part=S.part??0;
 const add=(p,w=W,h=thick,o={})=>lock(p,w*.93,h*(S.gender==='women'&&end<.92&&!o.loose?.85:1.04),o);
 const bend=S.bend??0;
 // Broad back & sides. Longer cuts continue outside the head and neck.
 for(let i=0;i<backCount&&!S.fade;i++){
   const az=Math.PI*.47+i*Math.PI*1.06/(backCount-1),x=Math.sin(az),z=Math.cos(az),phase=i*1.63;
   const ey=end+(S.uneven??.07)*Math.sin(phase)+.045*Math.abs(x),sx=x*(S.sideWidth??.83);
   if(S.crop){
     add([[x*.17,crown,z*.12],[x*.52,2.30+(S.lift??0)*.4,z*.45],[x*.76,1.93,z*.65],[x*.72,ey,z*.62]],W*.91,thick*.85,{steps:8,offset:-.025,blunt:.25});
   }else if(end<.92){
     const wl=wave*Math.sin(phase),length=1.75-ey;
     add([[x*.12,crown,z*.15],[x*.57,2.30,z*.43],[sx,1.87,z*.73],[sx+wl*.50,1.23,z*.75-.04],[sx+wl*.80,ey+.40*length,z*.70+wave*.4*Math.cos(phase)],[sx+bend*x+wl*.55,ey,z*.64-.05]],W,thick,{steps:14,offset:-.03,blunt:S.blunt??0});
   }else{
     add([[x*.14,crown,z*.13],[x*.56,2.33+(S.lift??0)*.25,z*.46],[sx,1.91,z*.72],[sx+wave*.3*Math.sin(phase),ey+.20,z*.70],[sx+(bend||-.05)*x,ey,z*.64]],W,thick,{steps:10,offset:-.025,blunt:S.blunt??0});
   }
 }
 const temple=(side,ey,wide=.20,front=.40)=>{
  const flare=S.wave??0;
  add([[side*.19,crown,.02],[side*.54,2.34+(S.lift??0)*.30,.24],[side*.78,2.04,.42],[side*(.80+flare*.25),Math.max(ey+.16,1.42),front],[side*(.73+flare*.16),ey,front-.02]],wide,thick,{steps:12,blunt:S.blunt??0});
 };
 const sideEnd=S.sideEnd??end+.07;
 if(S.temple!==false){temple(-1,S.asym?sideEnd-.42:sideEnd,W*.96);temple(1,S.asym?sideEnd+.37:sideEnd,W*.96);}
 if(S.hime)for(const side of [-1,1])add([[side*.23,2.39,.18],[side*.55,2.26,.49],[side*.71,1.90,.53],[side*.72,1.42,.49],[side*.69,sideEnd,.47]],.18,.095,{steps:12,blunt:1});
 // Strand design controls the read across the forehead.
 const bang=S.bang??'curtain';
 if(bang==='coils'){
   for(let row=0;row<4;row++){const n=8-row;for(let i=0;i<n;i++){const angle=i*tau/n+row*.77,r=.57-row*.115,x=r*Math.sin(angle),z=r*Math.cos(angle),y=2.18+row*.10;
    const pp=[];for(let j=0;j<9;j++){const t=j/8,A=t*tau*1.18+angle;pp.push([x+.115*Math.cos(A),y+.08*Math.sin(Math.PI*t)+.08*Math.sin(A),z+.105*Math.sin(A)]);}
    add(pp,.085,.075,{steps:12,blunt:.5,offset:.02});
   }}
 }else if(bang==='locs'){
   for(const side of [-1,1])for(let i=0;i<6;i++){
     const az=.31+i*.24,xx=side*(.52+.08*i),zz=.49-.15*i,ey=.45+.13*Math.cos(i*1.4);
     add([[side*(.12+i*.045),crown-.09,.08-i*.045],[side*(.34+i*.063),2.39,.27-i*.07],[side*(.65+.047*i),2.09,zz+.13],[side*(.78+.045*i),1.72,zz],[xx+(side*.18),1.12,zz+.09],[side*(.65+.073*i),ey,zz+.21]],.105,.10,{steps:13,blunt:.84,offset:-.025});
   }
 }else if(bang==='curl'){
   for(let i=0;i<12;i++){
     const x=(i%6-2.5)*.24, row=i<6?0:1;const y=2.39-row*.16+Math.sin(i*2.2)*.06,z=.20+row*.23;
     add([[x*.78,y+.11,z-.12],[x-.095,y+.07,z+.10],[x+.04,y-.07,z+.18],[x+.11,y-.21,z+.13],[x+.03,y-.30,z+.04]],.14,.115,{steps:10,offset:.02,blunt:.55});
   }
 }else if(bang==='quiff'||bang==='pompadour'||bang==='pixie'){
   const tall=bang==='pompadour',pix=bang==='pixie';
   for(let i=0;i<7;i++){
     const x=(i-3)*.19,fall=.29*Math.pow(Math.abs(i-3)/3,1.4),h=(tall?.28:pix?.02:.17)+.045*Math.sin(i*1.7);
     const sweep=pix?-.28:-.13;
     add([[x*.75,2.18,.49],[x*.82+sweep*.25,2.41,.59],[x*.74+sweep,crown+h-fall,.42],[x*.62+sweep*1.20,crown+h*.36-fall,.10],[x*.52+sweep*.70,2.36-fall*.3,-.40]],pix?.15:.16,pix?.105:.15,{steps:14,offset:.01,blunt:tall?.45:0});
   }
   if(pix)for(let i=0;i<3;i++)add([[-.13+i*.20,2.40,.27],[-.38+i*.13,2.38,.48],[-.60+i*.18,2.14,.55],[-.78+i*.19,1.95+.06*i,.40]],.14,.10,{steps:10});
 }else if(bang==='spikes'){
   for(let i=0;i<10;i++){
     const angle=i*2.39,x=Math.sin(angle),z=Math.cos(angle),r=.20+.06*(i%3),h=.14+.20*Math.sin(i*1.7)**2;
     add([[x*r,2.35,z*r],[x*.38,2.48,z*.25],[x*.47-.12,crown+h*.38,z*.34],[x*.69-.18,crown+h-.12*Math.abs(x),z*.49]],.17,.145,{steps:12,offset:.02});
   }
   for(let i=0;i<5;i++){const x=(i-2)*.26;add([[x*.64,2.38,.01],[x*.82,2.41,.43],[x*1.05-.07,2.10,.62],[x+.11,1.91+.12*Math.abs(x),.57]],.18,.11,{steps:11});}
 }else{
   const n=bang==='blunt'?9:bang==='micro'?10:bang==='slick'?7:8;
   for(let i=0;i<n;i++){
     const x=(i-(n-1)/2)/(n-1)*1.43,side=x<part?-1:1;
     let y,z,tx,rx,rz,middle;
     if(bang==='curtain'){
       tx=x+side*.15;y=2.02-.48*Math.abs(x);z=.66-.22*Math.abs(x);
       rx=part+x*.16;rz=.03;middle=x*.55+side*.12;
     }else if(bang==='blunt'||bang==='micro'){
       tx=x;y=(bang==='micro'?2.10:(S.fringe??1.85))+.09*Math.abs(x)+.024*Math.sin(i*2);z=.75-.20*Math.abs(x);rx=x*.40;rz=-.08;middle=x*.85;
     }else if(bang==='slick'){
       tx=x+.13;y=2.45-.25*Math.abs(x);z=-.49;rx=x*.85;rz=.65;middle=x*.95;
     }else if(bang==='side'){
       tx=x-.11;y=1.88-.28*Math.max(0,-x)+.20*Math.max(0,x);z=.74-.27*Math.abs(x);
       rx=.34+x*.14;rz=.01;middle=x*.48+.19;
     }else{
       tx=x+.045*Math.sin(i*2);y=(S.fringe??1.86)+.10*Math.abs(x)+.08*Math.sin(i*1.71);z=.75-.22*Math.abs(x);
       rx=.14+x*.23;rz=-.05;middle=x*.72+.12;
     }
     if(bang==='slick')add([[rx,2.04,rz],[x*.80,2.31,.56],[middle*.75,crown-.015-.12*Math.abs(x),.19],[tx*.93,2.32-.10*Math.abs(x),-.30],[tx*.85,2.15,-.53]],.16,.112,{steps:13,offset:.025});
     else add([[rx,crown-.16-.09*Math.abs(rx),rz],[middle*.78,crown+.075-.18*Math.abs(x),.30],[middle,2.30-.08*Math.abs(x),.60+.10*(1-Math.abs(x))],[tx*.95,Math.max(y+.15,2.03),z+.065],[tx,y,z]],bang==='micro'?.13:bang==='blunt'?.17:.17+.04*(1-Math.abs(x)),thick,{steps:12,offset:.025+Math.sin(i*2)*.018,blunt:bang==='blunt'||bang==='micro'?.75:0});
   }
 }
 // Named silhouette treatments: clear differences across the sheets.
 if(S.tie==='high'||S.tie==='low'||S.tie==='twin'||S.tie==='side'||S.tie==='half'){
  const sides=S.tie==='twin'?[-1,1]:[S.tie==='side'?-1:0];
  for(const side of sides){
    const isHigh=['high','twin','half'].includes(S.tie),ax=side*(S.tie==='twin'?.58:.58)+(side===0?.15:0),ay=isHigh?2.27:1.60,az=S.tie==='twin'?-.12:-.53,ey=S.tailEnd??.05;
    for(let i=0;i<5;i++){
      const x=(i-2)*.115,dx=side===0?.10:side*.22;
      add([[ax+x*.4,ay,az],[ax+dx*.45+x*.76,ay+(isHigh?.39:.05),az-.19],[ax+dx+x*1.45,ay+(isHigh?.38-.055*Math.abs(i-2):-.22),az-.41],[ax+dx*1.3+x*1.6,ey+.65,az-.43],[ax+dx*1.22+x*1.5-.13+side*.12,ey+.07*Math.abs(i-2),az-.27]],.18,.15,{steps:15,loose:true});
    }
  }
 }else if(S.tie==='bun'||S.tie==='spacebuns'){
   const sides=S.tie==='spacebuns'?[-1,1]:[0];
   for(const side of sides){
   const x=side*.48+.04,y=side?2.47:2.48,z=side?-.17:-.43;
   add([[side*.20,2.35,-.11],[x*.83,y-.09,z],[x,y+.08,z]],.23,.20,{steps:9,blunt:.74});
   for(let i=0;i<7;i++){
     const A=i*tau/7;
     add([[x+.04*Math.sin(A),y-.20,z+.04],[x+.23*Math.cos(A),y+.07,z+.23*Math.sin(A)],[x+.29*Math.cos(A+.8),y+.23,z+.24*Math.sin(A+.8)],[x+.055,y+.18,z-.02]],.17,.14,{steps:11,blunt:.55});
   }}
 }else if(S.tie==='braid'||S.tie==='dualbraid'){
   for(const x of S.tie==='dualbraid'?[-.68,.68]:[S.braidSide??.70]){const z=S.braidBack?-.46:.31,top=1.69,low=S.tailEnd??.0;
   add([[x*.84,top+.13,z-.02],[x,top-.35,z+.025],[x,low+.24,z+.025],[x+.04,low,z]],.095,.083,{steps:16,loose:true,offset:-.08});
   for(let j=0;j<7;j++){
     const y=top-(top-low)*j/7;
     for(const side of [-1,1]){
       add([[x+.10*side,y+.06,z-.03],[x+.14*side,y-.07,z+.07],[x-.065*side,y-.23,z+.07],[x-.09*side,y-.27,z-.005]],.115*(1-j*.065),.09,{steps:7,offset:.02,loose:true});
     }
   }
   add([[x,low+.19,z],[x,low+.05,z],[x+.06,low-.13,z+.03]],.09,.07,{steps:7,loose:true});
 }}
 if(S.ringlets){
   for(const side of [-1,1])for(let k=0;k<3;k++){
     const p=[];for(let j=0;j<9;j++){const t=j/8,A=t*tau*1.65+k*.9; p.push([side*(.73+k*.04+.13*Math.sin(A)),lerp(2.0,sideEnd,t),.15-k*.22+.14*Math.cos(A)])}
     add(p,.105,.093,{steps:16,offset:.02,loose:end<.9});
   }
 }
 const independentBraid=['braid','dualbraid'].includes(S.tie);
 const braidMesh=independentBraid&&tail.length?pack(tail,mat,'Sculpted braids',true):null;
 const all=independentBraid?pieces:[...pieces,...tail];
 let unified=fuseSoft(all,state.previewLite?.053:spec.gender==='women'?.040:.042);
 // Transfer softly interpolated directional shading from individual source locks
 // to a continuously connected outer surface. No texture seam at the joins.
 const bin=.145,buckets=new Map(),key=(x,y,z)=>x+','+y+','+z;
 for(const m of all){
   const a=m.geometry.attributes.position,cl=m.geometry.attributes.color;
   for(let j=0;j<a.count;j++){
    const x=a.getX(j),y=a.getY(j),z=a.getZ(j),id=key(Math.floor(x/bin),Math.floor(y/bin),Math.floor(z/bin));
    if(!buckets.has(id))buckets.set(id,[]);
    buckets.get(id).push([x,y,z,cl.getX(j),cl.getY(j),cl.getZ(j)]);
   }
   m.geometry.dispose();
 }
 const nearColor=(x,y,z,result)=>{
   const bx=Math.floor(x/bin),by=Math.floor(y/bin),bz=Math.floor(z/bin);
   let d1=Infinity,d2=Infinity,d3=Infinity,d4=Infinity,a,b,c,d;
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
     for(const v of buckets.get(key(bx+i,by+j,bz+k))||[]){
       const q=(x-v[0])**2+(y-v[1])**2+(z-v[2])**2;
       if(q<d1){d4=d3;d=c;d3=d2;c=b;d2=d1;b=a;d1=q;a=v;}
       else if(q<d2){d4=d3;d=c;d3=d2;c=b;d2=q;b=v;}
       else if(q<d3){d4=d3;d=c;d3=q;c=v;}
       else if(q<d4){d4=q;d=v;}
     }
   }
   let total=0,R=0,G=0,B=0;
   for(const [v,q] of [[a,d1],[b,d2],[c,d3],[d,d4]])if(v){const w=1/(q+.0035);total+=w;R+=w*v[3];G+=w*v[4];B+=w*v[5];}
   if(total)result.setRGB(R/total,G/total,B/total);else result.copy(base);
 };
 const pos=unified.attributes.position,norm=unified.attributes.normal,colors=[],uv=[],col=new T.Color(),from=new T.Color();
 unified.computeBoundingBox();
 const box=unified.boundingBox;
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),az=Math.atan2(x,z),t=(box.max.y-y)/(box.max.y-box.min.y);
   const sweep=spec.bang==='side'||spec.bang==='pixie'?.52:.12;
   const phase=az+sweep*(2.32-y)*Math.cos(az)+(spec.wave??0)*.18*Math.sin(y*6+az*2);
   const rhythm=phase*14+.46*Math.sin(phase*5+y*2.1);
   const groove=Math.pow(.5+.5*Math.cos(rhythm),3.7);
   const granular=.025*Math.cos(43*phase)+.012*Math.sin(71*phase+.6);
   const grain=.070*(1-2*groove)+granular;
   const depth=.024*groove;
   pos.setXYZ(i,x-norm.getX(i)*depth,y-norm.getY(i)*depth,z-norm.getZ(i)*depth);
   const crownGlow=.16*Math.exp(-((y-2.19-.07*Math.cos(az*3))**2)/.018);
   const pigment=.83+.12*smooth(y,.2,2.3)+grain+crownGlow;
   col.copy(base).lerp(tip,amount*smooth(t,.12+.62*(state.blendStart??50)/100-.17,.12+.62*(state.blendStart??50)/100+.2)).multiplyScalar(pigment);nearColor(x,y,z,from);col.lerp(from,.52).multiplyScalar(1-.20*groove);
   if(spec.fade&&!state.neutral75){const skin=new T.Color(state.skin);col.lerp(skin,(1-smooth(y,1.53,2.02))*.67);}
   col.toArray(colors,colors.length);uv.push(T.MathUtils.euclideanModulo((phase+Math.PI)/tau,1),1-t);
 }
 unified.computeVertexNormals();unified.computeBoundingBox();unified.computeBoundingSphere();
 unified.setAttribute('color',new T.Float32BufferAttribute(colors,3));unified.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 mat.map=albedoTexture;mat.normalMap=null; // uniform continuous combed texture over the unified surface
 unified=hairLOD75(unified,state.previewLite?(spec.lengths?4500:3200):(spec.lengths?6800:4700));
 const mesh=new T.Mesh(unified,mat);mesh.name='Sculpted hair';mesh.userData.lowPolyHair74=true;mesh.userData.hairPart=spec.lengths&&!braidMesh;head.add(mesh);
 if(braidMesh){braidMesh.geometry=hairLOD75(braidMesh.geometry,state.previewLite?1500:2300);head.add(braidMesh);}

}


const softCache75=new Map();
export function softHair75(head,state,source){
 const spec=softSpecs75[state.hair];if(!spec||spec.buzz)return;
 const key=[state.hair,state.previewLite?'mobile':'full',state.face,state.jaw,state.forehead,state.templeWidth,state.cheekWidth,state.chinWidth,state.hairVolume,state.crownHeight,state.hairLength].join('/');
 let pieces=softCache75.get(key);
 if(!pieces){
   const tmp=new T.Group(),white=new T.MeshStandardMaterial({color:0xffffff,roughness:.65,side:T.DoubleSide});
   buildSoft75(tmp,{...state,skin:'#ffffff',hairColor:'#ffffff',hairTip:'#ffffff',ombre:0,strandDetail:50,neutral75:true},white,spec);
   white.dispose();pieces=tmp.children.map(m=>({name:m.name,geometry:m.geometry,material:m.material,userData:{...m.userData}}));
   if(softCache75.size>=5){
     const old=softCache75.get(softCache75.keys().next().value);
     old.forEach(p=>{p.geometry.dispose();p.material.dispose()});
     softCache75.delete(softCache75.keys().next().value);
   }
   softCache75.set(key,pieces);
 }
 const root=source.color.clone(),tip=new T.Color(state.hairTip||'#e1a34f'),skin=new T.Color(state.skin),amount=(state.ombre??0)/100,cut=.16+.62*(state.blendStart??50)/100;
 const bounds=new T.Box3();for(const p of pieces)bounds.union(p.geometry.boundingBox||new T.Box3().setFromBufferAttribute(p.geometry.attributes.position));
 const range=Math.max(.01,bounds.max.y-bounds.min.y);
 for(const piece of pieces){
   const geometry=piece.geometry.clone(),pos=geometry.attributes.position,attrs=geometry.attributes.color,colors=new Float32Array(pos.count*3),c=new T.Color();
   for(let i=0;i<pos.count;i++){
     const y=pos.getY(i),down=(bounds.max.y-y)/range,f=amount*T.MathUtils.smoothstep(down,cut-.18,cut+.22);
     const tone=attrs?attrs.getX(i):1;
     c.copy(root).lerp(tip,f).multiplyScalar(tone);
     if(spec.fade)c.lerp(skin,(1-smooth(y,1.53,2.02))*.60);
     c.toArray(colors,i*3);
   }
   geometry.setAttribute('color',new T.BufferAttribute(colors,3));
   const mat=piece.material.clone();mat.color.set(0xffffff);mat.vertexColors=true;mat.normalMap=fibers();mat.normalScale.setScalar(.10+.28*(state.strandDetail??50)/50);mat.map=albedoTexture;mat.userData.hair74=true;
   const m=new T.Mesh(geometry,mat);m.name=piece.name;m.userData={...piece.userData,softHair75:true};head.add(m);
 }
}
