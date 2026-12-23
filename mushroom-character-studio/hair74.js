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
   const u=x/w,v=y/h,phase=tau*(u*12+.046*Math.sin(tau*v));
   const dx=.16*Math.sin(phase)+.055*Math.sin(phase*2.0+.4),dy=.015*Math.cos(tau*v);
   const n=new T.Vector3(dx,dy,1).normalize(),i=(y*w+x)*4;
   p[i]=Math.round(127.5*(n.x+1));p[i+1]=Math.round(127.5*(n.y+1));p[i+2]=Math.round(127.5*(n.z+1));p[i+3]=255;
   const strand=.58*Math.cos(phase)+.27*Math.sin(tau*(u*21+.09*Math.sin(tau*v)))+.15*Math.cos(tau*(u*5-.04*Math.sin(tau*v)));
   const value=Math.round(231+22*strand);albedo[i]=albedo[i+1]=albedo[i+2]=value;albedo[i+3]=255;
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
export function featherHair74(head,state,source){
 const pieces=[],tail=[],base=source.color.clone(),tip=new T.Color(state.hairTip||'#e1a34f'),amount=(state.ombre??0)/100,detail=(state.strandDetail??50)/50;
 const mat=source.clone();mat.color.set(0xffffff);mat.vertexColors=true;mat.roughness=.65;mat.normalMap=fibers();mat.normalScale.setScalar(.25+.45*detail);mat.map=albedoTexture;mat.userData.hair74=true;
 const pony=state.hair==='featherPony74',volume=((state.hairVolume??50)-50)/50,lift=((state.crownHeight??50)-50)/50,length=((state.hairLength??50)-50)/50;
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
     const u=uv.getX(i),v=uv.getY(i);
     const down=T.MathUtils.clamp((2.55-a.getY(i))/1.12,0,1);
     const t=cap?down:.68*down+.32*v;
     const fade=smooth(t,.12+.62*(state.blendStart??50)/100-.17,.12+.62*(state.blendStart??50)/100+.2);
     // Broad pigment shading remains readable even in the CPU preview.
     const body=cap?.69:.82+.19*Math.cos(tau*(u-.25))+.17*Math.sin(Math.PI*t);
     const shine=.15*Math.exp(-((t-.36)**2)/.027)*detail;
     col.copy(base).lerp(tip,fade*amount).multiplyScalar(body+shine+offset).toArray(c,c.length);
   }
   g.setAttribute('color',new T.Float32BufferAttribute(c,3));
 }
 // A fitted opaque base keeps the head covered even between moving locks.
 const g=new T.SphereGeometry(1,state.previewLite?24:32,state.previewLite?10:12,0,tau,0,Math.PI-.01),a=g.attributes.position;
 for(let i=0;i<a.count;i++){
   const az=Math.atan2(a.getX(i),a.getZ(i)),front=Math.cos(az);
   const edge=lerp(1.32+.038*Math.cos(az*7)+.028*Math.sin(az*3),2.025,smooth(front,.06,.84));
   const angle=Math.acos(T.MathUtils.clamp(a.getY(i),-1,1))/(Math.PI-.01)*Math.acos((edge-1.43)/1.045);
   const y=1.43+1.045*Math.cos(angle),r=Math.sin(angle),w=.81*crossSection(state.face,T.MathUtils.clamp(y-1.43,-1,1),state.jaw,state);
   a.setXYZ(i,Math.sin(az)*r*w,y,front*r*.733);
 }
 const cap=new T.Mesh(g,mat);cap.name='Hair cap';g.computeVertexNormals();fitHairMesh(cap,state,.035);closeHairline(cap,state);adjust(g);tint(cap,true);pieces.push(cap);
 // Each lock has a curved elliptical section and a fine pointed end.
 // The centerline follows the skull; normals are smoothed along its length.
 function lock(points,width,thick,{steps=10,sides=8,offset=0,loose=false}={}){
   if(state.previewLite)steps=Math.max(7,Math.round(steps*.74));
   const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
   const p=[],uv=[],idx=[],c=new T.Vector3(),tan=new T.Vector3(),out=new T.Vector3(),wide=new T.Vector3(),v=new T.Vector3();
   for(let j=0;j<=steps;j++){
     const t=j/steps;curve.getPoint(t,c);curve.getTangent(t,tan);
     out.set(c.x/.79,(c.y-1.43),c.z/.70);out.addScaledVector(tan,-out.dot(tan));
     if(out.lengthSq()<1e-5){out.set(0,0,1);out.addScaledVector(tan,-out.dot(tan));}
     out.normalize();wide.crossVectors(tan,out).normalize();
     const profile=.008+.40*(1-t)+.79*Math.pow(Math.sin(Math.PI*t),.72)*(1-.3*t);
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
   const m=new T.Mesh(geo,mat);fitHairMesh(m,state,.038);adjust(geo,loose);seam();tint(m,false,offset);
   (loose?tail:pieces).push(m);
 }
 // Back locks first; front locks sweep over them from an offset part.
 for(let i=0;i<6;i++){
   const az=Math.PI*.52+i*Math.PI*.96/5,x=Math.sin(az),z=Math.cos(az);
   const endY=1.13+.17*Math.abs(x)+.065*Math.sin(i*2.1);
   lock([[x*.16,2.51,z*.14],[x*.56,2.35,z*.44],[x*.81,1.94,z*.70],[x*.75,1.57,z*.73],[x*.63+.065, endY,z*.65]],.19,.118,{steps:9,sides:8,offset:-.04});
 }
 // Temple framing with asymmetric pointed ends.
 for(const s of [-1,1]){
   lock([[s*.19,2.48,.02],[s*.55,2.35,.21],[s*.78,2.04,.42],[s*.80,1.68,.36],[s*.71,1.43,.37]],.21,.135,{steps:10,offset:.015});
   lock([[s*.28,2.40,-.27],[s*.64,2.21,-.20],[s*.83,1.89,-.04],[s*.84,1.58,-.12],[s*.68,1.43,-.27]],.195,.113,{steps:9,offset:-.04});
 }
 const fringes=[
   [-.77,1.57,.43],[-.58,1.72,.57],[-.38,1.79,.69],[-.16,1.84,.77],
   [.08,1.76,.79],[.34,1.80,.73],[.57,1.67,.57],[.73,1.55,.42]
 ];
 fringes.forEach(([x,y,z],i)=>{
   const side=x<.09?-1:1,rootX=.20+x*.15;
   lock([[rootX,2.53,-.04+i*.012],[.20+x*.43,2.56-.05*Math.abs(x),.33],[x*.66+.12,2.33,.60+.10*(1-Math.abs(x))],[x*.90+.06,2.07,z+.075],[x,y,z]],.17+.045*(1-Math.abs(x)),.14,{steps:11,sides:8,offset:.025+Math.sin(i*2.1)*.025});
 });
 if(pony){
   // Tie rests behind the crown; individual pointed tail locks share the high hair bones.
   for(let i=0;i<5;i++){
     const x=(i-2)*.14;
     lock([[x*.36,2.27,-.49],[x*.75+.10,2.72,-.62],[x*1.3+.12,2.88-.09*Math.abs(i-2),-.84],[x*1.65+.01,2.31,-1.09],[x*1.44-.15,1.61+.10*Math.abs(i-2),-.93]],.185,.16,{steps:11,sides:8,loose:true,offset:-.015});
   }
 }
 head.add(pack(pieces,mat,'Sculpted hair'));
 if(tail.length)head.add(pack(tail,mat,'Feathered ponytail',true));

}
